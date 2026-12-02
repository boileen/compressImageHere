import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises'
import path from 'node:path'

const root = process.cwd()
const dist = path.join(root, 'dist')
const guides = JSON.parse(await readFile(path.join(root, 'content/guides.json'), 'utf8')).filter((guide) => guide.status === 'published')
const slugs = new Set(guides.map((guide) => guide.slug))
if (slugs.size !== guides.length || guides.some((guide) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(guide.slug))) throw new Error('Guide slugs must be unique and URL-safe.')
const siteUrl = process.env.SITE_URL?.replace(/\/$/, '')
if (siteUrl && !/^https?:\/\//.test(siteUrl)) throw new Error('SITE_URL must be an absolute HTTP(S) URL.')
if (siteUrl && new URL(siteUrl).pathname !== '/') throw new Error('SITE_URL must be an origin without a path; guide pages currently require root deployment.')
const esc = (value = '') => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;')
const json = (value) => JSON.stringify(value).replaceAll('<', '\\u003c')
const url = (slug) => `/blog/${slug}/`
const tools = [ ['Resize', '/'], ['Crop', '/crop-image'], ['Compress', '/compress'], ['Passport / Visa', '/passport-size'], ['Convert', '/convert'] ]
const links = tools.map(([label, href]) => `<a href="${href}">${esc(label)}</a>`).join('')
const logo = '<img src="/blog/assets/logo.png" alt="compressImageHere" width="220" height="38">'
const guideLinks = `${links}<a href="/blog/" aria-current="page">Guides</a>`

function layout({ title, description, pathname, body, schema }) {
  const canonical = siteUrl ? `<link rel="canonical" href="${esc(siteUrl + pathname)}"><meta property="og:url" content="${esc(siteUrl + pathname)}">` : ''
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#fbf8fc"><title>${esc(title)} · compressImageHere</title><meta name="description" content="${esc(description)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="${schema ? 'article' : 'website'}">${canonical}<link rel="icon" type="image/png" href="/favicon.png"><link rel="stylesheet" href="/blog/assets/guides.css"><link rel="stylesheet" href="/blog/assets/guides-shell.css">${schema && siteUrl ? `<script type="application/ld+json">${json(schema)}</script>` : ''}</head><body><header class="header"><div class="header-inner"><a href="/" class="logo" aria-label="compressImageHere home">${logo}</a><nav class="desktop-nav" aria-label="Main navigation">${guideLinks}</nav></div><nav class="mobile-nav" aria-label="Mobile navigation">${guideLinks}</nav></header><main>${body}</main><footer id="privacy" class="footer"><div class="footer-inner"><div class="footer-brand">${logo}<span>© 2026 compressImageHere. 100% client-side privacy verified.</span></div><nav aria-label="Footer navigation">${links}<a href="/blog/">Guides</a><a href="/#privacy">Privacy Guarantee</a></nav></div></footer></body></html>`
}

function safeLink(href) {
  if (!href) return null
  let parsed
  try { parsed = new URL(href, 'https://compressimagehere.com') } catch { return null }
  if (!['http:', 'https:'].includes(parsed.protocol)) return null
  if (parsed.hostname === 'compressimagehere.com' || parsed.hostname === 'www.compressimagehere.com') {
    if (parsed.pathname === '/') return '/'
    const match = parsed.pathname.match(/^\/blog\/([^/]+)\/?$/)
    return match && slugs.has(match[1]) ? url(match[1]) : null
  }
  return parsed.href
}

function renderParts(parts) {
  return parts.map((part) => {
    const text = esc(part.text)
    const href = safeLink(part.href)
    return href ? `<a href="${esc(href)}">${text}</a>` : text
  }).join('')
}
function card(guide) {
  return `<article class="card" data-guide data-search="${esc(`${guide.title} ${guide.description}`.toLowerCase())}" data-category="${esc(guide.category)}"><p class="eyebrow">${esc(guide.category)}</p><h2><a href="${url(guide.slug)}">${esc(guide.title)}</a></h2><p>${esc(guide.description)}</p><a class="read" href="${url(guide.slug)}">Read guide →</a></article>`
}
function relevantTool(guide) {
  if (guide.category === 'Resizing' || /resiz|aspect.ratio/i.test(guide.title)) return ['Open the image resizer', '/']
  if (guide.category === 'Image formats' || guide.category === 'Conversion' || /jpeg|png|heic|transparen/i.test(guide.title)) return ['Explore conversion tools', '/convert']
  return ['Open the image compressor', '/compress']
}

await mkdir(path.join(dist, 'blog/assets'), { recursive: true })
await copyFile(path.join(root, 'src/assets/compress-image-here-logo.png'), path.join(dist, 'blog/assets/logo.png'))
await copyFile(path.join(root, 'scripts/guides.css'), path.join(dist, 'blog/assets/guides.css'))
await copyFile(path.join(root, 'scripts/guides-shell.css'), path.join(dist, 'blog/assets/guides-shell.css'))
for (const [family, weight] of [['dm-sans', 400], ['dm-sans', 600], ['jetbrains-mono', 500]]) {
  const filename = `${family}-latin-${weight}-normal.woff2`
  await copyFile(path.join(root, 'node_modules', '@fontsource', family, 'files', filename), path.join(dist, 'blog/assets', filename))
}
await copyFile(path.join(root, 'scripts/guides-search.js'), path.join(dist, 'blog/assets/guides-search.js'))
const categories = [...new Set(guides.map((guide) => guide.category))].sort()
const index = `<section class="hero"><p class="eyebrow">Learn at your own pace</p><h1>Image Guides</h1><p>Practical advice for compressing, resizing, cropping, and converting images.</p></section><section class="container"><div class="filters"><label>Search guides<input id="guide-search" type="search" placeholder="Search by topic"></label><label>Category<select id="guide-category"><option value="">All categories</option>${categories.map((category) => `<option value="${esc(category)}">${esc(category)}</option>`).join('')}</select></label></div><div class="grid">${guides.map(card).join('')}</div><p id="no-results" class="empty" hidden>No guides match your search. Try a different term or category.</p></section><script src="/blog/assets/guides-search.js" defer></script>`
await writeFile(path.join(dist, 'blog/index.html'), layout({ title: 'Image Guides', description: 'Practical guides to image compression, resizing, and conversion.', pathname: '/blog/', body: index }))

for (const guide of guides) {
  const out = path.join(dist, 'blog', guide.slug)
  await mkdir(out, { recursive: true })
  const [toolLabel, toolHref] = relevantTool(guide)
  const body = guide.blocks.filter((block) => !block.parts.some((part) => part.href && /^https?:\/\/(?:www\.)?compressimagehere\.com\/blog\//i.test(part.href) && !safeLink(part.href)))
    .map((block) => `<${block.type === 'heading' ? 'h2' : 'p'}>${renderParts(block.parts)}</${block.type === 'heading' ? 'h2' : 'p'}>`).join('\n')
  const related = guides.filter((other) => other.slug !== guide.slug && other.category === guide.category).slice(0, 3)
  const content = `<div class="article-layout"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span>›</span> <a href="/blog/">Guides</a> <span>›</span> ${esc(guide.title)}</nav><article><p class="eyebrow">${esc(guide.category)}</p><h1>${esc(guide.title)}</h1><div class="article-body">${body}</div><div class="tool-callout"><div><h2>Ready to work on your image?</h2><p>Use our tools directly in your browser.</p></div><a class="button" href="${toolHref}">${toolLabel} →</a></div></article>${related.length ? `<section class="related"><h2>Related guides</h2><div class="grid">${related.map(card).join('')}</div></section>` : ''}<a class="back" href="/blog/">← All guides</a></div>`
  const schema = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'BlogPosting', headline: guide.title, description: guide.description, mainEntityOfPage: siteUrl ? siteUrl + url(guide.slug) : undefined },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl ? `${siteUrl}/` : undefined },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: siteUrl ? `${siteUrl}/blog/` : undefined },
      { '@type': 'ListItem', position: 3, name: guide.title, item: siteUrl ? siteUrl + url(guide.slug) : undefined },
    ] },
  ] }
  await writeFile(path.join(out, 'index.html'), layout({ title: guide.title, description: guide.description, pathname: url(guide.slug), body: content, schema }))
}

if (siteUrl) {
  const paths = ['/', '/crop-image', '/compress', '/passport-size', '/convert', '/convert-to-jpg', '/convert-to-png', '/convert-to-webp', '/image-to-pdf', '/pdf-to-images', '/convert-heic', '/convert-svg', '/convert-to-avif', '/blog/', ...guides.map((guide) => url(guide.slug))]
  await writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((item) => `<url><loc>${esc(siteUrl + item)}</loc></url>`).join('')}</urlset>`)
}
await writeFile(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n${siteUrl ? `Sitemap: ${siteUrl}/sitemap.xml\n` : ''}`)
console.log(`Built ${guides.length} static guides.${siteUrl ? '' : ' Set SITE_URL at build time to generate canonical URLs and a sitemap.'}`)
