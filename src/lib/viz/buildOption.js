// Turns a saved visualisation ({ chartType, data, mapping, options }) into an
// ECharts option. Pure function: the Chart component handles loading
// ECharts, map boundaries, resizing and clicks.
import { CHART_TYPE_MAP, OPTION_DEFS } from './catalog'
import { OTHER, INK, SINGLE, DIVERGING, cat, colorAssigner, ramp, setScheme } from './palette'
import { aggregate, formatNumber, groupBy, keyOf, quantiles, toDate, toNumber } from './data'
import { featureCentroids, nameResolver } from './geo'

const FONT = '"Outfit Variable", Outfit, system-ui, sans-serif'

export function needsGeo(viz) {
  return CHART_TYPE_MAP[viz.chartType]?.group === 'map'
}

function opts(viz) {
  const type = CHART_TYPE_MAP[viz.chartType]
  const out = {}
  for (const key of type?.options || []) {
    const v = viz.options?.[key]
    out[key] = v === undefined ? (type.defaults?.[key] ?? OPTION_DEFS[key].default) : v
  }
  return out
}

function empty(message) {
  return { kind: 'empty', message }
}

function fmt(o) {
  return (v) => formatNumber(typeof v === 'number' ? v : toNumber(v), { full: o.fullNumbers })
}

function measureLabel(m) {
  if (!m.value || m.agg === 'count') return 'Number of rows'
  const word = { sum: 'Total', mean: 'Average', median: 'Median', min: 'Minimum', max: 'Maximum', distinct: 'Distinct' }[m.agg] || 'Total'
  return `${word} ${m.value}`
}

function base(o, { legend = false, width = 800 } = {}) {
  const narrow = width < 560
  return {
    animation: false,
    textStyle: { fontFamily: FONT, color: INK.primary },
    aria: { enabled: true, decal: { show: Boolean(o.patterns) } },
    tooltip: {
      confine: true,
      backgroundColor: '#fff',
      borderColor: INK.axis,
      borderWidth: 1,
      padding: [8, 12],
      textStyle: { color: INK.primary, fontFamily: FONT, fontSize: 13 },
      extraCssText: 'box-shadow: 0 8px 24px rgba(6,39,95,0.14); border-radius: 8px;',
    },
    legend: legend
      ? {
          type: 'scroll',
          bottom: 0,
          left: 'center',
          icon: 'roundRect',
          itemWidth: 12,
          itemHeight: 12,
          itemGap: narrow ? 10 : 18,
          textStyle: { color: INK.primary, fontFamily: FONT, fontSize: 13 },
          pageTextStyle: { color: INK.secondary },
        }
      : { show: false },
    grid: { left: 8, right: narrow ? 12 : 28, top: 24, bottom: legend ? 44 : 12, containLabel: true },
  }
}

function valueAxis(o, extra = {}) {
  return {
    type: 'value',
    axisLabel: { color: INK.secondary, formatter: fmt(o) },
    splitLine: { lineStyle: { color: INK.grid } },
    axisLine: { show: false },
    axisTick: { show: false },
    ...extra,
  }
}

function categoryAxis(data, width, extra = {}) {
  const longest = Math.max(0, ...data.map((d) => String(d).length))
  const rotate = width < 640 && data.length > 5 && longest > 3 ? 35 : 0
  return {
    type: 'category',
    data,
    axisLabel: { color: INK.secondary, hideOverlap: true, rotate, width: 120, overflow: 'truncate' },
    axisLine: { lineStyle: { color: INK.axis } },
    axisTick: { show: false },
    ...extra,
  }
}

// True when each of `count` marks gets at least `px` pixels across the plot,
// so value labels can sit on them without colliding on phones.
function roomFor(width, count, px) {
  return (width - 70) / Math.max(1, count) >= px
}

function labelStyle(o, extra = {}) {
  return { show: Boolean(o.labels), color: INK.primary, fontSize: 12, formatter: (p) => fmt(o)(Array.isArray(p.value) ? p.value[p.value.length - 1] : p.value), ...extra }
}

function sortGroups(groups, sort, chronological = false) {
  const g = [...groups]
  if (chronological) g.sort((a, b) => (toDate(a.keys[0]) || 0) - (toDate(b.keys[0]) || 0))
  else if (sort === 'desc') g.sort((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity))
  else if (sort === 'asc') g.sort((a, b) => (a.value ?? Infinity) - (b.value ?? Infinity))
  else if (sort === 'alpha') g.sort((a, b) => a.keys[0].localeCompare(b.keys[0], undefined, { numeric: true }))
  return g
}

function firstSeen(rows, field) {
  const seen = []
  const set = new Set()
  for (const r of rows) {
    const k = keyOf(r[field])
    if (!set.has(k)) {
      set.add(k)
      seen.push(k)
    }
  }
  return seen
}

function isDateColumn(viz, field) {
  return viz.data.columns.find((c) => c.name === field)?.type === 'date'
}

function filterFor(m, slotValues) {
  // slotValues: { category: 'X', series: 'Y' } -> { column: value }
  const out = {}
  for (const [slot, v] of Object.entries(slotValues)) if (m[slot] && v !== undefined) out[m[slot]] = v
  return out
}

// ---------------------------------------------------------------------------

export function buildFigure(viz, { width = 800, geo } = {}) {
  const type = CHART_TYPE_MAP[viz.chartType]
  if (!type) return empty('Choose a chart type.')
  const rows = viz.data?.rows || []
  if (rows.length === 0) return empty('Add some data to see the chart.')
  const m = viz.mapping || {}
  for (const slot of type.slots) {
    if (slot.required && (slot.multi ? !(m[slot.key] || []).length : !m[slot.key])) {
      return empty(`Choose a column for "${slot.label}".`)
    }
  }
  if (type.measure && m.agg !== 'count' && !m.value) return empty('Choose a column to measure, or count rows.')
  const o = opts(viz)
  setScheme(viz.options?.scheme)
  try {
    const builder = BUILDERS[type.id]
    const fig = builder({ viz, rows, m, o, width, geo })
    // Maps read better a little taller than other charts, Africa especially.
    if (fig.kind === 'echarts' && type.group === 'map' && !fig.height) {
      fig.height = Math.round(Math.min(640, Math.max(340, width * (o.mapBase === 'world' ? 0.6 : 0.8))))
    }
    return fig
  } catch (err) {
    return empty(err.message || 'This chart could not be drawn with these columns.')
  } finally {
    setScheme('default')
  }
}

const BUILDERS = {
  column: (ctx) => simpleBars(ctx, false),
  bar: (ctx) => simpleBars(ctx, true),
  stackedBar,
  lollipop,
  pyramid,
  waterfall,
  radar,
  line: (ctx) => lines(ctx, 'line'),
  area: (ctx) => lines(ctx, 'area'),
  step: (ctx) => lines(ctx, 'step'),
  streamgraph,
  timeline,
  calendar,
  pie: (ctx) => pie(ctx, 'pie'),
  donut: (ctx) => pie(ctx, 'donut'),
  rose: (ctx) => pie(ctx, 'rose'),
  treemap: (ctx) => hierarchy(ctx, 'treemap'),
  sunburst: (ctx) => hierarchy(ctx, 'sunburst'),
  funnel,
  histogram,
  boxplot,
  scatter: (ctx) => scatter(ctx, false),
  bubble: (ctx) => scatter(ctx, true),
  heatmap,
  parallel,
  sankey,
  network,
  choropleth,
  pointmap,
  flowmap,
  densitymap,
  categorymap,
  symbolmap,
  dumbbell,
  slope,
  bump,
  climate,
  windrose,
  profile,
  rangeband,
  gauge,
  stat,
}

// ---------------------------------------------------------------------------
// Compare

function simpleBars({ viz, rows, m, o, width }, horizontal) {
  let groups = sortGroups(groupBy(rows, [m.category], m.value, m.agg), o.sort, isDateColumn(viz, m.category))
  const total = groups.length
  groups = groups.slice(0, o.topN || 20)
  if (horizontal) groups = groups.reverse()
  const cats = groups.map((g) => g.keys[0])
  const colorOf = o.palette1 === 'category' ? colorAssigner(firstSeen(rows, m.category)) : () => (o.palette1 && o.palette1 !== 'brand' && SINGLE[o.palette1]) || cat(0)
  const radius = horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]
  const data = groups.map((g) => ({
    value: g.value,
    itemStyle: { color: colorOf(g.keys[0]), borderRadius: g.value < 0 ? [...radius].reverse() : radius },
    _filter: filterFor(m, { category: g.keys[0] }),
  }))
  const cat = categoryAxis(cats, width, horizontal ? { axisLabel: { color: INK.secondary, width: width < 560 ? 90 : 160, overflow: 'truncate' } } : {})
  const val = valueAxis(o)
  return {
    kind: 'echarts',
    height: horizontal ? Math.max(260, cats.length * 30 + 60) : undefined,
    notes: total > cats.length ? [`Showing the top ${cats.length} of ${total} categories.`] : [],
    option: {
      ...base(o, { width }),
      // Room on the right for the value labels and the last axis number.
      grid: { ...base(o, { width }).grid, right: horizontal ? (o.labels ? 52 : 28) : base(o, { width }).grid.right },
      tooltip: { ...base(o).tooltip, trigger: 'axis', axisPointer: { type: 'shadow' }, valueFormatter: fmt(o) },
      xAxis: horizontal ? val : cat,
      yAxis: horizontal ? cat : val,
      series: [
        {
          type: 'bar',
          name: measureLabel(m),
          data,
          barMaxWidth: 40,
          barCategoryGap: '30%',
          label: labelStyle({ ...o, labels: o.labels && cats.length <= 30 && (horizontal || roomFor(width, cats.length, 38)) }, { position: horizontal ? 'right' : 'top', fontSize: width < 560 ? 11 : 12 }),
          emphasis: { focus: 'self' },
        },
      ],
    },
  }
}

function stackedBar({ viz, rows, m, o, width }) {
  const horizontal = o.horizontal
  let catGroups = sortGroups(groupBy(rows, [m.category], m.value, m.agg), o.sort, isDateColumn(viz, m.category))
  const total = catGroups.length
  catGroups = catGroups.slice(0, o.topN || 20)
  if (horizontal) catGroups.reverse()
  const cats = catGroups.map((g) => g.keys[0])
  const seriesKeys = firstSeen(rows, m.series)
  // Fold series past the eighth into "Other" so colours never repeat.
  const kept = seriesKeys.slice(0, 7)
  const fold = seriesKeys.length > 8
  const seriesNames = fold ? [...kept, 'Other'] : seriesKeys
  const cells = groupBy(rows, [m.category, m.series], m.value, m.agg)
  const lookup = new Map()
  for (const c of cells) {
    const s = fold && !kept.includes(c.keys[1]) ? 'Other' : c.keys[1]
    const k = `${c.keys[0]}\u0000${s}`
    lookup.set(k, (lookup.get(k) || 0) + (c.value || 0))
  }
  const colorOf = colorAssigner(seriesNames.filter((s) => s !== 'Other'))
  const percent = o.stackMode === 'percent'
  const totals = cats.map((c) => seriesNames.reduce((a, s) => a + Math.abs(lookup.get(`${c}\u0000${s}`) || 0), 0))
  const series = seriesNames.map((s, si) => ({
    type: 'bar',
    name: s,
    stack: o.stackMode === 'grouped' ? undefined : 'total',
    barMaxWidth: o.stackMode === 'grouped' ? 24 : 44,
    itemStyle: {
      color: s === 'Other' ? OTHER : colorOf(s),
      borderColor: '#fff',
      borderWidth: o.stackMode === 'grouped' ? 0 : 1,
      borderRadius: o.stackMode === 'grouped' || si === seriesNames.length - 1 ? (horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]) : 0,
    },
    emphasis: { focus: 'series' },
    label: labelStyle({ ...o, labels: o.labels && cats.length <= 15 && (horizontal || roomFor(width, cats.length * (o.stackMode === 'grouped' ? seriesNames.length : 1), o.stackMode === 'grouped' ? 34 : 44)) }, {
      position: o.stackMode === 'grouped' ? (horizontal ? 'right' : 'top') : 'inside',
      color: o.stackMode === 'grouped' ? INK.primary : '#fff',
      formatter: (p) => (p.value ? (percent ? `${Math.round(p.value)}%` : fmt(o)(p.value)) : ''),
    }),
    data: cats.map((c, ci) => {
      const v = lookup.get(`${c}\u0000${s}`) ?? 0
      return { value: percent ? (totals[ci] ? (v / totals[ci]) * 100 : 0) : v, _filter: filterFor(m, s === 'Other' ? { category: c } : { category: c, series: s }) }
    }),
  }))
  const val = valueAxis(o, percent ? { max: 100, axisLabel: { color: INK.secondary, formatter: '{value}%' } } : {})
  const cat = categoryAxis(cats, width)
  return {
    kind: 'echarts',
    height: horizontal ? Math.max(280, cats.length * (o.stackMode === 'grouped' ? 18 * seriesNames.length : 32) + 90) : undefined,
    notes: [
      ...(total > cats.length ? [`Showing the top ${cats.length} of ${total} categories.`] : []),
      ...(fold ? [`${seriesKeys.length - 7} smaller groups are combined as "Other".`] : []),
    ],
    option: {
      ...base(o, { legend: true, width }),
      tooltip: {
        ...base(o).tooltip,
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        valueFormatter: (v) => (percent ? `${Number(v).toFixed(1)}%` : fmt(o)(v)),
      },
      xAxis: horizontal ? val : cat,
      yAxis: horizontal ? cat : val,
      series,
    },
  }
}

