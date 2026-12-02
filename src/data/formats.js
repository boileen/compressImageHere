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
    description: 'Dedicated HEIC workspace with EXIF review is planned for v2. HEIC input already works in every tool.',
    badge: 'Planned v2',
    micro: 'ROADMAP',
    route: null,
    filters: ['web'],
    tone: 'muted',
  },
  {
    id: 'svg-v2',
    title: 'SVG to PNG / JPG',
    description: 'Vector rasterisation controls are planned for v2; no SVG upload is performed today.',
    badge: 'Planned v2',
    micro: 'ROADMAP',
    route: null,
    filters: ['lossless'],
    tone: 'muted',
  },
  {
    id: 'avif-v2',
    title: 'AVIF Batch Export',
    description: 'AVIF output is planned for v2 once the browser codec path is verified.',
    badge: 'Planned v2',
    micro: 'ROADMAP',
    route: null,
    filters: ['web'],
    tone: 'muted',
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
