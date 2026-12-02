import { useCallback, useMemo, useState } from 'react'
import { Aperture, ArrowRight, ChevronDown, Link2, LoaderCircle, SlidersHorizontal } from 'lucide-react'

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
  encode,
  fitToBytes,
  resolveDimensions,
  sizeGuard,
  ZeroByteOutputError,
} from '../engine/index.js'
import { OUTPUT_FORMATS, outputFormatForFile } from '../data/formats.js'
import { RESIZE_PRESETS, RESIZE_UNITS, TARGET_CHIPS, TARGET_UNITS } from '../data/presets.js'
import { getSeoContent } from '../data/seoContent.js'
import { formatBytes, formatDims } from '../utils/format.js'

const content = getSeoContent('resize')

function NumberField({ label, value, onChange, suffix, id }) {
  return (
    <label htmlFor={id} className="block min-w-0 flex-1">
      <span className="mb-space-xs block font-label-sm text-text-muted">{label}</span>
      <span className="flex items-center rounded-control border border-transparent bg-surface-muted px-space-sm transition-all focus-within:border-primary focus-within:bg-surface focus-within:ring-2 focus-within:ring-primary/20">
        <input
          id={id}
          type="number"
          min="0"
          step="any"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="no-spin min-w-0 flex-1 bg-transparent py-2 font-metric-md text-text outline-none"
        />
        <span className="select-none font-metric-sm font-semibold text-text-subtle">{suffix}</span>
      </span>
    </label>
  )
}

async function resizedBitmap(bitmap, width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, width)
  canvas.height = Math.max(1, height)
  const ctx = canvas.getContext('2d', { alpha: true })
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return createImageBitmap(canvas)
}

