import { useState } from 'react'

export default function MobileWorkspaceTabs({ leftLabel = 'Preview', rightLabel = 'Adjust', left, right }) {
  const [tab, setTab] = useState('left')

  return (
    <>
      <div className="grid gap-gutter md:hidden">
        <div className="flex gap-1 rounded-control bg-surface-muted p-1">
          <button
            type="button"
            aria-pressed={tab === 'left'}
            onClick={() => setTab('left')}
            className={`flex-1 rounded-md px-3 py-1.5 font-label-md transition-all ${
              tab === 'left' ? 'bg-surface text-text shadow-sm ring-1 ring-border' : 'text-text-muted'
            }`}
          >
            {leftLabel}
          </button>
          <button
            type="button"
            aria-pressed={tab === 'right'}
            onClick={() => setTab('right')}
            className={`flex-1 rounded-md px-3 py-1.5 font-label-md transition-all ${
              tab === 'right' ? 'bg-surface text-text shadow-sm ring-1 ring-border' : 'text-text-muted'
            }`}
          >
            {rightLabel}
          </button>
        </div>
        <div>{tab === 'left' ? left : right}</div>
      </div>

      <div className="hidden gap-gutter md:grid md:grid-cols-2">
        {left}
        {right}
      </div>
    </>
  )
}
