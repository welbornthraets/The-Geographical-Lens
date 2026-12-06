// Catalogue of chart types the visualisation studio can build. Each type lists
// the columns it needs (slots) and the refinements it offers (options). The
// option builder in buildOption.js turns a saved visualisation into an
// interactive ECharts figure.

export const CHART_GROUPS = [
  { id: 'compare', label: 'Compare values' },
  { id: 'trend', label: 'Change over time' },
  { id: 'part', label: 'Parts of a whole' },
  { id: 'distribution', label: 'Distribution and correlation' },
  { id: 'flow', label: 'Flows and networks' },
  { id: 'map', label: 'Maps' },
  { id: 'geo', label: 'Climate and terrain' },
  { id: 'single', label: 'Single figures' },
]

const CATEGORY = { key: 'category', label: 'Category', type: 'any', required: true }
const SERIES = { key: 'series', label: 'Split by', type: 'any' }
const SERIES_REQ = { ...SERIES, required: true }
const DATE = { key: 'category', label: 'Date or period', type: 'any', required: true }

export const CHART_TYPES = [
  // Compare
  {
    id: 'column', group: 'compare', label: 'Column chart', measure: true,
    description: 'Vertical bars, one per category.',
    slots: [CATEGORY], options: ['labels', 'fullNumbers', 'sort', 'topN', 'palette1', 'patterns'],
  },
  {
    id: 'bar', group: 'compare', label: 'Bar chart', measure: true,
    description: 'Horizontal bars, best for long category names and rankings.',
    slots: [CATEGORY], options: ['labels', 'fullNumbers', 'sort', 'topN', 'palette1', 'patterns'],
  },
  {
    id: 'stackedBar', group: 'compare', label: 'Stacked / grouped bars', measure: true,
    description: 'Bars split into a second category, stacked, side by side or as 100%.',
    slots: [CATEGORY, SERIES_REQ], options: ['stackMode', 'horizontal', 'labels', 'fullNumbers', 'sort', 'topN', 'patterns'],
  },
  {
    id: 'lollipop', group: 'compare', label: 'Lollipop chart', measure: true,
    description: 'A lighter alternative to bars for ranked values.',
    slots: [CATEGORY], options: ['labels', 'fullNumbers', 'sort', 'topN'],
  },
  {
    id: 'pyramid', group: 'compare', label: 'Population pyramid', measure: true,
    description: 'Two groups mirrored around a centre line, such as male and female by age group.',
    slots: [{ ...CATEGORY, label: 'Groups (for example age band)' }, { ...SERIES_REQ, label: 'Two sides (for example sex)' }],
    options: ['labels', 'fullNumbers'],
  },
  {
    id: 'waterfall', group: 'compare', label: 'Waterfall chart', measure: true,
    description: 'How positive and negative steps add up to a total.',
    slots: [{ ...CATEGORY, label: 'Step' }], options: ['labels', 'fullNumbers', 'showTotal'],
  },
  {
    id: 'radar', group: 'compare', label: 'Radar chart',
    description: 'Several measures for a few items, drawn on spokes.',
    slots: [{ key: 'category', label: 'Item', type: 'any', required: true }, { key: 'dimensions', label: 'Measures (spokes)', type: 'number', multi: true, required: true }],
    options: ['patterns'],
  },

  // Trend
  {
    id: 'line', group: 'trend', label: 'Line chart', measure: true,
    description: 'Change over time for one or more series.',
    slots: [DATE, SERIES], options: ['smooth', 'markers', 'labels', 'fullNumbers', 'zoom'],
  },
  {
    id: 'area', group: 'trend', label: 'Area chart', measure: true,
    description: 'A line with the area beneath it filled.',
    slots: [DATE, SERIES], options: ['smooth', 'stackMode2', 'fullNumbers', 'zoom'],
  },
  {
    id: 'step', group: 'trend', label: 'Step line', measure: true,
    description: 'Values that change in steps, such as rates or policy levels.',
    slots: [DATE, SERIES], options: ['labels', 'fullNumbers', 'zoom'],
  },
  {
    id: 'streamgraph', group: 'trend', label: 'Streamgraph', measure: true,
    description: 'Flowing stacked areas around a centre line.',
    slots: [DATE, SERIES_REQ], options: ['fullNumbers'],
  },
  {
    id: 'timeline', group: 'trend', label: 'Timeline',
    description: 'Events and periods along a time axis, in lanes.',
    slots: [
      { key: 'date', label: 'Start date', type: 'any', required: true },
      { key: 'end', label: 'End date (optional)', type: 'any' },
      { key: 'label', label: 'Event name', type: 'any', required: true },
      { key: 'series', label: 'Lane (optional)', type: 'any' },
    ],
    options: ['labels'],
  },
  {
    id: 'calendar', group: 'trend', label: 'Calendar heatmap', measure: true,
    description: 'Daily values laid out on a calendar, such as rainfall per day.',
    slots: [{ key: 'category', label: 'Day', type: 'any', required: true }], options: ['palette', 'fullNumbers'],
  },

  // Part to whole
  {
    id: 'pie', group: 'part', label: 'Pie chart', measure: true,
    description: 'Shares of a whole. Best with six slices or fewer.',
    slots: [CATEGORY], options: ['labels', 'fullNumbers', 'patterns'],
  },
  {
    id: 'donut', group: 'part', label: 'Donut chart', measure: true,
    description: 'A pie with the total in the middle.',
    slots: [CATEGORY], options: ['labels', 'fullNumbers', 'patterns'],
  },
  {
    id: 'rose', group: 'part', label: 'Nightingale rose', measure: true,
    description: 'Slices sized by radius, good for seasonal or directional data.',
    slots: [CATEGORY], options: ['labels', 'fullNumbers', 'patterns'],
  },
  {
    id: 'treemap', group: 'part', label: 'Treemap', measure: true,
    description: 'Nested rectangles. Click a block to zoom in.',
    slots: [{ ...CATEGORY, label: 'Level 1' }, { key: 'series', label: 'Level 2 (optional)', type: 'any' }, { key: 'detail', label: 'Level 3 (optional)', type: 'any' }],
    options: ['fullNumbers'],
  },
  {
    id: 'sunburst', group: 'part', label: 'Sunburst', measure: true,
    description: 'Rings of nested categories. Click a ring to zoom in.',
    slots: [{ ...CATEGORY, label: 'Inner ring' }, { key: 'series', label: 'Outer ring (optional)', type: 'any' }, { key: 'detail', label: 'Third ring (optional)', type: 'any' }],
    options: ['labels', 'fullNumbers'],
  },
  {
    id: 'funnel', group: 'part', label: 'Funnel', measure: true,
    description: 'Stages that narrow, such as applications to graduates.',
    slots: [{ ...CATEGORY, label: 'Stage' }], options: ['labels', 'fullNumbers'],
  },

  // Distribution
  {
    id: 'histogram', group: 'distribution', label: 'Histogram',
    description: 'How the values of one number column are spread.',
    slots: [{ key: 'value', label: 'Number column', type: 'number', required: true }], options: ['bins', 'labels'],
  },
  {
    id: 'boxplot', group: 'distribution', label: 'Box plot',
    description: 'Median, quartiles and outliers for each group.',
    slots: [{ key: 'category', label: 'Group (optional)', type: 'any' }, { key: 'value', label: 'Number column', type: 'number', required: true }],
    options: ['fullNumbers'],
  },
  {
    id: 'scatter', group: 'distribution', label: 'Scatter plot',
    description: 'Two number columns against each other, with an optional trend line.',
    slots: [
      { key: 'x', label: 'X axis', type: 'number', required: true },
      { key: 'y', label: 'Y axis', type: 'number', required: true },
      { key: 'color', label: 'Colour by (optional)', type: 'any' },
      { key: 'label', label: 'Point name (optional)', type: 'any' },
    ],
    options: ['trend', 'fullNumbers', 'zoom'],
  },
  {
    id: 'bubble', group: 'distribution', label: 'Bubble chart',
    description: 'A scatter plot where a third number sets the bubble size.',
    slots: [
      { key: 'x', label: 'X axis', type: 'number', required: true },
      { key: 'y', label: 'Y axis', type: 'number', required: true },
      { key: 'size', label: 'Bubble size', type: 'number', required: true },
      { key: 'color', label: 'Colour by (optional)', type: 'any' },
      { key: 'label', label: 'Point name (optional)', type: 'any' },
    ],
    options: ['labels', 'fullNumbers'],
  },
  {
    id: 'heatmap', group: 'distribution', label: 'Heatmap matrix', measure: true,
    description: 'A grid coloured by value, such as month by district.',
    slots: [{ ...CATEGORY, label: 'Columns' }, { ...SERIES_REQ, label: 'Rows' }], options: ['labels', 'palette', 'fullNumbers'],
  },
  {
    id: 'parallel', group: 'distribution', label: 'Parallel coordinates',
    description: 'Compare many measures for each row at once.',
    slots: [{ key: 'dimensions', label: 'Measures', type: 'number', multi: true, required: true }, { key: 'color', label: 'Colour by (optional)', type: 'any' }],
    options: [],
  },

  // Flow
  {
    id: 'sankey', group: 'flow', label: 'Sankey: flow between two columns', measure: true,
    description: 'Widths show how much flows from each source to each target.',
    slots: [{ key: 'source', label: 'From', type: 'any', required: true }, { key: 'target', label: 'To', type: 'any', required: true }],
    options: ['fullNumbers'],
  },
  {
    id: 'network', group: 'flow', label: 'Network graph',
    description: 'Links between people, places or things. Drag nodes, scroll to zoom.',
    slots: [{ key: 'source', label: 'From', type: 'any', required: true }, { key: 'target', label: 'To', type: 'any', required: true }, { key: 'value', label: 'Link weight (optional)', type: 'number' }],
    options: ['layout', 'labels'],
  },

  // Maps
  {
    id: 'choropleth', group: 'map', label: 'Choropleth: values by country', measure: true,
    description: 'Countries (or your own regions) shaded by value. Names or ISO codes both work.',
    slots: [{ key: 'region', label: 'Country or region column', type: 'any', required: true }],
    options: ['mapBase', 'palette', 'labels', 'fullNumbers'],
  },
  {
    id: 'categorymap', group: 'map', label: 'Category map: a class for each country',
    description: 'Each country or region coloured by a class, such as main land cover or climate zone.',
    slots: [{ key: 'region', label: 'Country or region column', type: 'any', required: true }, { key: 'series', label: 'Class', type: 'any', required: true }],
    options: ['mapBase', 'labels'],
  },
  {
    id: 'symbolmap', group: 'map', label: 'Proportional circles by country', measure: true,
    description: 'A circle on each country sized by its value. No coordinates needed.',
    slots: [{ key: 'region', label: 'Country or region column', type: 'any', required: true }],
    options: ['mapBase', 'labels', 'fullNumbers'],
  },
  {
    id: 'pointmap', group: 'map', label: 'Point and bubble map',
    description: 'Places from latitude and longitude, sized by an optional value.',
    slots: [
      { key: 'lat', label: 'Latitude', type: 'number', required: true },
      { key: 'lon', label: 'Longitude', type: 'number', required: true },
      { key: 'size', label: 'Bubble size (optional)', type: 'number' },
      { key: 'color', label: 'Colour by (optional)', type: 'any' },
      { key: 'label', label: 'Place name (optional)', type: 'any' },
    ],
    options: ['mapBase', 'labels'],
  },
  {
    id: 'flowmap', group: 'map', label: 'Flow map',
    description: 'Lines between two places, such as migration or trade routes.',
    slots: [
      { key: 'lat', label: 'From latitude', type: 'number', required: true },
      { key: 'lon', label: 'From longitude', type: 'number', required: true },
      { key: 'lat2', label: 'To latitude', type: 'number', required: true },
      { key: 'lon2', label: 'To longitude', type: 'number', required: true },
      { key: 'size', label: 'Line weight (optional)', type: 'number' },
      { key: 'label', label: 'Route name (optional)', type: 'any' },
    ],
    options: ['mapBase'],
  },
  {
    id: 'densitymap', group: 'map', label: 'Density heat map',
    description: 'Where points cluster, from latitude and longitude.',
    slots: [
      { key: 'lat', label: 'Latitude', type: 'number', required: true },
      { key: 'lon', label: 'Longitude', type: 'number', required: true },
      { key: 'size', label: 'Weight (optional)', type: 'number' },
    ],
    options: ['mapBase', 'palette'],
    defaults: { palette: 'heat' },
  },

  {
    id: 'dumbbell', group: 'compare', label: 'Dumbbell: change between two times', measure: true,
    description: 'Two dots per item joined by a line, such as forest cover in 2015 and 2024.',
    slots: [{ ...CATEGORY, label: 'Item (for example district)' }, { ...SERIES_REQ, label: 'Two times or groups' }],
    options: ['labels', 'fullNumbers', 'sort', 'topN'],
  },
  {
    id: 'slope', group: 'trend', label: 'Slope chart: before and after', measure: true,
    description: 'One line per item between two times, showing who rose and who fell.',
    slots: [{ ...CATEGORY, label: 'Item' }, { ...SERIES_REQ, label: 'Two times (for example 2015 and 2024)' }],
    options: ['labels', 'fullNumbers'],
  },
  {
    id: 'bump', group: 'trend', label: 'Bump chart: rank over time', measure: true,
    description: 'How the ranking of items changes from one period to the next.',
    slots: [DATE, { ...SERIES_REQ, label: 'Item being ranked' }],
    options: ['labels'],
  },

  // Climate and terrain
  {
    id: 'climate', group: 'geo', label: 'Climate graph: rainfall and temperature',
    description: 'Monthly rainfall bars with the temperature line beneath, the classic climograph.',
    slots: [
      { key: 'category', label: 'Month', type: 'any', required: true },
      { key: 'rain', label: 'Rainfall (mm)', type: 'number', required: true },
      { key: 'temp', label: 'Temperature (°C)', type: 'number', required: true },
    ],
    options: ['labels'],
  },
  {
    id: 'windrose', group: 'geo', label: 'Wind rose', measure: true,
    description: 'How often the wind blows from each direction, split by speed.',
    slots: [
      { key: 'category', label: 'Direction (N, NE, ... or degrees)', type: 'any', required: true },
      { key: 'series', label: 'Speed band (optional)', type: 'any' },
    ],
    options: ['palette', 'reverse', 'fullNumbers'],
    defaults: { palette: 'ylgnbu' },
  },
  {
    id: 'profile', group: 'geo', label: 'Elevation profile',
    description: 'Height along a route or transect, with named places marked.',
    slots: [
      { key: 'x', label: 'Distance along the route', type: 'number', required: true },
      { key: 'y', label: 'Elevation', type: 'number', required: true },
      { key: 'label', label: 'Place name (optional)', type: 'any' },
    ],
    options: ['fullNumbers', 'zoom'],
  },
  {
    id: 'rangeband', group: 'geo', label: 'Range band: lowest to highest',
    description: 'A shaded band between low and high values over time, such as daily minimum and maximum temperature.',
    slots: [
      DATE,
      { key: 'low', label: 'Lowest value', type: 'number', required: true },
      { key: 'high', label: 'Highest value', type: 'number', required: true },
      { key: 'mid', label: 'Middle line (optional, such as the average)', type: 'number' },
    ],
    options: ['smooth', 'fullNumbers', 'zoom'],
  },

  // Single
  {
    id: 'gauge', group: 'single', label: 'Gauge', measure: true,
    description: 'One value against a target or maximum.',
    slots: [], options: ['gaugeMax', 'fullNumbers'],
  },
  {
    id: 'stat', group: 'single', label: 'Big number', measure: true,
    description: 'A single headline figure.',
    slots: [], options: ['fullNumbers', 'unit'],
  },
]