function lollipop({ rows, m, o, width }) {
  let groups = sortGroups(groupBy(rows, [m.category], m.value, m.agg), o.sort)
  const total = groups.length
  groups = groups.slice(0, o.topN || 20).reverse()
  const cats = groups.map((g) => g.keys[0])
  const values = groups.map((g) => ({ value: g.value, _filter: filterFor(m, { category: g.keys[0] }) }))
  return {
    kind: 'echarts',
    height: Math.max(260, cats.length * 30 + 60),
    notes: total > cats.length ? [`Showing the top ${cats.length} of ${total} categories.`] : [],
    option: {
      ...base(o, { width }),
      grid: { ...base(o, { width }).grid, right: o.labels ? 52 : 28 },
      tooltip: { ...base(o).tooltip, trigger: 'axis', axisPointer: { type: 'shadow' }, valueFormatter: fmt(o) },
      xAxis: valueAxis(o),
      yAxis: categoryAxis(cats, width, { axisLabel: { color: INK.secondary, width: width < 560 ? 90 : 160, overflow: 'truncate' } }),
      series: [
        { type: 'bar', data: values, barWidth: 2, itemStyle: { color: cat(0) }, tooltip: { show: false }, silent: true },
        {
          type: 'scatter',
          name: measureLabel(m),
          data: values,
          symbolSize: 14,
          itemStyle: { color: cat(0), borderColor: '#fff', borderWidth: 2 },
          label: labelStyle(o, { position: 'right', distance: 8 }),
        },
      ],
    },
  }
}

function pyramid({ rows, m, o, width }) {
  const sides = firstSeen(rows, m.series)
  if (sides.length !== 2) throw new Error(`A pyramid needs exactly two groups in "${m.series}" (found ${sides.length}).`)
  const cats = firstSeen(rows, m.category)
  const cells = groupBy(rows, [m.category, m.series], m.value, m.agg)
  const get = (c, s) => cells.find((x) => x.keys[0] === c && x.keys[1] === s)?.value || 0
  const series = sides.map((s, i) => ({
    type: 'bar',
    name: s,
    stack: 'p',
    barCategoryGap: '12%',
    itemStyle: { color: cat(i), borderRadius: i === 0 ? [4, 0, 0, 4] : [0, 4, 4, 0] },
    label: labelStyle(o, { position: i === 0 ? 'left' : 'right', formatter: (p) => fmt(o)(Math.abs(p.value)) }),
    emphasis: { focus: 'series' },
    data: cats.map((c) => ({ value: i === 0 ? -get(c, s) : get(c, s), _filter: filterFor(m, { category: c, series: s }) })),
  }))
  return {
    kind: 'echarts',
    height: Math.max(300, cats.length * 26 + 90),
    option: {
      ...base(o, { legend: true, width }),
      tooltip: { ...base(o).tooltip, trigger: 'axis', axisPointer: { type: 'shadow' }, valueFormatter: (v) => fmt(o)(Math.abs(v)) },
      xAxis: valueAxis(o, { axisLabel: { color: INK.secondary, formatter: (v) => fmt(o)(Math.abs(v)) } }),
      yAxis: categoryAxis(cats, width),
      series,
    },
  }
}

function waterfall({ rows, m, o: o0, width }) {
  const groups = groupBy(rows, [m.category], m.value, m.agg)
  const o = { ...o0, labels: o0.labels && roomFor(width, groups.length + 1, 40) }
  const cats = groups.map((g) => g.keys[0])
  const invisible = []
  const up = []
  const down = []
  let running = 0
  for (const g of groups) {
    const v = g.value || 0
    const start = running
    running += v
    invisible.push(Math.min(start, running))
    up.push(v >= 0 ? { value: v, _filter: filterFor(m, { category: g.keys[0] }) } : '-')
    down.push(v < 0 ? { value: -v, _filter: filterFor(m, { category: g.keys[0] }) } : '-')
  }
  if (o.showTotal) {
    cats.push('Total')
    invisible.push(Math.min(0, running))
    up.push('-')
    down.push('-')
  }
  const totals = cats.map((c, i) => (o.showTotal && i === cats.length - 1 ? Math.abs(running) : '-'))
  return {
    kind: 'echarts',
    option: {
      ...base(o, { legend: true, width }),
      tooltip: {
        ...base(o).tooltip,
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (ps) => {
          const p = ps.find((x) => x.seriesIndex > 0 && x.value !== '-' && x.value !== undefined)
          if (!p) return ''
          const sign = p.seriesName === 'Decrease' ? '-' : ''
          return `<strong>${p.name}</strong><br/>${p.marker}${p.seriesName}: ${sign}${fmt(o)(p.value)}`
        },
      },
      xAxis: categoryAxis(cats, width),
      yAxis: valueAxis(o),
      series: [
        { type: 'bar', stack: 'w', data: invisible, itemStyle: { color: 'transparent' }, emphasis: { disabled: true }, tooltip: { show: false }, silent: true },
        { type: 'bar', stack: 'w', name: 'Increase', data: up, itemStyle: { color: cat(0), borderRadius: 2 }, label: labelStyle(o, { position: 'top' }) },
        { type: 'bar', stack: 'w', name: 'Decrease', data: down, itemStyle: { color: cat(7), borderRadius: 2 }, label: labelStyle(o, { position: 'bottom', formatter: (p) => `-${fmt(o)(p.value)}` }) },
        { type: 'bar', stack: 'w', name: 'Total', data: totals, itemStyle: { color: INK.primary, borderRadius: 2 }, label: labelStyle(o, { position: 'top' }) },
      ],
    },
  }
}

function radar({ rows, m, o, width }) {
  const dims = m.dimensions || []
  const items = firstSeen(rows, m.category)
  const keep = items.slice(0, 8)
  const indicators = dims.map((d) => {
    const max = Math.max(...rows.map((r) => toNumber(r[d]) || 0))
    return { name: d, max: max > 0 ? max * 1.1 : 1 }
  })
  const colorOf = colorAssigner(keep)
  const data = keep.map((item) => {
    const its = rows.filter((r) => keyOf(r[m.category]) === item)
    return {
      name: item,
      value: dims.map((d) => aggregate(its.map((r) => r[d]), 'mean') ?? 0),
      itemStyle: { color: colorOf(item) },
      lineStyle: { color: colorOf(item), width: 2 },
      areaStyle: { color: colorOf(item), opacity: 0.12 },
      _filter: filterFor(m, { category: item }),
    }
  })
  return {
    kind: 'echarts',
    notes: items.length > 8 ? [`Showing the first 8 of ${items.length} items.`] : [],
    option: {
      ...base(o, { legend: true, width }),
      tooltip: { ...base(o).tooltip, trigger: 'item' },
      radar: {
        indicator: indicators,
        radius: width < 560 ? '58%' : '68%',
        axisName: { color: INK.secondary, fontSize: 12 },
        splitLine: { lineStyle: { color: INK.grid } },
        splitArea: { show: false },
        axisLine: { lineStyle: { color: INK.grid } },
      },
      series: [{ type: 'radar', data, symbolSize: 6, emphasis: { focus: 'self', areaStyle: { opacity: 0.3 } } }],
    },
  }
}

// ---------------------------------------------------------------------------
// Trend

function timeSeries(viz, rows, m) {
  const dateAxis = isDateColumn(viz, m.category)
  const seriesKeys = m.series ? firstSeen(rows, m.series) : [measureLabel(m)]
  const kept = seriesKeys.slice(0, 7)
  const fold = seriesKeys.length > 8
  const names = fold ? [...kept, 'Other'] : seriesKeys
  const keys = m.series ? [m.category, m.series] : [m.category]
  const cells = groupBy(rows, keys, m.value, m.agg)
  const bySeries = new Map(names.map((n) => [n, new Map()]))
  for (const c of cells) {
    let s = m.series ? c.keys[1] : names[0]
    if (fold && !kept.includes(s)) s = 'Other'
    const map = bySeries.get(s)
    map.set(c.keys[0], (map.get(c.keys[0]) || 0) + (c.value || 0))
  }
  let xs = firstSeen(rows, m.category)
  if (dateAxis) xs = xs.filter((x) => toDate(x)).sort((a, b) => toDate(a) - toDate(b))
  return { dateAxis, names, xs, bySeries, fold, seriesKeys }
}

function lines({ viz, rows, m, o, width }, variant) {
  const { dateAxis, names, xs, bySeries, fold, seriesKeys } = timeSeries(viz, rows, m)
  const colorOf = colorAssigner(names.filter((n) => n !== 'Other'))
  const percent = variant === 'area' && o.stackMode2 === 'percent'
  const stacked = variant === 'area' && o.stackMode2 !== 'overlap' && names.length > 1
  const totals = xs.map((x) => names.reduce((a, n) => a + Math.abs(bySeries.get(n).get(x) || 0), 0))
  const few = names.length <= 4
  const series = names.map((n) => {
    const color = n === 'Other' ? OTHER : colorOf(n)
    const data = xs.map((x, i) => {
      let v = bySeries.get(n).has(x) ? bySeries.get(n).get(x) : null
      if (percent && v !== null) v = totals[i] ? (v / totals[i]) * 100 : 0
      const point = dateAxis ? [toDate(x).getTime(), v] : v
      return { value: point, _filter: filterFor(m, m.series && n !== 'Other' ? { category: x, series: n } : { category: x }) }
    })
    return {
      type: 'line',
      name: n,
      data,
      smooth: Boolean(o.smooth),
      step: variant === 'step' ? 'end' : false,
      stack: stacked ? 'a' : undefined,
      connectNulls: true,
      showSymbol: o.markers !== false && xs.length <= 40,
      symbol: 'circle',
      symbolSize: 8,
      lineStyle: { width: 2, color },
      itemStyle: { color, borderColor: '#fff', borderWidth: 2 },
      areaStyle: variant === 'area' ? { color, opacity: stacked ? 0.85 : 0.18 } : undefined,
      emphasis: { focus: 'series' },
      endLabel: { show: few && names.length > 1 && width >= 560 && variant !== 'area', formatter: '{a}', color: INK.primary, fontSize: 12 },
      label: labelStyle({ ...o, labels: o.labels && xs.length <= 16 && names.length <= 2 && roomFor(width, xs.length, 44) }, { position: 'top', fontSize: width < 560 ? 11 : 12 }),
    }
  })
  const zoom = o.zoom || xs.length > 80
  return {
    kind: 'echarts',
    notes: fold ? [`${seriesKeys.length - 7} smaller series are combined as "Other".`] : [],
    option: {
      ...base(o, { legend: names.length > 1, width }),
      grid: { ...base(o, { legend: names.length > 1, width }).grid, right: few && names.length > 1 && width >= 560 && variant !== 'area' ? 110 : 28, bottom: (names.length > 1 ? 44 : 12) + (zoom ? 40 : 0) },
      tooltip: {
        ...base(o).tooltip,
        trigger: 'axis',
        axisPointer: { type: 'line', lineStyle: { color: INK.secondary, type: 'dashed' } },
        valueFormatter: (v) => (v === null || v === undefined ? 'no data' : percent ? `${Number(v).toFixed(1)}%` : fmt(o)(v)),
      },
      xAxis: dateAxis
        ? { type: 'time', axisLabel: { color: INK.secondary, hideOverlap: true }, axisLine: { lineStyle: { color: INK.axis } }, splitLine: { show: false } }
        : { ...categoryAxis(xs, width), boundaryGap: false },
      yAxis: valueAxis(o, percent ? { max: 100, axisLabel: { color: INK.secondary, formatter: '{value}%' } } : {}),
      dataZoom: zoom ? [{ type: 'inside' }, { type: 'slider', height: 22, bottom: names.length > 1 ? 36 : 6, borderColor: INK.grid }] : undefined,
      series,
    },
  }
}

