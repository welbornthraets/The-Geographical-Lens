import { Link } from 'react-router-dom'
import { useVisualizationBySlug } from '../../lib/content'
import VizFigure from './VizFigure'

// A visualisation inserted in an article, looked up by its slug.
export default function VizEmbedView({ slug, title, linked = false }) {
  const { item, loading, notFound } = useVisualizationBySlug(slug)
  if (loading && !item) return <div className="h-80 rounded-xl border border-line bg-surface-2" aria-label={`Loading chart: ${title}`} />
  if (notFound || !item) {
    return <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">The chart “{title || slug}” is not available.</p>
  }
  return (
    <div>
      <VizFigure viz={item} compact headingLevel={3} />
      {linked && (
        <Link to={`/data/${slug}`} className="mt-2 inline-block text-sm font-semibold text-brand hover:underline">
          Open this chart on its own page
        </Link>
      )}
    </div>
  )
}
