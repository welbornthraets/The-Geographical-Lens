import { useCallback, useMemo, useRef, useState } from 'react'
import { ArrowsOut, DownloadSimple, ImageSquare, Table as TableIcon, X } from '@phosphor-icons/react'
import VizChart from './VizChart'
import { formatNumber, keyOf, toCsv, toNumber } from '../../lib/viz/data'

function matches(row, selection) {
  if (!selection) return true
  if (selection.range) {
    const [lo, hi, field] = selection.range
    const n = toNumber(row[field])
    return n !== null && n >= lo && n <= hi
  }
  return Object.entries(selection.match).every(([k, v]) => keyOf(row[k]) === keyOf(v))
}

function download(name, href) {
  const a = document.createElement('a')
  a.href = href
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
}

function safeName(title) {
  return (title || 'chart').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'chart'
}

// A complete published figure: title, description, interactive chart, notes,
// source, plus a data table view and downloads (CSV and PNG).
export default function VizFigure({ viz, compact = false, headingLevel = 2 }) {
  const figureRef = useRef(null)
  const chartInstance = useRef(null)
  const [showTable, setShowTable] = useState(false)
  const [selection, setSelection] = useState(null)
  const [page, setPage] = useState(0)

  const columns = useMemo(() => viz.data?.columns || [], [viz.data])
  const rows = useMemo(() => viz.data?.rows || [], [viz.data])
  const filtered = useMemo(() => rows.filter((r) => matches(r, selection)), [rows, selection])
  const pageSize = 25
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))

  const onSelect = useCallback((sel) => {
    setSelection(sel)
    setShowTable(true)
    setPage(0)
  }, [])
  const onReady = useCallback((chart) => {
    chartInstance.current = chart
  }, [])

  function downloadCsv() {
    const blob = new Blob([toCsv(columns, rows)], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    download(`${safeName(viz.title)}.csv`, url)
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  function downloadPng() {
    const chart = chartInstance.current
    if (!chart) return
    download(`${safeName(viz.title)}.png`, chart.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: '#fff' }))
  }

  function fullscreen() {
    const el = figureRef.current
    if (!el) return
    if (document.fullscreenElement) document.exitFullscreen()
    else el.requestFullscreen?.()
  }

  const Heading = `h${headingLevel}`
  const autoTitle = viz.title || ''

  return (
    <figure ref={figureRef} className="viz-figure not-prose rounded-xl border border-line bg-white p-4 sm:p-6">
      {autoTitle && (
        <Heading className={`font-bold tracking-tight text-paper ${compact ? 'text-lg' : 'text-xl sm:text-2xl'}`}>{autoTitle}</Heading>
      )}
      {viz.description && <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">{viz.description}</p>}

      <div className="mt-4">
        <VizChart viz={viz} onSelect={onSelect} onReady={onReady} />
      </div>

      {viz.notes && <p className="mt-3 text-sm text-muted">{viz.notes}</p>}

      <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
        <span className="text-xs text-muted-2">
          {rows.length.toLocaleString('en-GB')} rows{viz.source ? `. Source: ${viz.source}` : ''}
        </span>
        <span className="flex flex-wrap gap-1.5">
          <ToolButton onClick={() => setShowTable((v) => !v)} active={showTable} label={showTable ? 'Hide table' : 'Data table'}>
            <TableIcon size={16} />
          </ToolButton>
          <ToolButton onClick={downloadCsv} label="CSV">
            <DownloadSimple size={16} />
          </ToolButton>
          {viz.chartType !== 'stat' && (
            <ToolButton onClick={downloadPng} label="PNG">
              <ImageSquare size={16} />
            </ToolButton>
          )}
          <ToolButton onClick={fullscreen} label="Full screen">
            <ArrowsOut size={16} />
          </ToolButton>
        </span>
      </figcaption>

      {viz.chartType !== 'stat' && !showTable && (
        <p className="mt-2 text-xs text-muted-2">Hover or tap the chart for values. Click a mark to see its rows in the table.</p>
      )}

      {showTable && (
        <div className="mt-4">
          {selection && (
            <div className="mb-2 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted">
                Showing {filtered.length} row{filtered.length === 1 ? '' : 's'} for <strong className="text-paper">{selection.label || 'your selection'}</strong>
              </span>
              <button type="button" onClick={() => setSelection(null)} className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-0.5 text-xs text-paper hover:border-muted-2">
                <X size={12} /> Clear
              </button>
            </div>
          )}
          <div className="max-h-[420px] overflow-auto rounded-lg border border-line">
            <table className="w-full min-w-max border-collapse text-left text-sm">
              <thead className="sticky top-0 bg-surface-2">
                <tr>
                  {columns.map((c) => (
                    <th key={c.name} scope="col" className={`whitespace-nowrap border-b border-line px-3 py-2 font-semibold text-paper ${c.type === 'number' ? 'text-right' : ''}`}>
                      {c.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.slice(page * pageSize, page * pageSize + pageSize).map((r, i) => (
                  <tr key={i} className="odd:bg-white even:bg-surface-2/50">
                    {columns.map((c) => (
                      <td key={c.name} className={`whitespace-nowrap border-b border-line/70 px-3 py-1.5 text-paper ${c.type === 'number' ? 'text-right tabular-nums' : ''}`}>
                        {c.type === 'number' ? formatNumber(r[c.name], { full: true }) : String(r[c.name] ?? '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pages > 1 && (
            <div className="mt-2 flex items-center justify-end gap-3 text-sm text-muted">
              <button type="button" disabled={page === 0} onClick={() => setPage((p) => p - 1)} className="rounded border border-line px-3 py-1 disabled:opacity-40">
                Previous
              </button>
              <span>
                Page {page + 1} of {pages}
              </span>
              <button type="button" disabled={page >= pages - 1} onClick={() => setPage((p) => p + 1)} className="rounded border border-line px-3 py-1 disabled:opacity-40">
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </figure>
  )
}

function ToolButton({ onClick, label, active, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${
        active ? 'border-brand bg-brand text-white' : 'border-line text-paper hover:border-brand hover:text-brand'
      }`}
    >
      {children}
      {label}
    </button>
  )
}
