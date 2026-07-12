import { useParams, Link } from 'react-router-dom'
import DOMPurify from 'dompurify'
import { ArrowLeft, FilePdf } from '@phosphor-icons/react'
import Section, { Eyebrow } from '../components/Section'
import Reveal from '../components/Reveal'
import ShareButtons from '../components/ShareButtons'
import LensMark from '../components/LensMark'
import { usePublicationBySlug } from '../lib/content'
import { THEMES, THEME_BADGE_CLASSES } from '../data/publications'

function themeLabel(id) {
  return THEMES.find((t) => t.id === id)?.label ?? id
}

export default function PublicationDetail() {
  const { slug } = useParams()
  const { item: pub, loading, notFound } = usePublicationBySlug(slug)

  if (loading) {
    return (
      <div className="theme-light bg-abyss flex min-h-[60vh] items-center justify-center">
        <LensMark size={40} animated />
      </div>
    )
  }

  if (notFound || !pub) {
    return (
      <div className="theme-light bg-abyss">
        <Section className="flex min-h-[60vh] flex-col items-center justify-center py-28 text-center">
          <h1 className="font-display text-2xl text-paper">Publication not found</h1>
          <p className="mt-3 max-w-sm text-sm text-muted">
            This one may have been renamed or removed.
          </p>
          <Link to="/publications" className="mt-6 inline-flex items-center gap-2 text-sm text-scan">
            <ArrowLeft size={16} />
            Back to the archive
          </Link>
        </Section>
      </div>
    )
  }

  const shareUrl = typeof window !== 'undefined' ? window.location.href : ''
  const cleanHtml = pub.bodyHtml ? DOMPurify.sanitize(pub.bodyHtml) : ''

  return (
    <div className="theme-light bg-abyss">
      <Section className="py-28 sm:py-32">
        <Reveal>
          <Link to="/publications" className="inline-flex items-center gap-2 text-sm text-muted hover:text-paper">
            <ArrowLeft size={16} />
            Back to the archive
          </Link>

          <div className="mt-8 flex items-center justify-between gap-3">
            <span
              className={`rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wide ${THEME_BADGE_CLASSES[pub.theme] ?? 'border-scan/30 bg-scan/10 text-scan'}`}
            >
              {themeLabel(pub.theme)}
            </span>
            <span className="coordinate text-[11px] text-muted-2">{pub.date}</span>
          </div>

          <h1 className="text-balance mt-5 max-w-3xl font-display text-3xl text-paper sm:text-4xl">
            {pub.title}
          </h1>

          <p className="mt-3 text-sm text-muted-2">{pub.authors}</p>

          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-2">
            <span>{pub.journal}</span>
            <span className="coordinate">{pub.satellite}</span>
          </div>

          <div className="mt-8 border-t border-line pt-6">
            <Eyebrow>Share this</Eyebrow>
            <div className="mt-3">
              <ShareButtons url={shareUrl} title={pub.title} />
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="mt-10 max-w-3xl border-t border-line pt-10">
          {cleanHtml ? (
            <div className="prose-content text-base text-muted" dangerouslySetInnerHTML={{ __html: cleanHtml }} />
          ) : (
            <p className="text-base leading-relaxed text-muted">{pub.summary}</p>
          )}

          {pub.attachmentUrl && (
            <a
              href={pub.attachmentUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm text-paper transition-colors hover:border-scan/50"
            >
              <FilePdf size={16} />
              View attached file
            </a>
          )}
        </Reveal>
      </Section>
    </div>
  )
}
