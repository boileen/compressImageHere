export default function PanelCard({
  icon: Icon,
  title,
  badge,
  badgeClassName = 'bg-surface-muted text-text-muted',
  headerRight,
  children,
  className = '',
}) {
  return (
    <div className={`rounded-card border border-border bg-surface p-space-lg shadow-card ${className}`}>
      <div className="flex items-center justify-between gap-space-md">
        <div className="flex items-center gap-space-sm">
          {Icon && <Icon size={18} className="text-primary" strokeWidth={2} aria-hidden="true" />}
          <h2 className="font-headline-sm text-text">{title}</h2>
        </div>
        {headerRight ||
          (badge && (
            <span className={`rounded-full px-2.5 py-1 font-metric-sm ${badgeClassName}`}>{badge}</span>
          ))}
      </div>
      <div className="mt-space-md">{children}</div>
    </div>
  )
}
