export const RESIZE_UNITS = [
  { id: 'PX', label: 'PX', suffix: 'px' },
  { id: 'INCH', label: 'INCH', suffix: 'in' },
  { id: 'CM', label: 'CM', suffix: 'cm' },
  { id: 'MM', label: 'MM', suffix: 'mm' },
  { id: '%', label: '%', suffix: '%' },
]

export const RESIZE_PRESETS = [
  { id: 'custom', label: 'Custom', w: 0, h: 0 },
  { id: 'full-hd', label: 'Full HD 1080p (1920 × 1080)', w: 1920, h: 1080, unit: 'PX' },
  { id: 'instagram-square', label: 'Instagram Square (1080 × 1080)', w: 1080, h: 1080, unit: 'PX' },
  { id: 'instagram-portrait', label: 'Instagram Portrait (1080 × 1350)', w: 1080, h: 1350, unit: 'PX' },
  { id: 'youtube-thumb', label: 'YouTube Thumbnail (1280 × 720)', w: 1280, h: 720, unit: 'PX' },
  { id: 'passport-2x2', label: 'Passport (2 × 2 inch · 300 DPI)', w: 2, h: 2, unit: 'INCH', dpi: 300 },
]

export const TARGET_UNITS = [
  { id: 'KB', label: 'KB', bytes: 1024 },
  { id: 'MB', label: 'MB', bytes: 1024 * 1024 },
]

export const TARGET_CHIPS = [
  { value: 20, unit: 'KB', label: '20 KB' },
  { value: 50, unit: 'KB', label: '50 KB' },
  { value: 100, unit: 'KB', label: '100 KB' },
  { value: 200, unit: 'KB', label: '200 KB' },
  { value: 500, unit: 'KB', label: '500 KB' },
  { value: 1, unit: 'MB', label: '1 MB' },
]

export const COMPRESSION_MODES = [
  {
    id: 'auto',
    title: 'Auto',
    subtitle: 'Smart balance',
    description: 'Optimize quality first, then gently scale only if needed.',
  },
  {
    id: 'scale',
    title: 'Scale',
    subtitle: 'Pixel downscale',
    description: 'Reduce pixel dimensions proportionally to protect sharpness.',
  },
  {
    id: 'fixed',
    title: 'Fixed size',
    subtitle: 'Strict ceiling',
    description: 'Keep exact dimensions and adjust encoding quality only.',
  },
]

export const PORTAL_PRESETS = [
  { id: 'us-state', label: 'US Dept of State', limit: '< 240 KB', sublabel: 'DS-160 / Visa', value: 240, unit: 'KB' },
  { id: 'ssc', label: 'Staff Selection SSC', limit: '< 50 KB', sublabel: 'Photo / Signature', value: 50, unit: 'KB' },
  { id: 'upsc', label: 'Civil Services UPSC', limit: '< 100 KB', sublabel: 'ID Verification', value: 100, unit: 'KB' },
  { id: 'schengen', label: 'Schengen Visa Form', limit: '< 300 KB', sublabel: 'EU Consulates', value: 300, unit: 'KB' },
  { id: 'exam', label: 'Online Exam Signature', limit: '< 20 KB', sublabel: 'Digital Signatures', value: 20, unit: 'KB' },
  { id: 'university', label: 'University Portal Docs', limit: '< 500 KB', sublabel: 'Transcripts', value: 500, unit: 'KB' },
]

export const PASSPORT_TEMPLATES = [
  {
    id: 'us',
    label: 'US Passport / Visa Template (2 × 2 inch / 51 × 51 mm)',
    short: 'US Passport / Visa',
    size: '2 × 2 inch (600 × 600 px @ 300 DPI)',
    detail: 'Department of State specification · 600 × 600 px min',
    w: 600,
    h: 600,
    backdrop: 'Pure White (RGB 255)',
  },
  {
    id: 'uk-eu',
    label: 'UK / EU / Schengen (35 × 45 mm)',
    short: 'UK / EU / Schengen',
    size: '35 × 45 mm (413 × 531 px @ 300 DPI)',
    detail: 'ICAO 9303 photo format · 413 × 531 px',
    w: 413,
    h: 531,
    backdrop: 'Pure White (RGB 255)',
  },
  {
    id: 'india',
    label: 'India Passport / OCI (2 × 2 inch)',
    short: 'India Passport / OCI',
    size: '2 × 2 inch (600 × 600 px @ 300 DPI)',
    detail: 'Passport Seva specification · 600 × 600 px min',
    w: 600,
    h: 600,
    backdrop: 'Pure White (RGB 255)',
  },
  {
    id: 'canada',
    label: 'Canada Passport (50 × 70 mm)',
    short: 'Canada Passport',
    size: '50 × 70 mm (591 × 827 px @ 300 DPI)',
    detail: 'IRCC specification · 591 × 827 px',
    w: 591,
    h: 827,
    backdrop: 'Pure White (RGB 255)',
  },
  {
    id: 'nigeria',
    label: 'Nigeria Passport / Visa (35 × 45 mm)',
    short: 'Nigeria Passport / Visa',
    size: '35 × 45 mm (413 × 531 px @ 300 DPI)',
    detail: 'Immigration Service specification · 413 × 531 px',
    w: 413,
    h: 531,
    backdrop: 'Pure White (RGB 255)',
  },
]

