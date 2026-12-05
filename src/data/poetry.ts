export const topics = ['Ishq', 'Mohabbat', 'Dard', 'Tanhaai', 'Sukoon', 'Zindagi', 'Yaadein', 'Dosti', 'Umeed', 'Khwaab'] as const
export type Topic = typeof topics[number]
export type Language = 'en' | 'hi' | 'ur' | 'hinglish'
export type Translations = Partial<Record<'hi' | 'en', string>>

export interface Poem {
  id: string
  title: string
  text: string
  author: string
  lang: Language
  form: string
  topic: Topic
  rights: 'original' | 'public-domain'
  source?: { label: string; url: string }
  portrait?: string
  username?: string
  postcard?: boolean
  draftTitle?: string
  translations?: Translations
  date?: string
}

export interface Poet {
  name: string
  years: string
  tradition: string
  portrait?: string
  source: string
}

const art = import.meta.env.BASE_URL + 'art/'
const ghalib = art + 'ghalib.webp'
const tagore = art + 'tagore.webp'
const ghalibSource = 'https://www.rekhta.org/ghazals/dil-e-naadaan-tujhe-huaa-kyaa-hai-mirza-ghalib-ghazals?lang=ur'

export const poets: Poet[] = [
  { name: 'Mirza Ghalib', years: '1797–1869', tradition: 'Urdu & Persian ghazal', portrait: ghalib, source: 'https://www.rekhta.org/poets/mirza-ghalib' },
  { name: 'Rabindranath Tagore', years: '1861–1941', tradition: 'Bengali poetry', portrait: tagore, source: 'https://www.nobelprize.org/prizes/literature/1913/tagore/facts/' },
  { name: 'Kabir', years: '15th century', tradition: 'Bhakti poetry', portrait: art + 'kabir.webp', source: 'https://www.gutenberg.org/ebooks/6519' },
  { name: 'Mir Taqi Mir', years: '1723–1810', tradition: 'Classical Urdu ghazal', source: 'https://www.rekhta.org/poets/meer-taqi-meer' },
  { name: 'Allama Iqbal', years: '1877–1938', tradition: 'Urdu & Persian poetry', source: 'https://www.rekhta.org/authors/allama-iqbal/' },
  { name: 'Gulzar', years: 'Born 1934', tradition: 'Nazm, ghazal & lyric', source: 'https://www.rekhta.org/poets/gulzar' },
  { name: 'Jaun Elia', years: '1931–2002', tradition: 'Modern Urdu ghazal', source: 'https://www.rekhta.org/poets/jaun-eliya' },
  { name: 'Faiz Ahmed Faiz', years: '1911–1984', tradition: 'Urdu nazm & ghazal', source: 'https://www.rekhta.org/poets/faiz-ahmad-faiz' },
  { name: 'Rahat Indori', years: '1950–2020', tradition: 'Urdu ghazal & lyric', source: 'https://www.rekhta.org/poets/rahat-indori' },
]

export const poems: Poem[] = [
  {
    id: 'the-unsent-letter',
    title: 'The unsent letter',
    text: 'I left your name in the fold of a letter,\nwhere the paper would keep it warm.\n\nBy morning the rain had found the window.\nI let it finish what I could not say.',
    author: 'Ankahe Editorial', lang: 'en', form: 'Poem', topic: 'Yaadein', rights: 'original',
  },
  {
    id: 'dil-e-nadaan',
    title: 'دل ناداں تجھے ہوا کیا ہے',
    text: 'دل ناداں تجھے ہوا کیا ہے\nآخر اس درد کی دوا کیا ہے\n\nہم ہیں مشتاق اور وہ بیزار\nیا الٰہی یہ ماجرا کیا ہے',
    translations: {
      hi: 'ऐ नादान दिल, तुझे क्या हुआ है?\nआख़िर इस दर्द की दवा क्या है?\n\nहम मिलने को बेचैन हैं, और उन्हें हमारी चाह नहीं।\nऐ ख़ुदा, यह कैसा माजरा है?',
      en: 'Naive heart, what has happened to you?\nWhat remedy is there for this pain?\n\nI long for them, while they want nothing of me.\nDear God, what am I to make of this?',
    },
    author: 'Mirza Ghalib', lang: 'ur', form: 'Ghazal excerpt', topic: 'Dard', rights: 'public-domain',
    portrait: ghalib, source: { label: 'Dīvān-e Ghālib · Rekhta', url: ghalibSource },
  },
  {
    id: 'khidki-par-shaam',
    title: 'खिड़की पर शाम',
    text: 'खिड़की पर शाम ने चुपके से\nधूप की आख़िरी सिलवट रख दी।\n\nमैंने किताब बंद की,\nऔर कमरे को थोड़ा और सुन लिया।',
    author: 'Ankahe Editorial', lang: 'hi', form: 'Kavita', topic: 'Sukoon', rights: 'original',
  },
  {
    id: 'gitanjali-35',
    title: 'Where the mind is without fear',
    text: 'Where the mind is without fear and the head is held high;\nWhere knowledge is free;',
    author: 'Rabindranath Tagore', lang: 'en', form: 'Poem excerpt', topic: 'Umeed', rights: 'public-domain',
    date: '1912', portrait: tagore, source: { label: 'Gitanjali 35 · Wikisource', url: 'https://en.wikisource.org/wiki/Gitanjali/35' },
  },
  {
    id: 'a-place-at-the-table',
    title: 'A place at the table',
    text: 'You never asked how long I’d stay.\nYou moved the sugar bowl\nand gave my cup a place.',
    author: 'Ankahe Editorial', lang: 'en', form: 'Poem', topic: 'Dosti', rights: 'original',
  },
]

export const languages: Record<Language, string> = { en: 'English', hi: 'Hindi', ur: 'Urdu', hinglish: 'Hinglish' }

export function filterPoems(query: string, topic: Topic | null, classics: boolean) {
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
  return poems.filter((poem) => {
    const searchable = [poem.title, poem.text, poem.author, poem.topic, poem.form, poem.translations?.hi, poem.translations?.en, languages[poem.lang]].join(' ').toLocaleLowerCase()
    return (!topic || poem.topic === topic) &&
      (!classics || poem.rights === 'public-domain') &&
      terms.every((term) => searchable.includes(term))
  })
}
