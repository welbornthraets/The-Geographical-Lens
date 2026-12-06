import VizChart from './VizChart'

// A published figure: title, description, the interactive chart, notes and
// source. Readers explore it by hovering or tapping the marks.
export default function VizFigure({ viz, compact = false, headingLevel = 2 }) {
  const Heading = `h${headingLevel}`
  return (
    <figure className="viz-figure not-prose rounded-xl border border-line bg-white p-4 sm:p-6">
      {viz.title && (
        <Heading className={`font-bold tracking-tight text-paper ${compact ? 'text-lg' : 'text-xl sm:text-2xl'}`}>{viz.title}</Heading>
      )}
      {viz.description && <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">{viz.description}</p>}

      <div className="mt-4">
        <VizChart viz={viz} />
      </div>

      {viz.notes && <p className="mt-3 text-sm text-muted">{viz.notes}</p>}
      {viz.source && <figcaption className="mt-3 border-t border-line pt-3 text-xs text-muted-2">Source: {viz.source}</figcaption>}
    </figure>
  )
}
