export const OUTPUT_FORMATS = [
  { id: 'keep', label: 'Keep Original (JPG / PNG / WebP)', ext: '', mime: '' },
  { id: 'jpg', label: 'JPG', ext: 'jpg', mime: 'image/jpeg' },
  { id: 'png', label: 'PNG', ext: 'png', mime: 'image/png' },
  { id: 'webp', label: 'WebP', ext: 'webp', mime: 'image/webp' },
  { id: 'pdf', label: 'PDF', ext: 'pdf', mime: 'application/pdf' },
]

export const FORMAT_MIME = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  heif: 'image/heif',
  pdf: 'application/pdf',
}

export const FORMAT_EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
  'image/heif': 'heif',
  'application/pdf': 'pdf',
}

export function outputFormatForFile(file) {
  const mime = file?.type || ''
  if (FORMAT_EXT[mime]) return FORMAT_EXT[mime]
  const ext = (file?.name || '').split('.').pop()?.toLowerCase()
  return ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif', 'pdf'].includes(ext)
    ? ext === 'jpeg'
      ? 'jpg'
      : ext
    : 'jpg'
}

export const CONVERTER_TOOLS = [
  {
    id: 'to-jpg',
    title: 'Convert Image to JPG',
    description: 'Flattens transparency onto a pure white #FFFFFF background.',
    badge: 'RGB 8-bit',
    micro: 'WEB COMPATIBLE',
    route: '/convert-to-jpg',
    filters: ['web'],
    tone: 'plain',
  },
  {
    id: 'to-png',
    title: 'Convert Image to PNG',
    description: 'Lossless export preserving full alpha transparency.',
    badge: 'RGBA 32-bit',
    micro: 'FULL ALPHA',
    route: '/convert-to-png',
    filters: ['lossless'],
    tone: 'plain',
  },
  {
    id: 'to-webp',
    title: 'Convert Image to WebP',
    description: 'Modern web compression with quality and KB control.',
    badge: '-35% avg',
    micro: 'WEB OPTIMIZED',
    route: '/convert-to-webp',
    filters: ['web'],
    tone: 'success',
  },
  {
    id: 'to-pdf',
    title: 'Convert Image to PDF',
    description: 'Combine up to 12 images into a single multi-page PDF.',
    badge: 'Multi-page',
    micro: 'DOCUMENT OUTPUT',
    route: '/image-to-pdf',
    filters: ['documents'],
    tone: 'plain',
  },
  {
    id: 'from-pdf',
    title: 'Convert PDF to Images',
    description: 'Render PDF pages locally to JPG or PNG, then bundle them as a ZIP.',
    badge: '72 / 150 / 300 DPI',
    micro: 'DOCUMENT INPUT',
    route: '/pdf-to-images',
    filters: ['documents'],
    tone: 'plain',
  },
  {
    id: 'heic-v2',
    title: 'Convert HEIC Photos',
    description: 'Convert HEIC and HEIF photos and review available EXIF metadata locally.',
    badge: 'EXIF review',
    micro: 'HEIC INPUT',
    route: '/convert-heic',
    filters: ['web'],
    tone: 'plain',
  },
  {
    id: 'svg-v2',
    title: 'SVG to PNG / JPG',
    description: 'Rasterize self-contained static SVGs to PNG or JPG at your chosen scale.',
    badge: 'Up to 4×',
    micro: 'VECTOR RENDERER',
    route: '/convert-svg',
    filters: ['lossless'],
    tone: 'plain',
  },
  {
    id: 'avif-v2',
    title: 'AVIF Batch Export',
    description: 'Convert images in batches to AVIF when supported by your browser.',
    badge: 'Browser support varies',
    micro: 'BATCH EXPORT',
    route: '/convert-to-avif',
    filters: ['web'],
    tone: 'plain',
  },
]

export const DROPZONE_FORMATS = [
  { label: 'JPG', tone: 'plain' },
  { label: 'PNG', tone: 'plain' },
  { label: 'WEBP', tone: 'plain' },
  { label: 'HEIC', tone: 'plain' },
  { label: 'PDF', tone: 'plain' },
]

export const SAMPLES = {
  landscape: {
    label: 'Landscape',
    detail: '3840 × 2160',
    src: './samples/landscape.png',
    name: 'sample-landscape.png',
  },
  architecture: {
    label: 'Architecture',
    detail: '2400 × 3200',
    src: './samples/architecture.png',
    name: 'sample-architecture.png',
  },
  passport: {
    label: 'Passport Portrait',
    detail: '1200 × 1500',
    src: './samples/passport-portrait.png',
    name: 'sample-passport-portrait.png',
  },
  passportAlt: {
    label: 'Studio Portrait',
    detail: '1200 × 1500',
    src: './samples/passport-portrait-2.png',
    name: 'sample-passport-portrait-2.png',
  },
  document: {
    label: 'National ID Doc',
    detail: '1600 × 2200',
    src: './samples/id-document.png',
    name: 'sample-national-id.png',
  },
}
