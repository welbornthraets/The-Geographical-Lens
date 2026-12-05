export default function Section({ children, className = '', id }) {
  return (
    <section id={id} className={`mx-auto max-w-6xl px-5 sm:px-8 ${className}`}>
      {children}
    </section>
  )
}

export function Eyebrow({ children, className = '' }) {
  return <p className={`kicker text-scan ${className}`}>{children}</p>
}

export function Tag({ children, active = false, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`shrink-0 whitespace-nowrap rounded-sm border px-4 py-2 text-sm ${
        active
          ? 'border-paper bg-paper text-abyss'
          : 'border-line bg-surface text-muted hover:border-paper hover:text-paper'
      }`}
      {...props}
    >
      {children}
    </button>
  )
}

// Standard header for inner pages: contour-line background, kicker, large
// headline and standfirst.
export function PageHeader({ eyebrow, title, children, className = '' }) {
  return (
    <header className={`topo-bg border-b border-line ${className}`}>
      <div className="mx-auto max-w-6xl px-5 pb-12 pt-12 sm:px-8 sm:pb-16 sm:pt-16">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1 className="text-balance mt-4 max-w-3xl font-display text-4xl font-semibold leading-[1.1] text-paper sm:text-[3.4rem]">
          {title}
        </h1>
        {children && <div className="text-pretty mt-6 max-w-2xl text-lg leading-relaxed text-muted">{children}</div>}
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

// Numbered section heading, like the sections of a research report:
// "01 — Research areas".
export function SectionHeading({ number, eyebrow, title, children, action }) {
  return (
    <div className="grid gap-6 border-t-2 border-paper pt-6 md:grid-cols-[1fr_auto] md:items-end">
      <div className="max-w-3xl">
        <p className="kicker flex items-center gap-3 text-scan">
          {number && <span className="coordinate text-paper">{number}</span>}
          {number && <span aria-hidden="true" className="h-px w-8 bg-paper/40" />}
          {eyebrow}
        </p>
        <h2 className="text-balance mt-4 font-display text-3xl font-semibold leading-[1.12] text-paper sm:text-[2.6rem]">
          {title}
        </h2>
        {children && <p className="text-pretty mt-4 text-lg leading-relaxed text-muted">{children}</p>}
      </div>
      {action}
    </div>
  )
}
