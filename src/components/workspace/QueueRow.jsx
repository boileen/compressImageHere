import { useEffect } from 'react'
import { Download, FileText, RotateCcw, Trash2 } from 'lucide-react'
import { useBatch } from '../../context/BatchContext.jsx'
import { downloadBlob, formatBytes, formatDims, outputFilename } from '../../utils/format.js'
import { MetricBadge } from '../shared/index.js'

const STATUS_STYLE = {
  ready: 'neutral',
  processing: 'format',
  done: 'success',
  failed: 'error',
  bundled: 'neutral',
  optimized: 'success',
}

const STATUS_LABEL = {
  ready: 'Ready',
  processing: 'Processing',
  done: 'Ready',
  failed: 'Processing Failed',
  bundled: 'Bundled into PDF',
  optimized: 'Already Optimized',
}

export default function QueueRow({ item, onRetry }) {
  const { removeFile, updateItem } = useBatch()

  useEffect(() => {
    if (item.originalDims.w || !item.thumbnailUrl) return undefined
    const image = new Image()
    image.onload = () => {
      if (image.naturalWidth && image.naturalHeight) {
        updateItem(item.id, { originalDims: { w: image.naturalWidth, h: image.naturalHeight } })
      }
    }
    image.src = item.thumbnailUrl
    return () => {
      image.onload = null
    }
  }, [item.id, item.thumbnailUrl, item.originalDims.w, updateItem])

  const result = item.result
  const saved = result ? Math.max(0, item.originalBytes - result.bytes) : 0
  const filename =
    result?.filename ||
    outputFilename(item, result?.format || item.mime.split('/').pop() || 'bin')

  const handleDownload = () => {
    if (!result?.blob) return
    downloadBlob(result.blob, filename)
  }

  return (
    <div className="flex flex-wrap items-center gap-space-md rounded-control border border-border bg-surface p-space-md">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-surface-muted">
        {item.thumbnailUrl ? (
          <img src={item.thumbnailUrl} alt={`Preview of ${item.name}`} className="h-full w-full object-cover" />
        ) : (
          <FileText size={19} className="text-secondary" aria-hidden="true" />
        )}
      </div>

      <div className="min-w-[12rem] flex-1">
        <p className="truncate font-label-md text-text" title={item.name}>
          {item.name}
        </p>
        <p className="mt-0.5 font-metric-sm text-text-muted">
          {formatDims(item.originalDims)}
          {result?.dims && (
            <>
              {' → '}
              <span className="text-primary">{formatDims(result.dims)}</span>
            </>
          )}
          {' px · '}
          {formatBytes(item.originalBytes)}
          {result && (
            <>
              {' → '}
              <span className="text-primary">{formatBytes(result.bytes)}</span>
            </>
          )}
        </p>
        {item.error && <p className="mt-1 font-body-sm text-error">{item.error.message || item.error}</p>}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-space-sm">
        {result && saved > 0 && (
          <MetricBadge tone="success">-{((saved / item.originalBytes) * 100).toFixed(1)}%</MetricBadge>
        )}
        {result?.meta?.label && (
          <MetricBadge tone={result.meta.reachable === false ? 'error' : 'neutral'}>
            {result.meta.label}
          </MetricBadge>
        )}
        <MetricBadge tone={STATUS_STYLE[item.status] || 'neutral'}>
          {item.status === 'done' && result?.meta?.label === 'Already Optimized (0% saved)'
            ? STATUS_LABEL.optimized
            : STATUS_LABEL[item.status] || item.status}
        </MetricBadge>

        {item.status === 'failed' && onRetry && (
          <button
            type="button"
            onClick={() => onRetry(item)}
            title="Retry this file"
            aria-label={`Retry ${item.name}`}
            className="rounded-control p-1.5 text-text-muted transition-colors hover:bg-surface-muted hover:text-text"
          >
            <RotateCcw size={16} aria-hidden="true" />
          </button>
        )}
        {result?.blob && (
          <button
            type="button"
            onClick={handleDownload}
            title="Download result"
            aria-label={`Download ${filename}`}
            className="rounded-control p-1.5 text-primary transition-colors hover:bg-primary-tint"
          >
            <Download size={16} aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          onClick={() => removeFile(item.id)}
          title="Remove file"
          aria-label={`Remove ${item.name}`}
          className="rounded-control p-1.5 text-text-subtle transition-colors hover:bg-error-tint hover:text-error"
        >
          <Trash2 size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
