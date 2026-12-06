import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { PoemBody, PoemCard } from '../components/Poetry'
import { ReportForm } from '../components/ReportForm'
import { Empty, ErrorNote, Heading, SignInLink } from '../components/UI'
import { languages, poems, topics } from '../data/poetry'
import type { Language, Poem, Topic, Translations } from '../data/poetry'
import { api, describe, toPoem } from '../lib/api'
import type { PublishedPoem, Reader } from '../lib/api'
import { useAccount, useResource } from '../lib/state'
import { Pagination } from './Discovery'

export function usePoem(id?: string) {
  const curated = poems.find((poem) => poem.id === id)
  const result = useResource<{ post: PublishedPoem }>(id && !curated ? '/posts/' + encodeURIComponent(id) : null)
  const poem = curated ?? (result.data?.post ? toPoem(result.data.post) : undefined)
  return { ...result, poem }
}

export function PoemDetail() {
  const { id } = useParams()
  const { poem, error, pending } = usePoem(id)
  const { user, connected } = useAccount()
  const navigate = useNavigate()
  const [confirmation, setConfirmation] = useState(false)
  const [actionError, setActionError] = useState('')
  const [busy, setBusy] = useState(false)
  const hash = useLocation().hash
  useEffect(() => {
    if (!poem || hash !== '#comments') return
    const comments = document.getElementById('comments')
    comments?.focus({ preventScroll: true })
    comments?.scrollIntoView({ block: 'start' })
  }, [poem?.id, hash])
  if (pending) return <p role="status">Opening poem…</p>
  if (!poem) return <Empty title="Poem unavailable"><ErrorNote message={error} /><Link to="/explore">Browse poems</Link></Empty>
  const path = '/poems/' + poem.id
  async function remove() {
    setBusy(true); setActionError('')
    try { await api(path.replace('/poems/', '/posts/'), { method: 'DELETE' }); navigate('/') }
    catch (err) { setActionError(describe(err)); setBusy(false) }
  }
  return <>
    <PoemCard poem={poem} detail />
    {user && poem.username === user.username && <div className="panel inline-actions">
      <Link className="secondary-button" to={path + '/edit'}>Edit poem</Link>
      {confirmation ? <>
        <span>Delete this poem permanently?</span>
        <button className="primary-button" disabled={busy} onClick={() => void remove()}>Delete poem</button>
        <button className="secondary-button" onClick={() => setConfirmation(false)}>Cancel</button>
      </> : <button className="secondary-button" onClick={() => setConfirmation(true)}>Delete poem</button>}
      <ErrorNote message={actionError} />
    </div>}
    <section className="panel" id="comments" aria-labelledby="comments-title" tabIndex={-1}>
      <h2 id="comments-title">Comments</h2>
      {connected ? <Comments key={poem.id} id={poem.id} /> : <p>Comments are unavailable while the API is offline.</p>}
    </section>
    <ReportForm target={poem.id} type="post" />
  </>
}

type Comment = { _id: string; content: string; user: Reader; createdAt: string }
function Comments({ id }: { id: string }) {
  const { user } = useAccount()
  const [page, setPage] = useState(1)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const path = '/posts/' + id + '/comments'
  const list = useResource<{ comments: Comment[]; hasMore: boolean }>(path + '?page=' + page)
  async function send(event: FormEvent) {
    event.preventDefault()
    setBusy(true); setError('')
    try {
      await api(path, { method: 'POST', body: JSON.stringify({ content: text }) })
      setText(''); setPage(1); list.refresh()
    } catch (err) { setError(describe(err)) }
    finally { setBusy(false) }
  }
  return <>
    {user ? <form className="form-stack comment-form" onSubmit={send}><label>Your comment<textarea dir="auto" rows={2} required maxLength={1000} value={text} onChange={(event) => setText(event.target.value)} /></label>
      <button className="primary-button" disabled={busy || !text.trim()}>Post comment</button></form> :
      <SignInLink from={'/poems/' + id}>Sign in to comment</SignInLink>}
    <ErrorNote message={error || list.error} />
    {list.data?.comments.length === 0 && <p className="metadata comment-empty">No comments yet.</p>}
    <ul className="comment-list">{list.data?.comments.map((comment) => <li key={comment._id}>
      <Link to={'/writers/' + comment.user.username}>{comment.user.displayName}</Link>
      <time dateTime={comment.createdAt} className="metadata">{comment.createdAt.slice(0, 10)}</time>
      <p dir="auto">{comment.content}</p><ReportForm target={comment._id} type="comment" />
    </li>)}</ul>
    <Pagination page={page} hasMore={list.data?.hasMore} onPage={setPage} />
  </>
}

