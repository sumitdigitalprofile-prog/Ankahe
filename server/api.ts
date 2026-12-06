import { Router } from 'express'
import type { Response } from 'express'
import { z } from 'zod'
import { requireUser } from './auth.js'
import { Bookmark, Comment, Follow, Like, Post, Recovery, Report, Session, User, demoIds } from './models.js'
import { BadRequest, escaped, idPattern, objectIdParam, pageSchema, postInput, publicUser, read, viewerUser } from './validation.js'

const api = Router()
const postKey = z.string().refine((id) => demoIds.has(id) || idPattern.test(id), 'Invalid poem.')
const uname = z.string().regex(/^[a-z0-9_]{3,24}$/)
const activeAuthor = { path: 'author', model: User, match: { status: 'active' }, select: 'displayName username biography avatar' }
type UserProfile = Parameters<typeof publicUser>[0]

async function findPost(id: string) {
  const post = await Post.findOne({ _id: id, status: 'public' }).populate<{ author: UserProfile | null }>(activeAuthor)
  if (!post?.author) throw new BadRequest(404, 'Poem not found.')
  return post
}

async function existingPost(id: string) {
  if (!demoIds.has(id)) await findPost(id)
}

function authorId(res: Response): string {
  return res.locals.viewer.id
}

async function relationState(post: string, user?: string) {
  const [likes, comments, liked, bookmarked] = await Promise.all([
    Like.countDocuments({ post }),
    Comment.countDocuments({ post, status: 'public' }),
    user ? Like.exists({ post, user }) : null,
    user ? Bookmark.exists({ post, user }) : null,
  ])
  return { likes, comments, liked: Boolean(liked), bookmarked: Boolean(bookmarked) }
}

api.get('/posts', async (req, res) => {
  const input = read(pageSchema.extend({
    q: z.string().trim().max(120).default(''),
    topic: postInput.shape.topic.optional(),
    author: uname.optional(),
    feed: z.enum(['for-you', 'following']).default('for-you'),
  }), req.query)
  const filter: Record<string, unknown> = { status: 'public' }
  if (input.topic) filter.topic = input.topic
  const authors = input.author ? await User.find({ username: input.author, status: 'active' }).distinct('_id') : undefined
  const following = input.feed === 'following'
    ? res.locals.viewer ? await Follow.find({ follower: authorId(res) }).distinct('following') : []
    : undefined
  const authorList = authors && following ? authors.filter((id) => following.some((other) => String(other) === String(id))) : authors ?? following
  if (authorList) filter.author = { $in: authorList }
  if (input.q) {
    const pattern = new RegExp(escaped(input.q).replace(/\s+/g, '\\s+'), 'i')
    const matches = await User.find({ status: 'active', $or: [{ displayName: pattern }, { username: pattern }] }).distinct('_id')
    filter.$or = [{ title: pattern }, { content: pattern }, { 'translations.hi': pattern }, { 'translations.en': pattern }, { topic: pattern }, { form: pattern }, { author: { $in: matches } }]
  }
  const [posts, total] = await Promise.all([
    Post.find(filter).sort({ createdAt: -1, _id: -1 }).skip((input.page - 1) * input.limit).limit(input.limit).populate<{ author: UserProfile | null }>(activeAuthor).lean(),
    Post.countDocuments(filter),
  ])
  res.json({ posts: posts.flatMap((post) => post.author ? [{ ...post, clientRequestId: undefined, author: publicUser(post.author) }] : []), hasMore: input.page * input.limit < total })
})

api.get('/posts/:id', async (req, res) => {
  const id = read(postKey, req.params.id)
  if (demoIds.has(id)) return res.json({ post: null })
  const post = await findPost(id)
  res.json({ post: { ...post.toObject(), clientRequestId: undefined, author: publicUser(post.author!) } })
})

api.post('/posts', requireUser, async (req, res) => {
  const { original, clientRequestId, ...input } = read(postInput.extend({ clientRequestId: z.uuid().optional() }), req.body)
  const author = authorId(res)
  if (clientRequestId) {
    const filter = { author, clientRequestId }
    const createdAt = new Date()
    let saved
    try {
      saved = await Post.findOneAndUpdate(filter, { $setOnInsert: { ...input, ...filter, createdAt, updatedAt: createdAt } }, {
        upsert: true, returnDocument: 'after', timestamps: false,
      }).select('_id')
    } catch (error) {
      if (!(error instanceof Error && 'code' in error && error.code === 11000)) throw error
      saved = await Post.findOne(filter).select('_id')
      if (!saved) throw error
    }
    if (!saved) throw new BadRequest(503, 'Ankahe could not confirm publication. Try again.')
    return res.status(201).json({ id: saved.id })
  }
  const post = await Post.create({ ...input, author })
  res.status(201).json({ id: post.id })
})
api.patch('/posts/:id', requireUser, async (req, res) => {
  const id = read(objectIdParam, req.params.id)
  const { original, ...input } = read(postInput, req.body)
  const result = await Post.updateOne({ _id: id, author: authorId(res), status: 'public' }, { ...input, translations: input.translations ?? {} })
  if (!result.matchedCount) throw new BadRequest(404, 'Poem not found.')
  res.sendStatus(204)
})
api.delete('/posts/:id', requireUser, async (req, res) => {
  const id = read(objectIdParam, req.params.id)
  const removed = await Post.deleteOne({ _id: id, author: authorId(res) })
  if (!removed.deletedCount) throw new BadRequest(404, 'Poem not found.')
  await Promise.all([Comment.deleteMany({ post: id }), Like.deleteMany({ post: id }), Bookmark.deleteMany({ post: id })])
  res.sendStatus(204)
})

