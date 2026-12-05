import { Avatar } from './UI'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { poets, topics } from '../data/poetry'
import type { Topic } from '../data/poetry'

export function poetPath(name: string) {
  return '/virasat/' + name.toLowerCase().replaceAll(' ', '-')
}

export function ReadingRail({ activeTopic }: { activeTopic: Topic | null }) {
  return (
    <aside className="reading-rail" aria-label="Literary discovery">
      <section className="poets-section" id="virasat" tabIndex={-1} aria-labelledby="virasat-title">
        <p className="eyebrow">The literary archive</p>
        <h2 id="virasat-title"><Link to="/virasat">Virasat</Link> <span lang="hi">विरासत</span></h2>
        <p className="section-description">Meet the poets. Read their work.</p>
        <ul className="poets-list">
          {poets.slice(0, 3).map((poet) => (
            <li key={poet.name}>
              <Link className="poet-link" to={poetPath(poet.name)}>
                <Avatar src={poet.portrait} size={46} />
                <span><strong>{poet.name}</strong><small>{poet.years} · {poet.tradition}</small></span>
                <ArrowUpRight aria-hidden="true" size={15} strokeWidth={1.6} />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="topics-section" aria-labelledby="topics-title">
        <h2 id="topics-title">Browse by feeling</h2>
        <div className="topic-list">
          {topics.map((topic) => <Link key={topic} className="topic" aria-current={activeTopic === topic ? 'true' : undefined} to={activeTopic === topic ? '/explore' : '/explore?topic=' + topic}>{topic}</Link>)}
        </div>
      </section>
    </aside>
  )
}
