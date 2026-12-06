import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import mongoose from 'mongoose'
import { expect, test } from '@playwright/test'
import type { APIRequestContext } from '@playwright/test'

const credentials = (username: string) => ({
  username, displayName: 'Audit ' + username, email: username + '@example.test',
  password: 'review-fixture-only-2026', acceptTerms: true,
})
const validPoem = { title: '', content: 'बारिश की रात — a quiet lane.\n\nदिल सुनता है।', lang: 'hinglish', form: 'Poem', topic: 'Yaadein', postcard: false, original: true }
const key = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

async function register(api: APIRequestContext, username: string) {
  const result = await api.post('/api/auth/register', { data: credentials(username) })
  expect(result.status()).toBe(201)
  return (await result.json()).user
}

test('auth rejects invalid inputs, duplicates and foreign origins, and revokes a session', async ({ playwright, baseURL }) => {
  const client = await playwright.request.newContext({ baseURL, extraHTTPHeaders: { Origin: baseURL! } })
  const username = 'auth_' + key()
  try {
    const data = credentials(username)
    expect((await client.post('/api/auth/register', { data: { ...data, email: 'invalid' } })).status()).toBe(400)
    expect((await client.post('/api/auth/register', { data: { ...data, password: 'weak' } })).status()).toBe(400)
    expect((await client.post('/api/auth/register', { data: { ...data, displayName: 'a'.repeat(61) } })).status()).toBe(400)
    const registration = await client.post('/api/auth/register', { data })
    expect(registration.status()).toBe(201)
    expect((await registration.json()).user).not.toHaveProperty('passwordHash')
    expect((await registration.json()).user).not.toHaveProperty('email')
    const cookie = registration.headers()['set-cookie']
    expect(cookie).toMatch(/httponly/i)
    expect(cookie).toMatch(/samesite=lax/i)
    expect((await client.post('/api/auth/register', { data: { ...data, username: 'another_' + key() } })).status()).toBe(409)
    expect((await client.post('/api/auth/register', { data: { ...data, email: 'different@example.test' } })).status()).toBe(409)
    expect((await client.post('/api/auth/login', { data: { email: data.email, password: 'incorrect-fixture' } })).status()).toBe(401)
    expect((await client.get('/api/auth/me').then((response) => response.json())).user.username).toBe(username)
    expect((await client.post('/api/auth/logout', { headers: { Origin: 'https://example.test' } })).status()).toBe(403)
    expect((await client.post('/api/auth/logout')).status()).toBe(204)
    expect((await client.get('/api/library')).status()).toBe(401)
  } finally { await client.dispose() }
})

test('publish requests are safe to retry and Unicode search tolerates query spacing', async ({ playwright, baseURL }) => {
  const client = await playwright.request.newContext({ baseURL, extraHTTPHeaders: { Origin: baseURL! } })
  const username = 'writer_' + key()
  try {
    await register(client, username)
    const titles = 'City rain (edition)'
    const body = { ...validPoem, title: titles, clientRequestId: crypto.randomUUID() }
    const response = await client.post('/api/posts', { data: body })
    expect(response.status()).toBe(201)
    const original = await response.json()
    const retries = await Promise.all(Array.from({ length: 4 }, () => client.post('/api/posts', { data: body })))
    for (const retry of retries) {
      expect(retry.ok()).toBe(true)
      expect((await retry.json()).id).toBe(original.id)
    }
    const query = new URLSearchParams({ q: 'City   rain (edition)', author: username })
    const data = await client.get('/api/posts?' + query).then((result) => result.json())
    expect(data.posts.map((post: { _id: string }) => post._id)).toEqual([original.id])
    const existing = await client.get('/api/posts/' + original.id).then((result) => result.json())
    expect(existing.post.content).toBe(validPoem.content)
    expect((await client.post('/api/posts', { data: { ...validPoem, content: ' '.repeat(15) } })).status()).toBe(400)
    expect((await client.post('/api/posts', { data: { ...validPoem, content: 'a'.repeat(6001) } })).status()).toBe(400)
    expect((await client.get('/api/posts?limit=31')).status()).toBe(400)
    expect((await client.get('/api/posts/not-an-id')).status()).toBe(400)
    expect((await client.post('/api/posts', { data: '{', headers: { 'Content-Type': 'application/json' } })).status()).toBe(400)
  } finally { await client.dispose() }
})

test('ownership, private library, relationship uniqueness and deletion integrity', async ({ playwright, baseURL }) => {
  const [owner, reader] = await Promise.all([1, 2].map(() => playwright.request.newContext({ baseURL, extraHTTPHeaders: { Origin: baseURL! } })))
  const ownerName = 'owner_' + key()
  const readerName = 'reader_' + key()
  const dbUri = await readFile(join(process.env.ANKAHE_TEST_MAILBOX!, 'database-uri.txt'), 'utf8')
  const database = await mongoose.createConnection(dbUri).asPromise()
  try {
    const author = await register(owner, ownerName)
    await register(reader, readerName)
    const post = await owner.post('/api/posts', { data: validPoem })
    expect(post.status()).toBe(201)
    const { id } = await post.json()
    expect((await reader.patch('/api/posts/' + id, { data: { ...validPoem, content: 'Ordinary replacement text' } })).status()).toBe(404)
    expect((await reader.delete('/api/posts/' + id)).status()).toBe(404)
    expect((await reader.get('/api/moderation')).status()).toBe(403)
    const fixtureUser = await database.collection('users').findOne({ username: ownerName })
    expect(fixtureUser?.passwordHash).toMatch(/^\$2b\$12\$/)
    const primaryAuthor = await reader.get('/api/users/' + ownerName).then((response) => response.json())
    expect(primaryAuthor.user).not.toHaveProperty('email')
    expect(primaryAuthor.user).not.toHaveProperty('role')
    for (const route of ['/api/posts/' + id + '/like', '/api/posts/' + id + '/bookmark', '/api/users/' + ownerName + '/follow']) {
      const writes = await Promise.all(Array.from({ length: 5 }, () => reader.put(route)))
      expect(writes.map((response) => response.status())).toEqual([204, 204, 204, 204, 204])
    }
    expect((await reader.post('/api/posts/' + id + '/comments', { data: { content: 'A careful reading.' } })).status()).toBe(201)
    expect((await owner.get('/api/library').then((result) => result.json())).ids).toEqual([])
    expect((await reader.get('/api/library').then((result) => result.json())).ids).toEqual([id])
    expect((await reader.get('/api/posts/' + id + '/activity').then((result) => result.json()))).toMatchObject({ likes: 1, comments: 1, liked: true, bookmarked: true })
    expect((await owner.get('/api/users/' + ownerName + '/connections/followers').then((result) => result.json())).users.map((value: { username: string }) => value.username)).toEqual([readerName])
    expect((await reader.patch('/api/account', { data: { displayName: 'Audit Reader', biography: '', avatar: '', role: 'moderator', id: author.id } })).status()).toBe(200)
    expect((await reader.get('/api/moderation')).status()).toBe(403)
    expect((await reader.patch('/api/account', { data: { displayName: 'Audit Reader', biography: '', avatar: 'not-an-image' } })).status()).toBe(400)
    expect((await owner.delete('/api/posts/' + id)).status()).toBe(204)
    expect((await reader.get('/api/posts/' + id)).status()).toBe(404)
    expect((await reader.get('/api/library').then((result) => result.json())).ids).toEqual([])
    for (const name of ['likes', 'bookmarks', 'comments']) expect(await database.collection(name).countDocuments({ post: id })).toBe(0)
  } finally { await Promise.all([owner.dispose(), reader.dispose(), database.close()]) }
})
