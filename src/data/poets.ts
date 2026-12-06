interface Reading { title: string; url: string }

export interface Poet {
  name: string
  years: string
  tradition: string
  portrait?: string
  theme?: string
  biography: string
  source: string
  books: string[]
  readings?: Reading[]
}

const art = import.meta.env.BASE_URL + 'art/'

export const featuredPoets: Poet[] = [
  {
    name: "Jaun Elia", years: "1931–2002", tradition: "Modern Urdu ghazal",
    theme: "Unspoken emotions and loneliness",
    biography: "Born in Amroha and later based in Karachi, Jaun Elia wrote ghazals and nazms with a conversational voice that moved between skepticism, intimacy, and grief.",
    source: 'https://www.rekhta.org/poets/jaun-eliya', books: ["Shayad","Yaani"],
    readings: [
      { title: "Umr Guzregi Imtihan Mein Kya", url: "https://www.rekhta.org/ghazals/umr-guzregii-imtihaan-men-kyaa-jaun-eliya-ghazals" },
      { title: "Kitne Aish Se Rahte Honge", url: "https://www.rekhta.org/ghazals/kitne-aish-se-rahte-honge-kitne-itraate-honge-jaun-eliya-ghazals" },
      { title: "Tum Haqiqat Nahin Ho Hasrat Ho", url: "https://www.rekhta.org/ghazals/tum-haqiiqat-nahiin-ho-hasrat-ho-jaun-eliya-ghazals" },
      { title: "Darakht-e-Zard", url: "https://www.rekhta.org/nazms/darakht-e-zard-nahiin-maaluum-zaryuun-ab-tumhaarii-umr-kyaa-hogii-jaun-eliya-nazms" },
    ],
  },
  {
    name: "Mirza Ghalib", years: "1797–1869", tradition: "Urdu & Persian ghazal",
    theme: "Timeless love and philosophy",
    biography: "Ghalib wrote in Urdu and Persian during the final decades of Mughal Delhi. His ghazals make room for wit, doubt, longing, and philosophical inquiry.",
    source: 'https://www.rekhta.org/poets/mirza-ghalib', books: ["Dīvān-e Ghālib"],
    portrait: art + 'ghalib.webp',
  },
  {
    name: "Gulzar", years: "", tradition: "Nazm, ghazal & lyric",
    theme: "Memories and artistic metaphors",
    biography: "Gulzar writes poetry, prose, screenplays, and song lyrics. His published Urdu poetry includes nazms, ghazals, and short three-line poems.",
    source: 'https://www.rekhta.org/poets/gulzar', books: ["Triveni"],
    readings: [
      { title: "Din Kuchh Aise Guzarta Hai Koi", url: "https://www.rekhta.org/ghazals/din-kuchh-aise-guzaartaa-hai-koii-gulzar-ghazals" },
      { title: "Sham Se Aankh Mein Nami Si Hai", url: "https://www.rekhta.org/ghazals/shaam-se-aankh-men-namii-sii-hai-gulzar-ghazals" },
      { title: "Kitaben", url: "https://www.rekhta.org/nazms/kitaaben-kitaaben-jhaanktii-hain-band-almaarii-ke-shiishon-se-gulzar-nazms" },
      { title: "Diary", url: "https://www.rekhta.org/nazms/diary-gulzar-nazms" },
    ],
  },
  {
    name: "Ahmad Faraz", years: "1931–2008", tradition: "Urdu ghazal & nazm",
    theme: "Love and separation",
    biography: "Ahmad Faraz wrote Urdu ghazals of love and separation alongside poetry of dissent. His verse has been widely recited and set to music.",
    source: 'https://www.rekhta.org/poets/ahmad-faraz', books: [],
    readings: [
      { title: "Suna Hai Log Use Aankh Bhar Ke Dekhte Hain", url: "https://www.rekhta.org/ghazals/sunaa-hai-log-use-aankh-bhar-ke-dekhte-hain-ahmad-faraz-ghazals" },
      { title: "Ranjish Hi Sahi", url: "https://www.rekhta.org/ghazals/ranjish-hii-sahii-dil-hii-dukhaane-ke-liye-aa-ahmad-faraz-ghazals" },
      { title: "Ab Ke Hum Bichhde", url: "https://www.rekhta.org/ghazals/ab-ke-ham-bichhde-to-shaayad-kabhii-khvaabon-men-milen-ahmad-faraz-ghazals" },
      { title: "Is Se Pahle Ki Be-Wafa Ho Jaen", url: "https://www.rekhta.org/ghazals/is-se-pahle-ki-be-vafaa-ho-jaaen-ahmad-faraz-ghazals" },
    ],
  },
  {
    name: "Faiz Ahmed Faiz", years: "1911–1984", tradition: "Urdu nazm & ghazal",
    theme: "Love and revolution",
    biography: "Faiz used the forms of Urdu love poetry to speak of both personal longing and collective life. His work was shaped by the Progressive Writers’ movement, prison, and exile.",
    source: 'https://www.rekhta.org/poets/faiz-ahmad-faiz', books: ["Naqsh-e Faryādī","Dast-e Sabā"],
    readings: [
      { title: "Mujh Se Pahli Si Mohabbat", url: "https://www.rekhta.org/nazms/mujh-se-pahlii-sii-mohabbat-mirii-mahbuub-na-maang-mujh-se-pahlii-sii-mohabbat-mirii-mahbuub-na-maang-faiz-ahmad-faiz-nazms" },
      { title: "Hum Dekhenge", url: "https://www.rekhta.org/nazms/va-yabqaa-vajh-o-rabbik-hum-dekhenge-ham-dekhenge-faiz-ahmad-faiz-nazms" },
      { title: "Subh-e-Azadi", url: "https://www.rekhta.org/nazms/subh-e-aazaadii-august-47-ye-daag-daag-ujaalaa-ye-shab-gaziida-sahar-faiz-ahmad-faiz-nazms" },
    ],
  },
  {
    name: "Parveen Shakir", years: "1952–1994", tradition: "Urdu ghazal & nazm",
    theme: "Delicate romantic emotions",
    biography: "Parveen Shakir brought a woman’s first-person voice to Urdu romantic poetry. Her work includes both ghazals and free verse.",
    source: 'https://www.rekhta.org/poets/parveen-shakir', books: ["Khushbu"],
    readings: [
      { title: "Pura Dukh Aur Aadha Chand", url: "https://www.rekhta.org/ghazals/puuraa-dukh-aur-aadhaa-chaand-parveen-shakir-ghazals" },
      { title: "Zid", url: "https://www.rekhta.org/nazms/zid-parveen-shakir-nazms" },
    ],
  },
  {
    name: "Sahir Ludhianvi", years: "1921–1980", tradition: "Urdu poetry & film lyrics",
    theme: "Incomplete love",
    biography: "Sahir Ludhianvi was a progressive Urdu poet and film lyricist. His poems place private feeling beside questions of class, power, and injustice.",
    source: 'https://www.rekhta.org/poets/sahir-ludhianvi', books: ["Talkhiyan"],
    readings: [
      { title: "Kabhi Kabhi", url: "https://www.rekhta.org/nazms/kabhii-kabhii-kabhii-kabhii-mire-dil-men-khayaal-aataa-hai-sahir-ludhianvi-nazms" },
      { title: "Khub-Surat Mod", url: "https://www.rekhta.org/nazms/khuub-suurat-mod-chalo-ik-baar-phir-se-ajnabii-ban-jaaen-ham-donon-sahir-ludhianvi-nazms" },
      { title: "Taj Mahal", url: "https://www.rekhta.org/nazms/taaj-mahal-taaj-tere-liye-ik-mazhar-e-ulfat-hii-sahii-sahir-ludhianvi-nazms" },
      { title: "Main Pal Do Pal Ka Shair Hun", url: "https://www.rekhta.org/nazms/main-pal-do-pal-kaa-shaair-huun-main-pal-do-pal-kaa-shaair-huun-pal-do-pal-mirii-kahaanii-hai-sahir-ludhianvi-nazms" },
    ],
  },
  {
    name: "Amrita Pritam", years: "1919–2005", tradition: "Punjabi poetry & fiction",
    theme: "Longing and soulful connections",
    biography: "Amrita Pritam wrote poetry and fiction in Punjabi and Hindi. Her work gives voice to love, women’s lives, and the upheaval of Partition.",
    source: 'https://www.rekhta.org/poets/amrita-pritam', books: [],
    readings: [
      { title: "Mera Pata", url: "https://www.rekhta.org/translated-poems/meraa-pata-amrita-pritam-translated-poems" },
      { title: "Khali Jagah", url: "https://www.rekhta.org/translated-poems/khaalii-jagah-amrita-pritam-translated-poems" },
      { title: "Sarmaa", url: "https://www.rekhta.org/translated-poems/sarmaa-amrita-pritam-translated-poems" },
    ],
  },
  {
    name: "Nasir Kazmi", years: "1925–1972", tradition: "Modern Urdu ghazal",
    theme: "Silence and nostalgia",
    biography: "Nasir Kazmi helped shape the modern Urdu ghazal. His verse often returns to the places, sounds, and absences left behind by migration and Partition.",
    source: 'https://www.rekhta.org/poets/nasir-kazmi', books: ["Barg-e-Nai"],
    readings: [
      { title: "Niyyat-e-Shauq Bhar Na Jae Kahin", url: "https://www.rekhta.org/ghazals/niyyat-e-shauq-bhar-na-jaae-kahiin-nasir-kazmi-ghazals" },
      { title: "Dil Dhadakne Ka Sabab Yaad Aaya", url: "https://www.rekhta.org/ghazals/dil-dhadakne-kaa-sabab-yaad-aayaa-nasir-kazmi-ghazals" },
      { title: "Dil Mein Ek Lahr Si Uthi Hai Abhi", url: "https://www.rekhta.org/ghazals/dil-men-ik-lahr-sii-uthii-hai-abhii-nasir-kazmi-ghazals" },
      { title: "Nae Kapde Badal Kar Jaun Kahan", url: "https://www.rekhta.org/ghazals/nae-kapde-badal-kar-jaauun-kahaan-aur-baal-banaauun-kis-ke-liye-nasir-kazmi-ghazals" },
    ],
  },
  {
    name: "Tehzeeb Hafi", years: "Born 1989", tradition: "Contemporary Urdu ghazal",
    theme: "Contemporary romantic poetry",
    biography: "Tehzeeb Hafi is a contemporary Urdu poet from Taunsa Sharif whose ghazals and nazms are widely recited at mushairas.",
    source: 'https://www.rekhta.org/poets/tahzeeb-hafi', books: [],
    readings: [
      { title: "Tera Chup Rahna", url: "https://www.rekhta.org/ghazals/teraa-chup-rahnaa-mire-zehn-men-kyaa-baith-gayaa-tahzeeb-hafi-ghazals" },
      { title: "Ye Ek Baat Samajhne Mein Raat Ho Gai Hai", url: "https://www.rekhta.org/ghazals/ye-ek-baat-samajhne-men-raat-ho-gaii-hai-tahzeeb-hafi-ghazals" },
      { title: "Parai Aag Pe Roti Nahin Banaunga", url: "https://www.rekhta.org/ghazals/paraaii-aag-pe-rotii-nahiin-banaauungaa-tahzeeb-hafi-ghazals" },
      { title: "Nazm (Tu Kisi Aur Hi Duniya Mein)", url: "https://www.rekhta.org/nazms/nazm-tuu-kisii-aur-hii-duniyaa-men-milii-thii-mujh-se-tahzeeb-hafi-nazms" },
    ],
  },
]

