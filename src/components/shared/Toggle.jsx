export default function Toggle({ checked, onChange, label, description, id }) {
  return (
    <div className="flex items-start gap-space-md">
      <button
        type="button"
        id={id}
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange?.(!checked)}
        className={`relative mt-0.5 h-[22px] w-10 shrink-0 rounded-full transition-colors duration-150 ${
          checked ? 'bg-primary' : 'bg-border-strong'
        }`}
      >
        <span
          className={`absolute top-[3px] h-4 w-4 rounded-full bg-surface shadow-sm transition-transform duration-150 ${
            checked ? 'translate-x-[21px]' : 'translate-x-[3px]'
          }`}
        />
      </button>
      {label && (
        <label htmlFor={id} className="cursor-pointer select-none font-body-sm text-text-muted">
          <span className="block font-label-md text-text">{label}</span>
          {description && <span className="mt-0.5 block text-text-subtle">{description}</span>}
        </label>
      )}
    </div>
  )
}
