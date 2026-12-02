import { useCallback, useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, FileImage, GripVertical, LoaderCircle, Lock, Minimize2, Replace } from 'lucide-react'

import { Hero, MobileWorkspaceTabs, SegmentedControl } from '../components/shared/index.js'
import PanelCard from '../components/workspace/PanelCard.jsx'
import Button from '../components/shared/Button.jsx'
import DropzoneCard from '../components/workspace/DropzoneCard.jsx'
import QueueList from '../components/workspace/QueueList.jsx'
import SeoSection from '../components/shared/SeoSection.jsx'
import { useBatch } from '../context/BatchContext.jsx'
import useBatchTask from '../hooks/useBatchTask.js'
import useDocumentMeta from '../hooks/useDocumentMeta.js'
import {
  buildPdf,
  decodeImage,
  decodePdf,
  encode,
  fitToBytes,
  sizeGuard,
  ZeroByteOutputError,
} from '../engine/index.js'
import { outputFormatForFile } from '../data/formats.js'
import { TARGET_CHIPS, TARGET_UNITS } from '../data/presets.js'
import { getSeoContent } from '../data/seoContent.js'
import { formatBytes, safeFilename } from '../utils/format.js'

const CONFIG = {
  jpg: { routeId: 'to-jpg', title: 'Convert Image to JPG', output: 'jpg', ext: 'jpg', kind: 'image' },
  png: { routeId: 'to-png', title: 'Convert Image to PNG', output: 'png', ext: 'png', kind: 'image' },
  webp: { routeId: 'to-webp', title: 'Convert Image to WebP', output: 'webp', ext: 'webp', kind: 'image' },
  'image-to-pdf': {
    routeId: 'image-to-pdf',
    title: 'Convert Image to PDF',
    output: 'pdf',
    ext: 'pdf',
    kind: 'to-pdf',
  },
  'pdf-to-images': {
    routeId: 'pdf-to-images',
    title: 'Convert PDF to Images',
    output: 'zip',
    ext: 'zip',
    kind: 'from-pdf',
  },
}

const PAGE_SIZES = [
  { id: 'auto', label: 'Auto-fit' },
  { id: 'a4', label: 'A4' },
  { id: 'letter', label: 'Letter' },
]

const FIT_MODES = [
  { id: 'contain', label: 'Contain' },
  { id: 'fill', label: 'Fill' },
]

const DPI_OPTIONS = [
  { id: '72', label: '72 DPI' },
  { id: '150', label: '150 DPI' },
  { id: '300', label: '300 DPI' },
]

const IMAGE_FORMATS = ['JPG', 'PNG', 'WEBP', 'HEIC']

function isPdf(file) {
  return file?.type === 'application/pdf' || /\.pdf$/i.test(file?.name || '')
}

