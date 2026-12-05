import DOMPurify from 'dompurify'

// A single data story, led by its headline number.
export default function FindingCard({ finding, active = false, onSelect, as: Tag = 'article' }) {
  const interactive = Boolean(onSelect)
  const Component = interactive ? 'button' : Tag
  return (
    <Component
      {...(interactive ? { type: 'button', onClick: () => onSelect(finding.id), 'aria-pressed': active } : {})}
      className={`flex h-full w-full flex-col rounded-2xl border bg-surface p-6 text-left transition-[border-color,box-shadow] duration-300 sm:p-7 ${
        active ? 'border-scan shadow-[0_0_0_1px_var(--color-scan)]' : 'border-line hover:border-paper/25'
      }`}
    >
      <span className="kicker text-scan">{finding.region}</span>
      {finding.stat && (
        <p className="mt-4 font-display text-5xl leading-none tracking-tight text-paper">{finding.stat}</p>
      )}
      {finding.statLabel && <p className="mt-2 text-sm text-muted-2">{finding.statLabel}</p>}
      <h3 className="text-balance mt-5 border-t border-line pt-5 font-display text-xl leading-snug text-paper">
        {finding.title}
      </h3>
      <div
        className="prose-content mt-3 text-[0.95rem] text-muted"
        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(finding.body || '') }}
      />
    </Component>
  )
}
