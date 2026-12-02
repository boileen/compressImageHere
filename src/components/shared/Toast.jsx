import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { useBatch } from '../../context/BatchContext.jsx'

const STYLES = {
  success: { icon: CheckCircle2, className: 'border-primary/30 bg-primary-tint text-primary-hover' },
  warning: { icon: AlertCircle, className: 'border-amber-200 bg-amber-50 text-amber-800' },
  error: { icon: AlertCircle, className: 'border-error/30 bg-error-tint text-error' },
  info: { icon: Info, className: 'border-border bg-surface text-text-muted' },
}

export default function Toast() {
  const { toasts, dismissToast } = useBatch()

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-space-sm"
    >
      {toasts.map((toast) => {
        const { icon: Icon, className } = STYLES[toast.tone] || STYLES.info
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-space-sm rounded-control border px-space-md py-space-sm shadow-float ${className}`}
          >
            <Icon size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
            <p className="flex-1 font-body-sm">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-sm p-0.5 opacity-70 transition-opacity hover:opacity-100"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
