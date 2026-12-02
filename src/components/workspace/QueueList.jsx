import { useEffect, useRef, useState } from 'react'
import { Download, LoaderCircle, Trash2 } from 'lucide-react'
import { useBatch } from '../../context/BatchContext.jsx'
import { downloadBlob, formatBytes, outputFilename } from '../../utils/format.js'
import { Button } from '../shared/index.js'
import QueueRow from './QueueRow.jsx'

export default function QueueList({ onRetry, className = '' }) {
  const { files, clearAll, notify } = useBatch()
  const [zipping, setZipping] = useState(false)
  const queueRef = useRef(null)
  const previousIds = useRef(new Set(files.map((item) => item.id)))

  useEffect(() => {
    const added = files.some((item) => !previousIds.current.has(item.id))
    previousIds.current = new Set(files.map((item) => item.id))
    if (added && queueRef.current) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      queueRef.current.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' })
    }
  }, [files])

  if (files.length === 0) return null

  const ready = files.filter((item) => item.result?.blob)
  const saved = files.reduce(
    (sum, item) => sum + (item.result ? Math.max(0, item.originalBytes - item.result.bytes) : 0),
    0,
  )

  const downloadAll = async () => {
    if (ready.length < 2) return
    setZipping(true)
    try {
      const { default: JSZip } = await import('jszip')
      const zip = new JSZip()
      ready.forEach((item) => {
        const ext = item.result.filename?.split('.').pop() || item.result.format || 'bin'
        const name = item.result.filename || outputFilename(item, ext)
        zip.file(name, item.result.blob)
      })
      const blob = await zip.generateAsync({ type: 'blob' })
      downloadBlob(blob, 'compressImageHere-batch.zip')
      notify(`${ready.length} files bundled into a ZIP.`, 'success')
    } catch (error) {
      notify(`ZIP export failed: ${error.message}`, 'error')
    } finally {
      setZipping(false)
    }
  }

  return (
    <section ref={queueRef} className={`mt-space-lg scroll-mt-32 ${className}`} aria-label="Output queue">
      <div className="mb-space-sm flex items-center justify-between gap-space-md">
        <h2 className="font-headline-sm text-text">Output Queue</h2>
        <span className="font-metric-sm text-text-subtle">{files.length} file{files.length === 1 ? '' : 's'}</span>
      </div>

      <div className="grid gap-space-sm">
        {files.map((item) => (
          <QueueRow key={item.id} item={item} onRetry={onRetry} />
        ))}
      </div>

      <div className="sticky bottom-4 z-20 mt-space-md flex flex-wrap items-center justify-between gap-space-md rounded-card border border-border bg-surface/95 p-space-md shadow-float backdrop-blur">
        <div>
          <p className="font-label-md text-text">Total saved</p>
          <p className="font-metric-lg text-primary">{formatBytes(saved)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-space-sm">
          <Button variant="ghost" size="sm" icon={Trash2} onClick={clearAll}>
            Clear All
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={zipping ? LoaderCircle : Download}
            disabled={ready.length < 2 || zipping}
            onClick={downloadAll}
            title={ready.length < 2 ? 'Process at least two files to enable ZIP export' : 'Download all results as a ZIP'}
          >
            {zipping ? 'Building ZIP…' : 'Download All as ZIP'}
          </Button>
        </div>
      </div>
    </section>
  )
}