const forms = ['Poem', 'Shayari', 'Ghazal', 'Nazm', 'Kavita']
export function Write({ editing = false }: { editing?: boolean }) {
  const { id } = useParams()
  const { poem, pending, error } = usePoem(editing ? id : undefined)
  const { user } = useAccount()
  if (editing && pending) return <p role="status">Opening editor…</p>
  if (editing && (!poem || poem.username !== user?.username)) return <Empty title="You can edit your own poems"><ErrorNote message={error} /></Empty>
  return <Editor poem={poem} />
}

function Editor({ poem }: { poem?: Poem }) {
  const [clientRequestId] = useState(() => globalThis.crypto?.randomUUID?.())
  const navigate = useNavigate()
  const { user } = useAccount()
  const [title, setTitle] = useState(poem?.draftTitle ?? '')
  const [content, setContent] = useState(poem?.text ?? '')
  const [lang, setLang] = useState<Language>(poem?.lang ?? 'en')
  const [form, setForm] = useState(poem?.form ?? 'Poem')
  const [topic, setTopic] = useState<Topic>(poem?.topic ?? 'Zindagi')
  const [translations, setTranslations] = useState<Translations>(poem?.translations ?? {})
  const [postcard, setPostcard] = useState(poem?.postcard ?? false)
  const [original, setOriginal] = useState(Boolean(poem))
  const [preview, setPreview] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function publish(event: FormEvent) {
    event.preventDefault()
    setBusy(true); setError('')
    try {
      const result = await api<{ id: string }>(poem ? '/posts/' + poem.id : '/posts', {
        method: poem ? 'PATCH' : 'POST',
        body: JSON.stringify({ title, content, lang, form, topic, postcard, original, translations: lang === 'ur' ? translations : {}, clientRequestId: poem ? undefined : clientRequestId }),
      })
      navigate('/poems/' + (poem?.id ?? result.id))
    } catch (err) { setError(describe(err)) }
    finally { setBusy(false) }
  }
  return <><Heading title={poem ? 'Edit your poem' : 'A blank page'} subtitle="Give the words somewhere to go." />
    <form className="panel form-stack editor" onSubmit={publish}>
      <label>Title <small>(optional)</small><input value={title} maxLength={120} dir="auto" onChange={(event) => setTitle(event.target.value)} /></label>
      <div className="form-grid">
        <label>Language<select value={lang} onChange={(event) => setLang(event.target.value as Language)}>
          {Object.entries(languages).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
        </select></label>
        <label>Form<select value={form} onChange={(event) => setForm(event.target.value)}>{forms.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Feeling<select value={topic} onChange={(event) => setTopic(event.target.value as Topic)}>{topics.map((item) => <option key={item}>{item}</option>)}</select></label>
      </div>
      <label>Your writing<textarea lang={lang} dir={lang === 'ur' ? 'rtl' : 'ltr'} rows={9} required maxLength={6000} value={content} onChange={(event) => setContent(event.target.value)} /></label>
      {lang === 'ur' && <details className="translation-editor">
        <summary>Add Hindi or English translation</summary>
        <label>Hindi translation <small>(optional)</small><textarea lang="hi" rows={4} maxLength={6000} value={translations.hi ?? ''} onChange={(event) => setTranslations({ ...translations, hi: event.target.value })} /></label>
        <label>English translation <small>(optional)</small><textarea lang="en" rows={4} maxLength={6000} value={translations.en ?? ''} onChange={(event) => setTranslations({ ...translations, en: event.target.value })} /></label>
      </details>}
      <label className="checkbox-label"><input type="checkbox" required checked={original} onChange={(event) => setOriginal(event.target.checked)} /><span>I wrote this and allow Ankahe to display it publicly.</span></label>
      <label className="checkbox-label"><input type="checkbox" checked={postcard} onChange={(event) => setPostcard(event.target.checked)} /><span>Allow readers to share lines from this poem in Postcard Studio.</span></label>
      <ErrorNote message={error} />
      <div className="inline-actions"><button className="secondary-button" type="button" aria-expanded={preview} onClick={() => setPreview(!preview)}>{preview ? 'Hide preview' : 'Preview'}</button>
        <button className="primary-button" disabled={busy || !content.trim() || !original}>{poem ? 'Save changes' : 'Publish poem'}</button></div>
    </form>
    {preview && <article className="poem-card poem-detail" aria-label="Writing preview">
      <p className="eyebrow preview-label">Preview · {user?.displayName}</p>
      <PoemBody poem={{ id: 'preview', title: title || 'Untitled poem', text: content, author: user?.displayName ?? '', lang, form, topic, rights: 'original' }} />
    </article>}
  </>
}
