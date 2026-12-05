export default function Section({ children, className = '', id }) {
  return (
    <section id={id} className={`mx-auto max-w-7xl px-5 sm:px-8 ${className}`}>
      {children}
    </section>
  )
}

export function Eyebrow({ children, className = '' }) {
  return <p className={`kicker text-leaf ${className}`}>{children}</p>
}

export function Tag({ children, active = false, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium ${
        active
          ? 'border-brand bg-brand text-white'
          : 'border-line bg-surface text-muted hover:border-brand hover:text-brand'
      }`}
      {...props}
    >
      {children}
    </button>
  )
}

// Standard header for inner pages: a deep blue banner, optionally over a
// photograph, with the page title and a short introduction.
export function PageHeader({ eyebrow, title, children, photo, className = '' }) {
  return (
    <header className={`theme-dark relative isolate overflow-hidden bg-brand ${className}`}>
      {photo ? (
        <img
          src={photo.src}
          srcSet={photo.srcSet}
          sizes="100vw"
          alt=""
          fetchPriority="high"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
      ) : (
        <div className="course-fallback absolute inset-0 -z-20" aria-hidden="true" />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-deep/95 via-brand/85 to-brand/45"
      />
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        {eyebrow && <Eyebrow className="text-scan">{eyebrow}</Eyebrow>}
        <h1 className="text-balance mt-4 max-w-3xl text-4xl font-bold leading-[1.08] text-white sm:text-[3.4rem]">
          {title}
        </h1>
        {children && <div className="text-pretty mt-6 max-w-2xl text-lg leading-relaxed text-white/90">{children}</div>}
      </div>
    </header>
  )
}

export function EmptyState({ icon: Icon, title, children }) {
  return (
    <div className="mt-12 flex flex-col items-center gap-4 rounded-md border border-dashed border-line bg-surface px-6 py-20 text-center">
      {Icon && <Icon size={36} className="text-muted-2" />}
      <div>
        <h2 className="font-display text-xl text-paper">{title}</h2>
        <p className="mt-2 max-w-sm text-sm text-muted">{children}</p>
      </div>
    </div>
  )
}

// Section heading: green kicker, bold title and a short green rule.
// Pass center for the centred style used on the home page.
export function SectionHeading({ eyebrow, title, children, action, center = false }) {
  if (center) {
    return (
      <div className="mx-auto max-w-3xl text-center">
        {eyebrow && <p className="kicker text-leaf">{eyebrow}</p>}
        <h2 className="text-balance mt-3 text-3xl font-bold uppercase leading-tight tracking-wide text-paper sm:text-[2.4rem]">
          {title}
        </h2>
        <span aria-hidden="true" className="mx-auto mt-4 block h-1 w-16 rounded-full bg-leaf" />
        {children && <p className="text-pretty mt-5 text-lg leading-relaxed text-muted">{children}</p>}
        {action && <div className="mt-6 flex justify-center">{action}</div>}
      </div>
    )
  }
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
      <div className="max-w-3xl">
        {eyebrow && <p className="kicker text-leaf">{eyebrow}</p>}
        <h2 className="text-balance mt-3 text-3xl font-bold leading-[1.12] text-paper sm:text-[2.5rem]">{title}</h2>
        <span aria-hidden="true" className="mt-4 block h-1 w-14 rounded-full bg-leaf" />
        {children && <p className="text-pretty mt-5 text-lg leading-relaxed text-muted">{children}</p>}
      </div>
      {action}
    </div>
  )
}