export const otherPoets: Poet[] = [
  {
    name: 'Rabindranath Tagore', years: '1861–1941', tradition: 'Bengali poetry', portrait: art + 'tagore.webp',
    biography: 'A Bengali poet, composer, and educator, Tagore wrote lyric poetry, fiction, and drama. He received the 1913 Nobel Prize in Literature and translated the English Gitanjali himself.',
    source: 'https://www.nobelprize.org/prizes/literature/1913/tagore/facts/', books: ['Gitanjali (Song Offerings)', 'The Gardener'],
  },
  {
    name: 'Kabir', years: '15th century', tradition: 'Bhakti poetry', portrait: art + 'kabir.webp',
    biography: 'Kabir’s verses circulate through oral and written traditions in northern India. They draw on weaving, work, and household life to question the distance between ritual and experience.',
    source: 'https://www.gutenberg.org/ebooks/6519', books: ['Songs of Kabir, translated by Rabindranath Tagore'],
  },
  {
    name: 'Mir Taqi Mir', years: '1723–1810', tradition: 'Classical Urdu ghazal',
    biography: 'Mir helped shape the Urdu ghazal in eighteenth-century Delhi and Lucknow. He also wrote a Persian autobiography.',
    source: 'https://www.rekhta.org/poets/meer-taqi-meer', books: ['Kulliyāt-e Mīr'],
  },
  {
    name: 'Allama Iqbal', years: '1877–1938', tradition: 'Urdu & Persian poetry',
    biography: 'Iqbal’s Urdu and Persian verse draws on philosophy, faith, and history, asking how individuals and communities shape their own futures.',
    source: 'https://www.rekhta.org/authors/allama-iqbal/', books: ['Bāng-e Darā', 'Asrār-e Khudī'],
  },
  {
    name: 'Rahat Indori', years: '1950–2020', tradition: 'Urdu ghazal & lyric',
    biography: 'A poet and film lyricist from Indore, Rahat Indori brought his ghazals to large audiences through live mushairas.',
    source: 'https://www.rekhta.org/poets/rahat-indori', books: [],
  },
]

export const poets = [...featuredPoets, ...otherPoets]

export function poetPath(name: string) {
  return '/virasat/' + name.toLowerCase().replaceAll(' ', '-')
}
