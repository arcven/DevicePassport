import { catalog, results, type Category, type Result } from './catalog'
import { counts, label, qrText, readSummary, type Finding, type Passport } from './passport'

export type CardOptions = { model: boolean; readings: boolean; qr: boolean }
export const defaultOptions: CardOptions = { model: true, readings: true, qr: true }

const styles: Record<Result, [string, string]> = {
  Passed: ['#116543', '#dcf5e6'],
  'Potential issue': ['#835200', '#fff0cd'],
  Failed: ['#ab3036', '#ffe4e5'],
  Unsupported: ['#365879', '#e5effa'],
  'Not tested': ['#596772', '#edf1f4'],
}

// Never draw raw file contents, notes, key codes or arbitrary imported strings.
export function reading(t: Finding) {
  if (t.result === 'Not tested' || t.result === 'Unsupported') return ''
  const value = (name: string, unit = '') => {
    const v = t.measurements.find((x) => x.name === name && x.unit === unit)?.value
    return typeof v === 'number' && v >= 0 && v < 1e8 ? v : undefined
  }
  const suffix = (n: number | undefined, text: string) => (n === undefined ? '' : n + text)
  switch (t.id) {
    case 'display':
      return suffix(value('Mean frame interval', 'ms'), ' ms / browser frame')
    case 'keyboard':
      return suffix(value('Distinct keys'), ' keys observed')
    case 'pointer':
      return suffix(value('Button presses'), ' button presses')
    case 'touch':
      return suffix(value('Cells touched', 'of 80'), ' of 80 cells touched')
    case 'camera': {
      const w = value('Width', 'px'),
        h = value('Height', 'px')
      return w && h ? w + ' × ' + h + ' px' : ''
    }
    case 'microphone':
      return suffix(value('Peak amplitude', 'FS'), ' FS peak')
    case 'gamepad':
      return suffix(value('Peak idle deviation 1', 'normalized'), ' peak idle offset · stick 1')
    case 'battery':
      return suffix(value('Charge', '%'), '% charge')
    case 'capacity':
      return suffix(value('Capacity ratio', '%'), '% of design capacity')
    case 'storage':
      return (
        suffix(value('Power on', 'h'), ' hours powered on') || suffix(value('Temperature', '°C'), ' °C')
      )
    default:
      return ''
  }
}
export function cardData(p: Passport, options: CardOptions) {
  const name = options.model ? label(p.device).replace(/\s+/gu, ' ').trim() : ''
  const device = name || p.device.category
  return {
    device,
    category: device === p.device.category ? '' : p.device.category,
    sample: !!p.sample,
    date: new Date(p.inspectedAt).toISOString().slice(0, 16).replace('T', '  ') + ' UTC',
    reportId: p.reportId,
    checksum: p.checksum,
    counts: counts(p.tests),
    summary: options.qr ? qrText(p) : '',
    rows: p.tests.map((t) => ({
      name: catalog[t.id].name,
      result: t.result,
      source:
        t.result === 'Not tested' || t.result === 'Unsupported'
          ? '—'
          : t.source === 'Browser observed'
            ? 'Browser'
            : t.source === 'Manually confirmed'
              ? 'Manual'
              : 'Imported',
      reading: options.readings ? reading(t) : '',
    })),
  }
}
type Context = CanvasRenderingContext2D
const mint = '#bce7cd',
  ink = '#172627',
  muted = '#52636a',
  white = '#ffffff'
