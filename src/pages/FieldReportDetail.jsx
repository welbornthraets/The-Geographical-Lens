import { useParams, Link } from 'react-router-dom'
import DOMPurify from 'dompurify'
import { ArrowLeft } from '@phosphor-icons/react'
import Section, { Eyebrow } from '../components/Section'
import Reveal from '../components/Reveal'
import ShareButtons from '../components/ShareButtons'
import LensMark from '../components/LensMark'
import { useFieldReportBySlug } from '../lib/content'

export default function FieldReportDetail() {
  const { slug } = useParams()
  const { item: report, loading, notFound } = useFieldReportBySlug(slug)

  if (loading) {
    return (
      <div className="theme-light bg-abyss flex min-h-[60vh] items-center justify-center">
        <LensMark size={40} animated />
      </div>
    )
  }

  if (notFound || !report) {
    return (
      <div className="theme-light bg-abyss">
        <Section className="flex min-h-[60vh] flex-col items-center justify-center py-28 text-center">
          <h1 className="font-display text-2xl text-paper">Field report not found</h1>
          <p className="mt-3 max-w-sm text-sm text-muted">
            This one may have been renamed or removed.
          </p>
          <Link to="/field-reports" className="mt-6 inline-flex items-center gap-2 text-sm text-scan">
            <ArrowLeft size={16} />
            Back to field reports
          </Link>
        </Section>
      </div>
    )
  }

  const shareUrl = typeof window !== 'undefined' ? window.location.href : ''
  const cleanHtml = report.bodyHtml ? DOMPurify.sanitize(report.bodyHtml) : ''

  return (
    <div className="theme-light bg-abyss">
      <Section className="py-28 sm:py-32">
        <Reveal>
          <Link to="/field-reports" className="inline-flex items-center gap-2 text-sm text-muted hover:text-paper">
            <ArrowLeft size={16} />
            Back to field reports
          </Link>

          <div className="mt-8 flex items-center justify-between gap-3">
            <span className="coordinate text-[11px] text-scan">{report.region}</span>
            <span className="coordinate text-[11px] text-muted-2">{report.date}</span>
          </div>

          <h1 className="text-balance mt-5 max-w-3xl font-display text-3xl text-paper sm:text-4xl">
            {report.title}
          </h1>

          <p className="mt-3 text-sm text-muted-2">{report.author}</p>

          <div className="mt-8 border-t border-line pt-6">
            <Eyebrow>Share this</Eyebrow>
            <div className="mt-3">
              <ShareButtons url={shareUrl} title={report.title} />
            </div>
          </div>
        </Reveal>

        {report.coverImageUrl && (
          <Reveal delay={0.05} className="mt-10 max-w-3xl overflow-hidden rounded-2xl border border-line">
            <img src={report.coverImageUrl} alt="" className="w-full object-cover" />
          </Reveal>
        )}

        <Reveal delay={0.1} className="mt-10 max-w-3xl border-t border-line pt-10">
          {cleanHtml ? (
            <div className="prose-content text-base text-muted" dangerouslySetInnerHTML={{ __html: cleanHtml }} />
          ) : (
            <p className="text-base leading-relaxed text-muted">{report.summary}</p>
          )}
        </Reveal>
      </Section>
    </div>
  )
}