export default function ResizePage() {
  useDocumentMeta(content.title, content.description)
  const { files, notify } = useBatch()
  const { run, busy } = useBatchTask()

  const [unit, setUnit] = useState('PX')
  const [width, setWidth] = useState('1920')
  const [height, setHeight] = useState('1080')
  const [locked, setLocked] = useState(true)
  const [dpi, setDpi] = useState(300)
  const [preset, setPreset] = useState('full-hd')
  const [changed, setChanged] = useState('width')
  const [targetEnabled, setTargetEnabled] = useState(false)
  const [targetValue, setTargetValue] = useState('200')
  const [targetUnit, setTargetUnit] = useState('KB')
  const [format, setFormat] = useState('keep')

  const firstDims = files[0]?.originalDims?.w ? files[0].originalDims : { w: 16, h: 9 }
  const activeUnit = RESIZE_UNITS.find((item) => item.id === unit) || RESIZE_UNITS[0]
  const targetBytes = targetEnabled
    ? Math.max(0, Number(targetValue) || 0) * (TARGET_UNITS.find((item) => item.id === targetUnit)?.bytes || 1024)
    : 0

  const resolved = useMemo(
    () =>
      resolveDimensions({
        width,
        height,
        unit,
        dpi,
        locked,
        ratio: firstDims,
        original: firstDims,
        changed,
      }),
    [width, height, unit, dpi, locked, firstDims.w, firstDims.h, changed],
  )

  const ratioLabel = useMemo(() => {
    const divisor = gcd(resolved.w, resolved.h) || 1
    return `${resolved.w / divisor}:${resolved.h / divisor} Ratio`
  }, [resolved.w, resolved.h])

  const applyPreset = (id) => {
    const next = RESIZE_PRESETS.find((item) => item.id === id)
    setPreset(id)
    if (!next || !next.w || !next.h) return
    setUnit(next.unit || 'PX')
    setWidth(String(next.w))
    setHeight(String(next.h))
    setDpi(next.dpi || 300)
    setChanged('width')
    setLocked(true)
  }

  const task = useCallback(
    async (item) => {
      const { bitmap, width: srcW, height: srcH } = await decodeImage(item.file)
      const sourceDims = { w: srcW, h: srcH }
      try {
        const dims = resolveDimensions({
          width,
          height,
          unit,
          dpi,
          locked,
          ratio: sourceDims,
          original: sourceDims,
          changed,
        })
        if (!dims.w || !dims.h) throw new ZeroByteOutputError()

        const requestedFormat = format === 'keep' ? outputFormatForFile(item.file) : format
        const changedAnything =
          requestedFormat !== outputFormatForFile(item.file) ||
          dims.w !== srcW ||
          dims.h !== srcH ||
          targetBytes > 0

        let output
        if (requestedFormat === 'pdf') {
          const rb = await resizedBitmap(bitmap, dims.w, dims.h)
          try {
            const blob = await buildPdf({ images: [{ bitmap: rb }], pageSize: 'auto', fit: 'contain', targetBytes })
            output = { blob, bytes: blob.size, meta: { reachable: true, targetBytes } }
          } finally {
            rb.close?.()
          }
        } else if (targetBytes > 0) {
          output = await fitToBytes({
            bitmap,
            format: requestedFormat,
            targetBytes,
            mode: 'auto',
            originalBytes: item.file.size,
            width: dims.w,
            height: dims.h,
          })
        } else {
          const blob = await encode({ bitmap, format: requestedFormat, quality: 0.9, width: dims.w, height: dims.h })
          output = { blob, bytes: blob.size, meta: { reachable: true, targetBytes: 0 } }
        }

        const guard = sizeGuard({ blob: output.blob, originalFile: item.file, changeRequested: changedAnything })
        if (guard === 'zero-byte') throw new ZeroByteOutputError()
        if (guard === 'already-optimized') {
          return {
            blob: item.file,
            dims: sourceDims,
            format: requestedFormat,
            originalDims: sourceDims,
            meta: { label: 'Already Optimized (0% saved)', reachable: true },
          }
        }

        return { ...output, dims, format: requestedFormat, originalDims: sourceDims }
      } finally {
        bitmap.close?.()
      }
    },
    [width, height, unit, dpi, locked, changed, format, targetBytes],
  )

  const onProcess = () => run(files, task, 'Resize')
  const onRetry = (item) => run([item], task, 'Resize')

  const settings = (
    <PanelCard icon={SlidersHorizontal} title="Output image requirements" badge={ratioLabel}>
      <div className="flex items-center justify-between gap-space-sm">
        <p className="font-label-sm uppercase tracking-[0.14em] text-text-subtle">Measurement unit</p>
        {['INCH', 'CM', 'MM'].includes(unit) && (
          <span className="font-metric-sm text-primary">{dpi} DPI Active</span>
        )}
      </div>
      <div className="mt-space-xs">
        <SegmentedControl
          options={RESIZE_UNITS}
          value={unit}
          full
          variant="emerald"
          ariaLabel="Measurement unit"
          onChange={(id) => {
            setUnit(id)
            setPreset('custom')
          }}
        />
      </div>

      <div className="mt-space-md flex items-end gap-space-sm">
        <NumberField
          id="resize-width"
          label="Width"
          value={width}
          suffix={activeUnit.suffix}
          onChange={(value) => {
            setWidth(value)
            setChanged('width')
            setPreset('custom')
          }}
        />
        <button
          type="button"
          aria-pressed={locked}
          aria-label={locked ? 'Unlock aspect ratio' : 'Lock aspect ratio'}
          title={locked ? 'Unlock aspect ratio' : 'Lock aspect ratio'}
          onClick={() => setLocked((value) => !value)}
          className={`mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-control border transition-colors ${
            locked ? 'border-primary/30 bg-primary-tint text-primary' : 'border-border bg-surface-muted text-text-muted hover:bg-surface'
          }`}
        >
          <Link2 size={16} strokeWidth={2} aria-hidden="true" />
        </button>
        <NumberField
          id="resize-height"
          label="Height"
          value={height}
          suffix={activeUnit.suffix}
          onChange={(value) => {
            setHeight(value)
            setChanged('height')
            setPreset('custom')
          }}
        />
      </div>

      {['INCH', 'CM', 'MM'].includes(unit) && (
        <div className="mt-space-md grid items-end gap-space-sm sm:grid-cols-2">
          <NumberField
            id="resize-dpi"
            label="Resolution"
            value={dpi}
            suffix="DPI"
            onChange={(value) => setDpi(Number(value) || 300)}
          />
          <div className="rounded-control bg-surface-muted px-3 py-2 font-metric-sm text-text-muted">
            Output: <span className="text-text">{formatDims(resolved)} px</span>
          </div>
        </div>
      )}

      {unit === '%' && (
        <p className="mt-space-sm font-body-sm text-text-subtle">
          Percent is measured against each source image ({formatDims(resolved)} px preview).
        </p>
      )}

      <div className="mt-space-md">
        <label htmlFor="resize-template" className="mb-space-xs block font-label-sm text-text-muted">
          Resize Template
        </label>
        <div className="relative rounded-control bg-surface-muted">
          <select
            id="resize-template"
            value={preset}
            onChange={(event) => applyPreset(event.target.value)}
            className="w-full cursor-pointer appearance-none rounded-control bg-transparent px-3.5 py-2.5 pr-9 font-body-md text-text outline-none focus:ring-2 focus:ring-primary/25"
          >
            {RESIZE_PRESETS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
          <ChevronDown size={17} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-subtle" aria-hidden="true" />
        </div>
      </div>

      <div className="mt-space-md rounded-control bg-surface-muted p-3.5">
        <Toggle
          id="resize-target-toggle"
          checked={targetEnabled}
          onChange={setTargetEnabled}
          label="Target File Size Limit (Simultaneous Compression)"
          description="Enforce a maximum KB or MB after resizing."
        />
        {targetEnabled && (
          <div className="mt-space-md grid gap-space-sm sm:grid-cols-[1fr_auto]">
            <NumberField
              id="resize-target"
              label="Maximum size"
              value={targetValue}
              suffix={targetUnit}
              onChange={setTargetValue}
            />
            <div className="self-end">
              <SegmentedControl
                options={TARGET_UNITS}
                value={targetUnit}
                onChange={setTargetUnit}
                variant="emerald"
                ariaLabel="Target size unit"
                size="sm"
              />
            </div>
            <div className="sm:col-span-2">
              <div className="flex flex-wrap gap-space-sm">
                {TARGET_CHIPS.slice(0, 4).map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    aria-pressed={targetValue === String(chip.value) && targetUnit === chip.unit}
                    onClick={() => {
                      setTargetValue(String(chip.value))
                      setTargetUnit(chip.unit)
                    }}
                    className={`rounded-full px-2.5 py-1 font-metric-sm transition-colors ${
                      targetValue === String(chip.value) && targetUnit === chip.unit
                        ? 'bg-primary-tint text-primary ring-1 ring-primary/30'
                        : 'bg-surface text-text-muted hover:bg-primary-tint hover:text-primary'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-space-md">
        <label htmlFor="resize-format" className="mb-space-xs block font-label-sm text-text-muted">
          Output Format
        </label>
        <div className="relative rounded-control bg-surface-muted">
          <select
            id="resize-format"
            value={format}
            onChange={(event) => setFormat(event.target.value)}
            className="w-full cursor-pointer appearance-none rounded-control bg-transparent px-3.5 py-2.5 pr-9 font-body-md text-text outline-none focus:ring-2 focus:ring-primary/25"
          >
            {OUTPUT_FORMATS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
          <ChevronDown size={17} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-subtle" aria-hidden="true" />
        </div>
      </div>

      <Button
        className="mt-space-md w-full"
        size="lg"
        disabled={busy || files.length === 0}
        onClick={onProcess}
      >
        {busy ? <LoaderCircle className="animate-spin" size={17} /> : <Aperture size={17} />}
        {targetEnabled ? 'Resize & Compress Images' : 'Resize Images'}
      </Button>
      {targetBytes > 0 && (
        <p className="mt-space-xs text-center font-metric-sm text-primary">
          Target ceiling: {formatBytes(targetBytes)}
        </p>
      )}
    </PanelCard>
  )

  const upload = (
    <div>
      <DropzoneCard privacyText={null} />
    </div>
  )

  return (
    <>
      <Hero {...content} />
      <section className="px-margin-mobile md:px-margin">
        <div className="mx-auto max-w-5xl">
          <MobileWorkspaceTabs left={upload} right={settings} leftLabel="Preview" rightLabel="Adjust" />
          <QueueList onRetry={onRetry} />
        </div>
      </section>
      <SeoSection content={content} />
      <section className="px-margin-mobile pb-space-xl md:px-margin">
        <div className="mx-auto max-w-5xl">
          <button
            type="button"
            onClick={() => notify('Compression tools are one click away in the navigation.', 'info')}
            className="inline-flex items-center gap-space-sm font-label-md text-primary hover:underline"
          >
            Need an exact KB instead? Open the compressor <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </section>
    </>
  )
}

function gcd(a, b) {
  let x = Math.abs(Math.round(a))
  let y = Math.abs(Math.round(b))
  while (y) {
    const temp = y
    y = x % y
    x = temp
  }
  return x
}
