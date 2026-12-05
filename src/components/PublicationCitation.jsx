import { Link } from 'react-router-dom'
import ThemeLabel from './ThemeLabel'

function year(date = '') {
  return String(date).match(/\d{4}/)?.[0] ?? date
}

// Publication shown as a reference-list entry: year, title, authors,
// journal and data source, like the bibliography of a research paper.
export default function PublicationCitation({ pub, index }) {
  return (
    <li className="grid gap-x-6 gap-y-2 border-b border-line py-7 sm:grid-cols-[5.5rem_1fr]">
      <div className="flex items-baseline gap-3 sm:flex-col sm:gap-1">
        {index != null && <span className="coordinate text-sm text-muted-2">[{index}]</span>}
        <span className="coordinate font-display text-2xl font-semibold text-paper">{year(pub.date)}</span>
      </div>
      <div>
        <ThemeLabel theme={pub.theme} />
        <h3 className="text-balance mt-2 font-display text-[1.35rem] font-semibold leading-snug text-paper">
          <Link to={`/publications/${pub.id}`} className="hover:text-scan hover:underline">
            {pub.title}
          </Link>
        </h3>
        <p className="mt-1.5 text-[0.95rem] text-muted">
          {pub.authors}. <em>{pub.journal}</em>.
        </p>
        {pub.summary && <p className="text-pretty mt-3 max-w-3xl leading-relaxed text-muted">{pub.summary}</p>}
        {pub.satellite && (
          <p className="mt-3 text-sm text-muted-2">
            <span className="font-semibold text-paper/80">Data:</span> {pub.satellite}
          </p>
        )}
      </div>
    </li>
  )
}
