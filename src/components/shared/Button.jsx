const VARIANTS = {
  primary:
    'bg-primary-hover text-on-primary border border-primary-hover hover:bg-primary active:scale-[0.98] shadow-sm',
  secondary:
    'bg-surface text-text border border-border hover:bg-surface-muted active:scale-[0.98]',
  ghost:
    'bg-transparent text-text-muted border border-transparent hover:bg-surface-muted hover:text-text',
  subtle:
    'bg-surface-muted text-text-muted border border-transparent hover:bg-border hover:text-text',
}

const SIZES = {
  sm: 'px-3 py-1.5 text-[12px]',
  md: 'px-4 py-2.5 text-[13px]',
  lg: 'px-5 py-3 text-[14px]',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  className = '',
  children,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={[
        'inline-flex items-center justify-center gap-space-sm rounded-control font-label-md transition-all duration-150',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        'disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100',
        VARIANTS[variant] || VARIANTS.primary,
        SIZES[size] || SIZES.md,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {Icon && <Icon size={16} strokeWidth={2} aria-hidden="true" />}
      <span>{children}</span>
      {IconRight && <IconRight size={16} strokeWidth={2} aria-hidden="true" />}
    </button>
  )
}
