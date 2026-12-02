import { useRef } from 'react'
import { resizeCrop } from '../../engine/cropGeometry.js'

const HANDLES = [
  ['nw', 'left-0 top-0 cursor-nwse-resize'], ['n', 'left-1/2 top-0 cursor-ns-resize'],
  ['ne', 'left-full top-0 cursor-nesw-resize'], ['e', 'left-full top-1/2 cursor-ew-resize'],
  ['se', 'left-full top-full cursor-nwse-resize'], ['s', 'left-1/2 top-full cursor-ns-resize'],
  ['sw', 'left-0 top-full cursor-nesw-resize'], ['w', 'left-0 top-1/2 cursor-ew-resize'],
]

export default function ImageCropEditor({ url, width, height, crop, ratio, onChange }) {
  const imageRef = useRef(null)
  const drag = useRef(null)

  function start(event, handle) {
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { handle, x: event.clientX, y: event.clientY, crop }
  }

  function move(event) {
    if (!drag.current || !imageRef.current) return
    const bounds = imageRef.current.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return
    const dx = (event.clientX - drag.current.x) * width / bounds.width
    const dy = (event.clientY - drag.current.y) * height / bounds.height
    onChange(resizeCrop(drag.current.crop, drag.current.handle, dx, dy, width, height, ratio))
  }

  return (
    <div className="flex min-h-[320px] items-center justify-center overflow-hidden rounded-card border border-border bg-surface-muted p-5 md:min-h-[560px]">
      <div ref={imageRef} className="relative inline-block max-w-full select-none" style={{ touchAction: 'none' }}>
        <img src={url} alt="Image being cropped" draggable="false" className="block max-h-[65vh] max-w-full object-contain" />
        <div
          className="absolute cursor-move border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.55)]"
          style={{ left: `${crop.x / width * 100}%`, top: `${crop.y / height * 100}%`, width: `${crop.w / width * 100}%`, height: `${crop.h / height * 100}%` }}
          onPointerDown={(event) => start(event, 'move')}
          onPointerMove={move}
          onPointerUp={() => { drag.current = null }}
          onPointerCancel={() => { drag.current = null }}
        >
          <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3" aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => <span key={i} className="border border-white/30" />)}
          </div>
          {HANDLES.map(([handle, position]) => (
            <span key={handle} className={`absolute z-10 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-white shadow-sm ${position}`}
              onPointerDown={(event) => { event.stopPropagation(); start(event, handle) }}
              onPointerMove={move} onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }} />
          ))}
        </div>
      </div>
    </div>
  )
}
