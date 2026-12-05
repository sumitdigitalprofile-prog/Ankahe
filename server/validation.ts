import { z } from 'zod'

export class BadRequest extends Error {
  constructor(public status: number, message: string) { super(message) }
}
export function read<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value)
  if (!result.success) throw new BadRequest(400, result.error.issues[0]?.message ?? 'Check the submitted values.')
  return result.data
}

export const idPattern = /^[a-f\d]{24}$/
export const pageSchema = z.object({
  page: z.coerce.number().int().min(1).max(200).default(1),
  limit: z.coerce.number().int().min(1).max(30).default(12),
})
export const postInput = z.object({
  title: z.string().trim().max(120),
  content: z.string().min(1).max(6000).refine((text) => text.trim().length > 0, 'Write at least one line.'),
  lang: z.enum(['en', 'hi', 'ur', 'hinglish']),
  form: z.enum(['Poem', 'Shayari', 'Ghazal', 'Nazm', 'Kavita']),
  topic: z.enum(['Ishq', 'Mohabbat', 'Dard', 'Tanhaai', 'Sukoon', 'Zindagi', 'Yaadein', 'Dosti', 'Umeed', 'Khwaab']),
  original: z.literal(true),
  postcard: z.boolean(),
  translations: z.object({ hi: z.string().trim().max(6000).optional(), en: z.string().trim().max(6000).optional() }).optional(),
})
export const objectIdParam = z.string().regex(idPattern)
export const escaped = (query: string) => query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export function publicUser(user: { _id: unknown; displayName: string; username: string; biography?: string; avatar?: string; role?: string }) {
  return { id: String(user._id), displayName: user.displayName, username: user.username, biography: user.biography ?? '', avatar: user.avatar ?? '' }
}
export function viewerUser(user: Parameters<typeof publicUser>[0]) {
  return { ...publicUser(user), role: user.role ?? 'reader' }
}
