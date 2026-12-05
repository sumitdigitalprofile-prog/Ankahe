import { resolve } from 'node:path'
import express from 'express'
import type { ErrorRequestHandler, Request } from 'express'
import cookieParser from 'cookie-parser'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import mongoose from 'mongoose'
import { api } from './api.js'
import { auth, checkSecret, viewer } from './auth.js'
import { BadRequest } from './validation.js'
import * as models from './models.js'

const web = express()
const production = process.env.NODE_ENV === 'production'
const origin = process.env.APP_ORIGIN ?? 'http://localhost:5173'
const port = Number(process.env.PORT ?? 3001)
if (process.env.TRUST_PROXY === '1') web.set('trust proxy', 1)
web.disable('x-powered-by')
web.use(helmet({ contentSecurityPolicy: { directives: { imgSrc: ["'self'", 'data:'], upgradeInsecureRequests: production ? [] : null } }, strictTransportSecurity: production ? undefined : false }))
const isRead = (req: Request) => ['GET', 'HEAD', 'OPTIONS'].includes(req.method)
const rateOptions = { windowMs: 60_000, standardHeaders: 'draft-8' as const, legacyHeaders: false, message: { error: 'Too many requests. Try again shortly.' } }
web.use('/api', rateLimit({ ...rateOptions, limit: 600, skip: (req) => !isRead(req) }))
web.use('/api', rateLimit({ ...rateOptions, limit: 160, skip: isRead }))

web.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store')
  if (isRead(req)) return next()
  if (req.get('origin') !== origin) return res.status(403).json({ error: 'Request origin is not allowed.' })
  next()
}, express.json({ limit: '180kb' }), cookieParser(), viewer)
web.get('/api/health', (_req, res) => res.json({ status: 'ok' }))
web.use('/api/auth', auth)
web.use('/api', api)
web.use('/api', (_req, res) => res.status(404).json({ error: 'Endpoint not found.' }))

if (production || process.env.SERVE_STATIC === '1') {
  const dist = resolve('dist')
  web.use(express.static(dist, { maxAge: '1h' }))
  web.get('/{*path}', (_req, res) => res.sendFile(resolve(dist, 'index.html')))
}

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof BadRequest) return void res.status(error.status).json({ error: error.message })
  if (error.code === 11000) return void res.status(409).json({ error: 'That value is already in use.' })
  if (error.type === 'entity.parse.failed') return void res.status(400).json({ error: 'Invalid JSON request.' })
  if (error.type === 'entity.too.large') return void res.status(413).json({ error: 'The submitted file is too large.' })
  console.error(error.name ?? 'Application error')
  res.status(500).json({ error: 'Ankahe could not complete this request.' })
}
web.use(errorHandler)

checkSecret()
if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI before starting the API.')
if (production && !process.env.APP_ORIGIN?.startsWith('https://')) throw new Error('Set an HTTPS APP_ORIGIN for production.')
await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
await Promise.all([
  models.User, models.Post, models.Comment, models.Like, models.Bookmark,
  models.Follow, models.Session, models.Recovery, models.Report,
].map((model) => model.init()))
const moderator = process.env.MODERATOR_USERNAME
if (moderator) await models.User.updateOne({ username: moderator, status: 'active' }, { role: 'moderator' })
const listener = web.listen(port, process.env.HOST ?? '127.0.0.1', () => console.log('Ankahe API listening on port ' + port))
async function stop() {
  listener.close()
  await mongoose.disconnect()
}
process.once('SIGINT', stop)
process.once('SIGTERM', stop)
