import { useParams } from 'react-router-dom'
import { FilePdf } from '@phosphor-icons/react'
import Article, { ArticleLoading, ArticleNotFound } from '../components/Article'
import RichContent from '../components/RichContent'
import ThemeLabel from '../components/ThemeLabel'
import { usePublicationBySlug } from '../lib/content'

export default function PublicationDetail() {
  const { slug } = useParams()
  const { item: pub, loading, notFound } = usePublicationBySlug(slug)

  if (loading && !pub) return <ArticleLoading />
  if (notFound || !pub) {
    return <ArticleNotFound title="Publication not found" backTo="/publications" backLabel="Back to the archive" />
  }

  return (
    <Article
      backTo="/publications"
      backLabel="Back to the archive"
      kicker={<ThemeLabel theme={pub.theme} />}
      date={pub.date}
      title={pub.title}
      byline={pub.authors}
      meta={
        <>
          <span className="font-semibold">{pub.journal}</span>
          <span className="coordinate">{pub.satellite}</span>
        </>
      }
      footer={
        pub.attachmentUrl && (
          <a
            href={pub.attachmentUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-10 inline-flex items-center gap-2 rounded-sm border border-line px-5 py-3 text-sm font-semibold text-paper hover:border-paper"
          >
            <FilePdf size={18} />
            View attached file
          </a>
        )
      }
    >
      {pub.bodyHtml ? (
        <RichContent html={pub.bodyHtml} />
      ) : (
        <div className="prose-content prose-article">
          <p>{pub.summary}</p>
        </div>
      )}
    </Article>
  )
}
