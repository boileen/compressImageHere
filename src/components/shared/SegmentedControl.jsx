export default function SegmentedControl({
  options = [],
  value,
  onChange,
  ariaLabel = 'Options',
  full = false,
  size = 'md',
  variant = 'surface',
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`flex items-center gap-1 rounded-control bg-surface-muted p-1 ${full ? 'w-full' : ''}`}
    >
      {options.map((option) => {
        const id = option.id ?? option.value
        const active = id === value
        const activeClass =
          variant === 'emerald'
            ? 'bg-primary text-on-primary shadow-sm'
            : 'bg-surface text-text shadow-sm ring-1 ring-border'
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            disabled={option.disabled}
            onClick={() => onChange?.(id, option)}
            className={[
              'rounded-md font-label-md transition-all duration-150',
              size === 'sm' ? 'flex-1 px-2.5 py-1 text-[11px]' : 'flex-1 px-3 py-1.5 text-[12px]',
              active ? activeClass : 'text-text-muted hover:text-text',
              option.disabled ? 'cursor-not-allowed opacity-40' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
