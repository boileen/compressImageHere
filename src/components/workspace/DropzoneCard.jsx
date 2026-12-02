import { useRef, useState } from 'react'
import { ArrowLeftRight, ImagePlus, ImageUp, Lock, Upload } from 'lucide-react'
import { useBatch } from '../../context/BatchContext.jsx'
import { Button } from '../shared/index.js'

const DEFAULT_ACCEPT = '.jpg,.jpeg,.png,.webp,.heic,.heif,.pdf'

export default function DropzoneCard({
  title = 'Upload your images',
  subtitle = 'Or drag & drop images in this area',
  buttonLabel = 'Select Images',
  formats = ['JPG', 'PNG', 'WEBP', 'HEIC', 'PDF'],
  accept = DEFAULT_ACCEPT,
  single = false,
  showCount = true,
  variant = 'clean',
  privacyText = 'Images Never Leave Your Device',
  className = '',
}) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const { files, addFiles, clearAll } = useBatch()
  const count = files.length

  const handleFiles = (fileList) => {
    const input = Array.from(fileList || [])
    if (single && input.length > 0) {
      clearAll({ silent: true })
      addFiles(input.slice(0, 1))
      return
    }
    addFiles(input)
  }

  const openPicker = () => inputRef.current?.click()
  const isInset = variant === 'inset'
  const isCompact = variant === 'compact'

  if (isCompact) {
    return (
      <div
        role="button"
        tabIndex={0}
        aria-label={`${title}. ${subtitle}`}
        onClick={(event) => {
          if (event.target.closest('button')) return
          openPicker()
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            openPicker()
          }
        }}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false)
        }}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          handleFiles(event.dataTransfer.files)
        }}
        className={[
          'group rounded-card border bg-surface p-8 text-center shadow-card transition-all duration-200 hover:shadow-float',
          dragging ? 'border-primary bg-primary-tint/50' : 'border-border hover:border-primary/60',
          className,
        ].join(' ')}
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-tint text-primary transition-transform duration-200 group-hover:scale-105">
          <ArrowLeftRight size={24} strokeWidth={2} aria-hidden="true" />
        </div>
        <h2 className="mt-space-md font-headline-sm text-text">
          {title}{' '}
          {showCount && count > 0 && (
            <span className="font-metric-md text-primary">({count}/12)</span>
          )}
        </h2>
        <p className="mx-auto mt-space-xs max-w-md font-body-sm text-text-muted">{subtitle}</p>
        <div className="mt-space-md flex flex-wrap justify-center gap-1.5">
          {formats.map((format) => (
            <span key={format} className="rounded bg-surface-muted px-2.5 py-1 font-metric-sm text-text-muted">
              {format}
            </span>
          ))}
        </div>
        <div className="mt-space-md flex flex-wrap items-center justify-center gap-3">
          <Button variant="primary" icon={ImagePlus} onClick={openPicker}>
            {buttonLabel}
          </Button>
          <span className="font-metric-sm text-text-subtle">or drag files directly</span>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={!single}
          className="sr-only"
          onChange={(event) => {
            handleFiles(event.target.files)
            event.target.value = ''
          }}
        />
      </div>
    )
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`${title}. ${subtitle}`}
      onClick={(event) => {
        if (event.target.closest('button')) return
        openPicker()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          openPicker()
        }
      }}
      onDragOver={(event) => {
        event.preventDefault()
        setDragging(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false)
      }}
      onDrop={(event) => {
        event.preventDefault()
        setDragging(false)
        handleFiles(event.dataTransfer.files)
      }}
      className={[
        'group relative flex min-h-[360px] flex-col items-center justify-center overflow-hidden rounded-card border bg-surface p-8 text-center shadow-card transition-all duration-200 hover:shadow-float',
        dragging ? 'border-primary bg-primary-tint/50' : 'border-border hover:border-primary/60',
        className,
      ].join(' ')}
    >
      {isInset ? (
        <div
          className={`pointer-events-none absolute inset-2.5 rounded-xl border-2 border-dashed transition-colors ${
            dragging ? 'border-primary' : 'border-border-strong group-hover:border-primary/70'
          }`}
        />
      ) : (
        <>
          <span className="pointer-events-none absolute left-3 top-3 h-2 w-2 rounded-full bg-border-strong" />
          <span className="pointer-events-none absolute right-3 top-3 h-2 w-2 rounded-full bg-border-strong" />
        </>
      )}

      <div className="relative z-10 mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-muted transition-transform duration-200 group-hover:scale-105">
        {single ? (
          <ImageUp size={28} className="text-primary" strokeWidth={1.85} aria-hidden="true" />
        ) : (
          <Upload size={28} className="text-primary" strokeWidth={1.85} aria-hidden="true" />
        )}
      </div>

      <h2 className="relative z-10 mt-space-md font-headline-sm text-text">
        {title}{' '}
        {showCount && (
          <span className="font-metric-md text-text-subtle">({count}/12)</span>
        )}
      </h2>
      <p className="relative z-10 mt-space-xs max-w-sm font-body-sm text-text-muted">{subtitle}</p>

      <div className="relative z-10 mt-space-md flex flex-wrap justify-center gap-1.5">
        {formats.map((format) => (
          <span
            key={format}
            className="rounded bg-surface-muted px-2.5 py-1 font-metric-sm text-text-muted"
          >
            {format}
          </span>
        ))}
      </div>

      <div className="relative z-10 mt-space-md flex justify-center">
        <Button variant="primary" icon={ImagePlus} onClick={openPicker}>
          {buttonLabel}
        </Button>
      </div>

      {privacyText && (
        <div className="relative z-10 mt-space-md inline-flex items-center gap-1.5 rounded-full bg-primary-tint px-3.5 py-1.5 font-metric-sm text-primary">
          <Lock size={13} strokeWidth={2} aria-hidden="true" />
          {privacyText}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={!single}
        className="sr-only"
        onChange={(event) => {
          handleFiles(event.target.files)
          event.target.value = ''
        }}
      />
    </div>
  )
}
