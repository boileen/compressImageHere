import { Download, FolderUp, Gauge, HardDrive, Layers, Scaling, ShieldCheck, SlidersHorizontal } from 'lucide-react'
import { MetricBadge } from './index.js'
import FaqAccordion from './FaqAccordion.jsx'
import { PORTAL_PRESETS } from '../../data/presets.js'

const STEP_ICONS = [FolderUp, Scaling, Download]
const CAP_ICONS = [SlidersHorizontal, Gauge, Layers, ShieldCheck]

function WorkflowStrip({ steps, title, compact = false }) {
  return (
    <section className={compact ? 'py-12 md:py-16' : 'bg-surface-muted/60 py-12 md:py-16'}>
      <div className="mx-auto max-w-5xl px-margin-mobile md:px-margin">
        {!compact && <p className="text-center font-label-sm uppercase tracking-[0.16em] text-primary">Workflow</p>}
        {!compact && <h2 className="mt-space-sm text-center font-headline-md text-text">{title || 'Simple Three-Step Execution'}</h2>}
        <div className="mt-space-lg grid gap-gutter md:grid-cols-3">
          {(steps || []).map((step, index) => {
            const StepIcon = STEP_ICONS[index] || FolderUp
            return (
              <div
                key={step.title}
                className="relative overflow-hidden rounded-card border border-border bg-surface p-space-lg shadow-card"
              >
                <span className={compact ? 'font-metric-md text-primary/50' : 'absolute right-4 top-4 font-metric-lg leading-none text-primary/30'} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {!compact && <span className="relative flex h-9 w-9 items-center justify-center rounded-control bg-surface-muted text-primary">
                  <StepIcon size={17} strokeWidth={2} aria-hidden="true" />
                </span>}
                <h3 className="relative mt-space-md font-headline-sm text-text">{step.title}</h3>
                <p className="relative mt-space-xs max-w-[32ch] font-body-sm text-text-muted">{step.body}</p>
                <p className="relative mt-space-md font-metric-sm text-primary">{step.tag}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function CapabilityWidget({ item }) {
  if (item.widgetType === 'pipeline' && item.widgetMeta) {
    return (
      <div className="mt-space-md flex items-center justify-between gap-space-sm rounded-control border border-border bg-surface-muted/70 px-3 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
          <div>
            <p className="font-label-md text-text">{item.widgetMeta.title}</p>
            <p className="font-metric-sm text-text-subtle">{item.widgetMeta.subtitle}</p>
          </div>
        </div>
        <span className="rounded bg-surface px-2 py-0.5 font-metric-sm text-text-muted ring-1 ring-border">
          {item.widgetMeta.stat}
        </span>
      </div>
    )
  }

  if (item.widgetType === 'progress' && item.widgetMeta) {
    return (
      <div className="mt-space-md rounded-control border border-border bg-surface-muted/70 px-3 py-2.5">
        <div className="flex items-center justify-between gap-2 font-metric-sm">
          <span className="text-text-muted">{item.widgetMeta.left}</span>
          <span className="text-primary">{item.widgetMeta.right}</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border">
          <div className="h-full rounded-full bg-primary" style={{ width: `${item.widgetMeta.pct || 90}%` }} />
        </div>
      </div>
    )
  }

  if (item.widgetType === 'transfer' && item.widgetMeta) {
    return (
      <div className="mt-space-md flex items-center justify-between gap-space-sm rounded-control border border-border bg-surface-muted/70 px-3.5 py-2.5">
        <span className="inline-flex items-center gap-2 font-body-sm text-text-muted">
          <HardDrive size={15} className="text-primary" aria-hidden="true" />
          {item.widgetMeta.label}
        </span>
        <span className="font-metric-lg text-primary">{item.widgetMeta.value}</span>
      </div>
    )
  }

  return (
    <div className="mt-space-md flex flex-wrap items-center gap-space-sm border-t border-border pt-space-md">
      {(item.widget || []).map((label) => (
        <MetricBadge key={label} tone={label.includes('0.00') || label.includes('0 KB') ? 'success' : 'neutral'}>
          {label}
        </MetricBadge>
      ))}
    </div>
  )
}

function CapabilityGrid({ content }) {
  return (
    <section className="py-12 md:py-16">
      <div className="mx-auto max-w-5xl px-margin-mobile md:px-margin">
        <div className="flex flex-col gap-space-sm md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-label-sm uppercase tracking-[0.16em] text-primary">Engine capabilities</p>
            <h2 className="mt-space-sm font-headline-md text-text">{content.capabilitiesTitle}</h2>
          </div>
          <p className="max-w-md font-body-sm text-text-muted md:text-right">{content.capabilitiesSummary}</p>
        </div>

        <div className="mt-space-lg grid gap-gutter md:grid-cols-2">
          {(content.capabilities || []).map((item, index) => {
            const CapIcon = CAP_ICONS[index] || SlidersHorizontal
            return (
              <div key={item.title} className="flex flex-col justify-between rounded-card border border-border bg-surface p-space-lg shadow-card">
                <div>
                  <span className="flex h-9 w-9 items-center justify-center rounded-control bg-surface-muted text-primary">
                    <CapIcon size={17} strokeWidth={2} aria-hidden="true" />
                  </span>
                  <h3 className="mt-space-md font-headline-sm text-text">{item.title}</h3>
                  <p className="mt-space-xs font-body-sm text-text-muted">{item.body}</p>
                </div>
                <CapabilityWidget item={item} />
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function PortalBand({ onSelect }) {
  return (
    <section className="pb-12 md:pb-16">
      <div className="mx-auto max-w-5xl px-margin-mobile md:px-margin">
        <div className="rounded-card bg-surface-muted/70 p-space-lg md:p-space-xl">
          <div className="flex flex-col gap-space-xs md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-label-sm uppercase tracking-[0.16em] text-primary-hover">Standard limits</p>
              <h2 className="mt-space-xs font-headline-md text-text">Common Official Portal Presets</h2>
            </div>
            <p className="font-body-sm text-text-muted">
              Click any requirement to instantly prefill your compression limit
            </p>
          </div>
          <div className="mt-space-md grid grid-cols-2 gap-space-sm sm:grid-cols-3 lg:grid-cols-6">
            {PORTAL_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelect?.(preset)}
                className="flex flex-col justify-between rounded-xl border border-border bg-surface p-space-md text-left shadow-card transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-float active:translate-y-0"
              >
                <span className="block font-body-sm text-text-muted">{preset.label}</span>
                <span className="mt-2 block font-metric-md font-bold text-text">{preset.limit}</span>
                {preset.sublabel && (
                  <span className="mt-1 block font-metric-sm text-text-subtle">{preset.sublabel}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function FaqSection({ faqs, muted = true }) {
  return (
    <section className={`${muted ? 'bg-surface-muted/60' : ''} py-12 md:py-16`}>
      <div className="mx-auto max-w-5xl px-margin-mobile md:px-margin">
        <p className="text-center font-label-sm uppercase tracking-[0.16em] text-primary">Answers</p>
        <h2 className="mt-space-sm text-center font-headline-md text-text">Frequently Asked Questions</h2>
        <FaqAccordion items={faqs} />
      </div>
    </section>
  )
}

export default function SeoSection({
  content,
  showWorkflow = true,
  showCapabilities = true,
  showPortalPresets = false,
  onPortalPreset,
  steps,
  capabilities,
}) {
  const resolved = { ...content, steps: steps || content.steps, capabilities: capabilities || content.capabilities }

  return (
    <>
      {showWorkflow && <WorkflowStrip steps={resolved.steps} title={resolved.stepsTitle} compact={showPortalPresets} />}
      {showCapabilities && <CapabilityGrid content={resolved} />}
      {showPortalPresets && <PortalBand onSelect={onPortalPreset} />}
      <FaqSection faqs={resolved.faqs} muted={!showPortalPresets} />
    </>
  )
}
