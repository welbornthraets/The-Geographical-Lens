import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowClockwise, Trash } from '@phosphor-icons/react'
import { fetchAnalyticsEvents, clearAnalyticsEvents } from '../../lib/content'

const RANGES = [
  { id: '24h', label: 'Last 24h', hours: 24 },
  { id: '7d', label: 'Last 7 days', hours: 24 * 7 },
  { id: '30d', label: 'Last 30 days', hours: 24 * 30 },
  { id: 'all', label: 'All time', hours: null },
]

function sinceFor(rangeId) {
  const range = RANGES.find((r) => r.id === rangeId)
  if (!range?.hours) return null
  return new Date(Date.now() - range.hours * 60 * 60 * 1000).toISOString()
}

function countBy(items, key) {
  const counts = {}
  for (const item of items) {
    const value = item[key] || 'Unknown'
    counts[value] = (counts[value] || 0) + 1
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1])
}

function buildTrend(pageViews, rangeId) {
  const now = new Date()
  let bucketCount
  let bucketMs
  let formatLabel

  if (rangeId === '24h') {
    bucketCount = 24
    bucketMs = 60 * 60 * 1000
    formatLabel = (d) => d.toLocaleTimeString([], { hour: 'numeric' })
  } else if (rangeId === '30d') {
    bucketCount = 30
    bucketMs = 24 * 60 * 60 * 1000
    formatLabel = (d) => d.toLocaleDateString([], { month: 'short', day: 'numeric' })
  } else if (rangeId === 'all') {
    if (pageViews.length === 0) {
      bucketCount = 7
    } else {
      const earliest = Math.min(...pageViews.map((e) => new Date(e.created_at).getTime()))
      bucketCount = Math.min(60, Math.max(1, Math.ceil((now.getTime() - earliest) / (24 * 60 * 60 * 1000)) + 1))
    }
    bucketMs = 24 * 60 * 60 * 1000
    formatLabel = (d) => d.toLocaleDateString([], { month: 'short', day: 'numeric' })
  } else {
    bucketCount = 7
    bucketMs = 24 * 60 * 60 * 1000
    formatLabel = (d) => d.toLocaleDateString([], { weekday: 'short' })
  }

  const buckets = Array.from({ length: bucketCount }, (_, i) => ({
    date: new Date(now.getTime() - (bucketCount - 1 - i) * bucketMs),
    count: 0,
  }))

  for (const event of pageViews) {
    const diff = now.getTime() - new Date(event.created_at).getTime()
    const index = bucketCount - 1 - Math.floor(diff / bucketMs)
    if (index >= 0 && index < bucketCount) buckets[index].count += 1
  }

  return buckets.map((b) => ({ label: formatLabel(b.date), count: b.count }))
}

