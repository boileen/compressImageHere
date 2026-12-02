import { useLocation } from 'react-router-dom'

const guides = {
  '/': [
    ['How to resize an image while keeping its aspect ratio', 'how-to-resize-an-image-while-keeping-its-aspect-ratio'],
    ['How to resize images for a specific pixel dimension', 'how-to-resize-images-for-a-specific-pixel-dimension'],
    ['Why images look blurry after resizing', 'why-images-look-blurry-after-resizing'],
  ],
  '/crop-image': [
    ['How to resize an image while keeping its aspect ratio', 'how-to-resize-an-image-while-keeping-its-aspect-ratio'],
    ['How to resize images for a specific pixel dimension', 'how-to-resize-images-for-a-specific-pixel-dimension'],
  ],
  '/compress': [
    ['How to reduce an image for a strict upload limit', 'how-to-reduce-an-image-for-a-strict-upload-limit'],
    ['How to reduce image size without changing dimensions', 'how-to-reduce-image-size-without-changing-dimensions'],
    ['How to compress images without visible quality loss', 'how-to-compress-images-without-visible-quality-loss'],
  ],
  '/convert': [
    ['JPEG vs PNG for photographs and graphics', 'jpeg-vs-png-for-photographs-and-graphics'],
    ['How to convert HEIC photos to JPEG', 'how-to-convert-heic-photos-to-jpeg-for-compatibility'],
    ['Why transparent images get a black or white background', 'why-transparent-images-get-a-black-or-white-background'],
  ],
}

export default function RelatedGuides() {
  const { pathname } = useLocation()
  const items = guides[pathname] || (pathname.startsWith('/convert-to-') ? guides['/convert'] : null)
  if (!items) return null
  return <section aria-labelledby="related-guides-title" className="px-margin-mobile pb-12 md:px-margin">
    <div className="mx-auto max-w-5xl rounded-card border border-border bg-surface p-space-lg">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="related-guides-title" className="font-headline-md text-text">Helpful guides</h2><a href="/blog/" className="font-label-md text-primary hover:underline">View all guides →</a></div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{items.map(([title, slug]) => <li key={slug}><a className="block rounded-control bg-surface-muted p-3 font-body-sm text-text hover:text-primary" href={`/blog/${slug}/`}>{title} →</a></li>)}</ul>
    </div>
  </section>
}