export const PAPER_SIZES = [
  { id: 'digital', label: 'Single Digital Photo', w: 0, h: 0 },
  { id: '4r', label: '4R (4 × 6 in) · 6 Photo Grid', w: 1200, h: 1800 },
  { id: 'a4', label: 'A4 (210 × 297 mm) Print Sheet', w: 2480, h: 3508 },
]

export const COUNTRY_PRESETS = [
  {
    id: 'us',
    flag: '🇺🇸',
    badge: 'Standard',
    badgeTone: 'success',
    label: 'United States',
    subtitle: 'Passport, Visa, Green Card & Diversity Lottery',
    dimension: '2 × 2 inch',
    spec: '51 × 51 mm · 600 × 600 px',
    templateId: 'us',
  },
  {
    id: 'schengen',
    flag: '🇪🇺',
    badge: 'Europe',
    badgeTone: 'neutral',
    label: 'UK & Schengen',
    subtitle: 'EU Passport, UK HMPO, Germany, France',
    dimension: '35 × 45 mm',
    spec: '1.38 × 1.77 in · 413 × 531 px',
    templateId: 'uk-eu',
  },
  {
    id: 'india',
    flag: '🇮🇳',
    badge: 'Asia',
    badgeTone: 'neutral',
    label: 'India Passport',
    subtitle: 'Passport Seva, OCI Card, eVisa Portal',
    dimension: '2 × 2 inch',
    spec: '51 × 51 mm · 600 × 600 px',
    templateId: 'india',
  },
  {
    id: 'canada',
    flag: '🇨🇦',
    badge: 'IRCC Spec',
    badgeTone: 'neutral',
    label: 'Canada Passport',
    subtitle: 'Citizenship, Permanent Resident & Visa',
    dimension: '50 × 70 mm',
    spec: '2 × 2.75 in · 591 × 827 px',
    templateId: 'canada',
  },
]

export const CONVERTER_FILTERS = [
  { id: 'all', label: 'All Formats' },
  { id: 'web', label: 'Web Optimized' },
  { id: 'lossless', label: 'Lossless' },
  { id: 'documents', label: 'Documents' },
]

export const ENGINE_MATRIX = [
  {
    format: 'JPG / PNG / WebP',
    decoder: 'Native createImageBitmap',
    encoder: 'Canvas toBlob browser codecs',
    limit: '150 MB total batch',
    memory: 'Bitmap closed after each item',
  },
  {
    format: 'HEIC / HEIF input',
    decoder: 'heic2any (lazy import)',
    encoder: 'Canvas toBlob browser codecs',
    limit: '150 MB total batch',
    memory: 'Decoded bitmap closed immediately',
  },
  {
    format: 'PDF output',
    decoder: 'Image bitmaps',
    encoder: 'jsPDF (lazy import)',
    limit: 'Up to 12 images',
    memory: 'JPEG stream built per page',
  },
  {
    format: 'PDF input',
    decoder: 'pdfjs-dist local worker (lazy)',
    encoder: 'Canvas toBlob browser codecs',
    limit: '72 / 150 / 300 DPI',
    memory: 'One page rendered at a time',
  },
]

export const COMPLIANCE_ITEMS = [
  {
    title: 'Head Positioning & Facial Expression',
    body: 'Keep the head centred with a neutral expression. The guide is an aid, not an automated compliance check.',
  },
  {
    title: 'White & Uniform Background',
    body: 'Use White Backdrop Fill to cover transparent or letterboxed edges with #FFFFFF.',
  },
  {
    title: 'Glasses & Headgear Rules',
    body: 'Check the destination authority’s current rules before submitting. The studio does not auto-detect either.',
  },
  {
    title: 'Print Specs & Paper Type',
    body: 'Print sheets include 1px cut guides. Use matte photo paper and verify the final printed size.',
  },
]
