import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PoemCard, ShareLink } from '../components/Poetry'
import { ReportForm } from '../components/ReportForm'
import { Avatar, Empty, ErrorNote, Heading } from '../components/UI'
import { poems } from '../data/poetry'
import { api, describe, toPoem } from '../lib/api'
import type { PageData, Reader } from '../lib/api'
import { useAccount, useResource } from '../lib/state'
import { Pagination } from './Discovery'

export function Library() {
  const [page, setPage] = useState(1)
  const library = useResource<PageData & { ids: string[] }>('/library?page=' + page)
  const all = library.data?.ids.flatMap((id) => {
    const demo = poems.find((poem) => poem.id === id)
    const published = library.data?.posts.find((post) => post._id === id)
    return demo ? [demo] : published ? [toPoem(published)] : []
  }) ?? []
  return <><Heading title="Your Library" subtitle="The lines you want to return to." /><ErrorNote message={library.error} />
    {library.pending ? <p role="status">Opening your library…</p> : all.length ?
      all.map((poem) => <PoemCard key={poem.id} poem={poem} onChange={library.refresh} />) :
      <Empty title="Nothing saved here yet"><Link to="/explore">Find a poem</Link></Empty>}
    <Pagination page={page} hasMore={library.data?.hasMore} onPage={setPage} />
  </>
}

export function Profile() {
  const { username } = useParams()
  const { user } = useAccount()
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [peoplePage, setPeoplePage] = useState(1)
  const [kind, setKind] = useState<'followers' | 'following' | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const path = '/writers/' + username
  const key = '/users/' + encodeURIComponent(username ?? '')
  const profile = useResource<{ user: Reader; followers: number; following: number; followed: boolean }>(key)
  const posts = useResource<PageData>(profile.data ? '/posts?author=' + encodeURIComponent(username ?? '') + '&page=' + page : null)
  const connections = useResource<{ users: Reader[]; hasMore: boolean }>(kind ? key + '/connections/' + kind + '?page=' + peoplePage : null)
  if (profile.pending) return <p role="status">Opening profile…</p>
  if (!profile.data) return <Empty title="Profile unavailable"><ErrorNote message={profile.error} /><Link to="/explore">Find a writer</Link></Empty>
  const data = profile.data
  const own = data.user.id === user?.id
  async function follow() {
    if (!user) return navigate('/login', { state: { from: path } })
    setBusy(true)
    setError('')
    try {
      await api(key + '/follow', { method: data.followed ? 'DELETE' : 'PUT' })
      profile.refresh()
      connections.refresh()
    } catch (err) { setError(describe(err)) }
    finally { setBusy(false) }
  }
  return <>
    <article className="panel profile-panel">
      <Avatar src={data.user.avatar} size={86} />
      <Heading title={data.user.displayName} subtitle={'@' + data.user.username} eyebrow="Writer’s journal" />
      {data.user.biography && <p className="biography">{data.user.biography}</p>}
      <div className="inline-actions">
        {(['followers', 'following'] as const).map((item) => <button key={item} type="button" className="text-button" aria-pressed={kind === item} onClick={() => { setKind(kind === item ? null : item); setPeoplePage(1) }}>{data[item]} {item}</button>)}
      </div>
      <div className="inline-actions">
        {own ? <Link className="primary-button" to="/settings">Edit profile</Link> :
          <button type="button" className="primary-button" disabled={busy} onClick={() => void follow()}>{data.followed ? 'Unfollow' : 'Follow'}</button>}
        <ShareLink path={path} label="Share profile" />
      </div>
      {!own && <ReportForm type="user" target={data.user.id} />}
      <ErrorNote message={error} />
    </article>
    {kind && <section className="panel"><h2>{kind === 'followers' ? 'Followers' : 'Following'}</h2><ErrorNote message={connections.error} />
      <ul className="writer-list">{connections.data?.users.map((writer) => <li key={writer.id}><Link to={'/writers/' + writer.username}>{writer.displayName} <small>@{writer.username}</small></Link></li>)}</ul>
      {connections.data?.users.length === 0 && <p>No readers here yet.</p>}
      <Pagination page={peoplePage} hasMore={connections.data?.hasMore} onPage={setPeoplePage} />
    </section>}
    <section><h2 className="section-title">Published writing</h2>
      <ErrorNote message={posts.error} />
      {posts.data?.posts.length === 0 && <p>No poems published yet.</p>}
      {posts.data?.posts.map((post) => <PoemCard key={post._id} poem={toPoem(post)} />)}
      <Pagination page={page} hasMore={posts.data?.hasMore} onPage={setPage} />
    </section>
  </>
}

type Report = { _id: string; type: 'user' | 'comment' | 'post'; reason: string; detail: string; target: string }
export function Moderation() {
  const { user } = useAccount()
  const [page, setPage] = useState(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const resource = useResource<{ reports: Report[]; hasMore: boolean }>(user?.role === 'moderator' ? '/moderation?page=' + page : null)
  if (user?.role !== 'moderator') return <Empty title="Moderator access required" />
  async function act(id: string, action: string) {
    setBusy(true); setError('')
    try { await api('/moderation/' + id, { method: 'PATCH', body: JSON.stringify({ action }) }); resource.refresh() }
    catch (err) { setError(describe(err)) }
    finally { setBusy(false) }
  }
  return <><Heading title="Content reports" /><ErrorNote message={error || resource.error} />
    {resource.data?.reports.length === 0 && <Empty title="No open reports" />}
    {resource.data?.reports.map((report) => <article key={report._id} className="panel">
      <h2>{report.reason} · {report.type}</h2><p>{report.detail}</p><p className="metadata">Item {report.target}</p>
      <div className="inline-actions">
        {report.type === 'post' && <Link to={'/poems/' + report.target}>View poem</Link>}
        <button className="secondary-button" disabled={busy} onClick={() => void act(report._id, 'resolve')}>Resolve</button>
        {report.type === 'user' ? <button className="secondary-button" disabled={busy} onClick={() => void act(report._id, 'suspend')}>Suspend account</button> :
          /^[a-f\d]{24}$/.test(report.target) && <button className="secondary-button" disabled={busy} onClick={() => void act(report._id, 'hide')}>Hide content</button>}
      </div>
    </article>)}
    <Pagination page={page} hasMore={resource.data?.hasMore} onPage={setPage} />
  </>
}
