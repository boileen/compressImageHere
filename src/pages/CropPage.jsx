import { useEffect, useRef, useState } from 'react'
import { Crop, Download, ImagePlus, RotateCcw, Upload } from 'lucide-react'
import { Hero } from '../components/shared/index.js'
import Button from '../components/shared/Button.jsx'
import ImageCropEditor from '../components/crop/ImageCropEditor.jsx'
import { decodeImage } from '../engine/decoder.js'
import { centeredCrop, clampCrop } from '../engine/cropGeometry.js'
import { downloadBlob, formatBytes, safeFilename } from '../utils/format.js'
import useDocumentMeta from '../hooks/useDocumentMeta.js'

const RATIOS = [
  { id: 'free', label: 'Freeform', value: null },
  { id: 'original', label: 'Original', value: null },
  { id: 'square', label: '1:1 Square', value: 1 },
  { id: '4:3', label: '4:3', value: 4 / 3 },
  { id: '3:2', label: '3:2', value: 3 / 2 },
  { id: '16:9', label: '16:9', value: 16 / 9 },
]
const ACCEPT = '.jpg,.jpeg,.png,.webp,.heic,.heif'

function Field({ label, value, onChange }) {
  return <label className="block min-w-0"><span className="mb-1 block font-label-md text-text">{label}</span><input type="number" min="0" value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-control border border-border bg-surface-muted px-3 py-2.5 font-metric-md text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" /></label>
}