export default function AnalyticsPanel() {
  const [range, setRange] = useState('7d')
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      setEvents(await fetchAnalyticsEvents({ since: sinceFor(range) }))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range])

  async function handleClear() {
    if (!confirm('Permanently delete all analytics data? This cannot be undone.')) return
    try {
      await clearAnalyticsEvents()
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  const pageViews = useMemo(() => events.filter((e) => e.event_type === 'page_view'), [events])
  const linkClicks = useMemo(() => events.filter((e) => e.event_type === 'link_click'), [events])
  const shares = useMemo(() => events.filter((e) => e.event_type === 'share'), [events])
  const uniqueVisitors = useMemo(() => new Set(events.map((e) => e.session_id)).size, [events])
  const topPages = useMemo(() => countBy(pageViews, 'path').slice(0, 8), [pageViews])
  const browsers = useMemo(() => countBy(events, 'browser').slice(0, 6), [events])
  const devices = useMemo(() => countBy(events, 'device_type').slice(0, 4), [events])
  const shareLabels = useMemo(() => countBy(shares, 'label').slice(0, 8), [shares])
  const recent = useMemo(() => events.slice(0, 100), [events])
  const trend = useMemo(() => buildTrend(pageViews, range), [pageViews, range])

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRange(r.id)}
              className={`rounded-full border px-4 py-1.5 text-xs transition-colors ${
                range === r.id ? 'border-scan bg-scan/10 text-scan' : 'border-line text-muted hover:text-paper'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-1.5 text-xs text-paper hover:border-muted-2"
          >
            <ArrowClockwise size={14} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-2 rounded-full border border-earth/40 px-4 py-1.5 text-xs text-earth hover:bg-earth/10"
          >
            <Trash size={14} />
            Clear all data
          </button>
        </div>
      </div>

      <p className="coordinate -mt-4 text-[11px] text-muted-2">
        IP addresses are self-reported by the visitor's browser via a third-party lookup, not verified server-side.
      </p>

      {error && <p className="text-xs text-earth">{error}</p>}
      {loading && <p className="text-sm text-muted">Loading analytics…</p>}

      {!loading && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Page views" value={pageViews.length} />
            <StatCard label="Unique visitors" value={uniqueVisitors} />
            <StatCard label="Link taps" value={linkClicks.length} />
            <StatCard label="Shares" value={shares.length} />
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm text-paper">Page view trend</h3>
              <span className="coordinate text-[11px] text-muted-2">
                {RANGES.find((r) => r.id === range)?.label}
              </span>
            </div>
            <TrendChart data={trend} />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <BreakdownCard title="Top pages" rows={topPages} />
            <BreakdownCard title="Browsers" rows={browsers} />
            <BreakdownCard title="Devices" rows={devices} />
          </div>

          {shareLabels.length > 0 && <BreakdownCard title="Share / repost activity" rows={shareLabels} wide />}

          <div className="overflow-hidden rounded-2xl border border-line bg-surface">
            <div className="border-b border-line p-4">
              <h2 className="font-display text-lg text-paper">Recent visits</h2>
              <p className="mt-1 text-xs text-muted-2">
                Showing the latest {recent.length} of {events.length} logged events for this range.
              </p>
            </div>
            <div className="max-h-[480px] overflow-auto">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-surface text-muted-2">
                  <tr>
                    <th className="px-4 py-2 font-medium">Time</th>
                    <th className="px-4 py-2 font-medium">Type</th>
                    <th className="px-4 py-2 font-medium">Path / label</th>
                    <th className="px-4 py-2 font-medium">Browser</th>
                    <th className="px-4 py-2 font-medium">OS</th>
                    <th className="px-4 py-2 font-medium">Device</th>
                    <th className="px-4 py-2 font-medium">IP address</th>
                    <th className="px-4 py-2 font-medium">Referrer</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((e) => (
                    <tr key={e.id} className="border-t border-line text-muted">
                      <td className="whitespace-nowrap px-4 py-2">{new Date(e.created_at).toLocaleString()}</td>
                      <td className="px-4 py-2 capitalize">{e.event_type.replace('_', ' ')}</td>
                      <td className="max-w-[220px] truncate px-4 py-2 text-paper" title={e.path || e.label || ''}>
                        {e.path || e.label || 'n/a'}
                      </td>
                      <td className="px-4 py-2">{e.browser}</td>
                      <td className="px-4 py-2">{e.os}</td>
                      <td className="px-4 py-2">{e.device_type}</td>
                      <td className="px-4 py-2">{e.ip_address || 'n/a'}</td>
                      <td className="max-w-[160px] truncate px-4 py-2" title={e.referrer || ''}>
                        {e.referrer || 'Direct'}
                      </td>
                    </tr>
                  ))}
                  {recent.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-6 text-center text-muted-2">
                        No visits logged in this range yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <p className="text-xs uppercase tracking-widest text-muted-2">{label}</p>
      <p className="mt-2 font-display text-3xl text-paper">{value.toLocaleString()}</p>
    </div>
  )
}

function TrendChart({ data }) {
  const svgRef = useRef(null)
  const [hoverIndex, setHoverIndex] = useState(null)

  const width = 720
  const height = 220
  const padL = 8
  const padR = 8
  const padT = 16
  const padB = 26
  const innerW = width - padL - padR
  const innerH = height - padT - padB
  const max = Math.max(1, ...data.map((d) => d.count))
  const stepX = data.length > 1 ? innerW / (data.length - 1) : 0

  const points = data.map((d, i) => [padL + stepX * i, padT + innerH - (d.count / max) * innerH])

  const linePath = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x},${y}`).join(' ')
  const lastPoint = points[points.length - 1]
  const areaPath =
    points.length > 0
      ? `${linePath} L${lastPoint[0]},${padT + innerH} L${points[0][0]},${padT + innerH} Z`
      : ''

  const labelEvery = Math.max(1, Math.ceil(data.length / 8))

  function indexFromClientX(clientX) {
    const svg = svgRef.current
    if (!svg || points.length === 0) return null
    const rect = svg.getBoundingClientRect()
    const relX = ((clientX - rect.left) / rect.width) * width
    let nearest = 0
    let nearestDist = Infinity
    points.forEach(([x], i) => {
      const dist = Math.abs(x - relX)
      if (dist < nearestDist) {
        nearestDist = dist
        nearest = i
      }
    })
    return nearest
  }

  function handleMove(e) {
    const index = indexFromClientX(e.clientX)
    if (index !== null) setHoverIndex(index)
  }

  function handleTouch(e) {
    const touch = e.touches[0]
    if (!touch) return
    const index = indexFromClientX(touch.clientX)
    if (index !== null) setHoverIndex(index)
  }

  const hovered = hoverIndex !== null ? points[hoverIndex] : null
  const hoveredDatum = hoverIndex !== null ? data[hoverIndex] : null

  let tooltipX = 0
  let tooltipAnchor = 'middle'
  if (hovered) {
    tooltipX = hovered[0]
    if (tooltipX < padL + 60) tooltipAnchor = 'start'
    else if (tooltipX > width - padR - 60) tooltipAnchor = 'end'
  }

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${width} ${height}`}
      className="mt-4 h-auto w-full cursor-crosshair touch-none select-none"
      onMouseMove={handleMove}
      onMouseLeave={() => setHoverIndex(null)}
      onTouchStart={handleTouch}
      onTouchMove={handleTouch}
      onTouchEnd={() => setHoverIndex(null)}
    >
      <defs>
        <linearGradient id="analyticsTrendFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-scan)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--color-scan)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {points.length > 0 && (
        <>
          <path d={areaPath} fill="url(#analyticsTrendFill)" />
          <path d={linePath} fill="none" stroke="var(--color-scan)" strokeWidth="2" />
          {points.map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={hoverIndex === i ? 4.5 : 2.5}
              fill="var(--color-scan)"
              className="transition-[r] duration-100"
            />
          ))}
        </>
      )}
      {data.map((d, i) =>
        i % labelEvery === 0 ? (
          <text
            key={i}
            x={padL + stepX * i}
            y={height - 6}
            fontSize="9"
            textAnchor="middle"
            fill="var(--color-muted-2)"
          >
            {d.label}
          </text>
        ) : null,
      )}
      {data.length === 0 && (
        <text x={width / 2} y={height / 2} fontSize="11" textAnchor="middle" fill="var(--color-muted-2)">
          No data yet.
        </text>
      )}
      {hovered && (
        <g pointerEvents="none">
          <line x1={hovered[0]} y1={padT} x2={hovered[0]} y2={padT + innerH} stroke="var(--color-line)" strokeWidth="1" strokeDasharray="3 3" />
          <circle cx={hovered[0]} cy={hovered[1]} r="5.5" fill="none" stroke="var(--color-scan)" strokeWidth="1.5" />
          <text
            x={tooltipX}
            y={padT + 4}
            textAnchor={tooltipAnchor}
            fontSize="10"
            fontWeight="600"
            fill="var(--color-paper)"
          >
            {hoveredDatum.label}
          </text>
          <text
            x={tooltipX}
            y={padT + 16}
            textAnchor={tooltipAnchor}
            fontSize="10"
            fill="var(--color-scan)"
          >
            {hoveredDatum.count} {hoveredDatum.count === 1 ? 'view' : 'views'}
          </text>
        </g>
      )}
    </svg>
  )
}

function BreakdownCard({ title, rows, wide }) {
  const max = rows[0]?.[1] || 1
  return (
    <div className={`rounded-2xl border border-line bg-surface p-5 ${wide ? 'lg:col-span-3' : ''}`}>
      <h3 className="font-display text-sm text-paper">{title}</h3>
      <div className="mt-4 flex flex-col gap-2.5">
        {rows.map(([label, count]) => (
          <div key={label} className="flex items-center gap-3 text-xs">
            <span className="w-28 shrink-0 truncate text-muted" title={label}>
              {label}
            </span>
            <div className="h-1.5 flex-1 rounded-full bg-abyss">
              <div className="h-full rounded-full bg-scan" style={{ width: `${(count / max) * 100}%` }} />
            </div>
            <span className="w-8 shrink-0 text-right text-muted-2">{count}</span>
          </div>
        ))}
        {rows.length === 0 && <p className="text-xs text-muted-2">No data yet.</p>}
      </div>
    </div>
  )
}
