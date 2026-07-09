export default function FindingCard({ finding, active, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect?.(finding.id)}
      className={`w-full rounded-2xl border p-6 text-left transition-colors duration-300 ${
        active
          ? 'border-scan bg-scan/5'
          : 'border-line bg-surface hover:border-muted-2'
      }`}
    >
      <div className="flex items-baseline justify-between gap-4">
        <span className="coordinate text-[11px] text-scan">{finding.region}</span>
        <span className="font-display text-2xl text-earth">{finding.stat}</span>
      </div>
      <h3 className="text-balance mt-3 font-display text-lg leading-snug text-paper">
        {finding.title}
      </h3>
      <p className="mt-2 text-xs uppercase tracking-wide text-muted-2">{finding.statLabel}</p>
      <p className="mt-4 text-sm leading-relaxed text-muted">{finding.body}</p>
    </button>
  )
}
