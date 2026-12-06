import type { Request } from 'express'
import { ipKeyGenerator } from 'express-rate-limit'

// Vercel overwrites X-Forwarded-For with the client IP. Express resolves that
// header through the single trusted proxy configured in app.ts. Use it for
// every limiter instead of the additional, unsupported Forwarded header.
export const vercelRateOptions = process.env.VERCEL === '1' ? {
  keyGenerator: (request: Request) => ipKeyGenerator(request.ip ?? request.socket.remoteAddress ?? 'unknown'),
} : {}
