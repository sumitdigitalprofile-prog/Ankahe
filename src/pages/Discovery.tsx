import { useState } from 'react'
import type { FormEvent } from 'react'
import { Search } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { FeaturedPoem, Ornament, PoemCard } from '../components/Poetry'
import { Empty, ErrorNote, Heading, SignInLink } from '../components/UI'
import { poetPath, poets } from '../data/poets'
import { filterPoems, poems, topics } from '../data/poetry'
import type { Topic } from '../data/poetry'
import { toPoem } from '../lib/api'
import type { PageData, Reader } from '../lib/api'
import { useAccount, useResource } from '../lib/state'

export function SearchForm({ initial = '', topic }: { initial?: string; topic?: Topic }) {
  const [text, setText] = useState(initial)
  const navigate = useNavigate()
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (text.trim()) params.set('q', text.trim())
    if (topic) params.set('topic', topic)
    navigate('/explore' + (params.size ? '?' + params : ''))
  }
  return <form className="search-field" role="search" onSubmit={submit}>
    <input aria-label="Search poems or writers" type="search" placeholder="Search poetry or writers" maxLength={120} value={text} onChange={(event) => setText(event.target.value)} />
    <button type="submit" aria-label="Search"><Search size={17} strokeWidth={1.65} aria-hidden="true" /></button>
  </form>
}

export function Pagination({ page, hasMore, onPage }: { page: number; hasMore?: boolean; onPage: (page: number) => void }) {
  if (page === 1 && !hasMore) return null
  function change(value: number) {
    onPage(value)
    document.getElementById('reading-room')?.scrollIntoView()
  }
  return <nav className="pagination" aria-label="Pages">
    <button type="button" className="secondary-button" disabled={page === 1} onClick={() => change(page - 1)}>Previous</button>
    <span>Page {page}</span>
    <button type="button" className="secondary-button" disabled={!hasMore} onClick={() => change(page + 1)}>Next</button>
  </nav>
}

type Feed = 'for-you' | 'following' | 'classics'
const tabs: { id: Feed; label: string }[] = [
  { id: 'for-you', label: 'For You' },
  { id: 'following', label: 'Following' },
  { id: 'classics', label: 'Classics' },
]

export function Home() {
  const [feed, setFeed] = useState<Feed>('for-you')
  const [page, setPage] = useState(1)
  const { user, connected, pending } = useAccount()
  const resource = useResource<PageData>(connected && feed !== 'classics' && (feed !== 'following' || user) ? '/posts?feed=' + feed + '&page=' + page : null)
  const community = resource.data?.posts.map(toPoem) ?? []
  const curated = page === 1 && feed !== 'following' ? filterPoems('', null, feed === 'classics') : []
  const all = feed === 'for-you' && page === 1 && !community.length ? [curated[1], curated[0], ...curated.slice(2)] : [...community, ...curated]
  return <>
    <header className="reading-header">
      <div><p className="eyebrow reading-eyebrow"><Ornament /> Ankahe literary journal</p><h1>The Reading Room</h1><p>Words that deserve to be heard.</p></div>
      <SearchForm />
    </header>
    {feed === 'for-you' && page === 1 && <FeaturedPoem poem={poems[0]} />}
    <section className="feed" aria-label="Poetry feed">
      <div className="feed-toolbar" role="group" aria-label="Choose a feed">
        {tabs.map((tab) => <button key={tab.id} type="button" aria-pressed={feed === tab.id} onClick={() => { setFeed(tab.id); setPage(1) }}>{tab.label}</button>)}
      </div>
      <ErrorNote message={resource.error} />
      {feed !== 'classics' && (pending || resource.pending) ? <p className="empty-state feed-loading" role="status">Opening the feed…</p> :
        feed === 'following' && !user ? <Empty title="Following"><p>Sign in to read poems from the writers you follow.</p><SignInLink from="/" /></Empty> :
        all.length > 0 ? all.map((poem) => <PoemCard key={poem.id} poem={poem} />) :
        <Empty title="A quiet shelf"><p>Find writers to follow in <Link to="/explore">Explore</Link>.</p></Empty>}
      <Pagination page={page} hasMore={resource.data?.hasMore} onPage={setPage} />
    </section>
    <div className="feed-end"><Ornament /></div>
  </>
}

export function Explore() {
  const [params, setParams] = useSearchParams()
  const { connected } = useAccount()
  const query = (params.get('q') ?? '').slice(0, 120)
  const topic = topics.find((item) => item === params.get('topic'))
  const page = Math.min(200, Math.max(1, Number.parseInt(params.get('page') ?? '1', 10) || 1))
  const apiParams = new URLSearchParams({ q: query, page: String(page) })
  if (topic) apiParams.set('topic', topic)
  const result = useResource<PageData>(connected ? '/posts?' + apiParams : null)
  const writers = useResource<{ users: Reader[]; hasMore: boolean }>(connected && query.trim() ? '/users?q=' + encodeURIComponent(query) + '&page=' + page : null)
  const filtered = page === 1 ? filterPoems(query, topic ?? null, false) : []
  const all = [...(result.data?.posts.map(toPoem) ?? []), ...filtered]
  const poetQuery = query.trim().toLocaleLowerCase()
  const matchingPoets = page === 1 && !topic && poetQuery
    ? poets.filter((poet) => poet.name.toLocaleLowerCase().includes(poetQuery))
    : []
  return <>
    <Heading title="Explore" subtitle="Find a line that stays with you." />
    <SearchForm key={query + topic} initial={query} topic={topic} />
    <div className="topic-list explore-topics" aria-label="Filter by feeling">
      <Link className="topic" aria-current={!topic ? 'true' : undefined} to={query ? '/explore?q=' + encodeURIComponent(query) : '/explore'}>All</Link>
      {topics.map((item) => <Link key={item} className="topic" aria-current={topic === item ? 'true' : undefined} to={'/explore?' + new URLSearchParams({ topic: item, ...(query ? { q: query } : {}) })}>{item}</Link>)}
    </div>
    <ErrorNote message={result.error || writers.error} />
    {matchingPoets.length > 0 && <section className="panel" aria-labelledby="matching-poets"><h2 id="matching-poets">Virasat poets</h2><ul className="writer-list">
      {matchingPoets.map((poet) => <li key={poet.name}><Link to={poetPath(poet.name)}>{poet.name} <small>{poet.theme ?? poet.tradition}</small></Link></li>)}
    </ul></section>}
    {!!writers.data?.users.length && <section className="panel"><h2>Writers</h2><ul className="writer-list">{writers.data.users.map((writer) => <li key={writer.id}><Link to={'/writers/' + writer.username}>{writer.displayName} <small>@{writer.username}</small></Link></li>)}</ul></section>}
    {all.length > 0 ? all.map((poem) => <PoemCard key={poem.id} poem={poem} />) :
      result.pending ? <p role="status">Searching…</p> :
      !matchingPoets.length && !writers.data?.users.length && <Empty title="No matching poems"><p>Try another line, author, or feeling.</p><Link className="secondary-button" to="/explore">Clear filters</Link></Empty>}
    <Pagination page={page} hasMore={result.data?.hasMore || writers.data?.hasMore} onPage={(next) => {
      const updated = new URLSearchParams(params)
      updated.set('page', String(next))
      setParams(updated)
    }} />
  </>
}
