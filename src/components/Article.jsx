import { Link } from 'react-router-dom'
import { ArrowLeft } from '@phosphor-icons/react'
import Section from './Section'
import ShareButtons from './ShareButtons'
import LensMark from './LensMark'
import { formatMonth } from '../lib/format'
import SmartImage from './SmartImage'

export function ArticleLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <LensMark size={40} />
    </div>
  )
}

export function ArticleNotFound({ title, backTo, backLabel }) {
  return (
    <Section className="flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <h1 className="font-display text-4xl text-paper">{title}</h1>
      <p className="mt-3 max-w-sm text-muted">This one may have been renamed or removed.</p>
      <Link to={backTo} className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-scan">
        <ArrowLeft size={16} />
        {backLabel}
      </Link>
    </Section>
  )
}

// Long-read layout: centred reading column, large serif headline, byline,
// share row, then the body at a comfortable measure.
export default function Article({ backTo, backLabel, kicker, date, title, byline, meta, cover, children, footer, wide = false }) {
  const shareUrl = typeof window !== 'undefined' ? window.location.href : ''

  return (
    <article className="pb-24">
      <header className="mx-auto max-w-3xl px-5 pt-10 sm:px-8 sm:pt-14">
        <Link
          to={backTo}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-paper"
        >
          <ArrowLeft size={16} />
          {backLabel}
        </Link>

        <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2">
          {kicker}
          {date && <span className="coordinate text-sm text-muted-2">{formatMonth(date)}</span>}
        </div>

        <h1 className="text-balance mt-5 font-display text-4xl leading-[1.08] text-paper sm:text-[3.4rem]">{title}</h1>

        {byline && <p className="mt-6 text-lg text-muted">{byline}</p>}
        {meta && <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-2">{meta}</div>}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
          <span className="kicker text-muted-2">Share</span>
          <ShareButtons url={shareUrl} title={typeof title === 'string' ? title : ''} />
        </div>
      </header>

      {cover && (
        <figure className="mx-auto mt-10 max-w-5xl px-5 sm:px-8">
          <SmartImage src={cover} priority sizes="(min-width: 1100px) 1100px, 100vw" className="w-full rounded-lg object-cover" />
        </figure>
      )}

      <div className={`mx-auto mt-10 px-5 sm:px-8 ${wide ? 'max-w-5xl' : 'max-w-3xl'}`}>
        {children}
        {footer}
      </div>
    </article>
  )
}
