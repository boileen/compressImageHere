import { useEffect, useRef, useState } from 'react'
import { Download, FileImage, LoaderCircle, Trash2, Upload } from 'lucide-react'
import { Hero } from '../components/shared/index.js'
import Button from '../components/shared/Button.jsx'
import { convertAdditional, readHeicMetadata, supportsAvifEncoding } from '../engine/additionalConverters.js'
import { runBatch } from '../engine/batchRunner.js'
import { downloadBlob, formatBytes, safeFilename } from '../utils/format.js'
import useDocumentMeta from '../hooks/useDocumentMeta.js'

const CONFIG = {
  heic: { title: 'Convert HEIC Photos', description: 'Convert HEIC or HEIF photos to JPG, PNG, or WebP and review available metadata locally.', accept: '.heic,.heif', formats: ['jpg', 'png', 'webp'] },
  svg: { title: 'Convert SVG to PNG or JPG', description: 'Rasterize self-contained SVG images locally, with control over the output scale.', accept: '.svg', formats: ['png', 'jpg'] },
  avif: { title: 'Convert Images to AVIF', description: 'Convert a batch of images to AVIF using your browser’s encoder.', accept: '.jpg,.jpeg,.png,.webp,.heic,.heif', formats: ['avif'] },
}
const isAccepted = (file, kind) => kind === 'heic' ? /\.(heic|heif)$/i.test(file.name) || /^image\/hei[cf]$/i.test(file.type) : kind === 'svg' ? /\.svg$/i.test(file.name) || file.type === 'image/svg+xml' : /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name) || /^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type)

