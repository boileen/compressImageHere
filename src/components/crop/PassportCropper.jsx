import { useEffect, useRef } from 'react'
import { Crop, Minus, Plus, RotateCcw, RotateCw } from 'lucide-react'

import { drawCrop } from '../../engine/passportSheet.js'
import Button from '../shared/Button.jsx'

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const roundZoom = (value) => Math.round(value * 100) / 100

export default function PassportCropper({
  bitmap,
  template,
  crop,
  onCropChange,
  whiteFill = true,
  showGuide = true,
}) {
  const canvasRef = useRef(null)
  const dragRef = useRef(null)

  const targetW = Math.max(1, Math.round(template?.w || 600))
  const targetH = Math.max(1, Math.round(template?.h || 600))

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !bitmap) return
    canvas.width = targetW
    canvas.height = targetH
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return
    drawCrop(ctx, bitmap, targetW, targetH, { ...crop, whiteFill })
  }, [bitmap, targetW, targetH, crop.x, crop.y, crop.zoom, crop.rotation, whiteFill])

  const patchCrop = (patch) => onCropChange?.({ ...crop, ...patch })

  const setZoom = (value) => patchCrop({ zoom: roundZoom(clamp(value, 1, 3)) })

  const onPointerDown = (event) => {
    if (!bitmap) return
    event.currentTarget.setPointerCapture?.(event.pointerId)
    dragRef.current = { x: event.clientX, y: event.clientY, crop }
  }

  const onPointerMove = (event) => {
    const start = dragRef.current
    if (!start) return
    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const dx = (event.clientX - start.x) / rect.width
    const dy = (event.clientY - start.y) / rect.height
    patchCrop({
      x: roundZoom(clamp(start.crop.x + dx, -0.75, 0.75)),
      y: roundZoom(clamp(start.crop.y + dy, -0.75, 0.75)),
    })
  }

  const onPointerUp = (event) => {
    dragRef.current = null
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  return (
    <div className="rounded-card border border-border bg-surface p-space-md shadow-card">
      <div className="flex items-center justify-between gap-space-sm">
        <span className="font-label-md text-text">Live crop preview</span>
        <span className="font-metric-sm text-text-subtle">
          {targetW} × {targetH} px
        </span>
      </div>

      <div
        role="img"
        aria-label={bitmap ? 'Draggable passport photo crop preview with alignment guide' : 'No photo loaded'}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={`relative mt-space-sm w-full overflow-hidden rounded-control border border-border bg-surface-muted ${bitmap ? 'cursor-grab active:cursor-grabbing' : ''}`}
        style={{ aspectRatio: `${targetW} / ${targetH}`, touchAction: 'none' }}
      >
        {bitmap ? (
          <>
            <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
            {showGuide && (
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <rect
                  x="5"
                  y="5"
                  width="90"
                  height="90"
                  fill="none"
                  stroke="rgba(5,150,105,0.65)"
                  strokeWidth="0.5"
                  strokeDasharray="2 1.6"
                />
                <ellipse
                  cx="50"
                  cy="34"
                  rx="15"
                  ry="19"
                  fill="none"
                  stroke="rgba(24,24,27,0.5)"
                  strokeWidth="0.45"
                  strokeDasharray="1.6 1.4"
                />
                <path
                  d="M21 100 C23 75, 37 65, 50 65 C63 65, 77 75, 79 100"
                  fill="none"
                  stroke="rgba(24,24,27,0.4)"
                  strokeWidth="0.45"
                  strokeDasharray="1.6 1.4"
                />
                <line x1="50" y1="5" x2="50" y2="95" stroke="rgba(255,255,255,0.55)" strokeWidth="0.25" />
              </svg>
            )}
            {showGuide && (
              <>
                <span className="pointer-events-none absolute left-2 top-2 rounded bg-text/70 px-1.5 py-0.5 font-metric-sm text-white">
                  HEAD
                </span>
                <span className="pointer-events-none absolute bottom-2 left-2 rounded bg-text/70 px-1.5 py-0.5 font-metric-sm text-white">
                  SHOULDERS
                </span>
              </>
            )}
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-space-sm text-text-subtle">
            <Crop size={28} strokeWidth={1.8} aria-hidden="true" />
            <p className="font-body-sm">Add a portrait to start aligning</p>
          </div>
        )}
      </div>

      <div className="mt-space-md grid gap-space-sm">
        <div>
          <div className="flex items-center justify-between">
            <span className="font-label-md text-text">Zoom</span>
            <span className="font-metric-sm text-primary">{Math.round(crop.zoom * 100)}%</span>
          </div>
          <div className="mt-space-xs flex items-center gap-space-sm">
            <button
              type="button"
              aria-label="Zoom out"
              title="Zoom out"
              disabled={!bitmap || crop.zoom <= 1}
              onClick={() => setZoom(crop.zoom - 0.1)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control border border-border bg-surface text-text-muted transition-colors hover:bg-surface-muted disabled:opacity-40"
            >
              <Minus size={15} aria-hidden="true" />
            </button>
            <input
              type="range"
              min="1"
              max="3"
              step="0.01"
              value={crop.zoom}
              disabled={!bitmap}
              aria-label="Photo zoom"
              onChange={(event) => setZoom(Number(event.target.value))}
              className="h-1.5 w-full cursor-pointer accent-primary disabled:opacity-40"
            />
            <button
              type="button"
              aria-label="Zoom in"
              title="Zoom in"
              disabled={!bitmap || crop.zoom >= 3}
              onClick={() => setZoom(crop.zoom + 0.1)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control border border-border bg-surface text-text-muted transition-colors hover:bg-surface-muted disabled:opacity-40"
            >
              <Plus size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-space-sm">
          <Button
            variant="secondary"
            size="sm"
            icon={RotateCw}
            disabled={!bitmap}
            onClick={() => patchCrop({ rotation: (crop.rotation + 90) % 360 })}
          >
            Rotate 90°
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon={RotateCcw}
            disabled={!bitmap}
            onClick={() => onCropChange?.({ x: 0, y: 0, zoom: 1, rotation: 0 })}
          >
            Reset
          </Button>
          <span className="ml-auto font-metric-sm text-text-subtle">Rotation: {crop.rotation}°</span>
        </div>
      </div>
    </div>
  )
}
