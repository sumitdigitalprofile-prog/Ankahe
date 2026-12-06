import { createHash, randomBytes } from 'node:crypto'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { Router } from 'express'
import type { NextFunction, Request, Response } from 'express'
import { rateLimit } from 'express-rate-limit'
import nodemailer from 'nodemailer'
import { z } from 'zod'
import { Recovery, Session, User } from './models.js'
import { BadRequest, read, viewerUser } from './validation.js'
import { vercelRateOptions } from './rate-limit.js'

const cookieName = 'ankahe_session'
const week = 7 * 24 * 60 * 60 * 1000
const auth = Router()
const secret = process.env.JWT_SECRET ?? ''
const cookie = { httpOnly: true, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', path: '/' }
const loginLimiter = rateLimit({ ...vercelRateOptions, windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Too many attempts. Try again later.' } })
const password = z.string().min(10).max(72).refine((text) => Buffer.byteLength(text, 'utf8') <= 72, 'Use at most 72 UTF-8 bytes.')
const email = z.email().max(254).toLowerCase()
const digest = (token: string) => createHash('sha256').update(token).digest('hex')

export function checkSecret() {
  if (secret.length < 32) throw new Error('Set JWT_SECRET to at least 32 random characters.')
}

function checkToken(token: string) {
  try {
    const data = jwt.verify(token, secret, { algorithms: ['HS256'], issuer: 'ankahe', audience: 'ankahe-web' })
    return typeof data !== 'string' && typeof data.sub === 'string' && typeof data.jti === 'string' &&
      /^[a-f\d]{24}$/.test(data.sub) && /^[a-f\d]{24}$/.test(data.jti) ? { sub: data.sub, jti: data.jti } : null
  } catch { return null }
}

export async function viewer(req: Request, res: Response, next: NextFunction) {
  const raw = req.cookies[cookieName]
  const claims = typeof raw === 'string' ? checkToken(raw) : null
  if (claims) {
    const active = await Session.exists({ _id: claims.jti, user: claims.sub, expiresAt: { $gt: new Date() } })
    if (active) {
      const user = await User.findOne({ _id: claims.sub, status: 'active' })
      if (user) {
        res.locals.viewer = viewerUser(user)
        res.locals.session = claims.jti
      }
    }
  }
  next()
}

export function requireUser(_req: Request, res: Response, next: NextFunction) {
  if (!res.locals.viewer) return res.status(401).json({ error: 'Sign in to continue.' })
  next()
}

async function startSession(id: string, res: Response) {
  const session = await Session.create({ user: id, expiresAt: new Date(Date.now() + week) })
  const token = jwt.sign({}, secret, { subject: id, jwtid: String(session.id), issuer: 'ankahe', audience: 'ankahe-web', expiresIn: '7d', algorithm: 'HS256' })
  res.cookie(cookieName, token, { ...cookie, maxAge: week })
}

auth.get('/me', (_req, res) => res.json({ user: res.locals.viewer ?? null }))
auth.post('/register', loginLimiter, async (req, res) => {
  const input = read(z.object({
    displayName: z.string().trim().min(1).max(60),
    username: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,24}$/, 'Use 3–24 letters, numbers, or underscores.'),
    email, password, acceptTerms: z.literal(true),
  }), req.body)
  const user = await User.create({
    displayName: input.displayName, username: input.username, email: input.email, passwordHash: await bcrypt.hash(input.password, 12),
  })
  await startSession(String(user.id), res)
  res.status(201).json({ user: viewerUser(user) })
})

auth.post('/login', loginLimiter, async (req, res) => {
  const input = read(z.object({ email, password: z.string().max(72).refine((text) => Buffer.byteLength(text, 'utf8') <= 72) }), req.body)
  const user = await User.findOne({ email: input.email, status: 'active' }).select('+passwordHash')
  const hash = user?.passwordHash ?? '$2b$12$C6UzMDM.H6dfI/f/IKcEe.ogPStajlHptP6IcP16qA7V6CjO72Noy'
  if (!await bcrypt.compare(input.password, hash) || !user) return res.status(401).json({ error: 'Email or password is incorrect.' })
  await startSession(String(user.id), res)
  res.json({ user: viewerUser(user) })
})

auth.post('/logout', async (_req, res) => {
  if (res.locals.session) await Session.deleteOne({ _id: res.locals.session })
  res.clearCookie(cookieName, cookie).sendStatus(204)
})

auth.post('/forgot', loginLimiter, async (req, res) => {
  const input = read(z.object({ email }), req.body)
  const { SMTP_URL, MAIL_FROM, APP_ORIGIN } = process.env
  if (!SMTP_URL || !MAIL_FROM || !APP_ORIGIN) return res.status(503).json({ error: 'Password recovery email is unavailable on this instance.' })
  const user = await User.findOne({ email: input.email, status: 'active' })
  if (user) {
    const token = randomBytes(32).toString('hex')
    await Recovery.create({ user: user._id, digest: digest(token), expiresAt: new Date(Date.now() + 30 * 60_000) })
    const url = new URL('/reset', APP_ORIGIN)
    url.hash = token
    try {
      await nodemailer.createTransport(SMTP_URL).sendMail({ from: MAIL_FROM, to: input.email, subject: 'Reset your Ankahe password', text: 'Open this link within 30 minutes to change your password.\n\n' + url.href })
    } catch {
      await Recovery.deleteOne({ digest: digest(token) })
      console.error('Password recovery email could not be delivered.')
    }
  }
  res.json({ message: 'If the address has an active account, a recovery link will arrive by email.' })
})

auth.post('/reset', loginLimiter, async (req, res) => {
  const input = read(z.object({ token: z.string().regex(/^[a-f\d]{64}$/), password }), req.body)
  const token = await Recovery.findOneAndDelete({ digest: digest(input.token), expiresAt: { $gt: new Date() } })
  if (!token) throw new BadRequest(400, 'The reset link is invalid or expired.')
  const user = await User.findOneAndUpdate({ _id: token.user, status: 'active' }, { passwordHash: await bcrypt.hash(input.password, 12) })
  if (!user) throw new BadRequest(400, 'The reset link is invalid or expired.')
  await Promise.all([Session.deleteMany({ user: token.user }), Recovery.deleteMany({ user: token.user })])
  res.clearCookie(cookieName, cookie).sendStatus(204)
})

export { auth }
