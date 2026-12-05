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

const art = import.meta.env.BASE_URL + 'art/'
const ghalib = art + 'ghalib.webp'
const tagore = art + 'tagore.webp'
const ghalibSource = 'https://www.rekhta.org/ghazals/dil-e-naadaan-tujhe-huaa-kyaa-hai-mirza-ghalib-ghazals?lang=ur'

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
  {
    id: 'hazaaron-khwaahishen',
    title: 'ہزاروں خواہشیں ایسی',
    text: 'ہزاروں خواہشیں ایسی کہ ہر خواہش پہ دم نکلے\nبہت نکلے مرے ارمان لیکن پھر بھی کم نکلے',
    translations: {
      hi: 'हज़ारों ख़्वाहिशें ऐसी कि हर एक पर दम निकल जाए।\nकितने अरमान पूरे हुए, मगर फिर भी कम लगे।',
      en: 'A thousand desires, each enough to take my last breath.\nSo many came true, yet even those were too few.',
    },
    author: 'Mirza Ghalib', lang: 'ur', form: 'Ghazal excerpt', topic: 'Khwaab', rights: 'public-domain', portrait: ghalib,
    source: { label: 'Complete ghazal · Rekhta', url: 'https://www.rekhta.org/ghazals/hazaaron-khvaahishen-aisii-ki-har-khvaahish-pe-dam-nikle-mirza-ghalib-ghazals?lang=ur' },
  },
  {
    id: 'koi-ummeed-bar-nahin-aati',
    title: 'کوئی امید بر نہیں آتی',
    text: 'کوئی امید بر نہیں آتی\nکوئی صورت نظر نہیں آتی\n\nموت کا ایک دن معین ہے\nنیند کیوں رات بھر نہیں آتی',
    translations: {
      hi: 'कोई उम्मीद पूरी नहीं होती।\nकोई रास्ता नज़र नहीं आता।\n\nमौत का एक दिन तय है।\nफिर रात भर नींद क्यों नहीं आती?',
      en: 'No hope comes to anything.\nI cannot see a way through.\n\nThe day of death is already fixed.\nWhy, then, can I not sleep all night?',
    },
    author: 'Mirza Ghalib', lang: 'ur', form: 'Ghazal excerpt', topic: 'Tanhaai', rights: 'public-domain', portrait: ghalib,
    source: { label: 'Complete ghazal · Rekhta', url: 'https://www.rekhta.org/ghazals/koii-ummiid-bar-nahiin-aatii-mirza-ghalib-ghazals?lang=ur' },
  },
  {
    id: 'aah-ko-chahiye',
    title: 'آہ کو چاہیے اک عمر',
    text: 'آہ کو چاہیے اک عمر اثر ہوتے تک\nکون جیتا ہے تری زلف کے سر ہوتے تک',
    translations: {
      hi: 'एक आह को असर करने में एक उम्र लगती है।\nतेरी ज़ुल्फ़ का सिरा पाने तक कौन जीता है?',
      en: 'A sigh takes a lifetime to have its effect.\nWho lives long enough to reach the end of your tangled hair?',
    },
    author: 'Mirza Ghalib', lang: 'ur', form: 'Ghazal excerpt', topic: 'Ishq', rights: 'public-domain', portrait: ghalib,
    source: { label: 'Complete ghazal · Rekhta', url: 'https://www.rekhta.org/ghazals/aah-ko-chaahiye-ik-umr-asar-hote-tak-mirza-ghalib-ghazals?lang=ur' },
  },
  {
    id: 'ye-na-thi-hamari-qismat',
    title: 'یہ نہ تھی ہماری قسمت',
    text: 'یہ نہ تھی ہماری قسمت کہ وصال یار ہوتا\nاگر اور جیتے رہتے یہی انتظار ہوتا',
    translations: {
      hi: 'महबूब से मिलना हमारी क़िस्मत में नहीं था।\nकुछ और जीते, तो यही इंतज़ार रहता।',
      en: 'It was never my fate to be with my beloved.\nHad I lived longer, I would still be waiting.',
    },
    author: 'Mirza Ghalib', lang: 'ur', form: 'Ghazal excerpt', topic: 'Mohabbat', rights: 'public-domain', portrait: ghalib,
    source: { label: 'Complete ghazal · Rekhta', url: 'https://www.rekhta.org/ghazals/ye-na-thii-hamaarii-qismat-ki-visaal-e-yaar-hotaa-mirza-ghalib-ghazals?lang=ur' },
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
