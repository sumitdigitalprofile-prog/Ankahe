import type { Language, Poem } from '../data/poetry'

export const templates = ['The Forgotten Letter', 'The Literary Gazette', 'Midnight Ink', 'Pressed Memories'] as const
export const formats = { square: 1080, story: 1920 } as const
export type Template = typeof templates[number]
export type Format = keyof typeof formats
export type PostcardVerse = { lang: Language; lines: string[]; label?: string }

const faces = {
  editorial: '600 52px "Cormorant Garamond"',
  hindi: '400 52px "Tiro Devanagari Hindi"',
  urdu: '400 52px "Noto Nastaliq Urdu Variable"',
  stamp: '400 23px "Special Elite"',
  signature: '500 42px "Caveat"',
  sans: '500 22px "DM Sans Variable"',
}
const arabicScript = /\p{Script=Arabic}/u
const devanagariScript = /\p{Script=Devanagari}/u
const scriptFallback = ', "Tiro Devanagari Hindi", "Noto Nastaliq Urdu Variable", "Cormorant Garamond", serif'

export function groupLines(text: string) {
  return text.replace(/\r\n?/g, '\n').trim().split(/\n[ \t]*\n+/).map((stanza) => stanza.split('\n'))
}

async function paper() {
  const texture = new Image()
  // A raster tile keeps SVG filter sources from tainting WebKit export canvases.
  texture.src = import.meta.env.BASE_URL + 'art/paper.png'
  await texture.decode()
  return texture
}

function diamond(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  ctx.beginPath()
  ctx.moveTo(x, y - radius)
  ctx.lineTo(x + radius, y)
  ctx.lineTo(x, y + radius)
  ctx.lineTo(x - radius, y)
  ctx.closePath()
  ctx.fill()
}

function linesFor(ctx: CanvasRenderingContext2D, lines: string[], width: number) {
  const output: string[] = []
  for (const line of lines) {
    if (!line.trim()) { output.push(''); continue }
    let row = ''
    for (const word of line.split(/\s+/)) {
      if (ctx.measureText(word).width > width) return null
      const candidate = row ? row + ' ' + word : word
      if (row && ctx.measureText(candidate).width > width) { output.push(row); row = word }
      else row = candidate
    }
    output.push(row)
  }
  return output
}

