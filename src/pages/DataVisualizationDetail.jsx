import { useParams } from 'react-router-dom'
import Article, { ArticleLoading, ArticleNotFound } from '../components/Article'
import VizFigure from '../components/viz/VizFigure'
import { useVisualizationBySlug } from '../lib/content'
import { CHART_TYPE_MAP } from '../lib/viz/catalog'

export default function DataVisualizationDetail() {
  const { slug } = useParams()
  const { item: viz, loading, notFound } = useVisualizationBySlug(slug)

  if (loading && !viz) return <ArticleLoading />
  if (notFound || !viz) {
    return <ArticleNotFound title="Visualisation not found" backTo="/data" backLabel="Back to data visualisations" />
  }

  return (
    <Article
      backTo="/data"
      backLabel="All data visualisations"
      kicker={<span className="kicker text-leaf">{CHART_TYPE_MAP[viz.chartType]?.label || 'Data'}</span>}
      title={viz.title}
      byline={viz.description}
      wide
    >
      <VizFigure viz={{ ...viz, title: '', description: '' }} />
    </Article>
  )
}