function streamgraph({ viz, rows, m, o, width }) {
  const { dateAxis, names, xs, bySeries } = timeSeries(viz, rows, m)
  const colorOf = colorAssigner(names.filter((n) => n !== 'Other'))
  const data = []
  for (const n of names) {
    for (const x of xs) {
      data.push([dateAxis ? toDate(x).toISOString().slice(0, 10) : x, bySeries.get(n).get(x) || 0, n])
    }
  }
  if (!dateAxis) throw new Error('A streamgraph needs a date or year column.')
  return {
    kind: 'echarts',
    option: {
      ...base(o, { legend: true, width }),
      color: names.map((n) => (n === 'Other' ? OTHER : colorOf(n))),
      tooltip: { ...base(o).tooltip, trigger: 'axis', axisPointer: { type: 'line', lineStyle: { color: INK.secondary, type: 'dashed' } } },
      singleAxis: { type: 'time', top: 20, bottom: 60, axisLabel: { color: INK.secondary }, axisLine: { lineStyle: { color: INK.axis } } },
      series: [{ type: 'themeRiver', data, label: { show: false }, emphasis: { focus: 'self' } }],
    },
  }
}

function timeline({ rows, m, o, width }) {
  let lanes = m.series ? firstSeen(rows, m.series) : []
  const colorOf = colorAssigner(lanes)
  const events = rows
    .map((r) => ({
      start: toDate(r[m.date]),
      end: m.end ? toDate(r[m.end]) : null,
      label: keyOf(r[m.label]),
      lane: m.series ? keyOf(r[m.series]) : '',
      raw: r,
    }))
    .filter((e) => e.start)
    .sort((a, b) => a.start - b.start)
    .slice(0, 60)
  if (!events.length) throw new Error('No dates could be read from the start date column.')
  // Without a lane column every event gets its own row, like a Gantt chart.
  const perEvent = !m.series
  if (perEvent) lanes = events.map((e, i) => `${i}`)
  const showLabels = o.labels && events.length <= 40
  const data = events.map((e, i) => ({
    value: [perEvent ? i : lanes.indexOf(e.lane), e.start.getTime(), (e.end || e.start).getTime(), e.label],
    itemStyle: { color: perEvent ? cat(0) : colorOf(e.lane) },
    _filter: { [m.label]: e.raw[m.label], [m.date]: e.raw[m.date] },
  }))
  const fmtDate = (t) => new Date(t).toISOString().slice(0, 10)
  return {
    kind: 'echarts',
    height: perEvent ? Math.max(220, lanes.length * 34 + 70) : Math.max(240, lanes.length * 70 + 80),
    option: {
      ...base(o, { width }),
      tooltip: {
        ...base(o).tooltip,
        trigger: 'item',
        formatter: (p) => {
          const [, s, e, label] = p.value
          return `<strong>${label}</strong><br/>${fmtDate(s)}${e !== s ? ` to ${fmtDate(e)}` : ''}`
        },
      },
      xAxis: { type: 'time', axisLabel: { color: INK.secondary, hideOverlap: true }, splitLine: { lineStyle: { color: INK.grid } }, axisLine: { lineStyle: { color: INK.axis } } },
      yAxis: { type: 'category', data: lanes, inverse: true, axisTick: { show: false }, axisLine: { show: false }, axisLabel: { color: INK.primary, show: !perEvent } },
      grid: { left: 8, right: perEvent ? 160 : 24, top: 16, bottom: 30, containLabel: true },
      dataZoom: [{ type: 'inside', filterMode: 'weakFilter' }],
      series: [
        {
          type: 'custom',
          encode: { x: [1, 2], y: 0 },
          data,
          renderItem: (params, api) => {
            const lane = api.value(0)
            const start = api.coord([api.value(1), lane])
            const end = api.coord([api.value(2), lane])
            const h = Math.min(22, api.size([0, 1])[1] * (perEvent ? 0.6 : 0.38))
            const color = api.visual('color')
            const label = showLabels
              ? { type: 'text', style: { text: api.value(3), x: Math.max(start[0], end[0]) + 10, y: start[1], verticalAlign: 'middle', fill: INK.primary, font: `12px ${FONT}` } }
              : null
            const mark =
              end[0] - start[0] > 6
                ? { type: 'rect', shape: { x: start[0], y: start[1] - h / 2, width: end[0] - start[0], height: h, r: 4 }, style: { fill: color } }
                : { type: 'circle', shape: { cx: start[0], cy: start[1], r: 7 }, style: { fill: color, stroke: '#fff', lineWidth: 2 } }
            return { type: 'group', children: label ? [mark, label] : [mark] }
          },
        },
      ],
    },
  }
}

function calendar({ rows, m, o, width }) {
  const groups = groupBy(rows, [m.category], m.value, m.agg)
  const points = groups
    .map((g) => ({ d: toDate(g.keys[0]), v: g.value, k: g.keys[0] }))
    .filter((p) => p.d)
  if (!points.length) throw new Error('No dates could be read from the day column.')
  const years = [...new Set(points.map((p) => p.d.getUTCFullYear()))].sort().slice(-3)
  const values = points.map((p) => p.v).filter((v) => v !== null)
  const series = years.map((y, i) => ({
    type: 'heatmap',
    coordinateSystem: 'calendar',
    calendarIndex: i,
    data: points
      .filter((p) => p.d.getUTCFullYear() === y)
      .map((p) => ({ value: [p.d.toISOString().slice(0, 10), p.v], _filter: filterFor(m, { category: p.k }) })),
  }))
  const common = {
    itemStyle: { borderColor: '#fff', borderWidth: 2, color: '#f2f5fb' },
    splitLine: { show: false },
    yearLabel: { color: INK.secondary },
    monthLabel: { color: INK.secondary },
    dayLabel: { color: INK.secondary, firstDay: 1 },
  }
  const notes = years.length < new Set(points.map((p) => p.d.getUTCFullYear())).size ? ['Showing the three most recent years.'] : []
  const tooltip = { ...base(o).tooltip, trigger: 'item', formatter: (p) => `<strong>${p.value[0]}</strong><br/>${fmt(o)(p.value[1])}` }

  // A year laid out sideways needs about 54 columns; on a phone that makes
  // cells too small to tap, so phones get the weeks running down the page.
  if (width < 640) {
    const colW = (width - 30) / years.length
    const cellW = Math.max(12, Math.min(30, (colW - 46) / 7))
    const cellH = Math.max(10, Math.min(14, cellW))
    return {
      kind: 'echarts',
      height: 53 * cellH + 130,
      notes,
      option: {
        ...base(o, { width }),
        tooltip,
        visualMap: visualMapFor(o, values, { orient: 'horizontal', left: 'center', bottom: 0, itemHeight: Math.min(200, width - 120) }),
        calendar: years.map((y, i) => ({
          ...common,
          orient: 'vertical',
          range: String(y),
          top: 50,
          left: 40 + i * colW,
          cellSize: [cellW, cellH],
          yearLabel: { color: INK.secondary, position: 'top', margin: 30 },
          monthLabel: { color: INK.secondary, fontSize: 10, margin: 4 },
          dayLabel: { color: INK.secondary, firstDay: 1, nameMap: ['S', 'M', 'T', 'W', 'T', 'F', 'S'], fontSize: 10 },
        })),
        series,
      },
    }
  }

  const cell = Math.max(10, Math.min(18, (width - 80) / 54))
  return {
    kind: 'echarts',
    height: years.length * (cell * 7 + 50) + 70,
    notes,
    option: {
      ...base(o, { width }),
      tooltip,
      visualMap: visualMapFor(o, values, { orient: 'horizontal', left: 'center', bottom: 0 }),
      calendar: years.map((y, i) => ({
        ...common,
        range: String(y),
        top: 30 + i * (cell * 7 + 50),
        left: 50,
        right: 20,
        cellSize: ['auto', cell],
      })),
      series,
    },
  }
}

// ---------------------------------------------------------------------------
// Part to whole

function pie({ rows, m, o, width }, variant) {
  let groups = sortGroups(groupBy(rows, [m.category], m.value, m.agg), 'desc').filter((g) => (g.value || 0) > 0)
  const all = groups
  let other = null
  if (groups.length > 8) {
    const rest = groups.slice(7)
    groups = groups.slice(0, 7)
    other = { keys: ['Other'], value: rest.reduce((a, g) => a + (g.value || 0), 0) }
  }
  const colorOf = colorAssigner(firstSeen(rows, m.category).filter((k) => groups.some((g) => g.keys[0] === k)))
  const total = all.reduce((a, g) => a + (g.value || 0), 0)
  const data = [...groups, ...(other ? [other] : [])].map((g) => ({
    name: g.keys[0],
    value: g.value,
    itemStyle: { color: g.keys[0] === 'Other' && other ? OTHER : colorOf(g.keys[0]) },
    _filter: g.keys[0] === 'Other' && other ? undefined : filterFor(m, { category: g.keys[0] }),
  }))
  const narrow = width < 560
  return {
    kind: 'echarts',
    notes: other ? [`${all.length - 7} smaller slices are combined as "Other".`] : [],
    option: {
      ...base(o, { legend: true, width }),
      tooltip: { ...base(o).tooltip, trigger: 'item', formatter: (p) => `${p.marker}<strong>${p.name}</strong><br/>${fmt(o)(p.value)} (${p.percent}%)` },
      title:
        variant === 'donut'
          ? { text: fmt(o)(total), subtext: 'Total', left: 'center', top: narrow ? '36%' : '38%', textStyle: { fontFamily: FONT, fontSize: 26, fontWeight: 700, color: INK.primary }, subtextStyle: { color: INK.secondary, fontSize: 13 } }
          : undefined,
      series: [
        {
          type: 'pie',
          radius: variant === 'donut' ? ['48%', '72%'] : variant === 'rose' ? ['12%', '74%'] : [0, '72%'],
          center: ['50%', '45%'],
          roseType: variant === 'rose' ? 'area' : undefined,
          itemStyle: { borderColor: '#fff', borderWidth: 2, borderRadius: variant === 'rose' ? 4 : 2 },
          label: { show: Boolean(o.labels) && !narrow, color: INK.primary, formatter: (p) => `${p.name}\n${p.percent}%`, fontSize: 12 },
          labelLine: { lineStyle: { color: INK.axis } },
          emphasis: { scaleSize: 6 },
          data,
        },
      ],
    },
  }
}

