import type { Language, Poem, Topic, Translations } from '../data/poetry'

export interface Reader {
  id: string
  displayName: string
  username: string
  biography: string
  avatar: string
  role?: 'reader' | 'moderator'
}

export interface PublishedPoem {
  _id: string
  title: string
  content: string
  author: Reader
  lang: Language
  form: string
  topic: Topic
  postcard: boolean
  translations?: Translations
  createdAt: string
}
export type PageData = { posts: PublishedPoem[]; hasMore: boolean }

export function toPoem(post: PublishedPoem): Poem {
  return {
    id: post._id, title: post.title || 'Untitled poem', text: post.content, author: post.author.displayName, username: post.author.username,
    lang: post.lang, form: post.form, topic: post.topic, rights: 'original', postcard: post.postcard,
    date: post.createdAt.slice(0, 10), portrait: post.author.avatar, draftTitle: post.title, translations: post.translations,
  }
}

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message) }
}

export async function api<T = void>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch('/api' + path, { ...options, headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers } })
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw error
    throw new ApiError(0, 'Ankahe could not connect. Try again.')
  }
  if (response.status === 204 || (response.ok && !response.headers.get('content-type')?.includes('json'))) {
    if (response.status === 204 || response.status === 201) return undefined as T
    throw new ApiError(0, 'Ankahe could not connect. Try again.')
  }
  const data = response.headers.get('content-type')?.includes('json') ? await response.json() : null
  if (!response.ok) throw new ApiError(response.status, data?.error ?? 'Ankahe could not complete this request.')
  return data
}

export function describe(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong.'
}
