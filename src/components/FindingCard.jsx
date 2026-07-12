import DOMPurify from 'dompurify'

export default function FindingCard({ finding, active, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect?.(finding.id)}
      className={`w-full rounded-2xl border p-6 text-left backdrop-blur-sm transition-colors duration-300 ${
        active
          ? 'border-scan bg-scan/5'
          : 'border-line hover:border-muted-2'
      }`}
    >
      <span className="coordinate text-[11px] text-scan">{finding.region}</span>
      <h3 className="text-balance mt-3 font-display text-lg leading-snug text-paper">
        {finding.title}
      </h3>
      <div
        className="prose-content mt-4 text-sm text-muted"
        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(finding.body || '') }}
      />
    </button>
  )
}
