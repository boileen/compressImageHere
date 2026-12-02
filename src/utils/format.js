export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function formatDims(dims) {
  if (!dims?.w || !dims?.h) return '— × —'
  return `${dims.w.toLocaleString()} × ${dims.h.toLocaleString()}`
}

export function formatPct(saved, original) {
  if (!original || !Number.isFinite(saved)) return '0%'
  return `${Math.max(0, (saved / original) * 100).toFixed(1)}%`
}

export function safeFilename(name) {
  return (
    name
      .replace(/\.[^.]+$/, '')
      .replace(/[^a-z0-9-_]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase() || 'image'
  )
}

export function outputFilename(item, ext, suffix = '') {
  const base = safeFilename(item?.name || 'image')
  const tail = suffix ? `-${suffix}` : ''
  return `${base}${tail}.${ext}`
}

export function downloadBlob(blob, filename) {
  if (!blob || blob.size === 0) return false
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  // Cleanup after the browser has started the download; this is not a processing delay.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return true
}

export function baseAsset(path) {
  const base = import.meta.env.BASE_URL || '/'
  return `${base.replace(/\/$/, '')}/${path.replace(/^\.\//, '').replace(/^\//, '')}`
}
