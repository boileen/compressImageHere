import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Breadcrumb({ items = [] }) {
  if (items.length === 0) return null

  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 font-metric-sm text-text-muted">
      {items.map((item, index) => {
        const last = index === items.length - 1
        return (
          <span key={`${item.label}-${index}`} className="flex items-center gap-1.5">
            {index > 0 && <ChevronRight size={13} className="text-text-subtle" aria-hidden="true" />}
            {item.to && !last ? (
              <Link to={item.to} className="transition-colors hover:text-primary">
                {item.label}
              </Link>
            ) : (
              <span className={last ? 'text-primary' : undefined}>{item.label}</span>
            )}
          </span>
        )
      })}
    </nav>
  )
}