export default function FormatPage({ format }) {
  const config = CONFIG[format] || CONFIG.jpg
  const content = getSeoContent(config.routeId)
  useDocumentMeta(content.title, content.description)

  const { files, addFiles, clearAll, setResult, reorderFiles, reverseFiles, notify } = useBatch()
  const { run, busy } = useBatchTask()
  const [combinedBusy, setCombinedBusy] = useState(false)
  const [dragIndex, setDragIndex] = useState(null)

  const [quality, setQuality] = useState('0.90')
  const [targetEnabled, setTargetEnabled] = useState(false)
  const [targetValue, setTargetValue] = useState('200')
  const [targetUnit, setTargetUnit] = useState('KB')
  const [pageSize, setPageSize] = useState('auto')
  const [fit, setFit] = useState('contain')
  const [dpi, setDpi] = useState('150')
  const [pdfOutput, setPdfOutput] = useState('jpg')

  const targetBytes = targetEnabled
    ? Math.max(0, Number(targetValue) || 0) * (TARGET_UNITS.find((item) => item.id === targetUnit)?.bytes || 1024)
    : 0

  const breadcrumb = useMemo(() => content.breadcrumb, [content])
  const isBusy = busy || combinedBusy

  const imageTask = useCallback(
    async (item) => {
      const { bitmap, width: srcW, height: srcH } = await decodeImage(item.file)
      const sourceDims = { w: srcW, h: srcH }
      try {
        const originalFormat = outputFormatForFile(item.file)
        const changedAnything = config.output !== originalFormat || targetBytes > 0
        let output

        if (targetBytes > 0) {
          output = await fitToBytes({
            bitmap,
            format: config.output,
            targetBytes,
            mode: 'auto',
            originalBytes: item.file.size,
            width: srcW,
            height: srcH,
          })
        } else {
          const blob = await encode({
            bitmap,
            format: config.output,
            quality: Math.min(0.95, Math.max(0.05, Number(quality) || 0.9)),
            width: srcW,
            height: srcH,
          })
          output = { blob, bytes: blob.size, meta: { reachable: true, targetBytes: 0 } }
        }

        const guard = sizeGuard({ blob: output.blob, originalFile: item.file, changeRequested: changedAnything })
        if (guard === 'zero-byte') throw new ZeroByteOutputError()
        if (guard === 'already-optimized') {
          return {
            blob: item.file,
            dims: sourceDims,
            format: config.output,
            originalDims: sourceDims,
            meta: { label: 'Already Optimized (0% saved)', reachable: true },
          }
        }

        return {
          ...output,
          dims: sourceDims,
          format: config.output,
          originalDims: sourceDims,
          filename: `${safeFilename(item.name)}.${config.ext}`,
          meta: {
            ...output.meta,
            label: output.meta.reachable === false ? 'Min size reached' : targetBytes ? 'Target Met' : undefined,
          },
        }
      } finally {
        bitmap.close?.()
      }
    },
    [config.ext, config.output, quality, targetBytes],
  )

  const processImages = () => run(files, imageTask, `Convert to ${config.output.toUpperCase()}`)
  const retryImage = (item) => run([item], imageTask, `Convert to ${config.output.toUpperCase()}`)

  const processToPdf = async () => {
    if (!files.length) {
      notify('Add at least one image first.', 'warning')
      return
    }
    setCombinedBusy(true)
    const decoded = []
    try {
      for (const item of files) {
        const { bitmap } = await decodeImage(item.file)
        decoded.push({ bitmap })
      }
      const blob = await buildPdf({ images: decoded, pageSize, fit, targetBytes })
      clearAll({ silent: true })
      const { ids } = addFiles([new File([blob], 'compressImageHere-images.pdf', { type: 'application/pdf' })])
      if (ids[0]) {
        const url = URL.createObjectURL(blob)
        setResult(ids[0], {
          blob,
          url,
          bytes: blob.size,
          dims: { w: 0, h: 0 },
          format: 'pdf',
          filename: 'compressImageHere-images.pdf',
          meta: { reachable: true, label: `${files.length} pages` },
        })
      }
      notify(`PDF built with ${decoded.length} page${decoded.length === 1 ? '' : 's'}.`, 'success')
    } catch (error) {
      notify(`PDF export failed: ${error.message}`, 'error')
    } finally {
      decoded.forEach(({ bitmap }) => bitmap.close?.())
      setCombinedBusy(false)
    }
  }

  const pdfImagesTask = useCallback(
    async (item) => {
      const { default: JSZip } = await import('jszip')
      const pages = await decodePdf(item.file, Number(dpi))
      try {
        const zip = new JSZip()
        for (let index = 0; index < pages.length; index += 1) {
          const page = pages[index]
          const blob = await encode({
            bitmap: page.bitmap,
            format: pdfOutput,
            quality: 0.92,
            width: page.width,
            height: page.height,
          })
          zip.file(`page-${String(index + 1).padStart(2, '0')}.${pdfOutput}`, blob)
        }
        const blob = await zip.generateAsync({ type: 'blob' })
        return {
          blob,
          dims: { w: pages[0].width, h: pages[0].height },
          format: 'zip',
          filename: `${safeFilename(item.name)}-pages.zip`,
          meta: { reachable: true, label: `${pages.length} pages` },
        }
      } finally {
        pages.forEach((page) => page.bitmap.close?.())
      }
    },
    [dpi, pdfOutput],
  )

  const processPdfImages = () => {
    const pdfFiles = files.filter(isPdf)
    if (!pdfFiles.length) {
      notify('Add a PDF document to convert its pages.', 'warning')
      return
    }
    run(pdfFiles, pdfImagesTask, 'PDF to images')
  }
  const retryPdfImage = (item) => run([item], pdfImagesTask, 'PDF to images')

  const settings = (
    <PanelCard
      icon={config.kind === 'from-pdf' ? FileImage : Replace}
      title="Conversion requirements"
      badge={<span className="inline-flex items-center gap-1"><Lock size={13} /> OUTPUT LOCKED</span>}
    >
      <div className="rounded-control bg-surface-muted p-space-md">
        <p className="font-label-sm uppercase tracking-[0.14em] text-text-subtle">Target format</p>
        <p className="mt-space-xs font-metric-lg text-primary">{config.output.toUpperCase()}</p>
        <p className="mt-space-xs font-body-sm text-text-muted">This route keeps the output format fixed.</p>
      </div>

      {config.kind === 'image' && (
        <>
          <div className="mt-space-md">
            <label htmlFor="format-quality" className="mb-space-xs block font-label-md text-text">
              Encoding quality <span className="font-metric-sm text-text-subtle">({quality})</span>
            </label>
            <input
              id="format-quality"
              type="number"
              min="0.05"
              max="0.95"
              step="0.01"
              value={quality}
              onChange={(event) => setQuality(event.target.value)}
              className="w-full rounded-control border border-border bg-surface px-space-sm py-2 font-metric-md outline-none focus:border-primary"
            />
          </div>
          <div className="mt-space-md rounded-control bg-surface-muted p-space-md">
            <div className="flex items-center justify-between">
              <p className="font-label-md text-text">Optional target size</p>
              <span className="font-metric-sm text-primary">{targetEnabled ? formatBytes(targetBytes) : 'OFF'}</span>
            </div>
            <label className="mt-space-sm flex items-center gap-space-sm">
              <input type="checkbox" checked={targetEnabled} onChange={(event) => setTargetEnabled(event.target.checked)} className="h-4 w-4 accent-primary" />
              <span className="font-body-sm text-text-muted">Enforce a KB / MB ceiling</span>
            </label>
            {targetEnabled && (
              <>
                <div className="mt-space-sm flex items-center gap-space-sm">
                  <input
                    type="number"
                    min="1"
                    value={targetValue}
                    onChange={(event) => setTargetValue(event.target.value)}
                    className="min-w-0 flex-1 rounded-control border border-border bg-surface px-space-sm py-2 font-metric-md outline-none focus:border-primary"
                    aria-label="Target size"
                  />
                  <SegmentedControl options={TARGET_UNITS} value={targetUnit} onChange={setTargetUnit} size="sm" ariaLabel="Target unit" />
                </div>
                <div className="mt-space-sm flex flex-wrap gap-space-sm">
                  {TARGET_CHIPS.slice(0, 4).map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      aria-pressed={targetValue === String(chip.value) && targetUnit === chip.unit}
                      onClick={() => {
                        setTargetValue(String(chip.value))
                        setTargetUnit(chip.unit)
                      }}
                      className={`rounded-full px-2.5 py-1 font-metric-sm ${targetValue === String(chip.value) && targetUnit === chip.unit ? 'bg-primary-tint text-primary' : 'bg-surface text-text-muted hover:bg-primary-tint'}`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </>
      )}

      {config.kind === 'to-pdf' && (
        <>
          <div className="mt-space-md">
            <p className="mb-space-xs font-label-md text-text">Page size</p>
            <SegmentedControl options={PAGE_SIZES} value={pageSize} onChange={setPageSize} full variant="emerald" ariaLabel="PDF page size" />
          </div>
          <div className="mt-space-md">
            <p className="mb-space-xs font-label-md text-text">Placement</p>
            <SegmentedControl options={FIT_MODES} value={fit} onChange={setFit} full variant="emerald" ariaLabel="Image placement" />
          </div>
          <div className="mt-space-md rounded-control bg-surface-muted p-space-md">
            <div className="flex items-center justify-between gap-space-sm">
              <p className="font-label-md text-text">
                Page order <span className="font-metric-sm text-text-subtle">({files.length}/12)</span>
              </p>
              <Button
                variant="secondary"
                size="sm"
                icon={ArrowUpDown}
                disabled={files.length < 2}
                onClick={reverseFiles}
              >
                Reverse Order
              </Button>
            </div>
            {files.length === 0 ? (
              <p className="mt-space-xs font-body-sm text-text-muted">
                Add up to 12 images. Drag rows or use arrows to arrange page order.
              </p>
            ) : (
              <ul className="mt-space-sm grid max-h-48 gap-1.5 overflow-y-auto" aria-label="PDF page order">
                {files.map((item, index) => (
                  <li
                    key={item.id}
                    draggable
                    onDragStart={() => setDragIndex(index)}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={() => {
                      if (dragIndex !== null) reorderFiles(dragIndex, index)
                      setDragIndex(null)
                    }}
                    onDragEnd={() => setDragIndex(null)}
                    className={`flex cursor-grab items-center gap-2 rounded-control border bg-surface px-2.5 py-1.5 active:cursor-grabbing ${
                      dragIndex === index ? 'border-primary opacity-60' : 'border-border'
                    }`}
                  >
                    <GripVertical size={14} className="shrink-0 text-text-subtle" aria-hidden="true" />
                    <span className="rounded bg-primary-tint px-1.5 py-0.5 font-metric-sm text-primary">
                      P{index + 1}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-body-sm text-text" title={item.name}>
                      {item.name}
                    </span>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        aria-label={`Move ${item.name} up`}
                        disabled={index === 0}
                        onClick={() => reorderFiles(index, index - 1)}
                        className="rounded p-1 text-text-muted hover:bg-surface-muted hover:text-text disabled:opacity-30"
                      >
                        <ArrowUp size={13} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${item.name} down`}
                        disabled={index === files.length - 1}
                        onClick={() => reorderFiles(index, index + 1)}
                        className="rounded p-1 text-text-muted hover:bg-surface-muted hover:text-text disabled:opacity-30"
                      >
                        <ArrowDown size={13} aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}

      {config.kind === 'from-pdf' && (
        <>
          <div className="mt-space-md">
            <p className="mb-space-xs font-label-md text-text">Render resolution</p>
            <SegmentedControl options={DPI_OPTIONS} value={dpi} onChange={setDpi} full variant="emerald" ariaLabel="PDF render DPI" />
          </div>
          <div className="mt-space-md">
            <p className="mb-space-xs font-label-md text-text">Image format</p>
            <SegmentedControl
              options={[
                { id: 'jpg', label: 'JPG' },
                { id: 'png', label: 'PNG' },
              ]}
              value={pdfOutput}
              onChange={setPdfOutput}
              full
              variant="emerald"
              ariaLabel="Page image format"
            />
          </div>
          <p className="mt-space-md font-body-sm text-text-muted">
            Each PDF page becomes a numbered image inside a single ZIP.
          </p>
        </>
      )}

      <Button
        className="mt-space-md w-full"
        size="lg"
        disabled={isBusy || files.length === 0}
        onClick={
          config.kind === 'to-pdf'
            ? processToPdf
            : config.kind === 'from-pdf'
              ? processPdfImages
              : processImages
        }
      >
        {isBusy ? <LoaderCircle size={17} className="animate-spin" /> : config.kind === 'image' ? <Minimize2 size={17} /> : <Replace size={17} />}
        {config.kind === 'image'
          ? `Convert Images to ${config.output.toUpperCase()}`
          : config.kind === 'to-pdf'
            ? 'Build Multi-Page PDF'
            : 'Convert PDF Pages to Images'}
      </Button>
      <p className="mt-space-sm text-center font-metric-sm text-text-subtle">
        Lightning fast · browser-local engine · 0 KB uploaded to server
      </p>
    </PanelCard>
  )

  const isPdfRoute = config.kind === 'from-pdf'
  const upload = (
    <div>
      <DropzoneCard
        title={isPdfRoute ? 'Drop your PDF documents' : 'Drop your images'}
        subtitle={isPdfRoute ? 'PDF pages render locally at your chosen DPI.' : 'Or drag & drop images in this area'}
        buttonLabel={isPdfRoute ? 'Select PDF Files' : 'Select Images'}
        formats={isPdfRoute ? ['PDF'] : IMAGE_FORMATS}
        accept={isPdfRoute ? '.pdf' : '.jpg,.jpeg,.png,.webp,.heic,.heif'}
      />
    </div>
  )

  return (
    <>
      <Hero {...content} breadcrumb={breadcrumb} />
      <section className="px-margin-mobile md:px-margin">
        <div className="mx-auto max-w-5xl">
          <MobileWorkspaceTabs left={upload} right={settings} leftLabel="Files" rightLabel="Adjust" />
          <QueueList
            onRetry={config.kind === 'image' ? retryImage : config.kind === 'from-pdf' ? retryPdfImage : undefined}
            className="mt-space-md"
          />
        </div>
      </section>
      <SeoSection content={content} />
    </>
  )
}