// Every chart that uses the colour scale can reverse it, and every chart
// with categorical colours can switch colour set.
const NO_SCHEME = new Set(['choropleth', 'heatmap', 'calendar', 'densitymap', 'windrose', 'stat'])
for (const t of CHART_TYPES) {
  if (t.options.includes('palette') && !t.options.includes('reverse')) t.options.splice(t.options.indexOf('palette') + 1, 0, 'reverse')
  if (!NO_SCHEME.has(t.id)) t.options.push('scheme')
}

export const CHART_TYPE_MAP = Object.fromEntries(CHART_TYPES.map((t) => [t.id, t]))

// Option definitions used by the studio's Refine panel.
export const OPTION_DEFS = {
  labels: { label: 'Show values on marks', kind: 'bool', default: true },
  fullNumbers: { label: 'Full numbers (no k / M)', kind: 'bool', default: false },
  patterns: { label: 'Pattern fills (helps colour blind readers and print)', kind: 'bool', default: false },
  horizontal: { label: 'Horizontal bars', kind: 'bool', default: false },
  smooth: { label: 'Smooth lines', kind: 'bool', default: false },
  markers: { label: 'Show point markers', kind: 'bool', default: true },
  zoom: { label: 'Zoom slider', kind: 'bool', default: false },
  trend: { label: 'Show trend line', kind: 'bool', default: false },
  showTotal: { label: 'Add a total bar', kind: 'bool', default: true },
  sort: {
    label: 'Order', kind: 'select', default: 'desc',
    choices: [['desc', 'Largest first'], ['asc', 'Smallest first'], ['alpha', 'A to Z'], ['none', 'As in the data']],
  },
  topN: { label: 'Show top', kind: 'number', default: 20, min: 1, max: 200 },
  stackMode: {
    label: 'Bars and areas', kind: 'radio', default: 'stacked',
    choices: [['stacked', 'Stacked'], ['grouped', 'Grouped (bars)'], ['percent', '100 % stacked']],
  },
  stackMode2: {
    label: 'Areas', kind: 'radio', default: 'stacked',
    choices: [['stacked', 'Stacked'], ['overlap', 'Overlapping'], ['percent', '100 % stacked']],
  },
  bins: { label: 'Number of bins', kind: 'number', default: 0, min: 0, max: 100, hint: '0 picks automatically' },
  layout: { label: 'Layout', kind: 'select', default: 'force', choices: [['force', 'Force directed'], ['circular', 'Circular']] },
  mapBase: {
    label: 'Base map', kind: 'select', default: 'africa',
    choices: [['africa', 'Africa'], ['world', 'World'], ['custom', 'My own boundaries (GeoJSON)']],
  },
  palette: { label: 'Colour scale', kind: 'ramp', default: 'blue' },
  reverse: { label: 'Reverse the colour scale', kind: 'bool', default: false },
  scheme: { label: 'Colour set', kind: 'scheme', default: 'default' },
  palette1: {
    label: 'Bar colour', kind: 'select', default: 'brand',
    choices: [
      ['brand', 'First colour of the colour set'], ['category', 'One colour per bar'], ['green', 'Green'], ['orange', 'Orange'],
      ['red', 'Red'], ['purple', 'Purple'], ['teal', 'Teal'], ['gold', 'Gold'], ['brown', 'Brown'], ['grey', 'Grey'],
    ],
  },
  gaugeMax: { label: 'Maximum (0 for automatic)', kind: 'number', default: 0, min: 0 },
  unit: { label: 'Unit after the number (optional)', kind: 'text', default: '' },
}

