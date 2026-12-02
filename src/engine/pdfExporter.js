import { DecodeError } from './errors.js'

const PAGE_SIZES = {
  auto: null,
  a4: { w: 2480, h: 3508 },
  letter: { w: 2550, h: 3300 },
}

function pageDimensions(pageSize, image) {
  const preset = PAGE_SIZES[pageSize] || PAGE_SIZES.auto
  if (!preset) return { w: image.width, h: image.height }
  return preset
}

function drawToCanvas(bitmap, dims, fit) {
  const canvas = document.createElement('canvas')
  canvas.width = dims.w
  canvas.height = dims.h
  const ctx = canvas.getContext('2d', { alpha: false })
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, dims.w, dims.h)

  const ratio = fit === 'fill'
    ? Math.max(dims.w / bitmap.width, dims.h / bitmap.height)
    : Math.min(dims.w / bitmap.width, dims.h / bitmap.height)
  const w = bitmap.width * ratio
  const h = bitmap.height * ratio
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, (dims.w - w) / 2, (dims.h - h) / 2, w, h)
  return canvas
}

function canvasToJpeg(canvas, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob?.size ? resolve(blob) : reject(new DecodeError('PDF page encoding produced an empty file.'))),
      'image/jpeg',
      quality,
    )
  })
}

async function fitCanvasToJpeg(canvas, targetBytes) {
  let low = 0.05
  let high = 0.95
  let best = null

  for (let i = 0; i < 7; i += 1) {
    const quality = (low + high) / 2
    const blob = await canvasToJpeg(canvas, quality)
    if (blob.size <= targetBytes) {
      if (!best || quality > best.quality) best = { blob, quality }
      low = quality
    } else {
      high = quality
    }
  }
  return best?.blob || canvasToJpeg(canvas, 0.05)
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new DecodeError('Could not prepare a PDF page.'))
    reader.readAsDataURL(blob)
  })
}

export async function buildPdf({ images = [], pageSize = 'auto', fit = 'contain', targetBytes = 0, quality = 0.92 }) {
  if (!images.length) throw new DecodeError('Add at least one image to build a PDF.')

  const { jsPDF } = await import('jspdf')
  let doc = null
  const perPageTarget = targetBytes > 0 ? (targetBytes / images.length) * 0.92 : 0

  for (let index = 0; index < images.length; index += 1) {
    const image = images[index]
    const bitmap = image.bitmap || image
    const dims = pageDimensions(pageSize, { width: bitmap.width, height: bitmap.height })
    const canvas = drawToCanvas(bitmap, dims, fit)
    const blob = perPageTarget
      ? await fitCanvasToJpeg(canvas, perPageTarget)
      : await canvasToJpeg(canvas, quality)
    const dataUrl = await blobToDataUrl(blob)
    const orientation = dims.w >= dims.h ? 'landscape' : 'portrait'

    if (!doc) {
      doc = new jsPDF({ orientation, unit: 'px', format: [dims.w, dims.h], compress: true })
    } else {
      doc.addPage([dims.w, dims.h], orientation)
    }
    doc.addImage(dataUrl, 'JPEG', 0, 0, dims.w, dims.h)
  }

  return doc.output('blob')
}