function hierarchy({ rows, m, o, width }, variant) {
  const levels = [m.category, m.series, m.detail].filter(Boolean)
  const root = new Map()
  for (const r of rows) {
    let node = root
    levels.forEach((lvl, i) => {
      const k = keyOf(r[lvl])
      if (!node.has(k)) node.set(k, { children: new Map(), values: [], filter: {} })
      const n = node.get(k)
      n.values.push(m.agg === 'count' ? 1 : r[m.value])
      n.filter = { ...n.filter, [lvl]: r[lvl] }
      if (i < levels.length - 1) node = n.children
    })
  }
  const toData = (map, depth) =>
    [...map.entries()]
      .map(([name, n]) => {
        const children = n.children.size ? toData(n.children, depth + 1) : undefined
        return { name, value: children ? children.reduce((a, c) => a + (c.value || 0), 0) : aggregate(n.values, m.agg) || 0, children, _filter: n.filter }
      })
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value)
  let data = toData(root, 0)
  const top = data.length
  if (data.length > 8) {
    const rest = data.slice(7)
    data = [...data.slice(0, 7), { name: 'Other', value: rest.reduce((a, d) => a + d.value, 0), children: rest }]
  }
  data.forEach((d, i) => {
    d.itemStyle = { color: d.name === 'Other' && i === 7 ? OTHER : cat(i) }
  })
  const formatter = (p) => `<strong>${(p.treePathInfo || []).slice(1).map((t) => t.name).join(' / ') || p.name}</strong><br/>${fmt(o)(p.value)}`
  if (variant === 'treemap') {
    return {
      kind: 'echarts',
      notes: [
        ...(top > 8 ? [`${top - 7} smaller groups are combined as "Other". Click it to look inside.`] : []),
        ...(width < 560 && levels.length > 1 ? ['Tap a box to look inside it.'] : []),
      ],
      option: {
        ...base(o, { width }),
        tooltip: { ...base(o).tooltip, formatter },
        series: [
          {
            type: 'treemap',
            name: 'All',
            data,
            // Phones show one level at a time; tapping a box opens the next.
            leafDepth: width < 560 && levels.length > 1 ? 1 : undefined,
            roam: false,
            nodeClick: 'zoomToNode',
            top: 8,
            left: 0,
            right: 0,
            bottom: 36,
            breadcrumb: { bottom: 4, itemStyle: { color: INK.primary, textStyle: { color: '#fff', fontFamily: FONT } } },
            label: { show: true, formatter: (p) => `${p.name}\n${fmt(o)(p.value)}`, fontFamily: FONT, fontSize: 13, lineHeight: 18 },
            upperLabel: { show: levels.length > 1, height: 24, color: '#fff', fontFamily: FONT },
            itemStyle: { borderColor: '#fff', borderWidth: 2, gapWidth: 2 },
            levels: [
              { itemStyle: { borderWidth: 0, gapWidth: 3 } },
              { itemStyle: { gapWidth: 2 }, colorAlpha: [0.55, 0.95] },
              { itemStyle: { gapWidth: 1 }, colorAlpha: [0.45, 0.8] },
            ],
          },
        ],
      },
    }
  }
  return {
    kind: 'echarts',
    notes: top > 8 ? [`${top - 7} smaller groups are combined as "Other". Click it to look inside.`] : [],
    option: {
      ...base(o, { width }),
      tooltip: { ...base(o).tooltip, formatter },
      series: [
        {
          type: 'sunburst',
          data,
          radius: [width < 560 ? 30 : 50, '92%'],
          center: ['50%', '50%'],
          nodeClick: 'rootToNode',
          sort: null,
          itemStyle: { borderColor: '#fff', borderWidth: 2 },
          label: { show: Boolean(o.labels), rotate: 'radial', color: '#fff', fontFamily: FONT, fontSize: width < 560 ? 10 : 12, minAngle: width < 560 ? 14 : 8 },
          emphasis: { focus: 'ancestor' },
          // On phones only the inner ring is labelled; tap for the rest.
          levels: [
            {},
            { r0: '15%' },
            { itemStyle: { opacity: 0.85 }, ...(width < 560 ? { label: { show: false } } : {}) },
            { itemStyle: { opacity: 0.7 }, ...(width < 560 ? { label: { show: false } } : {}) },
          ],
        },
      ],
    },
  }
}

function funnel({ rows, m, o, width }) {
  const groups = sortGroups(groupBy(rows, [m.category], m.value, m.agg), 'desc')
  const steps = ramp('blue').slice(2).reverse()
  const max = groups[0]?.value || 1
  return {
    kind: 'echarts',
    option: {
      ...base(o, { width }),
      tooltip: { ...base(o).tooltip, trigger: 'item', formatter: (p) => `<strong>${p.name}</strong><br/>${fmt(o)(p.value)} (${Math.round((p.value / max) * 100)}% of the first stage)` },
      series: [
        {
          type: 'funnel',
          left: '8%',
          right: '8%',
          top: 12,
          bottom: 12,
          sort: 'descending',
          gap: 3,
          minSize: '8%',
          label: { show: true, position: width < 560 ? 'inside' : 'right', color: width < 560 ? '#fff' : INK.primary, formatter: (p) => (o.labels ? `${p.name}  ${fmt(o)(p.value)}` : p.name) },
          labelLine: { lineStyle: { color: INK.axis } },
          itemStyle: { borderColor: '#fff', borderWidth: 1 },
          data: groups.map((g, i) => ({
            name: g.keys[0],
            value: g.value,
            itemStyle: { color: steps[Math.min(i, steps.length - 1)] },
            _filter: filterFor(m, { category: g.keys[0] }),
          })),
        },
      ],
    },
  }
}

// ---------------------------------------------------------------------------
// Distribution

function histogram({ rows, m, o, width }) {
  const nums = rows.map((r) => toNumber(r[m.value])).filter((n) => n !== null)
  if (nums.length < 2) throw new Error('A histogram needs at least two numbers.')
  const min = Math.min(...nums)
  const max = Math.max(...nums)
  const bins = o.bins > 0 ? o.bins : Math.min(40, Math.ceil(Math.log2(nums.length) + 1))
  const step = (max - min) / bins || 1
  const counts = new Array(bins).fill(0)
  for (const n of nums) counts[Math.min(bins - 1, Math.floor((n - min) / step))] += 1
  const labels = counts.map((_, i) => `${formatNumber(min + i * step)} to ${formatNumber(min + (i + 1) * step)}`)
  return {
    kind: 'echarts',
    option: {
      ...base(o, { width }),
      tooltip: { ...base(o).tooltip, trigger: 'axis', axisPointer: { type: 'shadow' }, valueFormatter: (v) => `${v} rows` },
      // Phones show only where each bin starts; the tooltip gives the full range.
      xAxis: categoryAxis(labels, width, {
        name: m.value,
        nameLocation: 'middle',
        nameGap: 32,
        nameTextStyle: { color: INK.secondary },
        ...(width < 640 ? { axisLabel: { color: INK.secondary, hideOverlap: true, rotate: 0, formatter: (v) => v.split(' to ')[0] } } : {}),
      }),
      yAxis: valueAxis(o, { name: 'Rows', nameTextStyle: { color: INK.secondary } }),
      series: [
        {
          type: 'bar',
          name: 'Rows',
          barCategoryGap: '4%',
          data: counts.map((c, i) => ({
            value: c,
            _range: [min + i * step, min + (i + 1) * step, m.value],
          })),
          itemStyle: { color: cat(0), borderRadius: [3, 3, 0, 0] },
          label: labelStyle({ ...o, labels: o.labels && bins <= 20 && roomFor(width, bins, 24) }, { position: 'top', formatter: (p) => (p.value ? p.value : '') }),
        },
      ],
    },
  }
}

function boxplot({ rows, m, o, width }) {
  const groups = m.category ? firstSeen(rows, m.category) : [m.value]
  const boxes = []
  const outliers = []
  groups.forEach((g, gi) => {
    const nums = rows
      .filter((r) => !m.category || keyOf(r[m.category]) === g)
      .map((r) => toNumber(r[m.value]))
      .filter((n) => n !== null)
    if (!nums.length) {
      boxes.push([])
      return
    }
    const [lo, q1, med, q3, hi] = quantiles(nums)
    const iqr = q3 - q1
    const fenceLo = q1 - 1.5 * iqr
    const fenceHi = q3 + 1.5 * iqr
    const inside = nums.filter((n) => n >= fenceLo && n <= fenceHi)
    boxes.push({ value: [Math.min(...inside, q1) ?? lo, q1, med, q3, Math.max(...inside, q3) ?? hi], _filter: filterFor(m, { category: g }) })
    nums.filter((n) => n < fenceLo || n > fenceHi).forEach((n) => outliers.push([gi, n]))
  })
  return {
    kind: 'echarts',
    option: {
      ...base(o, { width }),
      tooltip: {
        ...base(o).tooltip,
        trigger: 'item',
        formatter: (p) =>
          p.seriesType === 'boxplot'
            ? `<strong>${p.name}</strong><br/>Highest (within range): ${fmt(o)(p.value[5])}<br/>Upper quartile: ${fmt(o)(p.value[4])}<br/>Median: ${fmt(o)(p.value[3])}<br/>Lower quartile: ${fmt(o)(p.value[2])}<br/>Lowest (within range): ${fmt(o)(p.value[1])}`
            : `Outlier: ${fmt(o)(p.value[1])}`,
      },
      xAxis: categoryAxis(groups, width),
      yAxis: valueAxis(o, { scale: true }),
      series: [
        { type: 'boxplot', name: m.value, data: boxes, itemStyle: { color: '#cce3fd', borderColor: cat(0), borderWidth: 2 }, boxWidth: [12, 48] },
        { type: 'scatter', name: 'Outliers', data: outliers, symbolSize: 8, itemStyle: { color: cat(1), borderColor: '#fff', borderWidth: 1 } },
      ],
    },
  }
}

function linearFit(points) {
  const n = points.length
  if (n < 2) return null
  const sx = points.reduce((a, p) => a + p[0], 0)
  const sy = points.reduce((a, p) => a + p[1], 0)
  const sxx = points.reduce((a, p) => a + p[0] * p[0], 0)
  const sxy = points.reduce((a, p) => a + p[0] * p[1], 0)
  const denom = n * sxx - sx * sx
  if (!denom) return null
  const slope = (n * sxy - sx * sy) / denom
  const intercept = (sy - slope * sx) / n
  const meanY = sy / n
  const ssTot = points.reduce((a, p) => a + (p[1] - meanY) ** 2, 0)
  const ssRes = points.reduce((a, p) => a + (p[1] - (slope * p[0] + intercept)) ** 2, 0)
  return { slope, intercept, r2: ssTot ? 1 - ssRes / ssTot : 1 }
}

function scatter({ rows, m, o, width }, bubble) {
  const colorKeys = m.color ? firstSeen(rows, m.color) : ['All']
  // Scatter marks overlap, so only three colours stay distinct; fold the rest.
  const kept = colorKeys.slice(0, colorKeys.length > 3 ? 2 : 3)
  const names = colorKeys.length > 3 ? [...kept, 'Other'] : kept
  const sizes = bubble ? rows.map((r) => toNumber(r[m.size])).filter((n) => n !== null) : []
  const maxSize = Math.max(1, ...sizes)
  // Biggest bubble shrinks with screen width and with how many points share it.
  const bubbleMax = Math.max(14, Math.min(width < 560 ? 34 : 56, Math.sqrt((width * width * 0.5) / Math.max(1, sizes.length)) * 0.9))
  const symbols = ['circle', 'rect', 'triangle', 'diamond']
  const allPoints = []
  const series = names.map((n, i) => {
    const data = rows
      .filter((r) => {
        if (!m.color) return true
        const k = keyOf(r[m.color])
        return n === 'Other' ? !kept.includes(k) : k === n
      })
      .map((r) => {
        const x = toNumber(r[m.x])
        const y = toNumber(r[m.y])
        if (x === null || y === null) return null
        allPoints.push([x, y])
        const s = bubble ? toNumber(r[m.size]) || 0 : 0
        return {
          value: [x, y, s],
          name: m.label ? keyOf(r[m.label]) : '',
          _filter: { [m.x]: r[m.x], [m.y]: r[m.y], ...(m.label ? { [m.label]: r[m.label] } : {}) },
        }
      })
      .filter(Boolean)
    const color = n === 'Other' ? OTHER : cat(i)
    return {
      type: 'scatter',
      name: n,
      data,
      symbol: symbols[i],
      symbolSize: bubble ? (v) => 6 + Math.sqrt(Math.abs(v[2]) / maxSize) * bubbleMax : width < 560 ? 8 : 10,
      itemStyle: { color, opacity: bubble ? 0.78 : 0.9, borderColor: '#fff', borderWidth: bubble ? 1.5 : 1 },
      emphasis: { focus: 'series', itemStyle: { opacity: 1 } },
      label: { show: Boolean(bubble && o.labels && m.label), formatter: (p) => p.name, position: 'top', color: INK.primary, fontSize: 11 },
      labelLayout: { hideOverlap: true },
    }
  })
  const notes = colorKeys.length > 3 ? [`Points beyond the first two groups are shown as "Other" so colours stay easy to tell apart.`] : []
  if (o.trend) {
    const fit = linearFit(allPoints)
    if (fit) {
      const xs = allPoints.map((p) => p[0])
      const x0 = Math.min(...xs)
      const x1 = Math.max(...xs)
      series.push({
        type: 'line',
        name: 'Trend line',
        data: [[x0, fit.slope * x0 + fit.intercept], [x1, fit.slope * x1 + fit.intercept]],
        showSymbol: false,
        lineStyle: { color: INK.primary, width: 2, type: 'dashed' },
        tooltip: { show: false },
        silent: true,
      })
      notes.push(`Trend line: y = ${formatNumber(fit.slope, { full: true })} x ${fit.intercept >= 0 ? '+' : ''} ${formatNumber(fit.intercept, { full: true })}, R² = ${fit.r2.toFixed(2)}.`)
    }
  }
  const tip = (p) => {
    if (p.seriesName === 'Trend line') return ''
    const [x, y, s] = p.value
    return `${p.name ? `<strong>${p.name}</strong><br/>` : ''}${m.x}: ${fmt(o)(x)}<br/>${m.y}: ${fmt(o)(y)}${bubble ? `<br/>${m.size}: ${fmt(o)(s)}` : ''}${m.color ? `<br/>${m.color}: ${p.seriesName}` : ''}`
  }
  return {
    kind: 'echarts',
    notes,
    option: {
      ...base(o, { legend: names.length > 1, width }),
      grid: { ...base(o, { legend: names.length > 1, width }).grid, bottom: (names.length > 1 ? 44 : 12) + (o.zoom ? 40 : 0) },
      tooltip: { ...base(o).tooltip, trigger: 'item', formatter: tip },
      xAxis: valueAxis(o, { scale: true, name: m.x, nameLocation: 'middle', nameGap: 30, nameTextStyle: { color: INK.secondary }, splitLine: { lineStyle: { color: INK.grid } } }),
      yAxis: valueAxis(o, { scale: true, name: m.y, nameTextStyle: { color: INK.secondary, align: 'left' } }),
      dataZoom: o.zoom ? [{ type: 'inside', xAxisIndex: 0 }, { type: 'inside', yAxisIndex: 0 }, { type: 'slider', height: 22, bottom: names.length > 1 ? 36 : 6 }] : undefined,
      series,
    },
  }
}