api.get('/posts/:id/activity', async (req, res) => {
  const id = read(postKey, req.params.id)
  await existingPost(id)
  res.json(await relationState(id, res.locals.viewer?.id))
})
for (const [kind, model] of [['like', Like], ['bookmark', Bookmark]] as const) {
  const route = '/posts/:id/' + kind
  api.put(route, requireUser, async (req, res) => {
    const id = read(postKey, req.params.id)
    await existingPost(id)
    const filter = { user: authorId(res), post: id }
    await model.updateOne(filter, { $setOnInsert: filter }, { upsert: true })
    res.sendStatus(204)
  })
  api.delete(route, requireUser, async (req, res) => {
    await model.deleteOne({ user: authorId(res), post: read(postKey, req.params.id) })
    res.sendStatus(204)
  })
}

api.get('/posts/:id/comments', async (req, res) => {
  const post = read(postKey, req.params.id)
  await existingPost(post)
  const { page, limit } = read(pageSchema, req.query)
  const found = await Comment.find({ post, status: 'public' }).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit + 1)
    .populate<{ user: UserProfile | null }>({ path: 'user', model: User, match: { status: 'active' }, select: 'username displayName avatar' }).lean()
  res.json({
    comments: found.slice(0, limit).flatMap((comment) => comment.user ? [{ ...comment, user: publicUser(comment.user) }] : []),
    hasMore: found.length > limit,
  })
})
api.post('/posts/:id/comments', requireUser, async (req, res) => {
  const post = read(postKey, req.params.id)
  await existingPost(post)
  const { content } = read(z.object({ content: z.string().trim().min(1).max(1000) }), req.body)
  await Comment.create({ post, user: authorId(res), content })
  res.sendStatus(201)
})

api.get('/library', requireUser, async (req, res) => {
  const { page, limit } = read(pageSchema, req.query)
  const items = await Bookmark.find({ user: authorId(res) }).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit + 1).lean()
  const ids = items.slice(0, limit).map((item) => String(item.post))
  const saved = await Post.find({ _id: { $in: ids.filter((id) => idPattern.test(id)) }, status: 'public' }).populate<{ author: UserProfile | null }>(activeAuthor).lean()
  const posts = saved.flatMap((post) => post.author ? [{ ...post, clientRequestId: undefined, author: publicUser(post.author) }] : [])
  res.json({ ids, posts, hasMore: items.length > limit })
})

api.get('/users', async (req, res) => {
  const { page, limit, q } = read(pageSchema.extend({ q: z.string().trim().max(120) }), req.query)
  if (!q) return res.json({ users: [], hasMore: false })
  const pattern = new RegExp(escaped(q.replace(/^@/, '')), 'i')
  const users = await User.find({ status: 'active', $or: [{ username: pattern }, { displayName: pattern }] }).sort({ username: 1 }).skip((page - 1) * limit).limit(limit + 1)
  res.json({ users: users.slice(0, limit).map(publicUser), hasMore: users.length > limit })
})
api.get('/users/:username', async (req, res) => {
  const user = await User.findOne({ username: read(uname, req.params.username), status: 'active' })
  if (!user) throw new BadRequest(404, 'Writer not found.')
  const [followers, following, followed] = await Promise.all([
    Follow.countDocuments({ following: user._id }), Follow.countDocuments({ follower: user._id }),
    res.locals.viewer ? Follow.exists({ follower: authorId(res), following: user._id }) : null,
  ])
  res.json({ user: publicUser(user), followers, following, followed: Boolean(followed) })
})
api.get('/users/:username/connections/:kind', async (req, res) => {
  const username = read(uname, req.params.username)
  const kind = read(z.enum(['followers', 'following']), req.params.kind)
  const { page, limit } = read(pageSchema, req.query)
  const user = await User.findOne({ username, status: 'active' }).select('_id')
  if (!user) throw new BadRequest(404, 'Writer not found.')
  const inbound = kind === 'followers'
  const ids = await Follow.find(inbound ? { following: user._id } : { follower: user._id })
    .sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit + 1).lean()
  const users = await User.find({ _id: { $in: ids.slice(0, limit).map((record) => inbound ? record.follower : record.following) }, status: 'active' })
  res.json({ users: users.map(publicUser), hasMore: ids.length > limit })
})

