import { useCallback, useMemo, useState } from 'react'
import { ChevronDown, LoaderCircle, Minimize2, SlidersHorizontal } from 'lucide-react'

import { Hero, MobileWorkspaceTabs, SegmentedControl, Toggle } from '../components/shared/index.js'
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
  fitToBytes,
  resolveDimensions,
  sizeGuard,
  ZeroByteOutputError,
} from '../engine/index.js'
import { OUTPUT_FORMATS, outputFormatForFile } from '../data/formats.js'
import { COMPRESSION_MODES, RESIZE_UNITS, TARGET_CHIPS, TARGET_UNITS } from '../data/presets.js'
import { getSeoContent } from '../data/seoContent.js'
import { formatBytes } from '../utils/format.js'

const content = getSeoContent('compress')

export default function CompressPage() {
  useDocumentMeta(content.title, content.description)
  const { files, notify } = useBatch()
  const { run, busy } = useBatchTask()

  const [targetValue, setTargetValue] = useState('200')
  const [targetUnit, setTargetUnit] = useState('KB')
  const [mode, setMode] = useState('auto')
  const [format, setFormat] = useState('jpg')
  const [alsoResize, setAlsoResize] = useState(false)
  const [unit, setUnit] = useState('PX')
  const [width, setWidth] = useState('')
  const [height, setHeight] = useState('')
  const [dpi, setDpi] = useState(300)

  const targetBytes = Math.max(0, Number(targetValue) || 0) * (TARGET_UNITS.find((item) => item.id === targetUnit)?.bytes || 1024)
  const firstDims = files[0]?.originalDims?.w ? files[0].originalDims : null
  const activeUnit = RESIZE_UNITS.find((item) => item.id === unit) || RESIZE_UNITS[0]

  const previewDims = useMemo(() => {
    if (!alsoResize || (!width && !height)) return firstDims || { w: 0, h: 0 }
    return resolveDimensions({
      width: width || firstDims?.w || 0,
      height: height || firstDims?.h || 0,
      unit,
      dpi,
      locked: Boolean(firstDims),
      ratio: firstDims,
      original: firstDims,
      changed: width ? 'width' : 'height',
    })
  }, [alsoResize, width, height, unit, dpi, firstDims?.w, firstDims?.h])

  const task = useCallback(
    async (item) => {
      if (!targetBytes) throw new ZeroByteOutputError()
      const { bitmap, width: srcW, height: srcH } = await decodeImage(item.file)
      const sourceDims = { w: srcW, h: srcH }
      try {
        const dims =
          alsoResize && (width || height)
            ? resolveDimensions({
                width: width || srcW,
                height: height || srcH,
                unit,
                dpi,
                locked: Boolean(width && height),
                ratio: sourceDims,
                original: sourceDims,
                changed: width ? 'width' : 'height',
              })
            : sourceDims

        const originalFormat = outputFormatForFile(item.file)
        const requestedFormat = format === 'keep' ? originalFormat : format
        let output

        if (requestedFormat === 'pdf') {
          const canvas = document.createElement('canvas')
          canvas.width = Math.max(1, dims.w)
          canvas.height = Math.max(1, dims.h)
          const ctx = canvas.getContext('2d', { alpha: true })
          ctx.fillStyle = '#FFFFFF'
          ctx.fillRect(0, 0, canvas.width, canvas.height)
          ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
          const rb = await createImageBitmap(canvas)
          try {
            const blob = await buildPdf({ images: [{ bitmap: rb }], pageSize: 'auto', fit: 'contain', targetBytes })
            output = { blob, bytes: blob.size, meta: { reachable: true, targetBytes } }
          } finally {
            rb.close?.()
          }
        } else {
          output = await fitToBytes({
            bitmap,
            format: requestedFormat,
            targetBytes,
            mode,
            originalBytes: item.file.size,
            width: dims.w,
            height: dims.h,
          })
        }

        const guard = sizeGuard({
          blob: output.blob,
          originalFile: item.file,
          changeRequested: true,
        })
        if (guard === 'zero-byte') throw new ZeroByteOutputError()

        return {
          ...output,
          dims,
          format: requestedFormat,
          originalDims: sourceDims,
          meta: {
            ...output.meta,
            label: output.meta.reachable === false ? 'Min size reached' : 'Target Met',
          },
        }
      } finally {
        bitmap.close?.()
      }
    },
    [targetBytes, alsoResize, width, height, unit, dpi, mode, format],
  )

  const applyPreset = (preset) => {
    setTargetValue(String(preset.value))
    setTargetUnit(preset.unit)
    notify(`${preset.label} preset loaded: ${preset.limit}.`, 'success')
  }

  const onProcess = () => run(files, task, 'Compression')
  const onRetry = (item) => run([item], task, 'Compression')

  const activeMode = COMPRESSION_MODES.find((item) => item.id === mode) || COMPRESSION_MODES[0]

  const upload = (
    <div className="flex flex-col gap-space-md">
      <DropzoneCard variant="inset" privacyText={null} />
    </div>
  )

  const settings = (
    <PanelCard
      title="Output image requirements"
      headerRight={<SlidersHorizontal size={18} className="text-primary" strokeWidth={2} aria-hidden="true" />}
    >
      <div className="flex items-center justify-between gap-space-md">
        <p className="font-label-md text-text">Max File Size (Target Size)</p>
        <span className="font-metric-sm text-primary">Exact Match Target</span>
      </div>

      <div className="mt-space-sm flex items-center rounded-xl border border-border bg-surface-muted p-1.5 focus-within:border-primary focus-within:bg-surface focus-within:ring-2 focus-within:ring-primary/20">
        <input
          type="number"
          min="1"
          value={targetValue}
          aria-label="Maximum file size"
          onChange={(event) => setTargetValue(event.target.value)}
          className="no-spin min-w-0 flex-1 bg-transparent px-space-sm py-1 font-metric-lg text-text outline-none"
        />
        <span className="px-space-sm font-body-sm text-text-subtle">target</span>
        <div className="shrink-0">
          <SegmentedControl
            options={TARGET_UNITS}
            value={targetUnit}
            onChange={setTargetUnit}
            variant="emerald"
            ariaLabel="Target size unit"
            size="sm"
          />
        </div>
      </div>

      <div className="mt-space-md flex flex-wrap gap-2">
        {TARGET_CHIPS.map((chip) => {
          const active = targetValue === String(chip.value) && targetUnit === chip.unit
          return (
            <button
              key={chip.label}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setTargetValue(String(chip.value))
                setTargetUnit(chip.unit)
              }}
              className={`rounded-lg px-3 py-1.5 font-metric-sm transition-colors ${
                active ? 'bg-primary-tint text-primary ring-1 ring-primary/30' : 'bg-surface-muted text-text-muted hover:bg-primary-tint hover:text-primary'
              }`}
            >
              {chip.label}
            </button>
          )
        })}
      </div>

      <div className="mt-space-lg flex items-center justify-between gap-space-md">
        <p className="font-label-md text-text">Compression Method</p>
        <span className="font-metric-sm text-text-subtle">Dual-pass algorithm</span>
      </div>
      <div className="mt-space-sm grid gap-space-sm sm:grid-cols-3">
        {COMPRESSION_MODES.map((item) => {
          const active = mode === item.id
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setMode(item.id)}
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all ${
                active
                  ? 'border-primary bg-primary text-on-primary shadow-sm'
                  : 'border-border bg-surface-muted text-text hover:border-primary hover:bg-primary-tint/50'
              }`}
            >
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                  active ? 'border-white' : 'border-text-subtle'
                }`}
                aria-hidden="true"
              >
                {active && <span className="h-2 w-2 rounded-full bg-white" />}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-label-md">{item.title}</span>
                <span className={`block truncate font-body-sm ${active ? 'text-white/85' : 'text-text-subtle'}`}>
                  {item.subtitle}
                </span>
              </span>
            </button>
          )
        })}
      </div>
      <p className="mt-space-xs font-body-sm text-text-muted">{activeMode.description}</p>

      <div className="mt-space-md">
        <label htmlFor="compress-format" className="mb-space-xs block font-label-md text-text">
          Output Format
        </label>
        <div className="relative rounded-control bg-surface-muted">
          <select
            id="compress-format"
            value={format}
            onChange={(event) => setFormat(event.target.value)}
            className="w-full cursor-pointer appearance-none rounded-control bg-transparent px-3.5 py-2.5 pr-9 font-body-md text-text outline-none focus:ring-2 focus:ring-primary/25"
          >
            {OUTPUT_FORMATS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.id === 'jpg' ? 'JPG (Best for portals & government forms)' : item.label}
              </option>
            ))}
          </select>
          <ChevronDown size={17} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-subtle" aria-hidden="true" />
        </div>
      </div>

      <div className="mt-space-md rounded-control bg-surface-muted p-space-md">
        <Toggle
          id="compress-resize"
          checked={alsoResize}
          onChange={setAlsoResize}
          label="+ Also resize dimensions (px / in / cm / mm)"
          description="Optional — compress alone by default."
        />
        {alsoResize && (
          <div className="mt-space-md grid gap-space-sm">
            <SegmentedControl options={RESIZE_UNITS} value={unit} onChange={setUnit} full variant="emerald" ariaLabel="Resize unit" size="sm" />
            <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-space-sm">
              <label className="block">
                <span className="mb-space-xs block font-label-md text-text">Width</span>
                <span className="flex items-center rounded-control border border-border bg-surface px-space-sm focus-within:border-primary">
                  <input type="number" min="0" value={width} onChange={(event) => setWidth(event.target.value)} placeholder={String(firstDims?.w || 0)} className="no-spin min-w-0 flex-1 bg-transparent py-2 font-metric-md outline-none" />
                  <span className="font-metric-sm text-text-subtle">{activeUnit.suffix}</span>
                </span>
              </label>
              <label className="block">
                <span className="mb-space-xs block font-label-md text-text">Height</span>
                <span className="flex items-center rounded-control border border-border bg-surface px-space-sm focus-within:border-primary">
                  <input type="number" min="0" value={height} onChange={(event) => setHeight(event.target.value)} placeholder={String(firstDims?.h || 0)} className="no-spin min-w-0 flex-1 bg-transparent py-2 font-metric-md outline-none" />
                  <span className="font-metric-sm text-text-subtle">{activeUnit.suffix}</span>
                </span>
              </label>
              <label className="block">
                <span className="mb-space-xs block font-label-md text-text">DPI</span>
                <input type="number" min="1" value={dpi} onChange={(event) => setDpi(Number(event.target.value) || 300)} className="no-spin w-20 rounded-control border border-border bg-surface px-space-sm py-2 font-metric-md outline-none focus:border-primary" />
              </label>
            </div>
            {previewDims.w > 0 && <p className="font-metric-sm text-primary">Output: {previewDims.w} × {previewDims.h} px</p>}
          </div>
        )}
      </div>

      <Button className="mt-space-md w-full" size="lg" disabled={busy || files.length === 0 || !targetBytes} onClick={onProcess}>
        {busy ? <LoaderCircle size={17} className="animate-spin" /> : <Minimize2 size={17} />}
        Compress Images
      </Button>
      <p className="mt-space-xs text-center font-metric-sm text-primary">Ceiling: {formatBytes(targetBytes)}</p>
    </PanelCard>
  )

  return (
    <>
      <Hero {...content} />
      <section className="px-margin-mobile md:px-margin">
        <div className="mx-auto max-w-5xl">
          <MobileWorkspaceTabs left={upload} right={settings} leftLabel="Files" rightLabel="Adjust" />
          <QueueList onRetry={onRetry} className="mt-space-md" />
        </div>
      </section>
      <SeoSection content={content} showCapabilities={false} showPortalPresets onPortalPreset={applyPreset} />
    </>
  )
}