function visualMapFor(o, values, extra = {}) {
  const nums = values.filter((v) => v !== null && v !== undefined)
  let min = Math.min(...nums)
  let max = Math.max(...nums)
  if (!Number.isFinite(min)) {
    min = 0
    max = 1
  }
  if (DIVERGING.has(o.palette)) {
    const abs = Math.max(Math.abs(min), Math.abs(max))
    min = -abs
    max = abs
  }
  return {
    type: 'continuous',
    min,
    max: max === min ? min + 1 : max,
    calculable: true,
    inRange: { color: ramp(o.palette, o.reverse) },
    itemWidth: 12,
    itemHeight: 140,
    textStyle: { color: INK.secondary },
    formatter: (v) => fmt(o)(v),
    ...extra,
  }
}

function heatmap({ rows, m, o, width }) {
  const xs = firstSeen(rows, m.category)
  const ys = firstSeen(rows, m.series)
  const cells = groupBy(rows, [m.category, m.series], m.value, m.agg)
  const data = cells.map((c) => ({ value: [xs.indexOf(c.keys[0]), ys.indexOf(c.keys[1]), c.value], _filter: filterFor(m, { category: c.keys[0], series: c.keys[1] }) }))
  return {
    kind: 'echarts',
    height: Math.max(280, ys.length * 34 + 130),
    option: {
      ...base(o, { width }),
      grid: { left: 8, right: 16, top: 10, bottom: 70, containLabel: true },
      tooltip: { ...base(o).tooltip, trigger: 'item', formatter: (p) => `<strong>${xs[p.value[0]]}, ${ys[p.value[1]]}</strong><br/>${fmt(o)(p.value[2])}` },
      xAxis: { ...categoryAxis(xs, width), splitArea: { show: false } },
      yAxis: { type: 'category', data: ys, axisTick: { show: false }, axisLine: { show: false }, axisLabel: { color: INK.secondary } },
      visualMap: visualMapFor(o, cells.map((c) => c.value), { orient: 'horizontal', left: 'center', bottom: 0, itemHeight: Math.min(200, width - 120) }),
      series: [
        {
          type: 'heatmap',
          data,
          itemStyle: { borderColor: '#fff', borderWidth: 2, borderRadius: 3 },
          label: { show: Boolean(o.labels) && xs.length * ys.length <= 150 && roomFor(width - 30, xs.length, 40), formatter: (p) => fmt(o)(p.value[2]), fontSize: 11, color: INK.primary, textBorderColor: '#fff', textBorderWidth: 2 },
          emphasis: { itemStyle: { borderColor: INK.primary, borderWidth: 2 } },
        },
      ],
    },
  }
}

function parallel({ rows, m, o, width }) {
  const dims = m.dimensions || []
  const colorKeys = m.color ? firstSeen(rows, m.color) : ['All']
  const kept = colorKeys.slice(0, colorKeys.length > 3 ? 2 : 3)
  const names = colorKeys.length > 3 ? [...kept, 'Other'] : kept
  return {
    kind: 'echarts',
    option: {
      ...base(o, { legend: names.length > 1, width }),
      tooltip: { ...base(o).tooltip, trigger: 'item', formatter: (p) => dims.map((d, i) => `${d}: ${fmt(o)(p.value[i])}`).join('<br/>') },
      parallel: { left: 40, right: 60, top: 40, bottom: names.length > 1 ? 60 : 30 },
      parallelAxis: dims.map((d, i) => ({ dim: i, name: d, nameTextStyle: { color: INK.primary, fontSize: 12 }, axisLabel: { color: INK.secondary, formatter: fmt(o) }, axisLine: { lineStyle: { color: INK.axis } } })),
      series: names.map((n, i) => ({
        type: 'parallel',
        name: n,
        lineStyle: { color: n === 'Other' ? OTHER : cat(i), width: 1.5, opacity: 0.55 },
        emphasis: { lineStyle: { width: 3, opacity: 1 } },
        data: rows
          .filter((r) => !m.color || (n === 'Other' ? !kept.includes(keyOf(r[m.color])) : keyOf(r[m.color]) === n))
          .map((r) => dims.map((d) => toNumber(r[d]))),
      })),
    },
  }
}

// ---------------------------------------------------------------------------
// Flow

function sankey({ rows, m, o, width }) {
  const links = groupBy(rows, [m.source, m.target], m.value, m.agg).filter((l) => l.value > 0)
  const sources = new Set(links.map((l) => l.keys[0]))
  // A name that is both a source and a target gets a marker on the target
  // side, so two column flows never form a loop.
  const targetName = (t) => (sources.has(t) ? `${t}​` : t)
  const nodeNames = [...new Set([...links.map((l) => l.keys[0]), ...links.map((l) => targetName(l.keys[1]))])]
  const sourceKeys = [...sources]
  const colorOf = colorAssigner(sourceKeys)
  return {
    kind: 'echarts',
    height: Math.max(320, Math.min(900, nodeNames.length * 22)),
    option: {
      ...base(o, { width }),
      tooltip: {
        ...base(o).tooltip,
        trigger: 'item',
        formatter: (p) => (p.dataType === 'edge' ? `${p.data.source} to ${p.data.target.replace('​', '')}<br/><strong>${fmt(o)(p.value)}</strong>` : `<strong>${p.name.replace('​', '')}</strong><br/>${fmt(o)(p.value)}`),
      },
      series: [
        {
          type: 'sankey',
          left: 8,
          right: width < 560 ? 80 : 140,
          top: 12,
          bottom: 12,
          nodeGap: 10,
          nodeWidth: 14,
          draggable: true,
          emphasis: { focus: 'adjacency' },
          label: { color: INK.primary, fontFamily: FONT, fontSize: 12, formatter: (p) => p.name.replace('​', '') },
          lineStyle: { color: 'source', opacity: 0.35, curveness: 0.5 },
          data: nodeNames.map((n) => ({ name: n, itemStyle: { color: sources.has(n) ? colorOf(n) : INK.secondary } })),
          links: links.map((l) => ({ source: l.keys[0], target: targetName(l.keys[1]), value: l.value, _filter: filterFor(m, { source: l.keys[0], target: l.keys[1] }) })),
        },
      ],
    },
  }
}

function network({ rows, m, o, width }) {
  const edges = new Map()
  const degree = new Map()
  for (const r of rows) {
    const s = keyOf(r[m.source])
    const t = keyOf(r[m.target])
    if (s === '(blank)' || t === '(blank)') continue
    const k = s < t ? `${s}\u0000${t}` : `${t}\u0000${s}`
    const w = m.value ? toNumber(r[m.value]) || 1 : 1
    edges.set(k, (edges.get(k) || 0) + w)
    degree.set(s, (degree.get(s) || 0) + 1)
    degree.set(t, (degree.get(t) || 0) + 1)
  }
  const nodes = [...degree.entries()]
  const maxDeg = Math.max(1, ...nodes.map((n) => n[1]))
  const maxW = Math.max(1, ...edges.values())
  const labelCut = nodes.length > 40 ? [...nodes].sort((a, b) => b[1] - a[1])[Math.min(15, nodes.length - 1)][1] : 0
  const circular = o.layout === 'circular'
  return {
    kind: 'echarts',
    height: width < 560 ? 420 : 560,
    notes: [`${nodes.length} nodes and ${edges.size} links. Drag nodes to rearrange, scroll or pinch to zoom, hover to see connections.`],
    option: {
      ...base(o, { width }),
      tooltip: {
        ...base(o).tooltip,
        trigger: 'item',
        formatter: (p) => (p.dataType === 'edge' ? `${p.data.source} and ${p.data.target}${m.value ? `<br/>${fmt(o)(p.data.value)}` : ''}` : `<strong>${p.name}</strong><br/>${p.data.degree} links`),
      },
      series: [
        {
          type: 'graph',
          layout: circular ? 'circular' : 'force',
          circular: { rotateLabel: true },
          roam: true,
          draggable: true,
          // Narrow screens get a gentler push so small networks stay in view.
          force: {
            repulsion: Math.max(40, (2400 / Math.sqrt(nodes.length)) * Math.min(1, width / 800)),
            edgeLength: width < 560 ? [20, 70] : [30, 120],
            gravity: nodes.length < 20 ? 0.25 : 0.08,
          },
          emphasis: { focus: 'adjacency', lineStyle: { width: 3 } },
          label: { show: Boolean(o.labels), position: 'right', color: INK.primary, fontSize: 11 },
          labelLayout: { hideOverlap: true },
          lineStyle: { color: '#b8c2d4', opacity: 0.8, curveness: circular ? 0.25 : 0.05 },
          data: nodes.map(([name, d]) => ({
            name,
            degree: d,
            symbolSize: 8 + Math.sqrt(d / maxDeg) * 26,
            itemStyle: { color: d >= maxDeg * 0.5 ? cat(1) : cat(0), borderColor: '#fff', borderWidth: 1.5 },
            label: { show: Boolean(o.labels) && d >= labelCut },
            _filter: { [m.source]: name },
          })),
          links: [...edges.entries()].map(([k, w]) => {
            const [s, t] = k.split('\u0000')
            return { source: s, target: t, value: w, lineStyle: { width: 1 + (w / maxW) * 4 } }
          }),
        },
      ],
    },
  }
}

// ---------------------------------------------------------------------------
// Maps

function geoBase(o, geo, extra = {}) {
  return {
    map: geo.key,
    roam: true,
    nameProperty: o.mapBase === 'custom' ? o.geoNameField || 'name' : 'name',
    scaleLimit: { min: 0.8, max: 20 },
    itemStyle: { areaColor: '#eef1f6', borderColor: '#ffffff', borderWidth: 0.8 },
    emphasis: { itemStyle: { areaColor: '#dbe3f0' }, label: { show: false } },
    select: { disabled: true },
    ...extra,
  }
}

function requireGeo(geo) {
  if (!geo) throw new Error('Loading the map…')
}

function choropleth({ rows, m, o, width, geo }) {
  requireGeo(geo)
  const resolve = nameResolver(geo.json, o.mapBase === 'custom' ? o.geoNameField || 'name' : 'name')
  const groups = groupBy(rows, [m.region], m.value, m.agg)
  const unmatched = []
  const merged = new Map()
  for (const g of groups) {
    const name = resolve(g.keys[0])
    if (!name) {
      unmatched.push(g.keys[0])
      continue
    }
    merged.set(name, { value: (merged.get(name)?.value || 0) + (g.value || 0), original: g.keys[0] })
  }
  const data = [...merged.entries()].map(([name, d]) => ({ name, value: d.value, _filter: filterFor(m, { region: d.original }) }))
  return {
    kind: 'echarts',
    height: width < 560 ? 420 : 560,
    notes: unmatched.length
      ? [`${unmatched.length} value${unmatched.length > 1 ? 's' : ''} not recognised on this map: ${unmatched.slice(0, 6).join(', ')}${unmatched.length > 6 ? ', …' : ''}.`]
      : [],
    option: {
      ...base(o, { width }),
      tooltip: { ...base(o).tooltip, trigger: 'item', formatter: (p) => `<strong>${p.name}</strong><br/>${p.value === undefined || Number.isNaN(p.value) ? 'No data' : `${measureLabel(m)}: ${fmt(o)(p.value)}`}` },
      // Phones get the colour key along the bottom, clear of the map.
      visualMap: visualMapFor(
        o,
        data.map((d) => d.value),
        width < 560 ? { orient: 'horizontal', left: 'center', bottom: 0, itemHeight: Math.min(220, width - 120) } : { left: 8, bottom: 8 },
      ),
      series: [
        {
          type: 'map',
          ...geoBase(o, geo, width < 560 ? { top: 8, bottom: 56 } : {}),
          data,
          label: { show: Boolean(o.labels) && data.length <= 30, formatter: (p) => (p.value === undefined || Number.isNaN(p.value) ? '' : `${p.name}\n${fmt(o)(p.value)}`), fontSize: 10, color: INK.primary, textBorderColor: '#fff', textBorderWidth: 2 },
          labelLayout: { hideOverlap: true },
        },
      ],
    },
  }
}