export async function drawPostcard(canvas: HTMLCanvasElement, poem: Poem, verses: PostcardVerse[], format: Format, template: Template, website: string) {
  const h = formats[format]
  const w = 1080
  const content = verses.flatMap(({ lines }) => lines).join(' ')
  if (!content.trim()) throw new Error('Select at least one line.')
  const shapedText = content + ' ' + poem.author
  const [texture] = await Promise.all([
    paper(),
    document.fonts.load(faces.editorial, shapedText + ' Ankahe'),
    devanagariScript.test(shapedText) ? document.fonts.load(faces.hindi, shapedText) : null,
    arabicScript.test(shapedText) ? document.fonts.load(faces.urdu, shapedText) : null,
    document.fonts.load(faces.stamp),
    document.fonts.load(faces.signature, poem.author),
    document.fonts.load(faces.sans, 'Ankahe ' + poem.author),
  ])
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Image export is unavailable in this browser.')
  canvas.width = w
  canvas.height = h
  const dark = template === 'Midnight Ink'
  const gazette = template === 'The Literary Gazette'
  const letter = template === 'The Forgotten Letter'
  const botanical = template === 'Pressed Memories'
  const base = dark ? '#2b2327' : gazette ? '#e9dbc0' : letter ? '#ecd5b4' : '#f2e7d5'
  const ink = dark ? '#f5e9d2' : '#392a23'
  const accent = dark ? '#ccaa72' : botanical ? '#666748' : '#71333a'
  ctx.fillStyle = base
  ctx.fillRect(0, 0, w, h)
  ctx.globalAlpha = dark ? .15 : .30
  ctx.fillStyle = ctx.createPattern(texture, 'repeat') ?? base
  ctx.fillRect(0, 0, w, h)
  ctx.globalAlpha = 1
  ctx.strokeStyle = accent
  ctx.fillStyle = accent
  ctx.lineWidth = gazette ? 3 : 1.6
  ctx.strokeRect(45, 45, w - 90, h - 90)
  if (gazette || dark) ctx.strokeRect(55, 55, w - 110, h - 110)

  if (letter) {
    ctx.font = faces.stamp
    ctx.fillText('ANKAHE POST', 92, 115)
    ctx.lineWidth = 2
    ctx.strokeRect(845, 91, 135, 145)
    ctx.beginPath()
    ctx.arc(913, 164, 43, 0, 2 * Math.PI)
    ctx.stroke()
    diamond(ctx, 913, 164, 19)
    ctx.beginPath()
    ctx.arc(940, h - 145, 52, 0, 2 * Math.PI)
    ctx.fill()
    ctx.fillStyle = '#eccfb0'
    diamond(ctx, 940, h - 145, 24)
  } else if (gazette) {
    ctx.font = faces.editorial
    ctx.textAlign = 'center'
    ctx.fillText('The Literary Gazette', w / 2, 142)
    ctx.fillRect(100, 171, 880, 3)
    ctx.fillRect(100, 181, 880, 1)
    ctx.font = faces.stamp
    ctx.fillText('VERSE  ·  ANKAHE', w / 2, 221)
  } else if (dark) {
    diamond(ctx, w / 2, 143, 25)
    ctx.textAlign = 'center'
    ctx.font = faces.editorial.replace('52px', '44px')
    ctx.fillText('Midnight Ink', w / 2, 214)
    for (const x of [72, 1008]) for (const y of [72, h - 72]) diamond(ctx, x, y, 10)
  } else {
    ctx.save()
    ctx.translate(128, h - 151)
    ctx.rotate(-.25)
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(0, 35); ctx.quadraticCurveTo(19, -94, 76, -171); ctx.stroke()
    for (let i = 0; i < 6; i++) {
      const x = 8 + i * 10
      const y = -i * 25
      ctx.beginPath()
      ctx.ellipse(x + (i % 2 ? -18 : 17), y, 10, 30, i % 2 ? -.8 : .7, 0, 2 * Math.PI)
      ctx.globalAlpha = .62; ctx.fill()
    }
    ctx.restore()
    ctx.font = faces.signature.replace('42px', '52px')
    ctx.textAlign = 'center'
    ctx.fillText('Pressed Memories', w / 2, 155)
  }

  const left = botanical ? 212 : 120
  const right = w - 120
  const upper = gazette || dark ? 280 : 255
  const lower = h - 230
  const blocks = verses.map(({ lang, lines, label }) => {
    const text = lines.join(' ')
    return {
      lang, lines, label,
      face: lang === 'ur' ? faces.urdu : lang === 'hi' ? faces.hindi : faces.editorial,
      spacing: lang === 'ur' || arabicScript.test(text) ? 2.02 : lang === 'hi' || devanagariScript.test(text) ? 1.53 : 1.34,
    }
  })
  const gap = 24
  const labelSpace = 40
  type FittedBlock = { lang: Language; label?: string; rows: string[]; font: string; leading: number; height: number }
  let fit: { blocks: FittedBlock[]; height: number } | undefined
  for (let size = format === 'square' ? 60 : 70; size >= 27; size--) {
    const fitted: FittedBlock[] = []
    let height = (blocks.length - 1) * gap
    for (const { lang, lines, label, face, spacing } of blocks) {
      const font = face.replace('52px', size + 'px') + scriptFallback
      ctx.font = font
      const rows = linesFor(ctx, lines, right - left - 18)
      if (!rows) break
      const leading = size * spacing
      const blockHeight = rows.length * leading + (label ? labelSpace : 0)
      fitted.push({ lang, label, rows, font, leading, height: blockHeight })
      height += blockHeight
    }
    const last = fitted.at(-1)
    if (last && fitted.length === blocks.length && height + .4 * last.leading <= lower - upper) {
      fit = { blocks: fitted, height }
      break
    }
  }
  if (!fit) throw new Error('These lines won’t fit. Select fewer lines or try the Story format.')
  let top = (upper + lower - fit.height) / 2
  for (const block of fit.blocks) {
    if (block.label) {
      ctx.direction = 'ltr'
      ctx.textAlign = letter ? 'left' : 'center'
      ctx.fillStyle = accent
      ctx.font = faces.sans
      ctx.fillText(block.label, letter ? left : (left + right) / 2, top + 24)
    }
    ctx.font = block.font
    ctx.fillStyle = ink
    let y = top + (block.label ? labelSpace : 0) + block.leading * .78
    for (const row of block.rows) {
      const firstLetter = row.match(/\p{L}/u)?.[0]
      const rightToLeft = firstLetter ? arabicScript.test(firstLetter) : block.lang === 'ur'
      ctx.direction = rightToLeft ? 'rtl' : 'ltr'
      ctx.textAlign = rightToLeft ? 'right' : letter ? 'left' : 'center'
      const x = rightToLeft ? right : letter ? left : (left + right) / 2
      ctx.fillText(row, x, y, right - left)
      y += block.leading
    }
    top += block.height + gap
  }

  ctx.direction = arabicScript.test(poem.author.match(/\p{L}/u)?.[0] ?? '') ? 'rtl' : 'ltr'
  ctx.textAlign = 'center'
  ctx.fillStyle = accent
  ctx.font = (letter ? faces.signature : faces.editorial.replace('52px', '39px')) + scriptFallback
  ctx.fillText(poem.author, w / 2, h - 180, 730)
  ctx.direction = 'ltr'
  ctx.font = faces.sans
  ctx.fillText(poem.source?.label ?? 'Original writing', w / 2, h - 139, 730)
  ctx.fillText('ANKAHE  ·  ' + website, w / 2, h - 96, 730)
}

export function toPng(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => {
    if (blob) resolve(blob)
    else reject(new Error('The postcard could not be saved.'))
  }, 'image/png'))
}
