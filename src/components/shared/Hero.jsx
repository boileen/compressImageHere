import Breadcrumb from '../layout/Breadcrumb.jsx'

export default function Hero({ title, description, breadcrumb, children }) {
  return (
    <section className="px-margin-mobile pb-8 pt-6 md:px-margin md:pt-8">
      <div className="mx-auto max-w-5xl text-center">
        {breadcrumb && <div className="mb-space-md flex justify-center"><Breadcrumb items={breadcrumb} /></div>}
        <h1 className="font-headline-lg text-headline-lg-mobile text-text md:text-[40px] md:leading-[48px]">
          {title}
        </h1>
        <p className="mx-auto mt-space-sm max-w-2xl font-body-lg text-text-muted">{description}</p>
        {children}
      </div>
    </section>
  )
}