function stroke(ctx: Context, path: string, color: string, width = 3) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke(new Path2D(path))
}
function rect(ctx: Context, x: number, y: number, w: number, h: number, r: number, color: string) {
  ctx.fillStyle = color
  ctx.beginPath()
  if (r && ctx.roundRect) ctx.roundRect(x, y, w, h, r)
  else ctx.rect(x, y, w, h)
  ctx.fill()
}
function circle(ctx: Context, x: number, y: number, r: number, color: string) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()
}
function deviceArt(ctx: Context, category: Category) {
  ctx.save()
  ctx.translate(864, 145)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (let x = -60; x < 230; x += 17)
    for (let y = -12; y < 145; y += 17) circle(ctx, x, y, 1.35, '#42605b')
  function screen(x: number, y: number, w: number, h: number) {
    rect(ctx, x, y, w, h, 8, '#203b36')
    ctx.strokeStyle = mint
    ctx.lineWidth = 4
    ctx.stroke()
    stroke(
      ctx,
      'M' + (x + 15) + ' ' + (y + 14) + 'h' + (w - 30) + 'v' + (h - 28) + 'h-' + (w - 30) + 'z',
      '#668e80',
      2,
    )
  }
  if (category === 'Laptop') {
    screen(-10, 8, 160, 103)
    stroke(ctx, 'M-10 111L-28 125Q-25 131 -17 131H157Q165 131 168 125L150 111M54 121H86', mint, 4)
  } else if (category === 'Smartphone' || category === 'Tablet') {
    const w = category === 'Tablet' ? 105 : 70
    screen(70 - w / 2, -1, w, 138)
    stroke(ctx, 'M61 7H79M60 129H80', mint, 3)
  } else if (category === 'Monitor') {
    screen(-20, 3, 180, 107)
    stroke(ctx, 'M59 110L54 131H85L80 110M29 132H110', mint, 4)
  } else if (category === 'Desktop computer') {
    screen(-26, 22, 125, 88)
    screen(112, 6, 52, 125)
    stroke(ctx, 'M35 110V131M8 131H62M131 94H145M131 104H145', mint, 4)
    circle(ctx, 138, 35, 6, mint)
  } else {
    stroke(
      ctx,
      'M30 32Q-1 18 -11 54L-27 106Q-30 137 0 119L32 92H108L140 119Q170 137 167 106L151 54Q141 18 110 32Z M8 58H30M19 47V69',
      mint,
      5,
    )
    for (const [x, y] of [
      [111, 58],
      [133, 58],
      [122, 47],
      [122, 69],
      [50, 76],
      [90, 76],
    ])
      circle(ctx, x, y, 4, mint)
  }
  ctx.restore()
}
function status(ctx: Context, r: Result, x: number, y: number) {
  const [color] = styles[r]
  ctx.save()
  ctx.translate(x, y)
  circle(ctx, 0, 0, 13, color)
  if (r === 'Passed') stroke(ctx, 'M-6 0L-1 5 6 -4', white, 3)
  if (r === 'Potential issue') {
    stroke(ctx, 'M0 -6V1', white, 3)
    circle(ctx, 0, 6, 1.7, white)
  }
  if (r === 'Failed') stroke(ctx, 'M-5 -5L5 5M5 -5L-5 5', white, 3)
  if (r === 'Unsupported') stroke(ctx, 'M-6 0H6', white, 3)
  if (r === 'Not tested') circle(ctx, 0, 0, 9, styles[r][1])
  ctx.restore()
}
export async function makeCard(p: Passport, options: CardOptions): Promise<Blob> {
  const data = cardData(p, options)
  const qr = data.summary
    ? await import('qrcode').then((lib) => {
        readSummary(data.summary)
        return lib.create(data.summary, { errorCorrectionLevel: 'M' }).modules
      })
    : null
  const canvas = document.createElement('canvas')
  const rowHeight = 76,
    first = 574,
    bottom = first + data.rows.length * rowHeight
  const qrSize = qr ? (qr.size + 8) * 3 : 0
  const height = bottom + (qr ? qrSize + 76 : 210)
  const scale = 1.5
  canvas.width = 1080 * scale
  canvas.height = height * scale
  const c = canvas.getContext('2d')
  if (!c) throw Error('Cannot create a PNG in this browser.')
  if (document.fonts)
    await Promise.allSettled([
      document.fonts.load('600 32px "Inter Variable"'),
      document.fonts.load('500 21px "IBM Plex Mono"'),
    ])
  c.scale(scale, scale)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.textBaseline = 'middle'
  function text(
    s: string,
    x: number,
    y: number,
    size: number,
    color = ink,
    weight = 500,
    mono = false,
    align: CanvasTextAlign = 'left',
    max = 980,
  ) {
    if (!c) return
    c.textAlign = align
    c.fillStyle = color
    const face = mono ? '"IBM Plex Mono",monospace' : '"Inter Variable",Arial,sans-serif'
    c.font = weight + ' ' + size + 'px ' + face
    let label = s
    if (c.measureText(label).width > max) {
      const chars = Array.from(s)
      while (chars.length && c.measureText(chars.join('') + '…').width > max) chars.pop()
      label = chars.join('').trimEnd() + '…'
    }
    c.fillText(label, x, y)
  }
  rect(c, 0, 0, 1080, height, 0, white)
  rect(c, 0, 0, 1080, 318, 0, '#132323')
  stroke(c, 'M61 48L82 36L103 48V73L82 85L61 73Z M72 60L80 68L93 52', mint, 4)
  text('DevicePassport', 120, 61, 34, white, 640)
  if (data.sample) {
    rect(c, 399, 40, 113, 41, 8, '#fee8b0')
    text('SAMPLE', 455, 61, 22, '#674410', 500, true, 'center')
  }
  text('CONDITION REPORT', 1020, 60, 24, mint, 500, true, 'right')
  rect(c, 60, 112, 960, 2, 0, '#36504c')
  deviceArt(c, p.device.category)
  let size = 59
  while (size > 37) {
    c.font = '650 ' + size + 'px "Inter Variable",Arial,sans-serif'
    if (c.measureText(data.device).width <= 740) break
    size--
  }
  text(data.device, 58, 190, size, white, 650, false, 'left', 740)
  const sub = [data.category, data.date].filter(Boolean).join('   /   ')
  text(sub, 61, 259, 24, mint, 500, true, 'left', 745)
  const a = data.counts
  rect(c, 0, 318, 1080, 184, 0, '#f2f7f5')
  text('Inspection coverage', 60, 364, 29, ink, 630)
  text(a.completed + ' of ' + a.total + ' checked', 1020, 364, 28, ink, 570, false, 'right')
  const gap = 7,
    width = (960 - (a.total - 1) * gap) / a.total
  for (let i = 0; i < a.total; i++)
    rect(c, 60 + i * (width + gap), 399, width, 10, 4, i < a.completed ? '#2c8667' : '#cedad7')
  const summary = [a.passed, a.issues, a.failed, a.unsupported, a.untested]
  const offsets = [60, 221, 472, 622, 842]
  results.forEach((r, i) => {
    const x = offsets[i]
    text(String(summary[i]), x, 455, 31, styles[r][0], 680)
    text(r, x + (summary[i] >= 10 ? 50 : 31), 455, 23, styles[r][0], 540)
  })
  text('COMPONENT', 60, 540, 22, muted, 500, true)
  text('EVIDENCE', 550, 540, 22, muted, 500, true)
  text('FINDING', 1020, 540, 22, muted, 500, true, 'right')
  data.rows.forEach(({ name, result, source, reading }, i) => {
    const y = first + i * rowHeight
    rect(c, 60, y, 960, 1.5, 0, '#dce4e2')
    text(String(i + 1).padStart(2, '0'), 60, y + 39, 22, '#728482', 500, true)
    text(name, 118, y + (reading ? 25 : 39), 29, ink, 590)
    if (reading) text(reading, 118, y + 56, 21, muted, 480, false, 'left', 415)
    text(source, 550, y + 39, 25, muted)
    const [fg, bg] = styles[result]
    rect(c, 748, y + 13, 272, 50, 25, bg)
    status(c, result, 777, y + 38)
    text(result, 804, y + 39, 25, fg, 600)
  })
  rect(c, 0, bottom, 1080, height - bottom, 0, '#f2f7f5')
  c.setLineDash([8, 8])
  stroke(c, 'M60 ' + bottom + 'H1020', '#9fb4ae', 2)
  c.setLineDash([])
  const y = bottom + (height - bottom) / 2
  text('REPORT ID', 60, y - 63, 20, muted, 500, true)
  text(data.reportId, 60, y - 24, 26, ink, 500, true)
  text('SHA-256   ' + data.checksum.slice(0, 24) + '…', 60, y + 19, 22, muted, 500, true)
  text(
    qr
      ? 'QR summary only. Use the JSON for full findings.'
      : 'Use the JSON for full findings and comparison.',
    60,
    y + 67,
    23,
    muted,
  )
  if (qr) {
    const x = 1020 - qrSize,
      top = bottom + 38
    rect(c, x, top, qrSize, qrSize, 0, white)
    // Draw whole module pixels and preserve the four-module quiet zone.
    c.save()
    c.resetTransform()
    c.fillStyle = '#0b1918'
    const pixel = Math.floor((qrSize * scale) / (qr.size + 8))
    const pad = Math.round((qrSize * scale - qr.size * pixel) / 2)
    for (let r = 0; r < qr.size; r++)
      for (let col = 0; col < qr.size; col++)
        if (qr.get(r, col)) {
          c.fillRect(
            Math.round(x * scale) + pad + col * pixel,
            Math.round(top * scale) + pad + r * pixel,
            pixel,
            pixel,
          )
        }
    c.restore()
  }
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(Error('PNG unavailable'))), 'image/png'),
  )
}
