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
      className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-colors ${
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

// Standard header for inner pages: kicker, large serif headline, standfirst.
export function PageHeader({ eyebrow, title, children, className = '' }) {
  return (
    <header className={`border-b border-line ${className}`}>
      <div className="mx-auto max-w-6xl px-5 pb-12 pt-14 sm:px-8 sm:pb-16 sm:pt-20">
        <div className="page-enter">
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <h1 className="text-balance mt-4 max-w-3xl font-display text-4xl leading-[1.08] text-paper sm:text-6xl">
            {title}
          </h1>
          {children && (
            <div className="text-pretty mt-6 max-w-2xl text-lg leading-relaxed text-muted">{children}</div>
          )}
        </div>
      </div>
    </header>
  )
}

export function EmptyState({ icon: Icon, title, children }) {
  return (
    <div className="mt-12 flex flex-col items-center gap-4 rounded-2xl border border-dashed border-line bg-surface px-6 py-20 text-center">
      {Icon && <Icon size={36} className="text-muted-2" />}
      <div>
        <h2 className="font-display text-xl text-paper">{title}</h2>
        <p className="mt-2 max-w-sm text-sm text-muted">{children}</p>
      </div>
    </div>
  )
}