export default function AdditionalConverterPage({ kind }) {
  const config = CONFIG[kind]
  useDocumentMeta(config.title, config.description)
  const [files, setFiles] = useState([])
  const [format, setFormat] = useState(config.formats[0])
  const [quality, setQuality] = useState(0.9)
  const [scale, setScale] = useState(1)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [avifSupport, setAvifSupport] = useState(null)
  const [metadata, setMetadata] = useState({})
  const generation = useRef(0)
  const input = useRef(null)

  useEffect(() => { if (kind === 'avif') supportsAvifEncoding().then(setAvifSupport) }, [kind])
  useEffect(() => () => { generation.current += 1 }, [])

  function addFiles(incoming) {
    let size = files.reduce((sum, entry) => sum + entry.file.size, 0)
    const accepted = [], rejected = []
    for (const file of Array.from(incoming || [])) {
      if (!isAccepted(file, kind) || files.length + accepted.length >= 12 || size + file.size > 150 * 1024 * 1024) { rejected.push(file.name); continue }
      size += file.size
      accepted.push({ id: crypto.randomUUID(), file, result: null, error: null })
    }
    setFiles((current) => [...current, ...accepted])
    setNotice(rejected.length ? `${rejected.length} file(s) skipped: check the format and 12-file / 150 MB limit.` : accepted.length ? `${accepted.length} file(s) added.` : '')
  }

  async function reviewMetadata(entry) {
    setMetadata((current) => ({ ...current, [entry.id]: { loading: true } }))
    try {
      const data = await readHeicMetadata(entry.file)
      const fields = data ? [
        ['Camera', [data.Make, data.Model].filter(Boolean).join(' ')],
        ['Date taken', data.DateTimeOriginal instanceof Date ? data.DateTimeOriginal.toLocaleString() : data.DateTimeOriginal],
        ['Orientation', data.Orientation],
        ['Location', Number.isFinite(data.latitude) && Number.isFinite(data.longitude) ? `${data.latitude.toFixed(5)}, ${data.longitude.toFixed(5)}` : null],
      ].filter(([, value]) => value != null && value !== '') : []
      setMetadata((current) => ({ ...current, [entry.id]: { fields } }))
    } catch { setMetadata((current) => ({ ...current, [entry.id]: { error: 'Metadata could not be read from this file.' } })) }
  }

  async function process() {
    if (!files.length || busy) return
    const token = ++generation.current
    setBusy(true); setNotice('')
    setFiles((current) => current.map((entry) => ({ ...entry, result: null, error: null })))
    await runBatch({
      items: files,
      concurrency: 2,
      task: async (entry) => ({ ...(await convertAdditional(entry.file, { kind, format, quality, scale: kind === 'svg' ? scale : 1 })), format }),
      onUpdate: (entry, status, result, error) => {
        if (generation.current !== token) return
        setFiles((current) => current.map((item) => item.id === entry.id ? { ...item, result: status === 'done' ? result : null, error: error?.message || null } : item))
      },
    })
    if (generation.current === token) setBusy(false)
  }

  async function downloadZip() {
    const ready = files.filter((entry) => entry.result)
    if (!ready.length) return
    try {
      const { default: JSZip } = await import('jszip')
      const zip = new JSZip(), names = new Set()
      for (const entry of ready) {
        const base = safeFilename(entry.file.name)
        let name = `${base}.${entry.result.format}`, suffix = 2
        while (names.has(name.toLowerCase())) name = `${base}-${suffix++}.${entry.result.format}`
        names.add(name.toLowerCase())
        zip.file(name, entry.result.blob)
      }
      downloadBlob(await zip.generateAsync({ type: 'blob' }), `compressImageHere-${kind}-batch.zip`)
    } catch { setNotice('Could not create the ZIP file. Download files individually instead.') }
  }

  const ready = files.filter((entry) => entry.result)
  return <>
    <Hero title={config.title} description={config.description} breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Convert', to: '/convert' }, { label: config.title }]} />
    <section className="px-margin-mobile pb-16 md:px-margin"><div className="mx-auto max-w-5xl">
      <div className="grid gap-6 md:grid-cols-2">
        <div onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); if (!busy) addFiles(event.dataTransfer.files) }} className="flex min-h-[280px] flex-col items-center justify-center rounded-card border-2 border-dashed border-border-strong bg-surface p-8 text-center">
          <Upload size={30} className="text-primary" aria-hidden="true" /><h2 className="mt-4 font-headline-sm">Add files to convert</h2>
          <p className="mt-2 font-body-sm text-text-muted">{config.accept.replaceAll('.', '').toUpperCase()} · up to 12 files, 150 MB total</p>
          <Button icon={FileImage} className="mt-4" disabled={busy} onClick={() => input.current?.click()}>Select Files</Button><p className="mt-2 font-body-sm text-text-subtle">or drag and drop files here</p>
          <input ref={input} type="file" accept={config.accept} multiple className="sr-only" onChange={(event) => { addFiles(event.target.files); event.target.value = '' }} />
        </div>
        <div className="rounded-card border border-border bg-surface p-6 shadow-card"><h2 className="font-headline-sm">Conversion settings</h2>
          <label className="mt-4 block font-label-md">Output format<select value={format} disabled={busy} onChange={(event) => setFormat(event.target.value)} className="mt-1 w-full rounded-control border border-border bg-surface-muted p-2.5">{config.formats.map((value) => <option key={value} value={value}>{value.toUpperCase()}</option>)}</select></label>
          {kind === 'svg' && <label className="mt-4 block font-label-md">Raster scale<select value={scale} disabled={busy} onChange={(event) => setScale(Number(event.target.value))} className="mt-1 w-full rounded-control border border-border bg-surface-muted p-2.5"><option value={0.5}>0.5×</option><option value={1}>1×</option><option value={2}>2×</option><option value={3}>3×</option><option value={4}>4×</option></select></label>}
          {format !== 'png' && <label className="mt-4 block font-label-md">Quality: {Math.round(quality * 100)}%<input type="range" min="0.1" max="1" step="0.05" value={quality} disabled={busy} onChange={(event) => setQuality(Number(event.target.value))} className="mt-2 block w-full accent-primary" /></label>}
          {kind === 'svg' && <p className="mt-4 font-body-sm text-text-muted">Only self-contained static SVGs are supported. External resources, scripts, embedded images, and inline styles are rejected for privacy.</p>}
          {kind === 'heic' && <p className="mt-4 font-body-sm text-text-muted">Review available EXIF, including location, before converting. Exported images do not retain the original metadata.</p>}
          {kind === 'avif' && <p role="status" className="mt-4 font-body-sm text-text-muted">{avifSupport === null ? 'Checking AVIF support…' : avifSupport ? 'AVIF encoding is supported in this browser.' : 'AVIF encoding is unavailable in this browser. Try a browser that supports Canvas AVIF export.'}</p>}
          <Button className="mt-5 w-full" icon={busy ? LoaderCircle : FileImage} disabled={busy || !files.length || (kind === 'avif' && avifSupport !== true)} onClick={process}>{busy ? 'Converting…' : `Convert to ${format.toUpperCase()}`}</Button>
        </div>
      </div>
      {notice && <p role="status" className="mt-4 font-body-sm text-text-muted">{notice}</p>}
      {files.length > 0 && <section className="mt-8" aria-label="Conversion files"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-headline-sm">Files ({files.length})</h2><div className="flex gap-2"><Button variant="secondary" size="sm" disabled={busy || !ready.length} onClick={downloadZip}>Download ZIP</Button><Button variant="ghost" size="sm" disabled={busy} onClick={() => { generation.current += 1; setFiles([]); setMetadata({}) }}>Clear all</Button></div></div>
        <div className="mt-3 grid gap-3">{files.map((entry) => <div key={entry.id} className="rounded-card border border-border bg-surface p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><p className="break-all font-label-md">{entry.file.name}</p><p className="mt-1 font-metric-sm text-text-muted">{formatBytes(entry.file.size)}{entry.result && ` → ${formatBytes(entry.result.blob.size)} · ${entry.result.width} × ${entry.result.height} px`}</p>{entry.error && <p role="alert" className="mt-1 font-body-sm text-error">{entry.error}</p>}</div><div className="flex flex-wrap gap-2">{kind === 'heic' && <Button variant="secondary" size="sm" onClick={() => reviewMetadata(entry)}>Review EXIF</Button>}{entry.result && <Button size="sm" icon={Download} onClick={() => downloadBlob(entry.result.blob, `${safeFilename(entry.file.name)}.${entry.result.format}`)}>Download</Button>}<Button variant="ghost" size="sm" icon={Trash2} disabled={busy} onClick={() => setFiles((current) => current.filter((item) => item.id !== entry.id))}>Remove</Button></div></div>
          {metadata[entry.id] && <div className="mt-3 rounded-control bg-surface-muted p-3 font-body-sm"><strong>EXIF metadata</strong>{metadata[entry.id].loading ? <p>Reading…</p> : metadata[entry.id].error ? <p>{metadata[entry.id].error}</p> : metadata[entry.id].fields?.length ? <dl>{metadata[entry.id].fields.map(([label, value]) => <div key={label} className="mt-1"><dt className="inline font-label-md">{label}: </dt><dd className="inline break-all">{String(value)}</dd></div>)}</dl> : <p>No supported EXIF fields found.</p>}</div>}
        </div>)}</div>
      </section>}
    </div></section>
  </>
}
