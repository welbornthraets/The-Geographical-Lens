import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChartBar } from '@phosphor-icons/react'
import Section, { PageHeader, Tag } from '../components/Section'
import VizChart from '../components/viz/VizChart'
import { useVisualizationsData } from '../lib/content'
import { CHART_GROUPS, CHART_TYPE_MAP } from '../lib/viz/catalog'
import { PHOTOS } from '../data/photos'

// Draws a chart only once its card scrolls near the screen.
function LazyChart({ viz }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) {
      setVisible(true)
      return
    }
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && setVisible(true), { rootMargin: '300px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <div ref={ref}>{visible ? <VizChart viz={viz} minHeight={260} /> : <div className="h-[260px] rounded-lg bg-surface-2" />}</div>
}

export default function DataVisualizations() {
  const { items } = useVisualizationsData()
  const [group, setGroup] = useState('all')
  const published = useMemo(() => items.filter((v) => v.published !== false), [items])
  const groups = CHART_GROUPS.filter((g) => published.some((v) => CHART_TYPE_MAP[v.chartType]?.group === g.id))
  const shown = group === 'all' ? published : published.filter((v) => CHART_TYPE_MAP[v.chartType]?.group === group)

  return (
    <>
      <PageHeader photo={PHOTOS.terraces} eyebrow="Research" title="Data visualisations">
        Interactive charts and maps from our research and fieldwork. Hover or tap for exact values, click to see the rows
        behind a mark, and download the data to use in your own work.
      </PageHeader>

      <Section className="py-12 sm:py-16">
        {groups.length > 1 && (
          <div role="group" aria-label="Filter by kind of chart" className="scrollbar-none -mx-5 mb-8 flex gap-2.5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            <Tag active={group === 'all'} onClick={() => setGroup('all')}>
              All
            </Tag>
            {groups.map((g) => (
              <Tag key={g.id} active={group === g.id} onClick={() => setGroup(g.id)}>
                {g.label}
              </Tag>
            ))}
          </div>
        )}

        <ul className="grid gap-7 lg:grid-cols-2">
          {shown.map((viz) => (
            <li key={viz.id} className="flex flex-col rounded-xl border border-line bg-white p-5 sm:p-6">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                <ChartBar size={14} /> {CHART_TYPE_MAP[viz.chartType]?.label || 'Chart'}
              </span>
              <h2 className="mt-3 text-xl font-bold leading-snug text-paper">
                <Link to={`/data/${viz.id}`} className="hover:text-brand">
                  {viz.title}
                </Link>
              </h2>
              {viz.description && <p className="mt-2 text-sm leading-relaxed text-muted">{viz.description}</p>}
              <div className="mt-4">
                <LazyChart viz={viz} />
              </div>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                <span className="text-xs text-muted-2">{viz.source ? `Source: ${viz.source}` : `${viz.data.rows.length} rows`}</span>
                <Link to={`/data/${viz.id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
                  Explore the data <ArrowRight size={14} weight="bold" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
        {shown.length === 0 && <p className="text-muted">No visualisations published yet.</p>}
      </Section>
    </>
  )
}
