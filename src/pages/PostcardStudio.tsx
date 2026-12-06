import { Download, Share2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ShareLink } from '../components/Poetry'
import { Empty, ErrorNote, Heading } from '../components/UI'
import type { Language, Poem, Translations } from '../data/poetry'
import { describe } from '../lib/api'
import { drawPostcard, formats, groupLines, templates, toPng } from '../lib/postcard'
import type { Format, PostcardVerse, Template } from '../lib/postcard'
import { usePoem } from './Poem'

export function PostcardStudio() {
  const { id } = useParams()
  const { poem, error, pending } = usePoem(id)
  if (pending) return <p role="status">Opening Postcard Studio…</p>
  if (!poem) return <Empty title="Poem unavailable"><ErrorNote message={error} /><Link to="/explore">Browse poems</Link></Empty>
  if (poem.postcard === false) return <Empty title="Postcard sharing is unavailable for this poem"><Link to={'/poems/' + poem.id}>Read the poem</Link></Empty>
  return <Studio key={poem.id} poem={poem} />
}

const translationLabels = { hi: 'Hindi translation', en: 'English translation' } as const
type Translation = keyof Translations
type Version = 'original' | Translation

function Studio({ poem }: { poem: Poem }) {
  const stanzas = useMemo(() => ({
    original: groupLines(poem.text),
    hi: poem.translations?.hi?.trim() ? groupLines(poem.translations.hi) : [],
    en: poem.translations?.en?.trim() ? groupLines(poem.translations.en) : [],
  }), [poem.text, poem.translations?.hi, poem.translations?.en])
  const available = (['hi', 'en'] as const).filter((lang) => stanzas[lang].length)
  const [translation, setTranslation] = useState<Version>('original')
  const [includeOriginal, setIncludeOriginal] = useState(true)
  const activeTranslation = translation !== 'original' && available.includes(translation) ? translation : undefined
  const showOriginal = !activeTranslation || includeOriginal
  const [selected, setSelected] = useState(() => {
    function firstStanza(version: Version) {
      return new Set(stanzas[version][0]?.map((_, index) => '0:' + index))
    }
    return { original: firstStanza('original'), hi: firstStanza('hi'), en: firstStanza('en') }
  })
  const [template, setTemplate] = useState<Template>(templates[0])
  const [format, setFormat] = useState<Format>('square')
  const [exportError, setExportError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState('')
  const canvas = useRef<HTMLCanvasElement>(null)
  const website = import.meta.env.VITE_PUBLIC_URL || window.location.origin
  const request = useMemo(() => {
    const verses: PostcardVerse[] = []
    function addVerse(version: Version, lang: Language, label?: string) {
      const text = stanzas[version].map((stanza, group) => stanza.filter((_, index) => selected[version].has(group + ':' + index)).join('\n')).filter(Boolean).join('\n\n')
      if (text.trim()) verses.push({ lang, lines: text.split('\n'), label })
    }
    if (showOriginal) addVerse('original', poem.lang)
    if (activeTranslation) addVerse(activeTranslation, activeTranslation, translationLabels[activeTranslation])
    return { poem, verses, format, template, website, attempt }
  }, [poem, stanzas, selected, showOriginal, activeTranslation, format, template, website, attempt])
  const [result, setResult] = useState<{ request: typeof request; blob?: Blob; error?: string }>()
  const preview = result?.request === request ? result.blob : undefined
  const error = result?.request === request ? result.error : undefined

  useEffect(() => {
    let abandoned = false
    setExportError('')
    setStatus('')
    const image = document.createElement('canvas')
    async function render() {
      try {
        await drawPostcard(image, request.poem, request.verses, request.format, request.template, request.website)
        const blob = await toPng(image)
        if (abandoned || !canvas.current) return
        canvas.current.width = image.width
        canvas.current.height = image.height
        canvas.current.getContext('2d')?.drawImage(image, 0, 0)
        setResult({ request, blob })
      } catch (err) {
        if (!abandoned) {
          setResult({ request, error: err instanceof DOMException ? 'Postcard preview could not be prepared. Check your connection and retry.' : describe(err) })
        }
      }
    }
    void render()
    return () => { abandoned = true }
  }, [request])

  function toggleKeys(version: Version, keys: string[]) {
    setSelected((previous) => {
      const next = new Set(previous[version])
      const remove = keys.every((key) => next.has(key))
      for (const key of keys) if (remove) next.delete(key); else next.add(key)
      return { ...previous, [version]: next }
    })
  }

  function linePicker(version: Version, lang: Language, legend: string) {
    return <fieldset><legend>{legend}</legend>
      <div className="postcard-lines">
        {stanzas[version].map((stanza, group) => {
          const keys = stanza.map((_, index) => group + ':' + index)
          return <div className="stanza" key={group}>
            {stanzas[version].length > 1 && <button type="button" className="text-button" aria-pressed={keys.every((key) => selected[version].has(key))} onClick={() => toggleKeys(version, keys)}>Stanza {group + 1}</button>}
            {stanza.map((line, index) => <label className="checkbox-label" key={index}><input type="checkbox" checked={selected[version].has(keys[index])} onChange={() => toggleKeys(version, [keys[index]])} /><span lang={lang === 'hinglish' ? 'en-IN' : lang} dir="auto">{line}</span></label>)}
          </div>
        })}
      </div>
    </fieldset>
  }

  function download(blob: Blob) {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'ankahe-' + poem.id + '.png'
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
    setStatus('Postcard downloaded.')
  }

  async function share() {
    if (!preview) return
    setExportError('')
    const file = new File([preview], 'ankahe-' + poem.id + '.png', { type: 'image/png' })
    try {
      if (navigator.share && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: poem.title })
      else download(preview)
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) setExportError('Could not share the postcard. Use Download PNG to save it.')
    }
  }

  return <><Heading title="Postcard Studio" subtitle={poem.author} eyebrow="Share a line" />
    <div className="studio">
      <div className="panel form-stack postcard-controls">
        <label>Template<select value={template} onChange={(event) => setTemplate(event.target.value as Template)}>{templates.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Format<select value={format} onChange={(event) => setFormat(event.target.value as Format)}>
          <option value="square">Square · 1080 × 1080</option><option value="story">Story · 1080 × 1920</option>
        </select></label>
        {available.length > 0 && <label>Translation<select value={activeTranslation ?? 'original'} onChange={(event) => setTranslation(event.target.value as Version)}>
          <option value="original">Original only</option>
          {available.map((lang) => <option key={lang} value={lang}>{translationLabels[lang]}</option>)}
        </select></label>}
        {activeTranslation && <label className="checkbox-label"><input type="checkbox" checked={includeOriginal} onChange={(event) => setIncludeOriginal(event.target.checked)} />Include original text</label>}
        {showOriginal && linePicker('original', poem.lang, activeTranslation ? 'Select original lines' : 'Select lines')}
        {activeTranslation && linePicker(activeTranslation, activeTranslation, 'Select translation lines')}
      </div>
      <section className="postcard-preview" aria-label="Postcard preview">
        <canvas ref={canvas} width={1080} height={formats[format]} aria-label={'Preview of ' + template} role="img" hidden={!preview} />
        {!preview && !error && <p role="status">Preparing postcard…</p>}
        <ErrorNote message={error || exportError} />
        {error && request.verses.length > 0 && <button className="secondary-button" type="button" onClick={() => setAttempt((value) => value + 1)}>Retry preview</button>}
        <div className="inline-actions export-actions">
          <button className="primary-button" type="button" disabled={!preview} onClick={() => { if (preview) download(preview) }}><Download size={16} aria-hidden="true" /> Download PNG</button>
          <button className="secondary-button" type="button" disabled={!preview} onClick={() => void share()}><Share2 size={16} aria-hidden="true" /> Share image</button>
        </div>
        <p role="status">{status}</p>
        <ShareLink label="Share original poem" path={'/poems/' + poem.id} />
      </section>
    </div>
  </>
}