api.put('/users/:username/follow', requireUser, async (req, res) => {
  const user = await User.findOne({ username: read(uname, req.params.username), status: 'active' })
  if (!user) throw new BadRequest(404, 'Writer not found.')
  if (String(user.id) === authorId(res)) throw new BadRequest(400, 'You cannot follow yourself.')
  const relation = { follower: authorId(res), following: user.id }
  await Follow.updateOne(relation, { $setOnInsert: relation }, { upsert: true })
  res.sendStatus(204)
})
api.delete('/users/:username/follow', requireUser, async (req, res) => {
  const user = await User.findOne({ username: read(uname, req.params.username) })
  if (user) await Follow.deleteOne({ follower: authorId(res), following: user.id })
  res.sendStatus(204)
})

const avatarInput = z.string().max(160_000).refine((value) => {
  if (!value) return true
  const prefix = 'data:image/webp;base64,'
  if (!value.startsWith(prefix) || !/^[a-zA-Z0-9+/]+={0,2}$/.test(value.slice(prefix.length))) return false
  const decoded = Buffer.from(value.slice(prefix.length), 'base64')
  return decoded.length > 16 && decoded.toString('ascii', 0, 4) === 'RIFF' && decoded.toString('ascii', 8, 12) === 'WEBP'
}, 'Use a valid WebP profile image.')
api.patch('/account', requireUser, async (req, res) => {
  const input = read(z.object({ displayName: z.string().trim().min(1).max(60), biography: z.string().trim().max(280), avatar: avatarInput }), req.body)
  const user = await User.findByIdAndUpdate(authorId(res), input, { returnDocument: 'after' })
  if (!user) throw new BadRequest(404, 'Account not found.')
  res.json({ user: viewerUser(user) })
})
api.delete('/account', requireUser, async (req, res) => {
  read(z.object({ confirmation: z.literal('DELETE') }), req.body)
  const user = authorId(res)
  const posts = (await Post.find({ author: user }).distinct('_id')).map(String)
  await User.updateOne({ _id: user }, { status: 'deleted', displayName: 'Deleted writer', username: 'deleted_' + user, email: user + '@deleted.invalid', passwordHash: '', biography: '', avatar: '' })
  await Promise.all([
    Session.deleteMany({ user }), Recovery.deleteMany({ user }), Post.deleteMany({ author: user }),
    Comment.deleteMany({ $or: [{ user }, { post: { $in: posts } }] }),
    Like.deleteMany({ $or: [{ user }, { post: { $in: posts } }] }),
    Bookmark.deleteMany({ $or: [{ user }, { post: { $in: posts } }] }),
    Follow.deleteMany({ $or: [{ follower: user }, { following: user }] }), Report.deleteMany({ reporter: user }),
  ])
  res.clearCookie('ankahe_session', { path: '/' }).sendStatus(204)
})

api.post('/reports', requireUser, async (req, res) => {
  const input = read(z.object({
    target: postKey, type: z.enum(['post', 'comment', 'user']),
    reason: z.enum(['copyright', 'abuse', 'spam', 'other']), detail: z.string().trim().max(1000),
  }), req.body)
  if (input.reason === 'copyright' && !input.detail) throw new BadRequest(400, 'Describe the rights issue and include a source link if available.')
  if (input.type === 'post') await existingPost(input.target)
  else {
    const id = read(objectIdParam, input.target)
    const exists = input.type === 'user' ? await User.exists({ _id: id, status: 'active' }) : await Comment.exists({ _id: id, status: 'public' })
    if (!exists) throw new BadRequest(404, 'Reported item not found.')
  }
  await Report.create({ ...input, reporter: authorId(res) })
  res.sendStatus(201)
})

api.use('/moderation', requireUser, (_req, res, next) => {
  if (res.locals.viewer.role !== 'moderator') return res.status(403).json({ error: 'Moderator access required.' })
  next()
})
api.get('/moderation', async (req, res) => {
  const { page, limit } = read(pageSchema, req.query)
  const items = await Report.find({ status: 'open' }).sort({ createdAt: 1, _id: 1 }).skip((page - 1) * limit).limit(limit + 1).lean()
  res.json({ reports: items.slice(0, limit), hasMore: items.length > limit })
})
api.patch('/moderation/:id', async (req, res) => {
  const id = read(objectIdParam, req.params.id)
  const { action } = read(z.object({ action: z.enum(['resolve', 'hide', 'suspend', 'restore']) }), req.body)
  const report = await Report.findOne({ _id: id, status: 'open' })
  if (!report) throw new BadRequest(404, 'Open report not found.')
  if (action === 'hide' && report.type !== 'user' && idPattern.test(report.target)) {
    if (report.type === 'post') await Post.updateOne({ _id: report.target }, { status: 'hidden' })
    else await Comment.updateOne({ _id: report.target }, { status: 'hidden' })
  } else if ((action === 'suspend' || action === 'restore') && report.type === 'user') {
    await User.updateOne({ _id: report.target, status: { $ne: 'deleted' } }, { status: action === 'suspend' ? 'suspended' : 'active' })
    if (action === 'suspend') await Session.deleteMany({ user: report.target })
  } else if (action !== 'resolve') throw new BadRequest(400, 'This action cannot be applied to that report.')
  await Report.updateOne({ _id: id }, { status: 'resolved' })
  res.sendStatus(204)
})

export { api }
