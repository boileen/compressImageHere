import { DecodeError, TargetUnreachableError, UnsupportedFileError, ZeroByteOutputError } from './errors.js'

export const FORMAT_MIME = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
}

export const QUALITY_MIN = 0.05
export const QUALITY_MAX = 0.95
export const QUALITY_ITERATIONS = 7
export const PNG_PALETTES = [256, 128, 64, 32, 16]

const SCALE_FACTOR = 0.9
const MIN_SCALE = 0.15

export function nextQualityStep(low, high) {
  return (low + high) / 2
}

function safeDimensions(width, height) {
  return {
    w: Math.max(1, Math.round(width || 1)),
    h: Math.max(1, Math.round(height || 1)),
  }
}

function makeCanvas(bitmap, width, height, flatten = true) {
  if (typeof document === 'undefined') throw new DecodeError('Canvas is unavailable in this environment.')
  const { w, h } = safeDimensions(width || bitmap?.width, height || bitmap?.height)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { alpha: true })
  if (!ctx) throw new DecodeError('Canvas 2D context is unavailable in this browser.')
  // JPG has no alpha channel: flatten to white so transparency never becomes black.
  // PNG and WebP keep their alpha channel intact.
  if (flatten) {
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, w, h)
  }
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, 0, 0, w, h)
  return { canvas, ctx, width: w, height: h }
}

function canvasForFormat(bitmap, width, height, format) {
  return makeCanvas(bitmap, width, height, format === 'jpg' || format === 'jpeg')
}

function canvasToBlob(canvas, mime, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob || blob.size === 0) {
          reject(new ZeroByteOutputError())
          return
        }
        if (mime && blob.type && blob.type !== mime) {
          reject(new UnsupportedFileError(`${mime} encoding is not supported in this browser.`))
          return
        }
        resolve(blob)
      },
      mime,
      quality,
    )
  })
}

async function encodeCanvas({ canvas, format, quality }) {
  const mime = FORMAT_MIME[format]
  if (!mime) throw new UnsupportedFileError(`Unsupported output format: ${format}`)
  return canvasToBlob(canvas, mime, quality)
}

export async function encode({ bitmap, format = 'jpg', quality = 0.9, width, height }) {
  const { canvas } = canvasForFormat(bitmap, width, height, format)
  return encodeCanvas({ canvas, format, quality })
}

async function searchQuality({ canvas, format, targetBytes, iterations = QUALITY_ITERATIONS }) {
  let low = QUALITY_MIN
  let high = QUALITY_MAX
  let best = null
  let smallest = null

  for (let i = 0; i < iterations; i += 1) {
    const quality = nextQualityStep(low, high)
    const blob = await encodeCanvas({ canvas, format, quality })
    const candidate = { blob, quality }
    if (!smallest || blob.size < smallest.blob.size) smallest = candidate

    if (blob.size <= targetBytes) {
      if (!best || quality > best.quality) best = candidate
      low = quality
    } else {
      high = quality
    }
  }

  return { best, smallest }
}

async function searchPngPalette({ ctx, canvas, width, height, targetBytes }) {
  const plain = await canvasToBlob(canvas, FORMAT_MIME.png)
  if (plain.size <= targetBytes) return { best: { blob: plain, palette: 0 }, smallest: { blob: plain, palette: 0 } }

  const { default: UPNG } = await import('upng-js')
  const imageData = ctx.getImageData(0, 0, width, height).data
  let smallest = { blob: plain, palette: 0 }

  for (const palette of PNG_PALETTES) {
    const encoded = UPNG.encode([imageData.buffer], width, height, palette)
    const blob = new Blob([encoded], { type: FORMAT_MIME.png })
    if (!blob.size) throw new ZeroByteOutputError()
    if (blob.size < smallest.blob.size) smallest = { blob, palette }
    if (blob.size <= targetBytes) return { best: { blob, palette }, smallest }
  }

  return { best: null, smallest }
}

export function scaleSequence(mode) {
  if (mode === 'fixed') return [1]
  const scales = []
  let scale = mode === 'scale' ? 1 : SCALE_FACTOR
  while (scale >= MIN_SCALE) {
    scales.push(Number(scale.toFixed(3)))
    scale *= SCALE_FACTOR
  }
  return scales
}

export async function fitToBytes({
  bitmap,
  format = 'jpg',
  targetBytes,
  mode = 'auto',
  originalBytes = 0,
  width,
  height,
}) {
  const target = Math.max(0, Math.floor(targetBytes || 0))
  const base = safeDimensions(width || bitmap?.width, height || bitmap?.height)

  if (!target) {
    const blob = await encode({ bitmap, format, quality: 0.9, width: base.w, height: base.h })
    return {
      blob,
      bytes: blob.size,
      quality: 0.9,
      scale: 1,
      meta: { reachable: true, targetBytes: 0, method: 'default', savedPct: originalBytes ? ((originalBytes - blob.size) / originalBytes) * 100 : 0 },
    }
  }

  const scales = scaleSequence(mode)
  let smallest = null

  for (const scale of scales) {
    const w = Math.max(1, Math.round(base.w * scale))
    const h = Math.max(1, Math.round(base.h * scale))
    const { canvas, ctx } = canvasForFormat(bitmap, w, h, format)

    const search =
      format === 'png'
        ? await searchPngPalette({ ctx, canvas, width: w, height: h, targetBytes: target })
        : await searchQuality({ canvas, format, targetBytes: target, iterations: mode === 'scale' ? 4 : QUALITY_ITERATIONS })

    if (!smallest || search.smallest.blob.size < smallest.blob.size) {
      smallest = { ...search.smallest, scale, width: w, height: h }
    }

    if (search.best) {
      const chosen = search.best
      return {
        blob: chosen.blob,
        bytes: chosen.blob.size,
        quality: chosen.quality ?? 1,
        scale,
        meta: {
          reachable: true,
          targetBytes: target,
          method: format === 'png' ? `palette-${chosen.palette || 'canvas'}` : `quality-${mode}`,
          dims: { w, h },
          savedPct: originalBytes ? ((originalBytes - chosen.blob.size) / originalBytes) * 100 : 0,
        },
      }
    }
  }

  if (smallest) {
    return {
      blob: smallest.blob,
      bytes: smallest.blob.size,
      quality: smallest.quality ?? 1,
      scale: smallest.scale,
      meta: {
        reachable: false,
        targetBytes: target,
        method: 'minimum-size',
        label: 'Min size reached',
        error: new TargetUnreachableError('Minimum size reached before the target was met.'),
        dims: { w: smallest.width, h: smallest.height },
        savedPct: originalBytes ? ((originalBytes - smallest.blob.size) / originalBytes) * 100 : 0,
      },
    }
  }

  throw new ZeroByteOutputError()
}

export function sizeGuard({ blob, originalFile, changeRequested = false }) {
  if (!blob || blob.size === 0) return 'zero-byte'
  if (!changeRequested && originalFile && blob.size >= originalFile.size) return 'already-optimized'
  return 'ok'
}
