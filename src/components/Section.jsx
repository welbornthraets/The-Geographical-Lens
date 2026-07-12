export default function Section({ children, className = '', id }) {
  return (
    <section id={id} className={`mx-auto max-w-6xl px-5 sm:px-8 ${className}`}>
      {children}
    </section>
  )
}

export function Eyebrow({ children }) {
  return (
    <p className="coordinate text-xs font-semibold text-scan">{children}</p>
  )
}

export function Tag({ children, active = false, ...props }) {
  return (
    <button
      type="button"
      className={`rounded-full border px-3.5 py-1.5 text-xs tracking-wide transition-colors ${
        active
          ? 'border-scan bg-scan/10 text-scan'
          : 'border-line text-muted hover:border-muted-2 hover:text-paper'
      }`}
      {...props}
    >
      {children}
    </button>
  )
}
