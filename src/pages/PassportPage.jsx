import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Camera,
  Check,
  ChevronDown,
  Download,
  IdCard,
  LoaderCircle,
  Lock,
  Printer,
  RotateCcw,
  SlidersHorizontal,
  Upload,
  Video,
  X,
} from 'lucide-react'

import { Button, Hero, MetricBadge, MobileWorkspaceTabs, SeoSection, SegmentedControl, Toggle } from '../components/shared/index.js'
import PanelCard from '../components/workspace/PanelCard.jsx'
import DropzoneCard from '../components/workspace/DropzoneCard.jsx'
import PassportCropper from '../components/crop/PassportCropper.jsx'
import { useBatch } from '../context/BatchContext.jsx'
import useDocumentMeta from '../hooks/useDocumentMeta.js'
import { buildSheet, cropToBitmap, decodeImage, encode, fitToBytes } from '../engine/index.js'
import { COMPLIANCE_ITEMS, COUNTRY_PRESETS, PAPER_SIZES, PASSPORT_TEMPLATES } from '../data/presets.js'
import { getSeoContent } from '../data/seoContent.js'
import { downloadBlob, formatBytes, formatDims, safeFilename } from '../utils/format.js'

const content = getSeoContent('passport')

const DPI_OPTIONS = [
  { id: '300', label: '300 DPI' },
  { id: '150', label: '150 DPI' },
  { id: '72', label: '72 DPI' },
]

const OUTPUT_CHIPS = [
  { id: 'jpg', label: 'JPG' },
  { id: 'png', label: 'PNG' },
]

const KB_CHIPS = [
  { value: '240', label: '240 KB' },
  { value: '100', label: '100 KB' },
]

const PASSPORT_ACCEPT = '.jpg,.jpeg,.png,.webp,.heic,.heif'