function pointmap({ rows, m, o, width, geo }) {
  requireGeo(geo)
  const colorKeys = m.color ? firstSeen(rows, m.color) : ['Places']
  const kept = colorKeys.slice(0, colorKeys.length > 3 ? 2 : 3)
  const names = colorKeys.length > 3 ? [...kept, 'Other'] : kept
  const sizes = m.size ? rows.map((r) => toNumber(r[m.size])).filter((n) => n !== null) : []
  const maxSize = Math.max(1, ...sizes.map(Math.abs))
  let skipped = 0
  const series = names.map((n, i) => ({
    type: 'scatter',
    coordinateSystem: 'geo',
    name: n,
    symbolSize: m.size ? (v) => 6 + Math.sqrt(Math.abs(v[2]) / maxSize) * 34 : 10,
    itemStyle: { color: n === 'Other' ? OTHER : cat(i), borderColor: '#fff', borderWidth: 1.5, opacity: m.size ? 0.8 : 0.95 },
    emphasis: { focus: 'series', scale: 1.3 },
    label: { show: Boolean(o.labels && m.label), position: 'right', formatter: (p) => p.name, fontSize: 11, color: INK.primary, textBorderColor: '#fff', textBorderWidth: 2 },
    labelLayout: { hideOverlap: true },
    data: rows
      .filter((r) => !m.color || (n === 'Other' ? !kept.includes(keyOf(r[m.color])) : keyOf(r[m.color]) === n))
      .map((r) => {
        const lat = toNumber(r[m.lat])
        const lon = toNumber(r[m.lon])
        if (lat === null || lon === null || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
          skipped += 1
          return null
        }
        return { name: m.label ? keyOf(r[m.label]) : '', value: [lon, lat, m.size ? toNumber(r[m.size]) || 0 : 0], _filter: { [m.lat]: r[m.lat], [m.lon]: r[m.lon] } }
      })
      .filter(Boolean),
  }))
  return {
    kind: 'echarts',
    height: width < 560 ? 420 : 560,
    notes: skipped ? [`${skipped} row${skipped > 1 ? 's have' : ' has'} no valid latitude and longitude.`] : [],
    option: {
      ...base(o, { legend: names.length > 1, width }),
      tooltip: {
        ...base(o).tooltip,
        trigger: 'item',
        formatter: (p) => `${p.name ? `<strong>${p.name}</strong><br/>` : ''}${p.value[1].toFixed(4)}, ${p.value[0].toFixed(4)}${m.size ? `<br/>${m.size}: ${fmt(o)(p.value[2])}` : ''}${m.color ? `<br/>${m.color}: ${p.seriesName}` : ''}`,
      },
      geo: geoBase(o, geo, { top: 10, bottom: names.length > 1 ? 40 : 10 }),
      series,
    },
  }
}

function flowmap({ rows, m, o, width, geo }) {
  requireGeo(geo)
  const weights = m.size ? rows.map((r) => toNumber(r[m.size]) || 0) : []
  const maxW = Math.max(1, ...weights.map(Math.abs))
  const data = rows
    .map((r) => {
      const a = [toNumber(r[m.lon]), toNumber(r[m.lat])]
      const b = [toNumber(r[m.lon2]), toNumber(r[m.lat2])]
      if ([...a, ...b].some((v) => v === null)) return null
      const w = m.size ? toNumber(r[m.size]) || 0 : 1
      return { coords: [a, b], value: w, name: m.label ? keyOf(r[m.label]) : '', lineStyle: { width: 1 + (Math.abs(w) / maxW) * 6 } }
    })
    .filter(Boolean)
  const ends = data.flatMap((d) => d.coords)
  return {
    kind: 'echarts',
    height: width < 560 ? 420 : 560,
    option: {
      ...base(o, { width }),
      tooltip: { ...base(o).tooltip, trigger: 'item', formatter: (p) => (p.seriesType === 'lines' ? `${p.name ? `<strong>${p.name}</strong><br/>` : ''}${m.size ? fmt(o)(p.value) : ''}` : '') },
      geo: geoBase(o, geo, { top: 10, bottom: 10 }),
      series: [
        { type: 'lines', coordinateSystem: 'geo', data, lineStyle: { color: cat(0), opacity: 0.6, curveness: 0.25 }, emphasis: { lineStyle: { opacity: 1, color: cat(1) } }, symbol: ['none', 'arrow'], symbolSize: 8 },
        { type: 'scatter', coordinateSystem: 'geo', data: ends, symbolSize: 6, itemStyle: { color: INK.primary }, silent: true, tooltip: { show: false } },
      ],
    },
  }
}

function densitymap({ rows, m, o, width, geo }) {
  requireGeo(geo)
  const data = rows
    .map((r) => {
      const lat = toNumber(r[m.lat])
      const lon = toNumber(r[m.lon])
      if (lat === null || lon === null) return null
      return [lon, lat, m.size ? toNumber(r[m.size]) || 0 : 1]
    })
    .filter(Boolean)
  const values = data.map((d) => d[2])
  return {
    kind: 'echarts',
    height: width < 560 ? 420 : 560,
    option: {
      ...base(o, { width }),
      tooltip: { show: false },
      geo: geoBase(o, geo, { top: 10, bottom: 10 }),
      visualMap: { ...visualMapFor(o, values, { left: 8, bottom: 8 }), show: false },
      series: [{ type: 'heatmap', coordinateSystem: 'geo', data, pointSize: 10, blurSize: 18 }],
    },
  }
}

// ---------------------------------------------------------------------------
// Change between two times, and ranks

// The two values of `field` to compare: the earliest and the latest.
function twoKeys(viz, rows, field) {
  let keys = firstSeen(rows, field)
  if (isDateColumn(viz, field)) keys = keys.filter((k) => toDate(k)).sort((a, b) => toDate(a) - toDate(b))
  else if (keys.every((k) => /^-?\d+(\.\d+)?$/.test(k))) keys.sort((a, b) => Number(a) - Number(b))
  if (keys.length < 2) throw new Error(`"${field}" needs at least two different values, such as two years.`)
  const notes = keys.length > 2 ? [`Comparing ${keys[0]} with ${keys[keys.length - 1]}; the ${keys.length - 2} values in between are left out.`] : []
  return { a: keys[0], b: keys[keys.length - 1], notes }
}

function pairs(rows, m, a, b) {
  const items = new Map()
  for (const c of groupBy(rows, [m.category, m.series], m.value, m.agg)) {
    if (c.keys[1] !== a && c.keys[1] !== b) continue
    const it = items.get(c.keys[0]) || { name: c.keys[0], a: null, b: null }
    it[c.keys[1] === a ? 'a' : 'b'] = c.value
    items.set(c.keys[0], it)
  }
  return [...items.values()].filter((it) => it.a !== null && it.a !== undefined && it.b !== null && it.b !== undefined)
}

function dumbbell({ viz, rows, m, o, width }) {
  const { a, b, notes } = twoKeys(viz, rows, m.series)
  let list = pairs(rows, m, a, b)
  if (o.sort === 'desc') list.sort((x, y) => y.b - x.b)
  else if (o.sort === 'asc') list.sort((x, y) => x.b - y.b)
  else if (o.sort === 'alpha') list.sort((x, y) => x.name.localeCompare(y.name, undefined, { numeric: true }))
  const total = list.length
  list = list.slice(0, o.topN || 20).reverse()
  const cats = list.map((it) => it.name)
  const byName = new Map(list.map((it) => [it.name, it]))
  const narrow = width < 560
  const point = (key, color, extra = {}) => ({
    type: 'scatter',
    name: key === 'a' ? a : b,
    data: list.map((it, i) => ({
      value: [it[key], i],
      label: { position: (key === 'b') === it.b >= it.a ? 'right' : 'left' },
      _filter: filterFor(m, { category: it.name, series: key === 'a' ? a : b }),
    })),
    symbolSize: 14,
    itemStyle: { color, borderColor: '#fff', borderWidth: 2 },
    z: 3,
    ...extra,
  })
  return {
    kind: 'echarts',
    height: Math.max(260, cats.length * 32 + 90),
    notes: [...notes, ...(total > cats.length ? [`Showing ${cats.length} of ${total} items.`] : [])],
    option: {
      ...base(o, { legend: true, width }),
      grid: { ...base(o, { legend: true, width }).grid, left: o.labels ? 20 : 8, right: o.labels ? 56 : 28 },
      legend: { ...base(o, { legend: true, width }).legend, data: [a, b] },
      tooltip: {
        ...base(o).tooltip,
        trigger: 'item',
        formatter: (p) => {
          const it = byName.get(cats[p.value[1]])
          if (!it) return ''
          const diff = it.b - it.a
          return `<strong>${it.name}</strong><br/>${a}: ${fmt(o)(it.a)}<br/>${b}: ${fmt(o)(it.b)}<br/>Change: ${diff >= 0 ? '+' : ''}${fmt(o)(diff)}${it.a ? ` (${diff >= 0 ? '+' : ''}${((diff / Math.abs(it.a)) * 100).toFixed(1)}%)` : ''}`
        },
      },
      xAxis: valueAxis(o, { scale: true }),
      yAxis: categoryAxis(cats, width, { axisLabel: { color: INK.secondary, width: narrow ? 90 : 160, overflow: 'truncate' } }),
      series: [
        {
          type: 'custom',
          name: 'Change',
          silent: true,
          tooltip: { show: false },
          z: 1,
          encode: { x: [0, 1], y: 2 },
          data: list.map((it, i) => [it.a, it.b, i]),
          renderItem: (params, api) => {
            const p1 = api.coord([api.value(0), api.value(2)])
            const p2 = api.coord([api.value(1), api.value(2)])
            return { type: 'line', shape: { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1] }, style: { stroke: INK.axis, lineWidth: 3 } }
          },
        },
        point('a', cat(0), { label: labelStyle(o, { distance: 8, color: INK.secondary, formatter: (p) => fmt(o)(p.value[0]) }) }),
        point('b', cat(1), { label: labelStyle(o, { distance: 8, formatter: (p) => fmt(o)(p.value[0]) }) }),
      ],
    },
  }
}

function slope({ viz, rows, m, o, width }) {
  const { a, b, notes } = twoKeys(viz, rows, m.series)
  let list = pairs(rows, m, a, b).sort((x, y) => y.b - x.b)
  const total = list.length
  list = list.slice(0, 12)
  const colorOf = colorAssigner(list.map((it) => it.name))
  const narrow = width < 560
  const series = list.map((it) => {
    const color = colorOf(it.name)
    return {
      type: 'line',
      name: it.name,
      data: [
        { value: it.a, label: { position: 'left', formatter: () => (narrow ? fmt(o)(it.a) : `${it.name}  ${fmt(o)(it.a)}`) }, _filter: filterFor(m, { category: it.name, series: a }) },
        { value: it.b, label: { position: 'right', formatter: () => (narrow ? fmt(o)(it.b) : `${fmt(o)(it.b)}  ${it.name}`) }, _filter: filterFor(m, { category: it.name, series: b }) },
      ],
      symbol: 'circle',
      symbolSize: 9,
      lineStyle: { width: 2.5, color },
      itemStyle: { color, borderColor: '#fff', borderWidth: 2 },
      label: { show: Boolean(o.labels), color: INK.primary, fontSize: 12 },
      labelLayout: { hideOverlap: true },
      emphasis: { focus: 'series' },
    }
  })
  const side = narrow ? 56 : 150
  return {
    kind: 'echarts',
    height: Math.max(340, list.length * 26 + 120),
    notes: [...notes, ...(total > list.length ? [`Showing the ${list.length} largest of ${total} items.`] : [])],
    option: {
      ...base(o, { legend: narrow, width }),
      grid: { left: side, right: side, top: 30, bottom: narrow ? 56 : 24, containLabel: false },
      tooltip: { ...base(o).tooltip, trigger: 'item', formatter: (p) => `<strong>${p.seriesName}</strong><br/>${p.name}: ${fmt(o)(p.value)}` },
      xAxis: { type: 'category', data: [a, b], boundaryGap: false, position: 'top', axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: INK.primary, fontWeight: 600, fontSize: 13 }, splitLine: { show: true, lineStyle: { color: INK.axis } } },
      yAxis: { type: 'value', scale: true, show: false },
      series,
    },
  }
}

