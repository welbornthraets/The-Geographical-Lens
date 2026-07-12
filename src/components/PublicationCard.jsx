import { Link } from 'react-router-dom'
import { THEMES, THEME_BADGE_CLASSES } from '../data/publications'

function themeLabel(id) {
  return THEMES.find((t) => t.id === id)?.label ?? id
}

export default function PublicationCard({ pub }) {
  return (
    <Link
      to={`/publications/${pub.id}`}
      className="group flex h-full flex-col rounded-2xl border border-line p-6 backdrop-blur-sm transition-colors duration-300 hover:border-muted-2"
    >
      <div className="flex items-center justify-between gap-3">
        <span
          className={`rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wide ${THEME_BADGE_CLASSES[pub.theme] ?? 'border-scan/30 bg-scan/10 text-scan'}`}
        >
          {themeLabel(pub.theme)}
        </span>
        <span className="coordinate text-[11px] text-muted-2">{pub.date}</span>
      </div>

      <h3 className="text-balance mt-4 font-display text-xl leading-snug text-paper group-hover:text-scan">
        {pub.title}
      </h3>

      <p className="mt-2 text-sm text-gold">{pub.authors}</p>

      <p className="mt-4 flex-1 text-sm leading-relaxed text-muted">{pub.summary}</p>

      <div className="mt-5 flex flex-col gap-1 border-t border-line pt-4 text-xs text-paper">
        <span>{pub.journal}</span>
        <span className="coordinate">{pub.satellite}</span>
      </div>
    </Link>
  )
}
