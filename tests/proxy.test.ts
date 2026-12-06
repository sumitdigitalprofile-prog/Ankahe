import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { test } from 'node:test'
import { rateLimit } from 'express-rate-limit'

test('Vercel proxy headers identify clients and preserve rate limits', async (context) => {
  process.env.VERCEL = '1'
  process.env.JWT_SECRET = randomBytes(32).toString('hex')
  const { default: app } = await import('../server/app.ts')
  const { vercelRateOptions } = await import('../server/rate-limit.ts')
  assert.equal(app.get('trust proxy'), 1)
  const errors = context.mock.method(console, 'error', () => {})
  app.get('/proxy-regression', rateLimit({ ...vercelRateOptions, windowMs: 60_000, limit: 1 }), (request, response) => {
    response.json({ ip: request.ip })
  })
  const server = createServer(app).listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  assert.ok(address && typeof address !== 'string')
  const url = 'http://127.0.0.1:' + address.port + '/proxy-regression'
  try {
    const headers = { 'X-Forwarded-For': '192.0.2.10', Forwarded: 'for=192.0.2.10;proto=https' }
    const first = await fetch(url, { headers })
    assert.equal(first.status, 200)
    assert.deepEqual(await first.json(), { ip: '192.0.2.10' })
    assert.equal((await fetch(url, { headers })).status, 429)
    const other = await fetch(url, { headers: { ...headers, 'X-Forwarded-For': '192.0.2.20', Forwarded: 'for=192.0.2.20;proto=https' } })
    assert.equal(other.status, 200)
    assert.deepEqual(await other.json(), { ip: '192.0.2.20' })
    assert.equal(errors.mock.callCount(), 0)
  } finally {
    server.closeAllConnections()
    await new Promise<void>((resolve) => server.close(() => resolve()))
  }
})
