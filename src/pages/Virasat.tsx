import { ArrowUpRight } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { poetPath } from '../components/ReadingRail'
import { PoemCard } from '../components/Poetry'
import { Avatar, Empty, Heading } from '../components/UI'
import { poets, poems } from '../data/poetry'

const profiles: Record<string, { biography: string; books: string[] }> = {
  'Mir Taqi Mir': {
    biography: 'Mir was a central figure in the development of the Urdu ghazal. His work was shaped by the literary worlds of eighteenth-century Delhi and Lucknow, and he also wrote a Persian autobiography.',
    books: ['Kulliyāt-e Mīr'],
  },
  'Allama Iqbal': {
    biography: 'Iqbal wrote poetry in Urdu and Persian. His work draws on philosophy, faith, and history, often asking how people and communities can shape their own futures.',
    books: ['Bāng-e Darā', 'Asrār-e Khudī'],
  },
  Gulzar: {
    biography: 'Gulzar works across poetry, prose, lyric writing, screenwriting, and film direction. His published Urdu poetry includes nazms, ghazals, and short three-line poems.',
    books: ['Triveni'],
  },
  'Jaun Elia': {
    biography: 'Born in Amroha and later based in Karachi, Jaun Elia developed an unmistakably conversational Urdu voice. His ghazals and nazms often move between skepticism, intimacy, and grief.',
    books: ['Shayad', 'Yaani'],
  },
  'Faiz Ahmed Faiz': {
    biography: 'Faiz used the forms of Urdu love poetry to write about both personal longing and collective life. His work was shaped by his involvement with the Progressive Writers’ movement and by years spent in prison and exile.',
    books: ['Naqsh-e Faryādī', 'Dast-e Sabā'],
  },
  'Rahat Indori': {
    biography: 'A poet and film lyricist from Indore, Rahat Indori brought his ghazals to large audiences through live mushairas. The force and timing of his recitation became part of his public literary identity.',
    books: [],
  },
  'Mirza Ghalib': {
    biography: 'Writing in Urdu and Persian during the final decades of Mughal Delhi, Ghalib stretched the ghazal to hold wit, doubt, longing, and philosophical inquiry. His letters are also a landmark of Urdu prose.',
    books: ['Dīvān-e Ghālib'],
  },
  'Rabindranath Tagore': {
    biography: 'A Bengali poet, composer, and educator, Tagore wrote across lyric poetry, fiction, and drama. He received the 1913 Nobel Prize in Literature and translated the poems in the English Gitanjali himself.',
    books: ['Gitanjali (Song Offerings)', 'The Gardener'],
  },
  Kabir: {
    biography: 'Kabir’s verses circulate through oral and written traditions in northern India. They speak in everyday images drawn from weaving, work, and household life, and ask readers to examine the distance between ritual and experience.',
    books: ['Songs of Kabir, translated by Rabindranath Tagore'],
  },
}
export function Virasat() {
  return <><Heading title="Virasat" subtitle="The poets whose words found their way to us." eyebrow="The literary archive" />
    <div className="archive-list">{poets.map((poet) => <Link className="archive-link panel" to={poetPath(poet.name)} key={poet.name}>
      <Avatar src={poet.portrait} size={88} />
      <div><h2>{poet.name}</h2><p>{poet.years} · {poet.tradition}</p></div>
    </Link>)}</div></>
}

export function PoetProfile() {
  const { slug } = useParams()
  const poet = poets.find((entry) => poetPath(entry.name) === '/virasat/' + slug)
  if (!poet) return <Empty title="Poet not found"><Link to="/virasat">Return to Virasat</Link></Empty>
  const profile = profiles[poet.name]
  const works = poems.filter((poem) => poem.author === poet.name)
  return <>
    <article className="panel heritage-profile">
      <Avatar src={poet.portrait} size={106} />
      <Heading title={poet.name} subtitle={poet.years + ' · ' + poet.tradition} eyebrow="Curated literary profile" />
      <p>{profile.biography}</p>
      {profile.books.length > 0 && <h2>Selected reading</h2>}
      <ul>{profile.books.map((book) => <li key={book}>{book}</li>)}</ul>
      <a className="text-button" href={poet.source} target="_blank" rel="noreferrer">Visit source <ArrowUpRight size={16} aria-hidden="true" /></a>
    </article>
    {works.map((poem) => <PoemCard poem={poem} key={poem.id} />)}
  </>
}
