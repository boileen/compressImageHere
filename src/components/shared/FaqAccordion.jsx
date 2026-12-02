import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export default function FaqAccordion({ items = [] }) {
  const [open, setOpen] = useState(0)

  if (items.length === 0) return null

  return (
    <div className="mx-auto mt-space-lg grid max-w-3xl gap-space-sm">
      {items.map((item, index) => {
        const expanded = open === index
        return (
          <div key={item.question} className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
            <h3>
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={`faq-panel-${index}`}
                onClick={() => setOpen(expanded ? -1 : index)}
                className="flex w-full items-center justify-between gap-space-md px-space-lg py-space-md text-left font-label-md text-text transition-colors hover:bg-surface-muted"
              >
                <span>{item.question}</span>
                <ChevronDown
                  size={17}
                  className={`shrink-0 text-text-subtle transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </h3>
            {expanded && (
              <div id={`faq-panel-${index}`} className="border-t border-border px-space-lg py-space-md font-body-sm text-text-muted">
                {item.answer}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
