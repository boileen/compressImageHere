import { useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import { useBatch } from '../../context/BatchContext.jsx'
import { baseAsset } from '../../utils/format.js'

export default function SampleRow({
  samples = [],
  caption = 'OR TRY WITH SAMPLE IMAGES:',
  variant = 'cards',
  replaceQueue = false,
  className = '',
}) {
  const { addFiles, clearAll } = useBatch()
  const [loading, setLoading] = useState(null)

  const useSample = async (sample) => {
    try {
      setLoading(sample.name)
      const response = await fetch(baseAsset(sample.src))
      if (!response.ok) throw new Error('Sample asset unavailable')
      const blob = await response.blob()
      const file = new File([blob], sample.name, { type: blob.type || 'image/png' })
      if (replaceQueue) clearAll()
      addFiles([file])
    } catch {
      // The sample is local; a failure means the static asset is missing, not an upload issue.
    } finally {
      setLoading(null)
    }
  }

  if (samples.length === 0) return null

  const buttons = samples.map((sample) => (
    <button
      key={sample.name}
      type="button"
      disabled={loading === sample.name}
      onClick={() => useSample(sample)}
      className="group flex items-center gap-2.5 rounded-xl border border-border bg-surface p-1.5 pr-3.5 text-left shadow-card transition-all hover:-translate-y-0.5 hover:border-primary disabled:opacity-60"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-muted">
        {loading === sample.name ? (
          <LoaderCircle size={16} className="animate-spin text-primary" aria-hidden="true" />
        ) : (
          <img src={baseAsset(sample.src)} alt={sample.label} className="h-full w-full object-cover" />
        )}
      </span>
      <span className="min-w-0">
        <span className="block truncate font-label-md text-text transition-colors group-hover:text-primary">
          {sample.label}
        </span>
        <span className="block truncate font-metric-sm text-text-subtle">{sample.detail}</span>
      </span>
    </button>
  ))

  if (variant === 'bar') {
    return (
      <div
        className={`flex flex-col items-center justify-between gap-3 rounded-xl border border-border bg-surface-muted/70 p-3.5 shadow-card sm:flex-row ${className}`}
      >
        <span className="shrink-0 font-label-md text-text-muted">{caption}</span>
        <div className="flex flex-wrap items-center justify-center gap-2.5">{buttons}</div>
      </div>
    )
  }

  return (
    <div className={className}>
      <p className="text-center font-label-sm uppercase tracking-[0.14em] text-text-subtle">{caption}</p>
      <div className="mt-space-sm flex flex-wrap justify-center gap-space-sm">{buttons}</div>
    </div>
  )
}
