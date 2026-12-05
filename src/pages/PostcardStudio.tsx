import { Download, Share2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ShareLink } from '../components/Poetry'
import { Empty, ErrorNote, Heading } from '../components/UI'
import type { Poem } from '../data/poetry'
import { describe } from '../lib/api'
import { drawPostcard, formats, groupLines, templates, toPng } from '../lib/postcard'
import type { Format, Template } from '../lib/postcard'
import { usePoem } from './Poem'

export function PostcardStudio() {
  const { id } = useParams()
  const { poem, error, pending } = usePoem(id)
  if (pending) return <p role="status">Opening Postcard Studio…</p>
  if (!poem) return <Empty title="Poem unavailable"><ErrorNote message={error} /><Link to="/explore">Browse poems</Link></Empty>
  if (poem.postcard === false) return <Empty title="Postcard sharing is unavailable for this poem"><Link to={'/poems/' + poem.id}>Read the poem</Link></Empty>
  return <Studio poem={poem} />
}

function Studio({ poem }: { poem: Poem }) {
  const stanzas = groupLines(poem.text)
  const [selected, setSelected] = useState(() => new Set(stanzas[0].map((_, index) => '0:' + index)))
  const [template, setTemplate] = useState<Template>(templates[0])
  const [format, setFormat] = useState<Format>('square')
  const [preview, setPreview] = useState<Blob>()
  const [error, setError] = useState('')
  const [exportError, setExportError] = useState('')
  const [status, setStatus] = useState('')
  const canvas = useRef<HTMLCanvasElement>(null)
  const signature = stanzas.map((stanza, group) => stanza.filter((_, index) => selected.has(group + ':' + index)).join('\n')).filter(Boolean).join('\n\n')
  const website = import.meta.env.VITE_PUBLIC_URL || window.location.origin

  useEffect(() => {
    let abandoned = false
    setPreview(undefined)
    setError('')
    setExportError('')
    const image = document.createElement('canvas')
    async function render() {
      try {
        await drawPostcard(image, poem, signature ? signature.split('\n') : [], format, template, website)
        const blob = await toPng(image)
        if (abandoned || !canvas.current) return
        canvas.current.width = image.width
        canvas.current.height = image.height
        canvas.current.getContext('2d')?.drawImage(image, 0, 0)
        setPreview(blob)
      } catch (err) {
        if (!abandoned) {
          const current = canvas.current
          current?.getContext('2d')?.clearRect(0, 0, current.width, current.height)
          setError(describe(err))
        }
      }
    }
    void render()
    return () => { abandoned = true }
  }, [poem.id, poem.author, poem.lang, poem.source?.label, signature, format, template, website])

  function toggleKeys(keys: string[]) {
    setSelected((previous) => {
      const next = new Set(previous)
      const remove = keys.every((key) => next.has(key))
      for (const key of keys) if (remove) next.delete(key); else next.add(key)
      return next
    })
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
        <fieldset><legend>Select lines</legend>
          <div className="postcard-lines">
            {stanzas.map((stanza, group) => <div className="stanza" key={group}>
              {stanzas.length > 1 && <button type="button" className="text-button" aria-pressed={stanza.every((_, index) => selected.has(group + ':' + index))} onClick={() => toggleKeys(stanza.map((_, index) => group + ':' + index))}>Stanza {group + 1}</button>}
              {stanza.map((line, index) => <label className="checkbox-label" key={index}><input type="checkbox" checked={selected.has(group + ':' + index)} onChange={() => toggleKeys([group + ':' + index])} /><span lang={poem.lang} dir={poem.lang === 'ur' ? 'rtl' : 'ltr'}>{line}</span></label>)}
            </div>)}
          </div>
        </fieldset>
      </div>
      <section className="postcard-preview" aria-label="Postcard preview">
        <canvas ref={canvas} width={1080} height={formats[format]} aria-label={'Preview of ' + template} role="img" hidden={!preview} />
        {!preview && !error && <p role="status">Preparing postcard…</p>}
        <ErrorNote message={error || exportError} />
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
