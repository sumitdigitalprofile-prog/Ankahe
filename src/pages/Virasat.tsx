import { ArrowUpRight } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { PoemCard } from '../components/Poetry'
import { Avatar, Empty, Heading } from '../components/UI'
import { featuredPoets, otherPoets, poetPath, poets } from '../data/poets'
import type { Poet } from '../data/poets'
import { poems } from '../data/poetry'

function ArchiveList({ entries }: { entries: Poet[] }) {
  return <ul className="archive-list">{entries.map((poet) => (
    <li key={poet.name}>
      <Link className="archive-link panel" to={poetPath(poet.name)}>
        <Avatar src={poet.portrait} size={64} />
        <div><h3>{poet.name}</h3><p>{poet.theme ?? [poet.years, poet.tradition].filter(Boolean).join(' · ')}</p></div>
      </Link>
    </li>
  ))}</ul>
}

export function Virasat() {
  const art = import.meta.env.BASE_URL + 'art/'
  return <>
    <header className="archive-header">
      <p className="eyebrow">The literary archive</p>
      <h1>
        <span className="sr-only">Virasat</span>
        <img className="virasat-logo" src={art + 'virasat.webp'} srcSet={art + 'virasat-small.webp 450w, ' + art + 'virasat.webp 920w'} sizes="(max-width: 480px) 91vw, 440px" width={920} height={613} alt="" fetchPriority="high" />
      </h1>
      <p className="archive-subtitle">The poets whose words found their way to us.</p>
    </header>
    <section aria-labelledby="featured-poets"><h2 className="section-title" id="featured-poets">Featured poets</h2><ArchiveList entries={featuredPoets} /></section>
    <section aria-labelledby="more-poets"><h2 className="section-title" id="more-poets">More poets</h2><ArchiveList entries={otherPoets} /></section>
  </>
}

export function PoetProfile() {
  const { slug } = useParams()
  const poet = poets.find((entry) => poetPath(entry.name) === '/virasat/' + slug)
  if (!poet) return <Empty title="Poet not found"><Link to="/virasat">Return to Virasat</Link></Empty>
  const works = poems.filter((poem) => poem.author === poet.name)
  return <>
    <article className="panel heritage-profile">
      <Avatar src={poet.portrait} size={106} />
      <Heading title={poet.name} subtitle={[poet.years, poet.tradition].filter(Boolean).join(' · ')} eyebrow="Curated literary profile" />
      {poet.theme && <p className="poet-theme">{poet.theme}</p>}
      <p>{poet.biography}</p>
      {poet.books.length > 0 && <><h2>Books</h2><ul>{poet.books.map((book) => <li key={book}>{book}</li>)}</ul></>}
      <a className="text-button" href={poet.source} target="_blank" rel="noreferrer">Explore the full catalogue <ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a>
    </article>
    {poet.readings?.length ? <section className="panel" aria-labelledby="selected-reading">
      <h2 id="selected-reading">Poems to start with</h2>
      <ul className="poet-reading-list">
        {poet.readings.map((reading) => <li key={reading.url}>
          <a href={reading.url} className="reading-link" target="_blank" rel="noreferrer">{reading.title}<ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only"> on Rekhta (opens in a new tab)</span></a>
        </li>)}
      </ul>
    </section> : null}
    {works.length > 0 && <section aria-labelledby="poems-on-ankahe">
      <h2 className="section-title" id="poems-on-ankahe">Read on Ankahe</h2>
      {works.map((poem) => <PoemCard poem={poem} key={poem.id} />)}
    </section>}
  </>
}
