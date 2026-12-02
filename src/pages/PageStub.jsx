import Breadcrumb from '../components/layout/Breadcrumb.jsx'
import useDocumentMeta from '../hooks/useDocumentMeta.js'

export default function PageStub({ title, description, breadcrumb, phase }) {
  useDocumentMeta(title, description)

  return (
    <section className="px-margin-mobile py-space-xl md:px-margin">
      <div className="mx-auto max-w-5xl">
        {breadcrumb && <Breadcrumb items={breadcrumb} />}
        <h1 className="mt-space-md font-headline-lg text-headline-lg text-text md:text-[40px]">
          {title}
        </h1>
        <p className="mt-space-sm max-w-2xl font-body-lg text-text-muted">{description}</p>
        <p className="mt-space-lg font-metric-sm text-text-subtle">
          Shell ready · {phase}
        </p>
      </div>
    </section>
  )
}