function bump({ viz, rows, m, o, width }) {
  const dateAxis = isDateColumn(viz, m.category)
  let xs = firstSeen(rows, m.category)
  if (dateAxis) xs = xs.filter((x) => toDate(x)).sort((p, q) => toDate(p) - toDate(q))
  else if (xs.every((k) => /^-?\d+(\.\d+)?$/.test(k))) xs.sort((p, q) => Number(p) - Number(q))
  const byX = new Map(xs.map((x) => [x, []]))
  for (const c of groupBy(rows, [m.category, m.series], m.value, m.agg)) byX.get(c.keys[0])?.push(c)
  const rank = new Map()
  let n = 1
  for (const x of xs) {
    const list = byX.get(x).sort((p, q) => (q.value ?? -Infinity) - (p.value ?? -Infinity))
    list.forEach((c, i) => {
      if (!rank.has(c.keys[1])) rank.set(c.keys[1], new Map())
      rank.get(c.keys[1]).set(x, { r: i + 1, v: c.value })
      n = Math.max(n, i + 1)
    })
  }
  const last = xs[xs.length - 1]
  const items = [...rank.keys()]
  const shown = items.sort((p, q) => (rank.get(p).get(last)?.r ?? 1e9) - (rank.get(q).get(last)?.r ?? 1e9)).slice(0, 8)
  const colorOf = colorAssigner(shown)
  const narrow = width < 560
  return {
    kind: 'echarts',
    height: Math.max(320, Math.min(n, 12) * 34 + 90),
    notes: items.length > shown.length ? [`Showing the ${shown.length} items ranked highest in ${last}.`] : [],
    option: {
      ...base(o, { legend: narrow, width }),
      grid: { left: 8, right: narrow ? 16 : 120, top: 20, bottom: narrow ? 56 : 16, containLabel: true },
      tooltip: {
        ...base(o).tooltip,
        trigger: 'item',
        formatter: (p) => `<strong>${p.seriesName}</strong><br/>${xs[p.dataIndex]}: rank ${p.value}<br/>${measureLabel(m)}: ${fmt(o)(p.data.raw)}`,
      },
      xAxis: { ...categoryAxis(xs, width), boundaryGap: false },
      yAxis: { type: 'value', inverse: true, min: 1, max: n, interval: 1, axisLabel: { color: INK.secondary, formatter: (v) => `#${v}` }, splitLine: { show: false }, axisLine: { show: false }, axisTick: { show: false } },
      series: shown.map((name) => {
        const color = colorOf(name)
        return {
          type: 'line',
          name,
          smooth: 0.3,
          connectNulls: false,
          data: xs.map((x) => {
            const d = rank.get(name).get(x)
            return d ? { value: d.r, raw: d.v, _filter: filterFor(m, { category: x, series: name }) } : { value: null }
          }),
          symbol: 'circle',
          symbolSize: 12,
          lineStyle: { width: 3, color },
          itemStyle: { color, borderColor: '#fff', borderWidth: 2 },
          label: { show: Boolean(o.labels) && roomFor(width, xs.length, 34), formatter: (p) => p.value, color: '#fff', fontSize: 9, position: 'inside' },
          endLabel: { show: !narrow, formatter: '{a}', color: INK.primary, fontSize: 12, distance: 8 },
          emphasis: { focus: 'series' },
        }
      }),
    },
  }
}

// ---------------------------------------------------------------------------
// Climate and terrain

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function monthIndex(v) {
  const s = String(v ?? '').trim().toLowerCase()
  if (/^\d{1,2}$/.test(s)) {
    const n = Number(s)
    return n >= 1 && n <= 12 ? n - 1 : -1
  }
  const i = MONTHS.indexOf(s.slice(0, 3))
  if (i >= 0 && /^[a-z]/.test(s)) return i
  return -1
}

const RAIN = '#2f7fd8'
const TEMP = '#d1343a'

function climate({ rows, m, o, width }) {
  const rain = new Map(groupBy(rows, [m.category], m.rain, 'mean').map((g) => [g.keys[0], g.value]))
  const temp = new Map(groupBy(rows, [m.category], m.temp, 'mean').map((g) => [g.keys[0], g.value]))
  let xs = [...new Set([...rain.keys(), ...temp.keys()])]
  const months = xs.length > 0 && xs.every((x) => monthIndex(x) >= 0)
  if (months) xs.sort((p, q) => monthIndex(p) - monthIndex(q))
  const labels = months ? xs.map((x) => MONTH_LABELS[monthIndex(x)]) : xs
  const rainVals = xs.map((x) => rain.get(x) ?? null)
  const tempVals = xs.map((x) => temp.get(x) ?? null)
  const known = (list) => list.filter((v) => v !== null && v !== undefined)
  const totalRain = known(rainVals).reduce((p, v) => p + v, 0)
  const temps = known(tempVals)
  const meanTemp = temps.length ? temps.reduce((p, v) => p + v, 0) / temps.length : null
  const narrow = width < 560
  const showLabels = Boolean(o.labels) && roomFor(width, xs.length, 34)
  const axisName = (name) => ({ name, nameLocation: 'end', nameGap: 10, nameTextStyle: { color: INK.secondary, align: 'left', fontSize: 12 } })
  return {
    kind: 'echarts',
    height: narrow ? 460 : 520,
    notes: months && xs.length === 12 && meanTemp !== null ? [`Year total: ${fmt(o)(totalRain)} mm of rain. Average temperature: ${meanTemp.toFixed(1)} °C.`] : [],
    option: {
      ...base(o, { width }),
      axisPointer: { link: [{ xAxisIndex: 'all' }] },
      tooltip: {
        ...base(o).tooltip,
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params) => {
          const i = params[0]?.dataIndex
          if (i === undefined) return ''
          const r = rainVals[i]
          const t = tempVals[i]
          return `<strong>${labels[i]}</strong><br/>Rainfall: ${r === null ? 'no data' : `${fmt(o)(r)} mm`}<br/>Temperature: ${t === null ? 'no data' : `${t.toFixed(1)} °C`}`
        },
      },
      grid: [
        { left: 8, right: narrow ? 12 : 24, top: 34, height: '46%', containLabel: true },
        { left: 8, right: narrow ? 12 : 24, top: '66%', bottom: 12, containLabel: true },
      ],
      xAxis: [
        { ...categoryAxis(labels, width), gridIndex: 0, axisLabel: { show: false } },
        { ...categoryAxis(labels, width), gridIndex: 1 },
      ],
      yAxis: [
        valueAxis(o, { gridIndex: 0, ...axisName('Rainfall (mm)') }),
        valueAxis({ ...o, fullNumbers: true }, { gridIndex: 1, scale: true, ...axisName('Temperature (°C)'), axisLabel: { color: INK.secondary, formatter: (v) => `${v}°` } }),
      ],
      series: [
        {
          type: 'bar',
          name: 'Rainfall',
          xAxisIndex: 0,
          yAxisIndex: 0,
          data: rainVals,
          barMaxWidth: 34,
          itemStyle: { color: RAIN, borderRadius: [4, 4, 0, 0] },
          label: { show: showLabels, position: 'top', color: INK.primary, fontSize: 11, formatter: (p) => fmt(o)(p.value) },
        },
        {
          type: 'line',
          name: 'Temperature',
          xAxisIndex: 1,
          yAxisIndex: 1,
          data: tempVals,
          smooth: true,
          symbol: 'circle',
          symbolSize: 8,
          lineStyle: { width: 2.5, color: TEMP },
          itemStyle: { color: TEMP, borderColor: '#fff', borderWidth: 2 },
          label: { show: showLabels, position: 'top', color: INK.primary, fontSize: 11, formatter: (p) => (p.value === null ? '' : `${Number(p.value).toFixed(1)}°`) },
        },
      ],
    },
  }
}

const DIRS16 = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']

function dirIndex(v) {
  const n = toNumber(v)
  if (n !== null) return Math.round((((n % 360) + 360) % 360) / 22.5) % 16
  const s = String(v ?? '')
    .toUpperCase()
    .replace(/NORTH/g, 'N')
    .replace(/SOUTH/g, 'S')
    .replace(/EAST/g, 'E')
    .replace(/WEST/g, 'W')
    .replace(/[^NSEW]/g, '')
  return DIRS16.indexOf(s)
}

function leadingNumber(s) {
  const match = String(s).match(/-?\d+(\.\d+)?/)
  return match ? Number(match[0]) : null
}

function windrose({ rows, m, o, width }) {
  let skipped = 0
  const prepared = []
  for (const r of rows) {
    const d = dirIndex(r[m.category])
    if (d < 0) {
      skipped += 1
      continue
    }
    prepared.push({ ...r, __dir: d })
  }
  if (!prepared.length) throw new Error('No directions recognised. Use N, NE, E ... or degrees from 0 to 360.')
  const eight = prepared.every((r) => r.__dir % 2 === 0)
  const sectors = eight ? DIRS16.filter((_, i) => i % 2 === 0) : DIRS16
  const toSector = (d) => (eight ? d / 2 : d)
  let bands = m.series ? firstSeen(prepared, m.series) : ['All']
  if (bands.every((b) => leadingNumber(b) !== null)) bands = [...bands].sort((p, q) => leadingNumber(p) - leadingNumber(q))
  const cells = groupBy(prepared, m.series ? ['__dir', m.series] : ['__dir'], m.value, m.agg)
  const grid = new Map(bands.map((b) => [b, new Array(sectors.length).fill(0)]))
  let total = 0
  for (const c of cells) {
    const b = m.series ? c.keys[1] : 'All'
    grid.get(b)[toSector(Number(c.keys[0]))] += c.value || 0
    total += c.value || 0
  }
  const steps = ramp(o.palette, o.reverse)
  const pick = (i) => (bands.length === 1 ? steps[4] : steps[Math.round(1 + (i * (steps.length - 2)) / Math.max(1, bands.length - 1))])
  const narrow = width < 560
  const legend = bands.length > 1
  return {
    kind: 'echarts',
    height: narrow ? 400 : 500,
    notes: skipped ? [`${skipped} row${skipped > 1 ? 's have' : ' has'} a direction that was not recognised.`] : [],
    option: {
      ...base(o, { legend, width }),
      tooltip: {
        ...base(o).tooltip,
        trigger: 'item',
        formatter: (p) => `<strong>From ${sectors[p.dataIndex]}</strong>${legend ? `<br/>${p.seriesName}` : ''}<br/>${fmt(o)(p.value)}${total ? ` (${((p.value / total) * 100).toFixed(1)}% of all)` : ''}`,
      },
      polar: { radius: ['5%', narrow ? '66%' : '72%'], center: ['50%', legend ? '46%' : '50%'] },
      angleAxis: {
        type: 'category',
        data: sectors,
        startAngle: 90 + 180 / sectors.length,
        axisLine: { lineStyle: { color: INK.axis } },
        axisTick: { show: false },
        axisLabel: { color: INK.primary, fontWeight: 600, fontSize: narrow ? 10 : 12 },
        splitLine: { show: true, lineStyle: { color: INK.grid } },
      },
      radiusAxis: { type: 'value', axisLabel: { color: INK.secondary, formatter: fmt(o), fontSize: 10 }, axisLine: { show: false }, axisTick: { show: false }, splitLine: { lineStyle: { color: INK.grid, type: 'dashed' } } },
      series: bands.map((b, i) => ({
        type: 'bar',
        coordinateSystem: 'polar',
        stack: 'wind',
        name: b,
        data: grid.get(b),
        itemStyle: { color: pick(i), borderColor: '#fff', borderWidth: 1 },
        emphasis: { focus: 'series' },
      })),
    },
  }
}

const EARTH_LINE = '#6b4f2a'

