const TONES = {
  success: 'bg-primary-tint text-primary-hover',
  format: 'bg-secondary-tint text-secondary',
  neutral: 'bg-surface-muted text-text-muted',
  error: 'bg-error-tint text-error',
}

export default function MetricBadge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-metric-sm ${TONES[tone] || TONES.neutral} ${className}`}
    >
      {children}
    </span>
  )
}
