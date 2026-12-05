import { Link } from 'react-router-dom'
import { ArrowUpRight } from '@phosphor-icons/react'
import ThemeLabel from './ThemeLabel'

export default function PublicationCard({ pub, size = 'default' }) {
  const lead = size === 'lead'
  return (
    <Link
      to={`/publications/${pub.id}`}
      className={`group flex h-full flex-col rounded-2xl border border-line bg-surface transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-paper/25 hover:shadow-[0_14px_40px_rgba(23,20,15,0.08)] ${
        lead ? 'p-7 sm:p-10' : 'p-6 sm:p-7'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <ThemeLabel theme={pub.theme} />
        <span className="coordinate text-xs text-muted-2">{pub.date}</span>
      </div>

      <h3
        className={`text-balance mt-5 font-display leading-[1.15] text-paper transition-colors group-hover:text-scan ${
          lead ? 'text-3xl sm:text-[2.6rem]' : 'text-[1.45rem]'
        }`}
      >
        {pub.title}
      </h3>

      <p className="mt-3 text-sm font-medium text-muted-2">{pub.authors}</p>

      <p className={`text-pretty mt-4 flex-1 leading-relaxed text-muted ${lead ? 'text-lg' : 'text-[0.95rem]'}`}>
        {pub.summary}
      </p>

      <div className="mt-6 flex items-end justify-between gap-4 border-t border-line pt-4 text-xs text-muted-2">
        <span className="flex flex-col gap-1">
          <span className="font-semibold text-paper/80">{pub.journal}</span>
          <span className="coordinate">{pub.satellite}</span>
        </span>
        <ArrowUpRight
          size={18}
          className="shrink-0 text-muted-2 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-scan"
        />
      </div>
    </Link>
  )
}
