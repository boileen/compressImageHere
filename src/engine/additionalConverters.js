import { decodeImage } from './decoder.js'
import { decodeSafeSvg } from './svgRasterizer.js'

export async function supportsAvifEncoding() {
  try {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    return await new Promise((resolve) => canvas.toBlob((blob) => resolve(blob?.type === 'image/avif' && blob.size > 0), 'image/avif', 0.8))
  } catch { return false }
}

export async function readHeicMetadata(file) {
  const exifr = await import('exifr')
  return (await exifr.parse(file, { tiff: true, exif: true, gps: true })) || null
}

export async function convertAdditional(file, { kind, format, quality = 0.9, scale = 1 }) {
  let source, width, height, bitmap
  try {
    if (kind === 'svg') {
      const decoded = await decodeSafeSvg(file)
      source = decoded.image; width = decoded.width; height = decoded.height
    } else {
      const decoded = await decodeImage(file)
      bitmap = decoded.bitmap; source = bitmap; width = decoded.width; height = decoded.height
    }
    const w = Math.max(1, Math.round(width * scale)), h = Math.max(1, Math.round(height * scale))
    if (w > 16384 || h > 16384 || w * h > 64000000) throw new Error('Output is too large; choose a smaller scale (maximum 64 megapixels and 16,384 pixels per side).')
    const canvas = document.createElement('canvas')
    canvas.width = w; canvas.height = h
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas is unavailable in this browser.')
    if (format === 'jpg') { context.fillStyle = '#fff'; context.fillRect(0, 0, w, h) }
    context.drawImage(source, 0, 0, w, h)
    const mime = format === 'jpg' ? 'image/jpeg' : `image/${format}`
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, mime, quality))
    if (!blob?.size || blob.type !== mime) throw new Error(`${format.toUpperCase()} encoding is not supported by this browser.`)
    return { blob, width: w, height: h }
  } finally { bitmap?.close?.() }
}