export default function CropPage() {
  useDocumentMeta('Crop Image', 'Crop images in your browser with precise dimensions and aspect ratios.')
  const [file, setFile] = useState(null)
  const [image, setImage] = useState(null)
  const [crop, setCrop] = useState(null)
  const [ratioId, setRatioId] = useState('free')
  const [format, setFormat] = useState('jpg')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const inputRef = useRef(null)
  const editorRef = useRef(null)
  const operation = useRef(0)
  const ratio = image && ratioId === 'original' ? image.width / image.height : RATIOS.find((item) => item.id === ratioId)?.value

  function chooseFile(files) {
    const next = files?.[0]
    if (!next) return
    if (!/\.(jpe?g|png|webp|heic|heif)$/i.test(next.name) && !['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'].includes(next.type)) {
      setError('Please choose a JPG, PNG, WebP, or HEIC image.')
      return
    }
    if (next.size > 150 * 1024 * 1024) { setError('Please choose an image smaller than 150 MB.'); return }
    operation.current += 1
    setError('')
    setResult(null)
    setImage(null)
    setCrop(null)
    setFile(next)
  }

  useEffect(() => {
    if (!file) return undefined
    let cancelled = false
    let bitmap
    let url
    setBusy(true)
    decodeImage(file).then(async (decoded) => {
      bitmap = decoded.bitmap
      // A PNG preview also works for HEIC files that the browser cannot display directly.
      const canvas = document.createElement('canvas')
      canvas.width = decoded.width
      canvas.height = decoded.height
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Canvas is unavailable in this browser.')
      context.drawImage(bitmap, 0, 0)
      const preview = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
      if (!preview) throw new Error('Could not create an image preview.')
      if (cancelled) { bitmap?.close?.(); bitmap = null; return }
      url = URL.createObjectURL(preview)
      setImage({ bitmap, url, width: decoded.width, height: decoded.height })
      setCrop(centeredCrop(decoded.width, decoded.height, null))
      setRatioId('free')
      setFormat(file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg')
    }).catch((err) => {
      if (cancelled) { bitmap?.close?.(); bitmap = null }
      else setError(`Could not open image: ${err.message}`)
    })
      .finally(() => { if (!cancelled) setBusy(false) })
    return () => { cancelled = true; bitmap?.close?.(); bitmap = null; if (url) URL.revokeObjectURL(url) }
  }, [file])

  useEffect(() => {
    if (!image || !editorRef.current) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    editorRef.current.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' })
  }, [image])

  function changeCrop(next) {
    operation.current += 1
    setResult(null)
    setCrop(clampCrop(next, image.width, image.height))
  }

  function changeDimension(key, value) {
    const number = Math.max(1, Math.round(Number(value) || 1))
    let w = key === 'w' ? number : crop.w
    let h = key === 'h' ? number : crop.h
    if (ratio) {
      if (key === 'w') { w = Math.min(w, image.width - crop.x, (image.height - crop.y) * ratio); h = Math.max(1, Math.round(w / ratio)) }
      else { h = Math.min(h, image.height - crop.y, (image.width - crop.x) / ratio); w = Math.max(1, Math.round(h * ratio)) }
    }
    changeCrop({ ...crop, w: Math.min(w, image.width - crop.x), h: Math.min(h, image.height - crop.y) })
  }

  function changeRatio(id) {
    setRatioId(id)
    const nextRatio = id === 'original' ? image.width / image.height : RATIOS.find((item) => item.id === id)?.value
    changeCrop(centeredCrop(image.width, image.height, nextRatio))
  }

  async function exportCrop() {
    const token = ++operation.current
    setBusy(true)
    setError('')
    try {
      const canvas = document.createElement('canvas')
      canvas.width = crop.w
      canvas.height = crop.h
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Canvas is unavailable in this browser.')
      if (format === 'jpg') { context.fillStyle = '#fff'; context.fillRect(0, 0, crop.w, crop.h) }
      context.drawImage(image.bitmap, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h)
      const mime = format === 'jpg' ? 'image/jpeg' : `image/${format}`
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, mime, 0.92))
      if (!blob?.size || blob.type !== mime) throw new Error('This browser could not encode the selected format.')
      if (token !== operation.current) return
      setResult({ blob, width: crop.w, height: crop.h, filename: `${safeFilename(file.name)}-cropped.${format}` })
    } catch (err) { if (token === operation.current) setError(`Crop failed: ${err.message}`) }
    finally { setBusy(false) }
  }

  return <>
    <Hero title="Crop Image" description="Crop your image to the exact size you need, directly in your browser." />
    <section className="px-margin-mobile pb-16 md:px-margin">
      <div className="mx-auto max-w-6xl">
        <input ref={inputRef} type="file" accept={ACCEPT} className="sr-only" onChange={(event) => { chooseFile(event.target.files); event.target.value = '' }} />
        {error && <p role="alert" className="mb-4 rounded-control bg-error-tint p-3 font-body-sm text-error">{error}</p>}
        {!image && <div onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); chooseFile(event.dataTransfer.files) }} className="mx-auto flex min-h-[320px] max-w-3xl flex-col items-center justify-center rounded-card border-2 border-dashed border-border-strong bg-surface p-8 text-center shadow-card">
          <Upload size={32} className="text-primary" aria-hidden="true" />
          <h2 className="mt-4 font-headline-sm text-text">Select an image to crop</h2>
          <p className="mt-2 font-body-sm text-text-muted">JPG, PNG, WebP, or HEIC · up to 150 MB</p>
          <Button icon={ImagePlus} className="mt-5" disabled={busy} onClick={() => inputRef.current?.click()}>{busy ? 'Opening image…' : 'Select Image'}</Button>
          <p className="mt-3 font-body-sm text-text-subtle">or drag and drop an image here</p>
        </div>}
        {image && crop && <div ref={editorRef} className="scroll-mt-32">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><p className="min-w-0 truncate font-body-sm text-text-muted">{file.name} · {image.width} × {image.height} px</p><Button variant="secondary" size="sm" onClick={() => inputRef.current?.click()}>Choose another image</Button></div>
          <div className="grid items-start gap-6 md:grid-cols-[300px_minmax(0,1fr)]">
            <div className="order-2 rounded-card border border-border bg-surface p-5 shadow-card md:order-1">
              <h2 className="font-headline-sm text-text">Crop Rectangle</h2>
              <div className="mt-4 grid grid-cols-2 gap-3"><Field label="Width (px)" value={crop.w} onChange={(v) => changeDimension('w', v)} /><Field label="Height (px)" value={crop.h} onChange={(v) => changeDimension('h', v)} /></div>
              <label className="mt-4 block font-label-md text-text">Aspect ratio<select value={ratioId} onChange={(event) => changeRatio(event.target.value)} className="mt-1 w-full rounded-control border border-border bg-surface-muted px-3 py-2.5 font-body-md text-text">{RATIOS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
              <h2 className="mt-6 font-headline-sm text-text">Crop Position</h2>
              <div className="mt-4 grid grid-cols-2 gap-3"><Field label="X (px)" value={crop.x} onChange={(v) => changeCrop({ ...crop, x: v })} /><Field label="Y (px)" value={crop.y} onChange={(v) => changeCrop({ ...crop, y: v })} /></div>
              <label className="mt-4 block font-label-md text-text">Output format<select value={format} onChange={(event) => { operation.current += 1; setResult(null); setFormat(event.target.value) }} className="mt-1 w-full rounded-control border border-border bg-surface-muted px-3 py-2.5 font-body-md text-text"><option value="jpg">JPG</option><option value="png">PNG</option><option value="webp">WebP</option></select></label>
              <p className="mt-2 font-body-sm text-text-subtle">{format === 'jpg' ? 'Transparent areas are filled white.' : 'Transparency is preserved.'}</p>
              <div className="mt-5 grid gap-2"><Button variant="secondary" icon={RotateCcw} onClick={() => changeCrop(centeredCrop(image.width, image.height, ratio))}>Reset</Button><Button icon={Crop} disabled={busy} onClick={exportCrop}>{busy ? 'Cropping…' : 'Crop Image'}</Button></div>
              {result && <div role="status" className="mt-4 rounded-control bg-primary-tint p-3"><p className="font-label-md text-text">Your image is ready</p><p className="mt-1 font-metric-sm text-text-muted">{result.width} × {result.height} px · {formatBytes(result.blob.size)}</p><Button icon={Download} className="mt-3 w-full" onClick={() => downloadBlob(result.blob, result.filename)}>Download</Button></div>}
            </div>
            <div className="order-1 min-w-0 md:order-2"><ImageCropEditor url={image.url} width={image.width} height={image.height} crop={crop} ratio={ratio} onChange={changeCrop} /><p className="mt-3 text-center font-body-sm text-text-muted">Drag the selection or its handles. Use the fields for precise adjustments.</p></div>
          </div>
        </div>}
      </div>
    </section>
  </>
}