export function defaultOptions(typeId) {
  const type = CHART_TYPE_MAP[typeId]
  const out = {}
  for (const key of type?.options || []) out[key] = type.defaults?.[key] ?? OPTION_DEFS[key].default
  return out
}

// Picks sensible default columns for a chart type from the data's columns.
export function guessMapping(typeId, columns) {
  const type = CHART_TYPE_MAP[typeId]
  const nums = columns.filter((c) => c.type === 'number').map((c) => c.name)
  const dates = columns.filter((c) => c.type === 'date').map((c) => c.name)
  const texts = columns.filter((c) => c.type === 'text').map((c) => c.name)
  const find = (re, list) => list.find((n) => re.test(n))
  const used = new Set()
  const take = (name) => {
    if (name && !used.has(name)) {
      used.add(name)
      return name
    }
    return ''
  }
  const mapping = {}
  for (const slot of type.slots) {
    let pick = ''
    const hint = { rain: /rain|precip/i, temp: /temp/i, low: /min|low/i, high: /max|high/i, mid: /mean|avg|average|mid/i }[slot.key]
    if (hint) pick = find(hint, nums.filter((n) => !used.has(n))) || (slot.required ? nums.find((n) => !used.has(n)) : '')
    else if (typeId === 'profile' && slot.key === 'x') pick = find(/dist|km|chainage|x/i, nums) || nums[0]
    else if (typeId === 'profile' && slot.key === 'y') pick = find(/elev|alt|height|z/i, nums.filter((n) => !used.has(n))) || nums.find((n) => !used.has(n))
    else if (slot.key === 'lat' || slot.key === 'lat2') pick = find(/lat/i, nums.filter((n) => !used.has(n)))
    else if (slot.key === 'lon' || slot.key === 'lon2') pick = find(/lon|lng/i, nums.filter((n) => !used.has(n)))
    else if (slot.key === 'region') pick = find(/country|iso|nation|region|district|name/i, texts) || texts[0]
    else if (slot.key === 'date') pick = dates[0] || find(/date|year|start/i, columns.map((c) => c.name))
    else if (slot.key === 'end') pick = find(/end|finish|to/i, dates.filter((n) => !used.has(n)))
    else if (slot.multi) {
      mapping[slot.key] = nums.slice(0, 6)
      continue
    } else if (slot.type === 'number') pick = nums.find((n) => !used.has(n))
    else if (slot.required) {
      pick = ['line', 'area', 'step', 'streamgraph', 'calendar', 'bump', 'rangeband', 'climate'].includes(typeId)
        ? dates[0] || texts.find((n) => !used.has(n))
        : texts.find((n) => !used.has(n)) || dates[0]
    }
    mapping[slot.key] = take(pick) || ''
  }
  if (type.measure) {
    mapping.value = nums.find((n) => !used.has(n)) || ''
    mapping.agg = mapping.value ? 'sum' : 'count'
  }
  return mapping
}

// A blank visualisation for the builder.
export const EMPTY_VISUALIZATION = {
  uuid: null,
  slug: '',
  title: '',
  description: '',
  notes: '',
  source: '',
  chartType: 'column',
  data: { columns: [], rows: [] },
  mapping: {},
  options: defaultOptions('column'),
  published: true,
}
