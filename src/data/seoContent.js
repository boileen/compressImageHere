const PRIVACY_FAQ = {
  question: 'Are my images uploaded anywhere?',
  answer:
    'No. Decoding, resizing, compression, cropping, and PDF work all run in your browser. compressImageHere has no upload endpoint, no account system, and no server-side image processing.',
}

const LIMIT_FAQ = {
  question: 'How many images can I process at once?',
  answer:
    'A batch accepts up to 12 files and 150 MB total. Processing runs two files at a time to keep memory use predictable on laptops and phones.',
}

export const ROUTE_CONTENT = {
  resize: {
    title: 'Image Resizer Online Free',
    description:
      'Resize images and photos in JPG, PNG, WebP, HEIC, or PDF using pixels, inches, cm, or mm. Instant local results, zero uploads, no sign-up.',
    breadcrumb: null,
    badge: 'BROWSER-LOCAL ENGINE · 0 KB UPLOADED',
    stepsTitle: 'Simple Three-Step Execution',
    steps: [
      { title: 'Drop Your Files', body: 'Add up to 12 images from your device.', tag: '12 FILES MAX' },
      { title: 'Set Dimensions & KB', body: 'Choose pixels, print units, or percent, then optionally cap the file size.', tag: 'PX · IN · CM · MM · %' },
      { title: 'Download Locally', body: 'Review real before/after metrics and save individual files or a ZIP.', tag: '0 KB UPLOADED' },
    ],
    capabilitiesTitle: 'Built for Exact Technical Demands',
    capabilitiesSummary:
      'A precise local pipeline for social assets, print layouts, and portal submissions — with numbers you can verify.',
    capabilities: [
      {
        title: 'Simultaneous Resize & Compress',
        body: 'Set target pixels and a KB ceiling in one pass without re-uploading across separate tools.',
        widgetType: 'pipeline',
        widgetMeta: { title: 'Dual Engine Pipeline', subtitle: 'Canvas Resize + Quality Search', stat: '1 pass' },
      },
      {
        title: 'Hit Exact Portal KB Limits',
        body: 'Binary-search encoding keeps the highest quality under strict portal ceilings like 200 KB or 50 KB.',
        widgetType: 'progress',
        widgetMeta: { left: 'File Ceiling Target (200 KB)', right: 'Verified under cap', pct: 92 },
      },
      {
        title: 'Physical Print Units (Inch/CM/MM + DPI)',
        body: 'Inches, cm, and mm convert to exact output pixels using your chosen DPI.',
        widgetType: 'pills',
        widget: ['300 DPI Standard', '600 DPI Archival', 'Auto-Calculation'],
      },
      {
        title: '100% Browser-Local Privacy',
        body: 'Image bytes never leave the device. No accounts, no watermarks, no cloud storage.',
        widgetType: 'transfer',
        widgetMeta: { label: 'Server Data Transfer', value: '0.00 MB' },
      },
    ],
    faqs: [
      {
        question: 'Which units can I use for resizing?',
        answer:
          'Pixels, inches, centimetres, millimetres, and percent. Physical units use the DPI shown in the panel to calculate exact output pixels.',
      },
      {
        question: 'Can I resize and compress in one pass?',
        answer:
          'Yes. Enable Target File Size Limit and enter a KB or MB ceiling. The engine resizes first, then searches for the best encoding under that limit.',
      },
      PRIVACY_FAQ,
      LIMIT_FAQ,
    ],
  },
  compress: {
    title: 'Reduce Image Size in KB',
    description:
      'Compress images to an exact KB limit for government, job, visa, and college forms — locally, in your browser.',
    breadcrumb: [
      { label: 'Home', to: '/' },
      { label: 'Reduce Image Size in KB' },
    ],
    badge: 'BROWSER-LOCAL QUALITY + SCALE PASSES ACTIVE',
    stepsTitle: 'Targeted Size Reduction',
    steps: [
      { title: 'Select Target KB', body: 'Type an exact ceiling or pick a portal preset.', tag: '20 KB – 1 MB' },
      { title: 'Choose a Method', body: 'Auto, Scale, or Fixed size depending on what you must preserve.', tag: '3 METHODS' },
      { title: 'Download the Batch', body: 'Real before/after KB, dimensions, and savings on every row.', tag: 'ZIP EXPORT' },
    ],
    capabilitiesTitle: 'Built for Portal-Ready Files',
    capabilitiesSummary:
      'Built for portrait uploads, signatures, scanned documents, and strict government portals.',
    capabilities: [
      { title: 'Exact KB Ceiling', body: 'Quality search keeps the best result that fits under the target.', widget: ['File ceiling: 200 KB', 'Result verified'] },
      { title: 'Three Compression Modes', body: 'Auto balances quality and scale; Scale reduces pixels; Fixed holds dimensions.', widget: ['AUTO', 'SCALE', 'FIXED'] },
      { title: 'Portal Presets', body: 'One click loads common SSC, UPSC, visa, exam, and university limits.', widget: ['6 presets', 'Live target state'] },
      { title: 'No Re-upload Loop', body: 'Resize and compress together without moving files between tools.', widget: ['Server data transfer', '0.00 MB'] },
    ],
    faqs: [
      {
        question: 'How does the engine hit a specific KB limit?',
        answer:
          'It searches encoding quality first, then applies proportional scale-down passes when quality alone cannot reach the ceiling. The result is checked and reported in real bytes.',
      },
      {
        question: 'What happens if a target is physically impossible?',
        answer:
          'Fixed size mode reports that the minimum size was reached and keeps the smallest valid result. It never claims a target was met when it was not.',
      },
      PRIVACY_FAQ,
      LIMIT_FAQ,
    ],
  },
  convert: {
    title: 'Convert Images Between Supported Formats',
    description:
      'A local directory of one-click image and document converters. Nothing is uploaded, no account is needed.',
    breadcrumb: [
      { label: 'Home', to: '/' },
      { label: 'Convert' },
    ],
    badge: 'BROWSER-LOCAL ZERO-SERVER PIPELINE',
    stepsTitle: 'Convert Without Leaving the Page',
    steps: [
      { title: 'Pick a Converter', body: 'Open a route with the output format already locked.', tag: '5 LIVE ROUTES' },
      { title: 'Drop Your Files', body: 'Add images or a PDF and adjust route-specific options.', tag: 'LOCAL ONLY' },
      { title: 'Download the Result', body: 'Save converted files or a ZIP of PDF pages.', tag: 'NO WATERMARKS' },
    ],
    capabilitiesTitle: 'Technical Format Support',
    capabilitiesSummary:
      'Native browser codecs for everyday formats, plus locally loaded codecs for HEIC and PDF work.',
    capabilities: [
      { title: 'Web-Optimized Output', body: 'JPG, PNG, and WebP exports use the browser’s own encoders.', widget: ['JPG', 'PNG', 'WEBP'] },
      { title: 'Document Conversion', body: 'Images to one PDF, or PDF pages to a JPG/PNG ZIP.', widget: ['PDF OUT', 'PDF IN'] },
      { title: 'Lazy-Loaded Codecs', body: 'HEIC and PDF libraries download only when those files are used.', widget: ['heic2any', 'pdfjs-dist', 'jsPDF'] },
      { title: 'Zero Server Bandwidth', body: 'No image bytes are transmitted at any point in the flow.', widget: ['Server data transfer', '0.00 MB'] },
    ],
    faqs: [
      {
        question: 'Which converters are live in v1?',
        answer:
          'Convert to JPG, PNG, and WebP, Convert Image to PDF, and Convert PDF to Images. AVIF, SVG, and a dedicated HEIC route are planned for v2 but HEIC input works in all live tools.',
      },
      {
        question: 'Does PDF conversion upload my document?',
        answer:
          'No. A local PDF worker renders pages in the browser and jsPDF builds PDFs locally. The files stay in memory until you download them.',
      },
      PRIVACY_FAQ,
      LIMIT_FAQ,
    ],
  },
  'to-jpg': {
    title: 'Convert Image to JPG',
    description:
      'Convert images to JPG locally. Transparency is flattened onto pure white, with no upload and no watermark.',
    breadcrumb: [
      { label: 'Home', to: '/' },
      { label: 'Convert', to: '/convert' },
      { label: 'Convert Image to JPG' },
    ],
    badge: 'OUTPUT LOCKED · JPG',
    stepsTitle: 'One-Format Conversion',
    steps: [
      { title: 'Add Images', body: 'JPG, PNG, WebP, or HEIC files stay on your device.', tag: '12 FILES MAX' },
      { title: 'Set Quality', body: 'Choose a quality level or an optional KB ceiling.', tag: '0.05 – 0.95' },
      { title: 'Download JPGs', body: 'Get real before/after bytes and dimensions.', tag: 'NO WATERMARKS' },
    ],
    capabilitiesTitle: 'JPG Output Controls',
    capabilitiesSummary: 'Predictable RGB files for web pages, portals, and email attachments.',
    capabilities: [
      { title: 'White Background Flatten', body: 'Transparent pixels become #FFFFFF instead of black.', widget: ['RGB 8-bit', '#FFFFFF'] },
      { title: 'Optional KB Cap', body: 'Apply a target size after conversion.', widget: ['Quality search', 'Scale fallback'] },
      { title: 'Batch Safe', body: 'Two files at a time, with bitmaps closed after each item.', widget: ['CONCURRENCY 2'] },
      { title: 'Local Only', body: 'No account, no upload, no server processing.', widget: ['0 KB UPLOADED'] },
    ],
    faqs: [
      { question: 'What happens to transparency?', answer: 'It is flattened onto pure white before encoding, because JPG does not support an alpha channel.' },
      { question: 'Can I set a target KB?', answer: 'Yes. The optional target-size control applies the same quality and scale pipeline used by the compressor.' },
      PRIVACY_FAQ,
      LIMIT_FAQ,
    ],
  },
  'to-png': {
    title: 'Convert Image to PNG',
    description: 'Convert images to lossless PNG locally, preserving alpha transparency where present.',
    breadcrumb: [
      { label: 'Home', to: '/' },
      { label: 'Convert', to: '/convert' },
      { label: 'Convert Image to PNG' },
    ],
    badge: 'OUTPUT LOCKED · PNG',
    stepsTitle: 'Lossless Local Export',
    steps: [
      { title: 'Add Images', body: 'Bring JPG, WebP, PNG, or HEIC files.', tag: 'LOCAL INPUT' },
      { title: 'Choose Size Control', body: 'Keep lossless output or reduce a palette to meet a KB cap.', tag: 'ALPHA SAFE' },
      { title: 'Download PNGs', body: 'Real output bytes are shown for every file.', tag: 'NO WATERMARKS' },
    ],
    capabilitiesTitle: 'PNG Output Controls',
    capabilitiesSummary: 'Keep transparency for design work, or reduce palettes when size matters more.',
    capabilities: [
      { title: 'Alpha Preserved', body: 'Canvas export keeps full RGBA transparency.', widget: ['RGBA 32-bit'] },
      { title: 'Palette Reduction', body: 'When a KB cap is set, palette sizes step down from 256 to 16 colours.', widget: ['256', '128', '64', '32', '16'] },
      { title: 'Batch Safe', body: 'Memory is released after each item.', widget: ['CONCURRENCY 2'] },
      { title: 'Local Only', body: 'No image bytes leave the browser.', widget: ['0 KB UPLOADED'] },
    ],
    faqs: [
      { question: 'Is PNG conversion lossless?', answer: 'Without a KB cap, the browser’s PNG encoder preserves the rendered pixels and alpha channel.' },
      { question: 'What does palette reduction do?', answer: 'It lowers the number of colours to shrink the file. It is only used when you set a target size.' },
      PRIVACY_FAQ,
      LIMIT_FAQ,
    ],
  },
  'to-webp': {
    title: 'Convert Image to WebP',
    description: 'Convert images to WebP locally with browser-native encoding and optional KB control.',
    breadcrumb: [
      { label: 'Home', to: '/' },
      { label: 'Convert', to: '/convert' },
      { label: 'Convert Image to WebP' },
    ],
    badge: 'OUTPUT LOCKED · WEBP',
    stepsTitle: 'Modern Web Output',
    steps: [
      { title: 'Add Images', body: 'JPG, PNG, HEIC, or WebP inputs are accepted.', tag: '12 FILES MAX' },
      { title: 'Choose Quality', body: 'Pick a quality level or a maximum KB size.', tag: 'QUALITY CONTROL' },
      { title: 'Download WebPs', body: 'Review verified before/after sizes.', tag: 'WEB READY' },
    ],
    capabilitiesTitle: 'WebP Output Controls',
    capabilitiesSummary: 'Smaller web assets with the same local-only guarantee.',
    capabilities: [
      { title: 'Quality Search', body: 'Binary search finds the highest quality under a cap.', widget: ['7 STEPS'] },
      { title: 'Scale Fallback', body: 'Proportional downscaling is used only when needed.', widget: ['× 0.9 PASSES'] },
      { title: 'Batch Safe', body: 'Two concurrent items, bitmaps closed.', widget: ['CONCURRENCY 2'] },
      { title: 'Local Only', body: 'No server round trip.', widget: ['0 KB UPLOADED'] },
    ],
    faqs: [
      { question: 'Does every browser support WebP?', answer: 'Modern browsers do. If the browser cannot encode WebP, the tool reports a clear error instead of producing a broken file.' },
      { question: 'Can I target a file size?', answer: 'Yes. Target KB applies quality search first, then scale fallback.' },
      PRIVACY_FAQ,
      LIMIT_FAQ,
    ],
  },
  'image-to-pdf': {
    title: 'Convert Image to PDF',
    description: 'Combine up to 12 images into one multi-page PDF locally, with Auto-fit, A4, or Letter pages.',
    breadcrumb: [
      { label: 'Home', to: '/' },
      { label: 'Convert', to: '/convert' },
      { label: 'Convert Image to PDF' },
    ],
    badge: 'OUTPUT LOCKED · MULTI-PAGE PDF',
    stepsTitle: 'Images Into One Document',
    steps: [
      { title: 'Add Up To 12 Images', body: 'Queue order becomes page order.', tag: '12 PAGES MAX' },
      { title: 'Choose Page Layout', body: 'Auto-fit, A4, or Letter with contain/fill placement.', tag: '3 LAYOUTS' },
      { title: 'Download the PDF', body: 'A single real PDF built in the browser.', tag: 'JS PDF' },
    ],
    capabilitiesTitle: 'Document Output Controls',
    capabilitiesSummary: 'A portable document without a server, upload, or watermark.',
    capabilities: [
      { title: 'Multi-Page Merge', body: 'Images are embedded one page at a time.', widget: ['UP TO 12 IMAGES'] },
      { title: 'Page Presets', body: 'Auto-fit uses source pixels; A4 and Letter use print resolutions.', widget: ['AUTO', 'A4', 'LETTER'] },
      { title: 'Lazy jsPDF', body: 'The PDF builder loads only for this route.', widget: ['ON DEMAND'] },
      { title: 'Local Only', body: 'Nothing is uploaded.', widget: ['0 KB UPLOADED'] },
    ],
    faqs: [
      { question: 'Can I reorder pages?', answer: 'Yes. Drag cards in the Page Order list, use the up/down buttons, or toggle Reverse Order before building the PDF.' },
      { question: 'What page sizes are available?', answer: 'Auto-fit, A4 at 300 DPI, and Letter at 300 DPI.' },
      PRIVACY_FAQ,
      LIMIT_FAQ,
    ],
  },
  'pdf-to-images': {
    title: 'Convert PDF to Images',
    description: 'Render PDF pages locally to JPG or PNG at 72, 150, or 300 DPI and download them as a ZIP.',
    breadcrumb: [
      { label: 'Home', to: '/' },
      { label: 'Convert', to: '/convert' },
      { label: 'Convert PDF to Images' },
    ],
    badge: 'INPUT LOCKED · LOCAL PDF WORKER',
    stepsTitle: 'PDF Pages Into Images',
    steps: [
      { title: 'Add a PDF', body: 'The document is read in browser memory only.', tag: 'LOCAL WORKER' },
      { title: 'Pick DPI & Format', body: 'Choose 72, 150, or 300 DPI and JPG or PNG output.', tag: '72 / 150 / 300' },
      { title: 'Download a ZIP', body: 'Every rendered page is bundled locally.', tag: 'JSZIP' },
    ],
    capabilitiesTitle: 'PDF Input Controls',
    capabilitiesSummary: 'Page-by-page rendering with a local worker and clear page filenames.',
    capabilities: [
      { title: 'Selectable Resolution', body: 'DPI controls the rendered canvas scale.', widget: ['72', '150', '300'] },
      { title: 'JPG or PNG', body: 'Pick the output codec before rendering.', widget: ['JPG', 'PNG'] },
      { title: 'ZIP Bundle', body: 'Pages are named page-01, page-02, and so on.', widget: ['PAGE-01', 'PAGE-02'] },
      { title: 'Local Only', body: 'No PDF is uploaded.', widget: ['0 KB UPLOADED'] },
    ],
    faqs: [
      { question: 'Which DPI should I use?', answer: '72 DPI is for screen previews, 150 DPI for general use, and 300 DPI for print-quality pages.' },
      { question: 'How are pages packaged?', answer: 'Rendered pages are bundled into one ZIP with numbered filenames.' },
      PRIVACY_FAQ,
      { question: 'What if my browser cannot render the PDF?', answer: 'The tool shows a clear fallback message instead of a broken download. Try a current version of Chrome, Edge, Firefox, or Safari.' },
    ],
  },
  passport: {
    title: 'Resize Image to Passport Size',
    description:
      'Country-compliant 2×2 inch and 35×45 mm photos with no watermarks, ready to print or upload.',
    breadcrumb: [
      { label: 'Home', to: '/' },
      { label: 'Passport & Visa' },
      { label: 'Resize image to passport size' },
    ],
    badge: 'BROWSER-LOCAL PIPELINE · ALIGNMENT GUIDE',
    stepsTitle: 'Photo Ready In Three Steps',
    steps: [
      { title: 'Choose a Photo', body: 'Upload a portrait or open the webcam.', tag: 'JPG · PNG · WEBP · HEIC' },
      { title: 'Align & Fill', body: 'Drag, zoom, rotate, and apply a white backdrop fill.', tag: 'MANUAL CONTROLS' },
      { title: 'Export or Print', body: 'Save the digital photo or a cut-guide print sheet.', tag: '4R / A4' },
    ],
    capabilitiesTitle: 'Alignment & Compliance Guide',
    capabilitiesSummary:
      'Manual controls and exact dimensions — not automated biometrics or guaranteed authority approval.',
    capabilities: [
      { title: 'Country Templates', body: 'US, UK/EU, India, Canada, and Nigeria dimensions.', widget: ['600 × 600', '413 × 531', '591 × 827'] },
      { title: 'White Backdrop Fill', body: 'Cover transparent or letterboxed edges with #FFFFFF.', widget: ['RGB 255'] },
      { title: 'Print Sheet Tiler', body: '4R and A4 sheets include 1px cut guides.', widget: ['4R', 'A4'] },
      { title: 'Optional KB Cap', body: 'Apply a portal ceiling after cropping.', widget: ['240 KB', '100 KB'] },
    ],
    faqs: [
      { question: 'Does compressImageHere automatically remove backgrounds?', answer: 'No. It provides a manual White Backdrop Fill for transparent or letterboxed edges. It does not perform AI background removal.' },
      { question: 'Will the photo be accepted by an authority?', answer: 'compressImageHere produces the listed dimensions and print layout. Acceptance depends on the destination authority; use the Alignment & Compliance Guide and check current rules.' },
      PRIVACY_FAQ,
      { question: 'Can I use a webcam?', answer: 'Yes, where the browser grants camera permission. If access is denied or unavailable, the picker opens so you can select a file instead.' },
    ],
  },
}

export function getSeoContent(routeId) {
  return ROUTE_CONTENT[routeId] || ROUTE_CONTENT.resize
}
