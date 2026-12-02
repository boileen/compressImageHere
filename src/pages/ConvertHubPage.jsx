import { useState } from 'react'
import { ArrowRight, BadgeCheck, Cpu, FileImage, FileText, Image as ImageIcon, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'

import { Hero, MetricBadge, SeoSection } from '../components/shared/index.js'
import Button from '../components/shared/Button.jsx'
import DropzoneCard from '../components/workspace/DropzoneCard.jsx'
import QueueList from '../components/workspace/QueueList.jsx'
import { useBatch } from '../context/BatchContext.jsx'
import useDocumentMeta from '../hooks/useDocumentMeta.js'
import { CONVERTER_TOOLS, DROPZONE_FORMATS } from '../data/formats.js'
import { CONVERTER_FILTERS, ENGINE_MATRIX } from '../data/presets.js'
import { getSeoContent } from '../data/seoContent.js'
import { formatBytes } from '../utils/format.js'

const content = getSeoContent('convert')

const ICONS = {
  'to-jpg': ImageIcon,
  'to-png': ImageIcon,
  'to-webp': ImageIcon,
  'to-pdf': FileText,
  'from-pdf': FileImage,
  'heic-v2': ImageIcon,
  'svg-v2': ImageIcon,
  'avif-v2': ImageIcon,
}

function scrollTo(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export default function ConvertHubPage() {
  useDocumentMeta(content.title, content.description)
  const { files, notify } = useBatch()
  const [filter, setFilter] = useState('all')

  const visibleTools = filter === 'all' ? CONVERTER_TOOLS : CONVERTER_TOOLS.filter((tool) => tool.filters.includes(filter))
  const sourceBytes = files.reduce((sum, item) => sum + item.originalBytes, 0)
  const resultBytes = files.reduce((sum, item) => sum + (item.result?.bytes || 0), 0)
  const hasMeasurements = sourceBytes > 0 && resultBytes > 0

  return (
    <>
      <Hero {...content}>
        <div className="mt-space-md flex flex-wrap justify-center gap-space-sm">
          <Button onClick={() => scrollTo('quick-drop')} iconRight={ArrowRight}>
            Start Converting
          </Button>
          <Button variant="secondary" icon={Cpu} onClick={() => scrollTo('engine-matrix')}>
            View Engine Specs
          </Button>
        </div>
        <div className="mt-space-md flex flex-wrap justify-center gap-space-md font-metric-sm text-text-subtle">
          <span>RAM-Only Execution</span>
          <span>Local Worker Pipeline</span>
          <span>Zero Server Uploads</span>
        </div>
      </Hero>

      <section id="quick-drop" className="px-margin-mobile pb-space-xl md:px-margin">
        <div className="mx-auto max-w-3xl">
          <DropzoneCard
            variant="compact"
            title="Drop any file to convert instantly"
            subtitle="Supports JPG, PNG, WebP, HEIC, and Multi-page PDF files locally inside your browser."
            buttonLabel="Select Images to Convert"
            formats={DROPZONE_FORMATS.map((item) => item.label)}
          />
          <QueueList className="mt-space-md" />
        </div>
      </section>

      <section className="py-10 md:py-12">
        <div className="mx-auto max-w-5xl px-margin-mobile md:px-margin">
          <div className="flex flex-col gap-space-md md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-label-sm uppercase tracking-[0.16em] text-primary">Local processing presets</p>
              <h2 className="mt-space-sm font-headline-md text-text">Format Conversion Tools</h2>
            </div>
            <div className="flex flex-wrap gap-1 rounded-control bg-surface-muted p-1" role="group" aria-label="Filter converters">
              {CONVERTER_FILTERS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={filter === item.id}
                  onClick={() => setFilter(item.id)}
                  className={`rounded-md px-3 py-1.5 font-label-md transition-colors ${filter === item.id
                    ? 'bg-surface text-text shadow-sm'
                    : 'text-text-muted hover:text-primary'
                    }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-space-lg grid gap-gutter sm:grid-cols-2 lg:grid-cols-4">
            {visibleTools.map((tool) => {
              const Icon = ICONS[tool.id] || ImageIcon
              const body = (
                <>
                  <div className="flex items-start justify-between gap-space-sm">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-control ${tool.tone === 'success' ? 'bg-primary-tint text-primary' : tool.tone === 'muted' ? 'bg-surface-muted text-text-subtle' : 'bg-secondary-tint text-secondary'}`}>
                      <Icon size={18} strokeWidth={2} aria-hidden="true" />
                    </span>
                    <MetricBadge tone={tool.tone === 'success' ? 'success' : tool.tone === 'muted' ? 'neutral' : 'format'}>
                      {tool.badge}
                    </MetricBadge>
                  </div>
                  <h3 className="mt-space-md font-headline-sm text-text">{tool.title}</h3>
                  <p className="mt-space-xs min-h-[3.5rem] font-body-sm text-text-muted">{tool.description}</p>
                  <div className="mt-space-md flex items-center justify-between border-t border-border pt-space-sm">
                    <span className="font-label-sm uppercase tracking-wide text-text-subtle">{tool.micro}</span>
                    <ArrowRight size={16} className="text-primary" aria-hidden="true" />
                  </div>
                </>
              )
              const className = 'rounded-card border border-border bg-surface p-space-md shadow-card transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-float'

              return tool.route ? (
                <Link key={tool.id} to={tool.route} className={className}>
                  {body}
                </Link>
              ) : (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => notify(`${tool.title} is planned for v2. Supported inputs already work in the live converters.`, 'info')}
                  className={`${className} text-left`}
                >
                  {body}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <section className="py-space-xl">
        <div className="mx-auto max-w-5xl px-margin-mobile md:px-margin">
          <div className="grid gap-gutter lg:grid-cols-[1.4fr_1fr]">
            <div className="rounded-card border border-border bg-surface p-space-lg shadow-card">
              <div className="flex items-center justify-between gap-space-sm">
                <h2 className="flex items-center gap-2 font-headline-sm text-text">
                  <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                  Client-Side Compression Efficiency
                </h2>
                <span className="font-metric-sm text-text-subtle">
                  {hasMeasurements ? 'Measured Queue' : 'Reference Benchmark'}
                </span>
              </div>
              <p className="mt-space-xs font-body-sm text-text-muted">
                {hasMeasurements
                  ? 'Measured directly from the processed files currently in your queue.'
                  : 'Example local savings profile — add and convert files to measure your actual bytes.'}
              </p>
              <div className="mt-space-md grid gap-space-sm">
                {(hasMeasurements
                  ? [
                    {
                      label: 'Raw source',
                      right: `${formatBytes(sourceBytes)} (100%)`,
                      pct: 100,
                      tone: 'bg-text-muted',
                    },
                    {
                      label: 'Converted local output',
                      right: `${formatBytes(resultBytes)} (-${Math.max(0, Math.round((1 - resultBytes / sourceBytes) * 100))}%)`,
                      pct: Math.max(4, Math.round((resultBytes / sourceBytes) * 100)),
                      tone: 'bg-primary',
                    },
                  ]
                  : [
                    { label: 'Raw Source (Sample PNG / HEIC)', right: '8.4 MB (100%)', pct: 100, tone: 'bg-text-muted' },
                    { label: 'Converted to Standard JPG (Q: 85%)', right: '1.9 MB (-77%)', pct: 23, tone: 'bg-primary' },
                    { label: 'Converted to Modern WebP (Local)', right: '1.1 MB (-87%)', pct: 13, tone: 'bg-primary' },
                  ]
                ).map((row) => (
                  <div key={row.label}>
                    <div className="flex justify-between font-metric-sm text-text-muted">
                      <span>{row.label}</span>
                      <span>{row.right}</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-muted">
                      <div
                        className={`h-full rounded-full ${row.tone}`}
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-space-md border-t border-border pt-space-sm font-metric-sm text-text-subtle">
                Concurrency cap: 2 files at a time · bitmaps closed after each item
              </p>
            </div>

            <div className="grid gap-gutter">
              <div className="rounded-card border border-border bg-surface p-space-lg shadow-card">
                <ShieldCheck size={20} className="text-primary" aria-hidden="true" />
                <h3 className="mt-space-sm font-headline-sm text-text">True Sandbox Privacy</h3>
                <p className="mt-space-xs font-body-sm text-text-muted">
                  No fetch, no upload endpoint, no account. Files stay in browser memory until you download them.
                </p>
              </div>
              <div className="rounded-card border border-border bg-surface p-space-lg shadow-card">
                <BadgeCheck size={20} className="text-secondary" aria-hidden="true" />
                <h3 className="mt-space-sm font-headline-sm text-text">Zero Network Bandwidth</h3>
                <p className="mt-space-xs font-body-sm text-text-muted">
                  Fonts, samples, and codec workers are local static assets. Image bytes never leave the device.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="engine-matrix" className="py-12">
        <div className="mx-auto max-w-5xl px-margin-mobile md:px-margin">
          <div className="rounded-card border border-border bg-surface p-space-lg shadow-card md:p-space-xl">
          <div className="flex flex-wrap items-center justify-between gap-space-md">
            <div>
              <p className="font-label-sm uppercase tracking-[0.16em] text-primary">Technical architecture</p>
              <h2 className="mt-space-sm font-headline-md text-text">Browser-Local Engine Matrix</h2>
            </div>
            <MetricBadge tone="format">LOCAL CODECS ONLY</MetricBadge>
          </div>
          <div className="mt-space-md overflow-x-auto rounded-control bg-surface">
            <table className="w-full min-w-[760px] text-left font-body-sm">
              <thead className="bg-surface-muted font-label-sm uppercase tracking-wide text-text-subtle">
                <tr>
                  {['Format', 'Decoder', 'Encoder', 'Local limit', 'Memory'].map((heading) => (
                    <th key={heading} className="px-space-md py-space-sm">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ENGINE_MATRIX.map((row) => (
                  <tr key={row.format} className="border-t border-border text-text-muted">
                    <td className="px-space-md py-space-sm font-label-md text-text">{row.format}</td>
                    <td className="px-space-md py-space-sm font-metric-sm">{row.decoder}</td>
                    <td className="px-space-md py-space-sm font-metric-sm">{row.encoder}</td>
                    <td className="px-space-md py-space-sm font-metric-sm text-secondary">{row.limit}</td>
                    <td className="px-space-md py-space-sm font-metric-sm">{row.memory}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </div>
        </div>
      </section>

      <SeoSection content={content} showWorkflow={false} showCapabilities={false} />

      <section className="px-margin-mobile pb-space-xl md:px-margin">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-space-md rounded-card bg-surface-muted p-space-lg text-center">
          <div>
            <h2 className="font-headline-sm text-text">Need passport or official government sizing?</h2>
            <p className="mt-space-xs font-body-sm text-text-muted">Open the Passport & Visa Studio for exact country templates and print sheets.</p>
          </div>
          <Link to="/passport-size">
            <Button iconRight={ArrowRight}>Open Passport & Visa Studio</Button>
          </Link>
        </div>
      </section>
    </>
  )
}
