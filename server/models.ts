import mongoose, { Schema, Types } from 'mongoose'

const ref = { type: Schema.Types.ObjectId, required: true, index: true } as const

const userSchema = new Schema({
  displayName: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true, select: false },
  passwordHash: { type: String, required: true, select: false },
  biography: { type: String, default: '' },
  avatar: { type: String, default: '' },
  role: { type: String, enum: ['reader', 'moderator'], default: 'reader' },
  status: { type: String, enum: ['active', 'suspended', 'deleted'], default: 'active' },
}, { timestamps: true })

const poetry = new Schema({
  author: ref,
  title: { type: String, default: '' },
  content: { type: String, required: true },
  clientRequestId: String,
  lang: { type: String, enum: ['en', 'hi', 'ur', 'hinglish'], required: true },
  form: { type: String, required: true },
  topic: { type: String, required: true },
  postcard: { type: Boolean, default: false },
  translations: { hi: String, en: String },
  rights: { type: String, default: 'original' },
  status: { type: String, enum: ['public', 'hidden'], default: 'public' },
}, { timestamps: true })
poetry.index({ status: 1, createdAt: -1, _id: -1 })
poetry.index({ author: 1, status: 1, createdAt: -1 })
poetry.index({ author: 1, clientRequestId: 1 }, { unique: true, partialFilterExpression: { clientRequestId: { $type: 'string' } } })

const comment = new Schema({
  post: { type: String, required: true, index: true },
  user: ref,
  content: { type: String, required: true },
  status: { type: String, enum: ['public', 'hidden'], default: 'public' },
}, { timestamps: true })
comment.index({ post: 1, status: 1, createdAt: -1 })

function relation(first: string, second: string, secondType: StringConstructor | typeof Schema.Types.ObjectId) {
  const schema = new Schema({ [first]: ref, [second]: { type: secondType, required: true, index: true } }, { timestamps: true })
  schema.index({ [first]: 1, [second]: 1 }, { unique: true })
  return schema
}

const expiring = { type: Date, required: true, index: { expires: 0 } } as const
const session = new Schema({ user: ref, expiresAt: expiring })
const recovery = new Schema({ user: ref, digest: { type: String, required: true, unique: true }, expiresAt: expiring })
const report = new Schema({
  reporter: ref,
  target: { type: String, required: true },
  type: { type: String, enum: ['post', 'comment', 'user'], required: true },
  reason: { type: String, required: true },
  detail: { type: String, default: '' },
  status: { type: String, enum: ['open', 'resolved'], default: 'open' },
}, { timestamps: true })
report.index({ status: 1, createdAt: -1 })

export const User = mongoose.model('User', userSchema)
export const Post = mongoose.model('Post', poetry)
export const Comment = mongoose.model('Comment', comment)
export const Like = mongoose.model('Like', relation('user', 'post', String))
export const Bookmark = mongoose.model('Bookmark', relation('user', 'post', String))
export const Follow = mongoose.model('Follow', relation('follower', 'following', Schema.Types.ObjectId))
export const Session = mongoose.model('Session', session)
export const Recovery = mongoose.model('Recovery', recovery)
export const Report = mongoose.model('Report', report)

export const demoIds = new Set([
  'the-unsent-letter', 'dil-e-nadaan', 'khidki-par-shaam', 'gitanjali-35', 'a-place-at-the-table',
  'hazaaron-khwaahishen', 'koi-ummeed-bar-nahin-aati', 'aah-ko-chahiye', 'ye-na-thi-hamari-qismat',
])
export const objectId = (id: string) => new Types.ObjectId(id)
