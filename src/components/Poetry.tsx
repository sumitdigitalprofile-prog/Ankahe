import { ArrowUpRight, Bookmark, BookOpen, Heart, ImagePlus, MessageSquare, Share2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { languages } from '../data/poetry'
import type { Poem } from '../data/poetry'
import { api, describe } from '../lib/api'
import { useAccount, useResource } from '../lib/state'
import { Avatar, ErrorNote } from './UI'

type Activity = { likes: number; comments: number; liked: boolean; bookmarked: boolean }

export function Ornament() {
  return <svg className="ornament" aria-hidden="true" width="58" height="12" viewBox="0 0 58 12" fill="none"><path d="M0 6h19m20 0h19M23 6l6-5 6 5-6 5-6-5Z" stroke="currentColor" /><path d="m29 4 2 2-2 2-2-2z" fill="currentColor" /></svg>
}
export function FeaturedPoem({ poem }: { poem: Poem }) {
  const art = import.meta.env.BASE_URL + 'art/'
  return (
    <section className="featured" aria-labelledby="featured-title">
      <div className="feature-copy">
        <p className="eyebrow"><span className="diamond" aria-hidden="true" /> Editor’s pick</p>
        <h2 id="featured-title">{poem.title}</h2>
        <p className="feature-excerpt">{poem.text.split('\n\n')[0]}</p>
        <Link className="feature-button" to={'/poems/' + poem.id}><BookOpen size={16} strokeWidth={1.7} aria-hidden="true" /> Read poem</Link>
      </div>
      <div className="feature-art">
        <img src={art + 'unsent-letter.webp'} srcSet={art + 'unsent-letter-small.webp 420w, ' + art + 'unsent-letter.webp 900w'} sizes="(max-width: 500px) 43vw, (max-width: 990px) 48vw, 390px" width={900} height={900} alt="" fetchPriority="high" />
      </div>
    </section>
  )
}
export function PoemBody({ poem, linked = false }: { poem: Poem; linked?: boolean }) {
  return <div className="poem-body" lang={poem.lang === 'hinglish' ? 'en-IN' : poem.lang} dir={poem.lang === 'ur' ? 'rtl' : 'ltr'}>
    {linked ? <h3 id={poem.id + '-title'}><Link to={'/poems/' + poem.id}>{poem.title}</Link></h3> : <h1 id={poem.id + '-title'}>{poem.title}</h1>}
    <p>{poem.text}</p>
  </div>
}

function ReadTranslations({ poem }: { poem: Poem }) {
  const [language, setLanguage] = useState<'hi' | 'en'>(poem.translations?.hi ? 'hi' : 'en')
  const translation = poem.translations?.[language]
  return <details className="translations">
    <summary>Read translation</summary>
    <div className="inline-actions translation-actions" role="group" aria-label="Translation language">
      {(['hi', 'en'] as const).filter((lang) => poem.translations?.[lang]).map((lang) => <button
        className="topic" type="button" key={lang} aria-pressed={language === lang}
        onClick={() => setLanguage(lang)}>{languages[lang]}</button>)}
    </div>
    <p className="translation-text" lang={language}>{translation}</p>
    <p className="metadata">{poem.username ? 'Translation by the writer' : 'Translation by Ankahe Editorial'}</p>
  </details>
}

export function ShareLink({ path, label = 'Share' }: { path: string; label?: string }) {
  const [status, setStatus] = useState('')
  const [manual, setManual] = useState(false)
  const url = new URL(path, window.location.origin).href
  async function share() {
    try {
      if (navigator.share) await navigator.share({ url })
      else { await navigator.clipboard.writeText(url); setStatus('Link copied.') }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setManual(true)
    }
  }
  return <span className="share-control">
    <button type="button" className="text-button" aria-label={label || 'Share poem'} onClick={share}><Share2 size={17} aria-hidden="true" /> {label}</button>
    <span role="status" className="share-status">{status}</span>
    {manual && <input aria-label="Share link" value={url} readOnly onFocus={(event) => event.target.select()} />}
  </span>
}

export function PoemCard({ poem, detail = false, onChange }: { poem: Poem; detail?: boolean; onChange?: () => void }) {
  const { user, connected } = useAccount()
  const navigate = useNavigate()
  const resource = useResource<Activity>(connected ? '/posts/' + poem.id + '/activity' : null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [activity, setActivity] = useState<Activity>()
  useEffect(() => setActivity(resource.data), [resource.data, user?.id])
  const path = '/poems/' + poem.id
  async function toggle(type: 'like' | 'bookmark') {
    if (!user) return navigate('/login', { state: { from: path } })
    setBusy(true)
    setError('')
    const isLike = type === 'like'
    const current = isLike ? activity?.liked : activity?.bookmarked
    try {
      await api('/posts/' + poem.id + '/' + type, { method: current ? 'DELETE' : 'PUT' })
      setActivity((previous) => previous && (isLike ? { ...previous, liked: !current, likes: previous.likes + (current ? -1 : 1) } : { ...previous, bookmarked: !current }))
      resource.refresh()
      onChange?.()
    } catch (err) { setError(describe(err)) }
    finally { setBusy(false) }
  }
  return (
    <article className={'poem-card' + (detail ? ' poem-detail' : '')} aria-labelledby={poem.id + '-title'}>
      <header className="poem-header">
        <Avatar src={poem.portrait} />
        <div>
          <p className="author">{poem.username ? <Link to={'/writers/' + poem.username}>{poem.author}</Link> : poem.author}</p>
          <p className="metadata">
            {poem.rights === 'original' ? poem.username ? 'Original writing' : 'Ankahe original' : 'Public domain'}
            {poem.date && <> · <time dateTime={poem.date}>{poem.date}</time></>}
            {' · '}{languages[poem.lang]}
          </p>
        </div>
        <Link to={'/explore?topic=' + poem.topic} className="poem-topic">{poem.topic}</Link>
      </header>
      <PoemBody poem={poem} linked={!detail} />
      {(poem.translations?.hi || poem.translations?.en) && <ReadTranslations key={poem.id} poem={poem} />}
      <footer className="poem-footer">
        {poem.source ? <a href={poem.source.url} target="_blank" rel="noreferrer">{poem.source.label}<ArrowUpRight size={14} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a> : <span>{poem.form}</span>}
        <div className="poem-actions">
          <button type="button" aria-label="Like" aria-pressed={Boolean(activity?.liked)} disabled={busy} onClick={() => void toggle('like')}><Heart size={18} strokeWidth={1.65} aria-hidden="true" />{activity?.likes || null}</button>
          <Link to={path + '#comments'} aria-label="Comments"><MessageSquare size={18} strokeWidth={1.65} aria-hidden="true" />{activity?.comments || null}</Link>
          <button type="button" aria-label="Bookmark" aria-pressed={Boolean(activity?.bookmarked)} disabled={busy} onClick={() => void toggle('bookmark')}><Bookmark size={18} strokeWidth={1.65} aria-hidden="true" /></button>
          {poem.postcard !== false && <Link to={path + '/postcard'} aria-label="Create Postcard"><ImagePlus size={18} strokeWidth={1.65} aria-hidden="true" />{detail && 'Postcard'}</Link>}
          <ShareLink path={path} label="" />
        </div>
      </footer>
      <ErrorNote message={error} />
    </article>
  )
}
