import type { Poem } from '../data/poetry'

export const templates = ['The Forgotten Letter', 'The Literary Gazette', 'Midnight Ink', 'Pressed Memories'] as const
export const formats = { square: 1080, story: 1920 } as const
export type Template = typeof templates[number]
export type Format = keyof typeof formats

const faces = {
  editorial: '600 52px "Cormorant Garamond"',
  hindi: '400 52px "Tiro Devanagari Hindi"',
  urdu: '400 52px "Noto Nastaliq Urdu Variable"',
  stamp: '400 23px "Special Elite"',
  signature: '500 42px "Caveat"',
  sans: '500 22px "DM Sans Variable"',
}

export function groupLines(text: string) {
  return text.replace(/\r\n?/g, '\n').trim().split(/\n[ \t]*\n+/).map((stanza) => stanza.split('\n'))
}

async function paper() {
  const texture = new Image()
  texture.src = import.meta.env.BASE_URL + 'art/paper.svg'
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

export async function drawPostcard(canvas: HTMLCanvasElement, poem: Poem, lines: string[], format: Format, template: Template, website: string) {
  const h = formats[format]
  const w = 1080
  const face = poem.lang === 'ur' ? faces.urdu : poem.lang === 'hi' ? faces.hindi : faces.editorial
  const content = lines.join(' ')
  const [texture] = await Promise.all([
    paper(),
    document.fonts.load(face, content || 'Ankahe'),
    document.fonts.load(faces.editorial, 'Ankahe'),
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
  ctx.direction = poem.lang === 'ur' ? 'rtl' : 'ltr'
  ctx.textAlign = poem.lang === 'ur' ? 'right' : letter ? 'left' : 'center'
  const x = poem.lang === 'ur' ? right : letter ? left : (left + right) / 2
  ctx.fillStyle = ink
  let fit: { rows: string[]; leading: number; size: number } | undefined
  for (let size = format === 'square' ? 60 : 70; size >= 27; size--) {
    ctx.font = face.replace('52px', size + 'px')
    const rows = linesFor(ctx, lines, right - left - 18)
    const leading = size * (poem.lang === 'ur' ? 2.02 : poem.lang === 'hi' ? 1.53 : 1.34)
    if (rows && (rows.length + .4) * leading <= lower - upper) { fit = { rows, leading, size }; break }
  }
  if (!fit) throw new Error('These lines won’t fit. Select fewer lines or try the Story format.')
  if (!lines.some((line) => line.trim())) throw new Error('Select at least one line.')
  let y = (upper + lower - fit.rows.length * fit.leading) / 2 + fit.leading * .78
  for (const row of fit.rows) {
    ctx.fillText(row, x, y, right - left)
    y += fit.leading
  }

  ctx.direction = 'ltr'
  ctx.textAlign = 'center'
  ctx.fillStyle = accent
  ctx.font = letter ? faces.signature : faces.editorial.replace('52px', '39px')
  ctx.fillText(poem.author, w / 2, h - 180, 730)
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