function profile({ rows, m, o, width }) {
  const pts = rows
    .map((r) => ({ x: toNumber(r[m.x]), y: toNumber(r[m.y]), name: m.label ? String(r[m.label] ?? '').trim() : '' }))
    .filter((p) => p.x !== null && p.y !== null)
    .sort((p, q) => p.x - q.x)
  if (!pts.length) throw new Error('No rows have both a distance and an elevation.')
  const ys = pts.map((p) => p.y)
  const lo = Math.min(...ys)
  const hi = Math.max(...ys)
  const pad = (hi - lo || Math.abs(hi) || 1) * 0.12
  const named = pts.filter((p) => p.name)
  const zoom = o.zoom
  const highest = pts.reduce((p, q) => (q.y > p.y ? q : p))
  return {
    kind: 'echarts',
    height: width < 560 ? 320 : 400,
    notes: [`Highest point: ${fmt(o)(highest.y)} at ${fmt(o)(highest.x)}. Lowest: ${fmt(o)(lo)}. Climb from start to end: ${fmt(o)(pts[pts.length - 1].y - pts[0].y)}.`],
    option: {
      ...base(o, { width }),
      grid: { ...base(o, { width }).grid, top: 36, bottom: zoom ? 70 : 36 },
      tooltip: {
        ...base(o).tooltip,
        trigger: 'axis',
        axisPointer: { type: 'line', lineStyle: { color: INK.secondary, type: 'dashed' } },
        formatter: (params) => {
          const p = params[0]
          if (!p) return ''
          const [x, y] = p.value
          const place = pts.find((q) => q.x === x && q.name)
          return `${place ? `<strong>${place.name}</strong><br/>` : ''}${m.x}: ${fmt(o)(x)}<br/>${m.y}: ${fmt(o)(y)}`
        },
      },
      xAxis: { type: 'value', min: 'dataMin', max: 'dataMax', name: m.x, nameLocation: 'middle', nameGap: 26, nameTextStyle: { color: INK.secondary }, axisLabel: { color: INK.secondary, formatter: fmt(o) }, axisLine: { lineStyle: { color: INK.axis } }, splitLine: { show: false } },
      yAxis: valueAxis(o, { min: Math.floor(lo - pad), max: Math.ceil(hi + pad), name: m.y, nameTextStyle: { color: INK.secondary, align: 'left' } }),
      dataZoom: zoom ? [{ type: 'inside' }, { type: 'slider', height: 22, bottom: 6, borderColor: INK.grid }] : undefined,
      series: [
        {
          type: 'line',
          name: m.y,
          data: pts.map((p) => [p.x, p.y]),
          showSymbol: false,
          lineStyle: { width: 2, color: EARTH_LINE },
          areaStyle: {
            color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(169,120,74,0.55)' }, { offset: 1, color: 'rgba(156,197,107,0.18)' }] },
          },
        },
        {
          type: 'scatter',
          name: 'Places',
          data: named.map((p) => ({ value: [p.x, p.y], name: p.name })),
          symbolSize: 9,
          itemStyle: { color: '#fff', borderColor: EARTH_LINE, borderWidth: 2 },
          label: { show: true, position: 'top', distance: 8, formatter: (p) => p.name, color: INK.primary, fontSize: 11, textBorderColor: '#fff', textBorderWidth: 2 },
          labelLayout: { hideOverlap: true },
          tooltip: { show: false },
          z: 3,
        },
      ],
    },
  }
}

function rangeband({ viz, rows, m, o, width }) {
  const dateAxis = isDateColumn(viz, m.category)
  const avg = (field) => new Map(groupBy(rows, [m.category], field, 'mean').map((g) => [g.keys[0], g.value]))
  const L = avg(m.low)
  const H = avg(m.high)
  const M = m.mid ? avg(m.mid) : null
  let xs = firstSeen(rows, m.category)
  if (dateAxis) xs = xs.filter((x) => toDate(x)).sort((p, q) => toDate(p) - toDate(q))
  xs = xs.filter((x) => L.get(x) !== null && L.get(x) !== undefined && H.get(x) !== null && H.get(x) !== undefined)
  if (!xs.length) throw new Error('No rows have both a lowest and a highest value.')
  const pt = (x, v) => (dateAxis ? [toDate(x).getTime(), v] : v)
  const band = cat(0)
  const zoom = o.zoom || xs.length > 120
  const helper = { symbol: 'none', smooth: Boolean(o.smooth), lineStyle: { opacity: 0 }, stack: 'band', stackStrategy: 'all', silent: true, tooltip: { show: false } }
  const edge = (name, map, opacity) => ({ type: 'line', name, data: xs.map((x) => pt(x, map.get(x))), symbol: 'none', smooth: Boolean(o.smooth), lineStyle: { width: 1.5, color: band, opacity }, itemStyle: { color: band } })
  const names = [m.high, m.low, ...(m.mid ? [m.mid] : [])]
  return {
    kind: 'echarts',
    option: {
      ...base(o, { legend: true, width }),
      legend: { ...base(o, { legend: true, width }).legend, data: names },
      grid: { ...base(o, { legend: true, width }).grid, bottom: 44 + (zoom ? 40 : 0) },
      tooltip: {
        ...base(o).tooltip,
        trigger: 'axis',
        axisPointer: { type: 'line', lineStyle: { color: INK.secondary, type: 'dashed' } },
        formatter: (params) => {
          const i = params[0]?.dataIndex
          if (i === undefined) return ''
          const x = xs[i]
          return `<strong>${dateAxis ? toDate(x).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : x}</strong><br/>${m.high}: ${fmt(o)(H.get(x))}${M ? `<br/>${m.mid}: ${fmt(o)(M.get(x))}` : ''}<br/>${m.low}: ${fmt(o)(L.get(x))}`
        },
      },
      xAxis: dateAxis
        ? { type: 'time', axisLabel: { color: INK.secondary, hideOverlap: true }, axisLine: { lineStyle: { color: INK.axis } }, splitLine: { show: false } }
        : { ...categoryAxis(xs, width), boundaryGap: false },
      yAxis: valueAxis(o, { scale: true }),
      dataZoom: zoom ? [{ type: 'inside' }, { type: 'slider', height: 22, bottom: 36, borderColor: INK.grid }] : undefined,
      series: [
        { ...helper, type: 'line', id: '_base', data: xs.map((x) => pt(x, L.get(x))) },
        { ...helper, type: 'line', id: '_range', data: xs.map((x) => pt(x, H.get(x) - L.get(x))), areaStyle: { color: band, opacity: 0.22 } },
        edge(m.high, H, 1),
        edge(m.low, L, 0.7),
        ...(M
          ? [{ type: 'line', name: m.mid, data: xs.map((x) => pt(x, M.get(x))), symbol: 'none', smooth: Boolean(o.smooth), lineStyle: { width: 2.5, color: cat(1) }, itemStyle: { color: cat(1) } }]
          : []),
      ],
    },
  }
}

// ---------------------------------------------------------------------------
// More maps

function geoNameField(o) {
  return o.mapBase === 'custom' ? o.geoNameField || 'name' : 'name'
}

function categorymap({ rows, m, o, width, geo }) {
  requireGeo(geo)
  const resolve = nameResolver(geo.json, geoNameField(o))
  const classes = firstSeen(rows, m.series)
  const kept = classes.slice(0, classes.length > 8 ? 7 : 8)
  const counts = new Map()
  const unmatched = new Set()
  for (const r of rows) {
    const name = resolve(r[m.region])
    if (!name) {
      unmatched.add(keyOf(r[m.region]))
      continue
    }
    let c = keyOf(r[m.series])
    if (!kept.includes(c)) c = 'Other'
    if (!counts.has(name)) counts.set(name, new Map())
    const mp = counts.get(name)
    mp.set(c, (mp.get(c) || 0) + 1)
  }
  const data = [...counts.entries()].map(([name, mp]) => {
    const [cls] = [...mp.entries()].sort((p, q) => q[1] - p[1])[0]
    return { name, value: cls === 'Other' ? kept.length : kept.indexOf(cls), cls }
  })
  const pieces = kept.map((c, i) => ({ value: i, label: c, color: cat(i) }))
  if (data.some((d) => d.cls === 'Other')) pieces.push({ value: kept.length, label: 'Other', color: OTHER })
  const narrow = width < 560
  const miss = [...unmatched]
  return {
    kind: 'echarts',
    height: narrow ? 460 : 560,
    notes: miss.length ? [`${miss.length} name${miss.length > 1 ? 's' : ''} not recognised on this map: ${miss.slice(0, 6).join(', ')}${miss.length > 6 ? ', …' : ''}.`] : [],
    option: {
      ...base(o, { width }),
      tooltip: { ...base(o).tooltip, trigger: 'item', formatter: (p) => `<strong>${p.name}</strong><br/>${p.data?.cls ? `${m.series}: ${p.data.cls}` : 'No data'}` },
      visualMap: {
        type: 'piecewise',
        pieces,
        orient: 'vertical',
        left: 8,
        bottom: 8,
        itemWidth: 14,
        itemHeight: 14,
        itemGap: narrow ? 8 : 10,
        textStyle: { color: INK.primary, fontSize: 12 },
      },
      series: [
        {
          type: 'map',
          ...geoBase(o, geo, narrow ? { top: 8, bottom: 16 + pieces.length * 20 } : {}),
          data,
          label: { show: Boolean(o.labels) && data.length <= 30, formatter: (p) => (p.data?.cls ? p.name : ''), fontSize: 10, color: INK.primary, textBorderColor: '#fff', textBorderWidth: 2 },
          labelLayout: { hideOverlap: true },
        },
      ],
    },
  }
}

function symbolmap({ rows, m, o, width, geo }) {
  requireGeo(geo)
  const field = geoNameField(o)
  const resolve = nameResolver(geo.json, field)
  const centres = featureCentroids(geo.json, field)
  const merged = new Map()
  const unmatched = []
  for (const g of groupBy(rows, [m.region], m.value, m.agg)) {
    const name = resolve(g.keys[0])
    if (!name || !centres.has(name)) {
      unmatched.push(g.keys[0])
      continue
    }
    merged.set(name, (merged.get(name) || 0) + (g.value || 0))
  }
  const data = [...merged.entries()]
    .map(([name, v]) => ({ name, value: [...centres.get(name), v] }))
    .sort((p, q) => Math.abs(q.value[2]) - Math.abs(p.value[2]))
  const max = Math.max(1, ...data.map((d) => Math.abs(d.value[2])))
  const narrow = width < 560
  return {
    kind: 'echarts',
    height: narrow ? 420 : 560,
    notes: unmatched.length ? [`${unmatched.length} value${unmatched.length > 1 ? 's' : ''} not recognised on this map: ${unmatched.slice(0, 6).join(', ')}${unmatched.length > 6 ? ', …' : ''}.`] : [],
    option: {
      ...base(o, { width }),
      tooltip: { ...base(o).tooltip, trigger: 'item', formatter: (p) => (p.seriesType === 'scatter' ? `<strong>${p.name}</strong><br/>${measureLabel(m)}: ${fmt(o)(p.value[2])}` : p.name) },
      geo: geoBase(o, geo, { top: 10, bottom: 10 }),
      series: [
        {
          type: 'scatter',
          coordinateSystem: 'geo',
          data,
          symbolSize: (v) => 6 + Math.sqrt(Math.abs(v[2]) / max) * (narrow ? 32 : 48),
          itemStyle: { color: (p) => (p.value[2] < 0 ? cat(1) : cat(0)), opacity: 0.78, borderColor: '#fff', borderWidth: 1.5 },
          emphasis: { scale: 1.15, itemStyle: { opacity: 1 } },
          label: { show: Boolean(o.labels) && data.length <= 25, position: 'right', formatter: (p) => `${p.name} ${fmt(o)(p.value[2])}`, fontSize: 10, color: INK.primary, textBorderColor: '#fff', textBorderWidth: 2 },
          labelLayout: { hideOverlap: true },
        },
      ],
    },
  }
}

// ---------------------------------------------------------------------------
// Single figures

function single(rows, m) {
  return aggregate(rows.map((r) => (m.agg === 'count' ? 1 : r[m.value])), m.agg)
}

function niceMax(v) {
  if (v <= 0) return 1
  const p = 10 ** Math.floor(Math.log10(v))
  return Math.ceil((v * 1.1) / p) * p
}

function gauge({ rows, m, o, width }) {
  const v = single(rows, m) || 0
  const max = o.gaugeMax > 0 ? o.gaugeMax : niceMax(v)
  return {
    kind: 'echarts',
    height: width < 560 ? 280 : 340,
    option: {
      ...base(o, { width }),
      series: [
        {
          type: 'gauge',
          min: 0,
          max,
          startAngle: 210,
          endAngle: -30,
          progress: { show: true, width: 18, roundCap: true, itemStyle: { color: cat(0) } },
          axisLine: { lineStyle: { width: 18, color: [[1, '#e6ebf3']] }, roundCap: true },
          pointer: { show: false },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { show: false },
          anchor: { show: false },
          title: { offsetCenter: [0, '30%'], color: INK.secondary, fontSize: 14 },
          detail: { offsetCenter: [0, '-5%'], formatter: (x) => fmt(o)(x), fontSize: width < 560 ? 30 : 40, fontWeight: 700, color: INK.primary, fontFamily: FONT },
          data: [{ value: v, name: `${measureLabel(m)} of ${fmt(o)(max)}` }],
        },
      ],
    },
  }
}

function stat({ rows, m, o }) {
  return { kind: 'stat', value: fmt(o)(single(rows, m)), unit: o.unit || '', label: measureLabel(m) }
}
