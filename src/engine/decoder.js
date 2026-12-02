import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { DecodeError, UnsupportedFileError } from './errors.js'

const IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp'])
const HEIC_MIME = new Set(['image/heic', 'image/heif'])
const HEIC_EXT = /\.(heic|heif)$/i
const PDF_EXT = /\.pdf$/i

export function isSupported(file) {
  if (!file) return false
  const mime = (file.type || '').toLowerCase()
  return IMAGE_MIME.has(mime) || HEIC_MIME.has(mime) || HEIC_EXT.test(file.name) || PDF_EXT.test(file.name)
}

export async function decodeHeic(file) {
  try {
    const module = await import('heic2any')
    const convert = module.default
    const output = await convert({ blob: file, toType: 'image/jpeg', quality: 0.92 })
    return Array.isArray(output) ? output[0] : output
  } catch (error) {
    throw new DecodeError(`HEIC decode failed: ${error.message}`)
  }
}

export async function decodeImage(file) {
  const mime = (file.type || '').toLowerCase()

  if (PDF_EXT.test(file.name) || mime === 'application/pdf') {
    throw new UnsupportedFileError('PDF input belongs on the PDF to Images converter.')
  }

  try {
    let source = file
    if (HEIC_MIME.has(mime) || HEIC_EXT.test(file.name)) {
      source = await decodeHeic(file)
    } else if (!IMAGE_MIME.has(mime)) {
      throw new UnsupportedFileError(`Unsupported image type: ${mime || file.name}`)
    }

    const bitmap = await createImageBitmap(source)
    if (!bitmap?.width || !bitmap?.height) throw new DecodeError('The decoded image has no dimensions.')
    return { bitmap, width: bitmap.width, height: bitmap.height, mime: source.type || mime }
  } catch (error) {
    if (error instanceof UnsupportedFileError || error instanceof DecodeError) throw error
    throw new DecodeError(`Image decode failed: ${error.message}`)
  }
}

export async function decodePdf(file, dpi = 150) {
  if (!PDF_EXT.test(file.name) && file.type !== 'application/pdf') {
    throw new UnsupportedFileError('A PDF file is required for this converter.')
  }

  try {
    const pdfjs = await import('pdfjs-dist')
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl
    const data = await file.arrayBuffer()
    const pdf = await pdfjs.getDocument({ data }).promise
    const scale = Math.max(0.1, Number(dpi) || 150) / 72
    const pages = []

    try {
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        const page = await pdf.getPage(pageNumber)
        const viewport = page.getViewport({ scale })
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(viewport.width))
        canvas.height = Math.max(1, Math.round(viewport.height))
        const context = canvas.getContext('2d', { alpha: false })
        context.fillStyle = '#FFFFFF'
        context.fillRect(0, 0, canvas.width, canvas.height)
        await page.render({ canvasContext: context, viewport }).promise
        const bitmap = await createImageBitmap(canvas)
        pages.push({ bitmap, width: canvas.width, height: canvas.height, pageNumber })
        page.cleanup()
      }
    } finally {
      await pdf.destroy()
    }

    if (pages.length === 0) throw new DecodeError('The PDF contains no renderable pages.')
    return pages
  } catch (error) {
    if (error instanceof DecodeError || error instanceof UnsupportedFileError) throw error
    throw new DecodeError(`PDF decode failed: ${error.message}`)
  }
}
