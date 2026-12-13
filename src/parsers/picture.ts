import { readSummary } from '../reports/passport'

// Inspect PNG dimensions before asking the browser to allocate pixels.
export function pngBounds(bytes: ArrayBuffer) {
  const h = new DataView(bytes)
  if (
    h.byteLength < 24 ||
    h.getUint32(0) !== 0x89504e47 ||
    h.getUint32(4) !== 0x0d0a1a0a ||
    h.getUint32(8) !== 13 ||
    h.getUint32(12) !== 0x49484452
  )
    throw Error('Select a DevicePassport PNG image.')
  const w = h.getUint32(16),
    height = h.getUint32(20)
  if (!w || !height || w > 4096 || height > 4096 || w * height > 8_000_000)
    throw Error('Image dimensions exceed the limit. Choose the original PNG.')
  return { w, height }
}

export async function readPicture(file: File) {
  if (file.size > 6 * 1024 * 1024) throw Error('Choose a PNG under 6 MiB.')
  const { w, height } = pngBounds(await file.slice(0, 24).arrayBuffer())
  const url = URL.createObjectURL(new Blob([file], { type: 'image/png' }))
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    if (img.naturalWidth !== w || img.naturalHeight !== height) throw Error()
    const { default: decode } = await import('jsqr')
    const canvas = document.createElement('canvas')
    // Cards place their code in the lower right. A QR-only export is square.
    // Bound decoding time on phones and never interpret arbitrary QR links.
    const side = Math.min(w, height)
    const region = w === height ? w : Math.min(side, Math.round(w * 0.34))
    const n = Math.min(region, 800)
    canvas.width = canvas.height = n
    const c = canvas.getContext('2d')
    if (!c) throw Error()
    c.drawImage(img, w - region, height - region, region, region, 0, 0, n, n)
    const code = decode(c.getImageData(0, 0, n, n).data, n, n, { inversionAttempts: 'dontInvert' })
    if (code) return readSummary(code.data)
  } catch {
    /* Use a consistent message for malformed or unrelated images. */
  } finally {
    URL.revokeObjectURL(url)
  }
  throw Error(
    'No readable DevicePassport QR summary. Use the original PNG with its QR enabled or open the JSON.',
  )
}
