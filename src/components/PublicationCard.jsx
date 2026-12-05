import { Link } from 'react-router-dom'
import { CalendarBlank, Database } from '@phosphor-icons/react'
import ThemeLabel from './ThemeLabel'
import { PHOTOS, THEME_PHOTOS } from '../data/photos'
import { formatMonth } from '../lib/format'

// Publication card: photo for its research area, date, title, authors,
// journal, data source and a "Read summary" button.
export default function PublicationCard({ pub }) {
  const photo = THEME_PHOTOS[pub.theme] || PHOTOS.terraces
  const to = `/publications/${pub.id}`
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg bg-white shadow-[0_10px_34px_rgba(6,39,95,0.12)]">
      <Link to={to} tabIndex={-1} aria-hidden="true" className="block aspect-[16/9] overflow-hidden bg-surface-2">
        <img
          src={photo.src}
          srcSet={photo.srcSet}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ThemeLabel theme={pub.theme} />
          {pub.date && (
            <span className="inline-flex items-center gap-1.5 text-sm text-muted-2">
              <CalendarBlank size={15} />
              {formatMonth(pub.date)}
            </span>
          )}
        </div>
        <h3 className="text-balance mt-3 text-xl font-bold leading-snug text-paper">
          <Link to={to} className="hover:text-brand">
            {pub.title}
          </Link>
        </h3>
        <p className="mt-2 text-sm text-muted">
          {pub.authors}
          {pub.journal && (
            <>
              . <em>{pub.journal}</em>
            </>
          )}
        </p>
        {pub.summary && <p className="mt-3 line-clamp-3 flex-1 leading-relaxed text-muted">{pub.summary}</p>}
        {pub.satellite && (
          <p className="mt-4 inline-flex items-start gap-2 text-sm text-muted-2">
            <Database size={16} className="mt-0.5 shrink-0 text-brand" />
            {pub.satellite}
          </p>
        )}
        <div className="mt-6">
          <Link
            to={to}
            className="inline-flex rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-deep"
          >
            Read summary
          </Link>
        </div>
      </div>
    </article>
  )
}