export default function PassportPage() {
  useDocumentMeta(content.title, content.description)

  const { files, addFiles, clearAll, setResult, notify } = useBatch()
  const source = files[0]

  const [bitmap, setBitmap] = useState(null)
  const bitmapRef = useRef(null)
  const lastScrolledPhoto = useRef(source?.id)
  const [sourceDims, setSourceDims] = useState(null)

  const [templateId, setTemplateId] = useState('us')
  const [crop, setCrop] = useState({ x: 0, y: 0, zoom: 1, rotation: 0 })
  const [whiteFill, setWhiteFill] = useState(true)
  const [showGuide, setShowGuide] = useState(true)
  const [outputFormat, setOutputFormat] = useState('jpg')
  const [paper, setPaper] = useState('4r')
  const [dpi, setDpi] = useState(300)
  const [capValue, setCapValue] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResultState] = useState(null)
  const resultRef = useRef(null)

  const [cameraStream, setCameraStream] = useState(null)
  const cameraRef = useRef(null)
  const videoRef = useRef(null)
  const fallbackInputRef = useRef(null)

  const template = useMemo(
    () => PASSPORT_TEMPLATES.find((item) => item.id === templateId) || PASSPORT_TEMPLATES[0],
    [templateId],
  )
  const capNum = Number(capValue) || 0
  const capBytes = capNum > 0 ? capNum * 1024 : 0

  useEffect(() => {
    let cancelled = false
    if (!source) {
      bitmapRef.current?.close?.()
      bitmapRef.current = null
      setBitmap(null)
      setSourceDims(null)
      return undefined
    }
    decodeImage(source.file)
      .then(({ bitmap: decoded, width, height }) => {
        if (cancelled) {
          decoded.close?.()
          return
        }
        bitmapRef.current?.close?.()
        bitmapRef.current = decoded
        setBitmap(decoded)
        setSourceDims({ w: width, h: height })
      })
      .catch((error) => {
        if (!cancelled) notify(`Could not open photo: ${error.message}`, 'error')
      })
    return () => {
      cancelled = true
    }
  }, [source?.id, notify])

  useEffect(() => {
    if (!bitmap || !source || source.id === lastScrolledPhoto.current) return
    lastScrolledPhoto.current = source.id
    const preview = [...document.querySelectorAll('[data-passport-preview]')].find((element) => element.getClientRects().length)
    if (preview) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      preview.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' })
    }
  }, [bitmap, source])

  useEffect(
    () => () => {
      bitmapRef.current?.close?.()
      if (resultRef.current?.url) URL.revokeObjectURL(resultRef.current.url)
      cameraRef.current?.getTracks().forEach((track) => track.stop())
    },
    [],
  )

  useEffect(() => {
    if (!cameraStream) return undefined
    cameraRef.current = cameraStream
    const video = videoRef.current
    if (video) {
      video.srcObject = cameraStream
      video.play().catch(() => {})
    }
    return () => {
      cameraStream.getTracks().forEach((track) => track.stop())
      if (cameraRef.current === cameraStream) cameraRef.current = null
    }
  }, [cameraStream])

  const publishResult = (blob, filename, dims, meta) => {
    if (resultRef.current?.url) URL.revokeObjectURL(resultRef.current.url)
    const next = {
      blob,
      url: URL.createObjectURL(blob),
      bytes: blob.size,
      dims,
      filename,
      format: outputFormat,
      meta: meta || {},
    }
    resultRef.current = next
    setResultState(next)
    if (source) setResult(source.id, next)
    downloadBlob(blob, filename)
  }

  const createPhoto = async () => {
    if (!bitmap || !source) {
      notify('Add a portrait first.', 'warning')
      return
    }
    setBusy(true)
    try {
      const cropped = await cropToBitmap({ bitmap, template, crop: { ...crop, whiteFill } })
      try {
        let output
        if (capBytes > 0) {
          output = await fitToBytes({
            bitmap: cropped,
            format: outputFormat,
            targetBytes: capBytes,
            mode: 'fixed',
            originalBytes: source.originalBytes,
            width: template.w,
            height: template.h,
          })
        } else {
          const blob = await encode({
            bitmap: cropped,
            format: outputFormat,
            quality: 0.92,
            width: template.w,
            height: template.h,
          })
          output = { blob, bytes: blob.size, meta: { reachable: true } }
        }

        const filename = `${safeFilename(source.name)}-passport.${outputFormat}`
        publishResult(output.blob, filename, { w: template.w, h: template.h }, {
          ...output.meta,
          label: output.meta.reachable === false ? 'Min size reached' : 'Digital photo ready',
        })
        notify(
          output.meta.reachable === false
            ? 'Minimum size reached before the cap; kept the smallest valid file.'
            : 'Passport photo downloaded.',
          output.meta.reachable === false ? 'warning' : 'success',
        )
      } finally {
        cropped.close?.()
      }
    } catch (error) {
      notify(`Export failed: ${error.message}`, 'error')
    } finally {
      setBusy(false)
    }
  }

  const printSheet = async () => {
    if (!bitmap || !source) {
      notify('Add a portrait first.', 'warning')
      return
    }
    if (paper === 'digital') {
      await createPhoto()
      return
    }
    setBusy(true)
    try {
      const blob = await buildSheet({
        bitmap,
        template,
        paper,
        dpi,
        crop: { ...crop, whiteFill },
      })
      const filename = `${safeFilename(source.name)}-${paper}-sheet.png`
      downloadBlob(blob, filename)
      notify(`${paper.toUpperCase()} print sheet downloaded with cut guides.`, 'success')
    } catch (error) {
      notify(`Print sheet failed: ${error.message}`, 'error')
    } finally {
      setBusy(false)
    }
  }

  const openCamera = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera API unavailable')
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      })
      setCameraStream(stream)
    } catch {
      notify('Camera unavailable or permission denied. Pick a photo file instead.', 'warning')
      fallbackInputRef.current?.click()
    }
  }

  const capturePhoto = () => {
    const video = videoRef.current
    if (!video?.videoWidth) {
      notify('The camera frame is not ready yet.', 'warning')
      return
    }
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    ctx.translate(canvas.width, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(video, 0, 0)
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          notify('Could not capture a frame. Try again.', 'error')
          return
        }
        const file = new File([blob], `webcam-capture-${Date.now()}.jpg`, { type: 'image/jpeg' })
        clearAll({ silent: true })
        addFiles([file])
        setCrop({ x: 0, y: 0, zoom: 1, rotation: 0 })
        setCameraStream(null)
        notify('Camera photo added to the workspace.', 'success')
      },
      'image/jpeg',
      0.92,
    )
  }

  const upload = (
    <div className="flex flex-col gap-space-md">
      {bitmap ? (
        <div className="flex scroll-mt-32 flex-col gap-space-sm" data-passport-preview>
          <div className="flex flex-wrap items-center justify-between gap-space-sm rounded-control border border-border bg-surface px-3 py-2 shadow-card">
            <span className="truncate font-metric-sm text-text-muted">
              {source?.name} ({formatDims(sourceDims)} px)
            </span>
            <div className="flex items-center gap-1.5">
              <Button variant="secondary" size="sm" icon={Upload} onClick={() => fallbackInputRef.current?.click()}>
                Replace
              </Button>
              <Button variant="secondary" size="sm" icon={Camera} onClick={openCamera}>
                WebCam
              </Button>
              <Button variant="ghost" size="sm" icon={RotateCcw} onClick={clearAll}>
                Clear
              </Button>
            </div>
          </div>
          <PassportCropper
            bitmap={bitmap}
            template={template}
            crop={crop}
            onCropChange={setCrop}
            whiteFill={whiteFill}
            showGuide={showGuide}
          />
        </div>
      ) : (
        <DropzoneCard
          title="Select or drag & drop your photo"
          subtitle="Supports front-facing portrait photos with clean lighting and neutral expression"
          buttonLabel="Select Photo"
          formats={['JPG', 'JPEG', 'PNG', 'WEBP', 'HEIC']}
          accept={PASSPORT_ACCEPT}
          single
          showCount={false}
          privacyText={null}
        />
      )}

      <div className="grid grid-cols-1 gap-space-md">
        <div className="flex flex-col justify-between rounded-card border border-border bg-surface p-space-md shadow-card">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="block font-label-md text-text">Live Camera Feed</span>
              <span className="mt-0.5 block font-body-sm text-text-muted">
                Align with live silhouette overlay guidelines
              </span>
            </div>
            <Video size={17} className="shrink-0 text-primary" aria-hidden="true" />
          </div>
          <Button variant="subtle" size="sm" icon={Camera} className="mt-space-sm w-full" onClick={openCamera}>
            Open WebCam
          </Button>
        </div>
      </div>
    </div>
  )

  const shortDimension = template.size.split('(')[0].trim()

  const settings = (
    <PanelCard
      icon={SlidersHorizontal}
      title="Photo requirements"
    >
      <div>
        <div className="mb-space-xs flex items-center justify-between gap-2">
          <label htmlFor="passport-template" className="font-label-md text-text">
            Passport / Visa Template
          </label>
        </div>
        <div className="relative flex items-center gap-3 rounded-xl border border-primary/25 bg-primary-tint p-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-white">
            <IdCard size={20} strokeWidth={2} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <select
              id="passport-template"
              value={templateId}
              onChange={(event) => setTemplateId(event.target.value)}
              className="w-full cursor-pointer appearance-none bg-transparent pr-7 font-label-md text-text outline-none"
            >
              {PASSPORT_TEMPLATES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <ChevronDown size={17} className="pointer-events-none shrink-0 text-primary-hover" aria-hidden="true" />
        </div>
      </div>

      <div className="mt-space-md grid grid-cols-2 gap-space-sm">
        <div className="rounded-control bg-surface-muted p-3">
          <p className="font-label-sm uppercase tracking-wide text-text-subtle">Target size</p>
          <p className="mt-0.5 font-metric-md font-semibold text-text">{shortDimension}</p>
          <p className="font-metric-sm text-text-subtle">{template.w} × {template.h} px @ 300 DPI</p>
        </div>
        <div className="rounded-control bg-surface-muted p-3">
          <p className="font-label-sm uppercase tracking-wide text-text-subtle">Backdrop fill</p>
          <p className="mt-0.5 flex items-center gap-1.5 font-label-md text-text">
            <span className="h-3 w-3 rounded-full border border-border-strong bg-white" aria-hidden="true" />
            {whiteFill ? template.backdrop : 'Transparent / Original'}
          </p>
        </div>
      </div>

      <div className="mt-space-md grid grid-cols-1 gap-space-sm sm:grid-cols-2">
        <div>
          <label htmlFor="passport-paper" className="mb-space-xs block font-label-sm text-text-muted">
            Paper Size Layout
          </label>
          <div className="relative rounded-control bg-surface-muted">
            <select
              id="passport-paper"
              value={paper}
              onChange={(event) => setPaper(event.target.value)}
              className="w-full cursor-pointer appearance-none rounded-control bg-transparent px-3 py-2 pr-8 font-body-sm text-text outline-none focus:ring-2 focus:ring-primary/25"
            >
              {PAPER_SIZES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            <ChevronDown size={15} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-text-subtle" aria-hidden="true" />
          </div>
        </div>

        <div>
          <div className="mb-space-xs flex items-center justify-between gap-2">
            <label htmlFor="passport-dpi" className="font-label-sm text-text-muted">
              Print Resolution
            </label>
          </div>
          <div className="relative rounded-control bg-surface-muted">
            <select
              id="passport-dpi"
              value={String(dpi)}
              onChange={(event) => setDpi(Number(event.target.value))}
              className="w-full cursor-pointer appearance-none rounded-control bg-transparent px-3 py-2 pr-8 font-metric-md text-text outline-none focus:ring-2 focus:ring-primary/25"
            >
              {DPI_OPTIONS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            <Lock size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-text-subtle" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="mt-space-md">
        <div className="mb-space-xs flex items-center justify-between gap-2">
          <label htmlFor="passport-cap-value" className="font-label-sm text-text-muted">
            Max File Size (Optional)
          </label>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex min-w-0 flex-1 items-center rounded-control border border-border bg-surface-muted px-3 focus-within:border-primary focus-within:bg-surface">
            <input
              id="passport-cap-value"
              type="number"
              min="1"
              placeholder="e.g. 240 KB"
              value={capValue}
              onChange={(event) => setCapValue(event.target.value)}
              className="no-spin min-w-0 flex-1 bg-transparent py-2 font-metric-md text-text outline-none"
            />
            <span className="font-metric-sm text-text-subtle">{capBytes > 0 ? 'KB LIMIT' : 'LIMIT'}</span>
          </span>
          {KB_CHIPS.map((chip) => {
            const active = capValue === chip.value
            return (
              <button
                key={chip.value}
                type="button"
                aria-pressed={active}
                onClick={() => setCapValue(active ? '' : chip.value)}
                className={`rounded-control px-2.5 py-2 font-metric-sm transition-colors ${
                  active ? 'bg-primary-tint text-primary ring-1 ring-primary/30' : 'bg-surface-muted text-text-muted hover:bg-primary-tint hover:text-primary'
                }`}
              >
                {chip.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-space-md">
        <p className="mb-space-xs font-label-sm text-text-muted">Digital Output Format</p>
        <SegmentedControl options={OUTPUT_CHIPS} value={outputFormat} onChange={setOutputFormat} full variant="emerald" size="sm" ariaLabel="Digital output format" />
      </div>

      <div className="mt-space-md grid gap-space-sm rounded-control bg-surface-muted p-3.5">
        <Toggle
          id="passport-white-fill"
          checked={whiteFill}
          onChange={setWhiteFill}
          label="White Backdrop Fill"
          description="Fills transparent areas; does not remove backgrounds."
        />
        <Toggle
          id="passport-guide"
          checked={showGuide}
          onChange={setShowGuide}
          label="Alignment & Compliance Guide"
          description="Visual guide only; not an automatic check."
        />
      </div>

      <div className="mt-space-md grid gap-space-sm">
        <Button className="w-full" size="lg" icon={busy ? LoaderCircle : Camera} disabled={busy || !bitmap} onClick={createPhoto}>
          {busy ? 'Working…' : 'Create Passport Photo'}
        </Button>
        {paper !== 'digital' && (
          <Button
            className="w-full"
            variant="secondary"
            icon={Printer}
            disabled={busy || !bitmap}
            onClick={printSheet}
          >
            Download {paper.toUpperCase()} Print Sheet
          </Button>
        )}
      </div>

      {result && (
        <div className="mt-space-md rounded-control border border-primary/20 bg-primary-tint p-space-md">
          <div className="flex flex-wrap items-center justify-between gap-space-sm">
            <span className="font-label-md text-text">Last export</span>
            <MetricBadge tone="success">{result.meta?.label || 'Ready'}</MetricBadge>
          </div>
          <p className="mt-space-sm font-metric-sm text-text-muted">
            {formatDims(sourceDims)} → <span className="text-primary">{formatDims(result.dims)}</span> px
          </p>
          <p className="mt-0.5 font-metric-sm text-text-muted">
            {formatBytes(source?.originalBytes || 0)} → <span className="text-primary">{formatBytes(result.bytes)}</span>
          </p>
          <Button
            className="mt-space-sm w-full"
            variant="secondary"
            size="sm"
            icon={Download}
            onClick={() => downloadBlob(result.blob, result.filename)}
          >
            Download again
          </Button>
        </div>
      )}

    </PanelCard>
  )

  return (
    <>
      <Hero {...content} breadcrumb={content.breadcrumb} />

      <section className="px-margin-mobile pb-space-xl md:px-margin">
        <div className="mx-auto max-w-5xl">
          <MobileWorkspaceTabs left={upload} right={settings} leftLabel="Preview" rightLabel="Adjust" />
        </div>
      </section>

      <section className="bg-surface-muted/60 py-12 md:py-16">
        <div className="mx-auto max-w-5xl px-margin-mobile md:px-margin">
          <div className="flex flex-col gap-space-sm md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-label-sm uppercase tracking-[0.16em] text-primary">Global standards</p>
              <h2 className="mt-space-xs font-headline-md text-text">Popular Passport &amp; Visa Size Presets</h2>
            </div>
            <p className="max-w-sm font-body-sm text-text-muted md:text-right">
              Select standard sizes configured to government photographic criteria.
            </p>
          </div>
          <div className="mt-space-lg grid gap-gutter sm:grid-cols-2 lg:grid-cols-4">
            {COUNTRY_PRESETS.map((preset) => {
              const active = templateId === preset.templateId
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setTemplateId(preset.templateId)
                    notify(`${preset.label} template loaded: ${preset.dimension}.`, 'success')
                  }}
                  className={`flex flex-col justify-between rounded-card border p-space-md text-left shadow-card transition-all hover:-translate-y-0.5 hover:shadow-float ${
                    active ? 'border-primary bg-surface ring-1 ring-primary/25' : 'border-border bg-surface hover:border-primary'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-lg leading-none" aria-hidden="true">{preset.flag}</span>
                      <MetricBadge tone={active || preset.badgeTone === 'success' ? 'success' : 'neutral'}>
                        {preset.badge}
                      </MetricBadge>
                    </div>
                    <h3 className="mt-space-md font-headline-sm text-text">{preset.label}</h3>
                    <p className="mt-1 font-body-sm text-text-muted">{preset.subtitle}</p>
                  </div>
                  <div className="mt-space-md rounded-control bg-surface-muted p-2.5">
                    <span className="block font-metric-md font-semibold text-text">{preset.dimension}</span>
                    <span className="mt-0.5 block font-metric-sm text-text-subtle">{preset.spec}</span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <section className="bg-surface-muted/60 pb-12 md:pb-16">
        <div className="mx-auto max-w-5xl px-margin-mobile md:px-margin">
          <div className="rounded-2xl border border-border bg-surface p-space-lg shadow-card md:p-space-xl">
            <div className="flex flex-wrap items-center justify-between gap-space-md">
              <div>
                <p className="font-label-sm uppercase tracking-[0.16em] text-primary">Alignment &amp; compliance guide</p>
                <h2 className="mt-space-xs font-headline-md text-text">Before You Submit</h2>
              </div>
              <MetricBadge tone="format">MANUAL CONTROLS · NO AUTOMATED CHECKS</MetricBadge>
            </div>
            <div className="mt-space-lg grid gap-gutter sm:grid-cols-2">
              {COMPLIANCE_ITEMS.map((item) => (
                <div key={item.title} className="rounded-control bg-surface-muted p-space-md">
                  <div className="flex items-center gap-space-sm">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-tint text-primary">
                      <Check size={15} strokeWidth={2} aria-hidden="true" />
                    </span>
                    <h3 className="font-headline-sm text-text">{item.title}</h3>
                  </div>
                  <p className="mt-space-sm font-body-sm text-text-muted">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <SeoSection content={content} showWorkflow={false} showCapabilities={false} />

      <input
        ref={fallbackInputRef}
        type="file"
        accept={PASSPORT_ACCEPT}
        className="sr-only"
        onChange={(event) => {
          const picked = Array.from(event.target.files || []).slice(0, 1)
          if (picked.length > 0) {
            clearAll({ silent: true })
            addFiles(picked)
            setCrop({ x: 0, y: 0, zoom: 1, rotation: 0 })
          }
          event.target.value = ''
        }}
      />

      {cameraStream && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-text/70 p-margin-mobile backdrop-blur"
          role="dialog"
          aria-modal="true"
          aria-label="Webcam capture"
        >
          <div className="w-full max-w-lg rounded-card bg-surface p-space-lg shadow-modal">
            <div className="flex items-center justify-between gap-space-md">
              <h2 className="font-headline-sm text-text">Capture from webcam</h2>
              <button
                type="button"
                aria-label="Close camera"
                title="Close camera"
                onClick={() => setCameraStream(null)}
                className="rounded-control p-1.5 text-text-muted transition-colors hover:bg-surface-muted hover:text-text"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="mt-space-md aspect-video w-full rounded-control bg-black object-cover"
              style={{ transform: 'scaleX(-1)' }}
            />
            <div className="mt-space-md flex flex-wrap justify-end gap-space-sm">
              <Button variant="secondary" onClick={() => setCameraStream(null)}>
                Cancel
              </Button>
              <Button icon={Camera} onClick={capturePhoto}>
                Capture Photo
              </Button>
            </div>
            <p className="mt-space-sm text-center font-metric-sm text-text-subtle">
              Camera frames stay in this browser tab and are never uploaded.
            </p>
          </div>
        </div>
      )}
    </>
  )
}
