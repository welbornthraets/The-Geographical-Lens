import { useEffect, useMemo, useRef, useState } from 'react'
import { buildFigure, needsGeo } from '../../lib/viz/buildOption'
import { loadGeo, geoKey } from '../../lib/viz/geo'

let echartsPromise
function loadEcharts() {
  if (!echartsPromise) echartsPromise = import('echarts')
  return echartsPromise
}

// Phones re-lay out the page while it loads, so the chart box can briefly
// have no size. Maps cannot be resized to nothing, so skip those moments.
function safeResize(chart, el) {
  if (!chart || !el || el.clientWidth === 0 || el.clientHeight === 0) return
  try {
    chart.resize()
  } catch {
    // Ignore: the next resize or redraw puts it right.
  }
}

// Maps, networks and zoomable axes capture finger drags, which on a phone
// traps the reader inside the chart. These helpers find such charts and
// switch the capture off until the reader asks to zoom and move.
function capturesTouch(option) {
  const series = [].concat(option?.series || [])
  const geos = [].concat(option?.geo || [])
  const zooms = [].concat(option?.dataZoom || [])
  return series.some((s) => s?.roam) || geos.some((g) => g?.roam) || zooms.some((d) => d?.type === 'inside')
}

function releaseTouch(option) {
  const off = (x) => (x?.roam ? { ...x, roam: false } : x)
  return {
    ...option,
    series: Array.isArray(option.series) ? option.series.map(off) : off(option.series),
    ...(option.geo ? { geo: Array.isArray(option.geo) ? option.geo.map(off) : off(option.geo) } : {}),
    ...(option.dataZoom ? { dataZoom: [].concat(option.dataZoom).map((d) => (d?.type === 'inside' ? { ...d, disabled: true } : d)) } : {}),
  }
}

const isTouch = () => typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches

// Renders one visualisation as an interactive chart. ECharts and any map
// boundaries load only when a chart is on the page.
export default function VizChart({ viz, onSelect, onReady, minHeight = 320 }) {
  const wrapRef = useRef(null)
  const chartRef = useRef(null)
  const instance = useRef(null)
  const [width, setWidth] = useState(0)
  const [geo, setGeo] = useState(null)
  const [geoError, setGeoError] = useState('')
  const [echarts, setEcharts] = useState(null)

  const base = viz.options?.mapBase || 'africa'
  const geoUrl = viz.options?.geoUrl || ''
  const wantsGeo = needsGeo(viz)

  useEffect(() => {
    let cancelled = false
    loadEcharts().then((mod) => !cancelled && setEcharts(mod))
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!wantsGeo || !echarts) return
    if (base === 'custom' && !geoUrl) {
      setGeo(null)
      setGeoError('Upload a GeoJSON boundary file to use your own regions.')
      return
    }
    let cancelled = false
    setGeoError('')
    loadGeo(base, geoUrl)
      .then(({ key, json }) => {
        if (cancelled) return
        if (!echarts.getMap(key)) echarts.registerMap(key, json)
        setGeo({ key, json })
      })
      .catch((err) => !cancelled && setGeoError(err.message))
    return () => {
      cancelled = true
    }
  }, [wantsGeo, base, geoUrl, echarts])

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width)
      setWidth((prev) => (Math.abs(prev - w) >= 24 || prev === 0 ? w : prev))
      safeResize(instance.current, chartRef.current)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const activeGeo = wantsGeo && geo && geo.key === geoKey(base, geoUrl) ? geo : null
  const figure = useMemo(
    () => (width ? buildFigure(viz, { width, geo: activeGeo }) : null),
    [viz, width, activeGeo],
  )

  const [touch] = useState(isTouch)
  const [exploring, setExploring] = useState(false)
  const lockable = touch && figure?.kind === 'echarts' && capturesTouch(figure.option)
  const option = useMemo(
    () => (figure?.kind === 'echarts' ? (lockable && !exploring ? releaseTouch(figure.option) : figure.option) : null),
    [figure, lockable, exploring],
  )

  const height = figure?.height || Math.round(Math.min(520, Math.max(minHeight, width * 0.58)))

  useEffect(() => {
    if (!echarts || !figure || !chartRef.current) return
    if (figure.kind !== 'echarts') {
      // A hidden chart has no size; start fresh when it is shown again.
      instance.current?.dispose()
      instance.current = null
      return
    }
    if (!instance.current) {
      instance.current = echarts.init(chartRef.current, null, { renderer: 'canvas' })
      onReady?.(instance.current)
    }
    try {
      instance.current.setOption(option, { notMerge: true, lazyUpdate: false })
    } catch {
      // A bad combination of options must never take the page down.
      instance.current.dispose()
      instance.current = null
      return
    }
    safeResize(instance.current, chartRef.current)
  }, [echarts, figure, option, onReady])

  useEffect(() => {
    const chart = instance.current
    if (!chart) return
    const handler = (p) => {
      if (!onSelect) return
      if (p.data?._filter) onSelect({ match: p.data._filter, label: p.name || p.seriesName })
      else if (p.data?._range) onSelect({ range: p.data._range, label: p.name })
    }
    chart.on('click', handler)
    return () => chart.off('click', handler)
  }, [onSelect, figure])

  useEffect(
    () => () => {
      instance.current?.dispose()
      instance.current = null
    },
    [],
  )

  const showChart = figure?.kind === 'echarts'

  return (
    <div ref={wrapRef} className="viz-chart w-full">
      {figure?.kind === 'stat' && (
        <div className="flex min-h-[200px] flex-col items-center justify-center py-8 text-center">
          <p className="text-6xl font-bold tracking-tight text-paper sm:text-7xl">
            {figure.value}
            {figure.unit && <span className="ml-2 text-3xl font-semibold text-muted">{figure.unit}</span>}
          </p>
          <p className="mt-3 text-base text-muted">{figure.label}</p>
        </div>
      )}
      {(figure?.kind === 'empty' || geoError) && (
        <div className="flex min-h-[220px] items-center justify-center rounded-lg border border-dashed border-line bg-surface-2 px-6 text-center text-sm text-muted">
          {geoError || figure.message}
        </div>
      )}
      <div className="relative">
        <div
          ref={chartRef}
          role="img"
          aria-label={viz.title || 'Chart'}
          style={{ height: showChart && !geoError ? height : 0, display: showChart && !geoError ? 'block' : 'none' }}
          className="w-full"
        />
        {showChart && !geoError && lockable && (
          <button
            type="button"
            onClick={() => setExploring((v) => !v)}
            aria-pressed={exploring}
            className={`absolute right-1 top-1 z-10 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-sm ${exploring ? 'border-brand bg-brand text-white' : 'border-line bg-white/95 text-brand'}`}
          >
            {exploring ? 'Done' : 'Zoom and move'}
          </button>
        )}
      </div>
      {!figure && <div style={{ height: minHeight }} className="animate-none rounded-lg bg-surface-2" />}
      {showChart && figure.notes?.length > 0 && (
        <ul className="mt-2 space-y-1 text-xs text-muted-2">
          {figure.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
