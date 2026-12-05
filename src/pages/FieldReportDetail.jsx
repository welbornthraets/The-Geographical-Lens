import { useParams } from 'react-router-dom'
import DOMPurify from 'dompurify'
import Article, { ArticleLoading, ArticleNotFound } from '../components/Article'
import { useFieldReportBySlug } from '../lib/content'

export default function FieldReportDetail() {
  const { slug } = useParams()
  const { item: report, loading, notFound } = useFieldReportBySlug(slug)

  if (loading && !report) return <ArticleLoading />
  if (notFound || !report) {
    return <ArticleNotFound title="Field report not found" backTo="/field-reports" backLabel="Back to field reports" />
  }

  const cleanHtml = report.bodyHtml ? DOMPurify.sanitize(report.bodyHtml) : ''

  return (
    <Article
      backTo="/field-reports"
      backLabel="Back to field reports"
      kicker={<span className="kicker text-earth">{report.region}</span>}
      date={report.date}
      title={report.title}
      byline={report.author && `By ${report.author}`}
      cover={report.coverImageUrl}
    >
      {cleanHtml ? (
        <div className="prose-content prose-article" dangerouslySetInnerHTML={{ __html: cleanHtml }} />
      ) : (
        <div className="prose-content prose-article">
          <p>{report.summary}</p>
        </div>
      )}
    </Article>
  )
}
