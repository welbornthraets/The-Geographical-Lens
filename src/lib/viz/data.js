// Data helpers for the visualisation studio: parse what people paste or
// upload (CSV, TSV from Excel, JSON), work out column types, and aggregate.

const MAX_ROWS = 20000

// ---------------------------------------------------------------------------
// Parsing
// ---------------------------------------------------------------------------

function detectDelimiter(text) {
  const sample = text.split(/\r?\n/).slice(0, 5).join('\n')
  const counts = { ',': 0, ';': 0, '\t': 0, '|': 0 }
  let inQuotes = false
  for (const ch of sample) {
    if (ch === '"') inQuotes = !inQuotes
    else if (!inQuotes && ch in counts) counts[ch] += 1
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][1] > 0
    ? Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]
    : ','
}

// RFC 4180 style parser: quoted fields, escaped quotes, newlines in quotes.
export function parseDelimited(text, delimiter) {
  const delim = delimiter || detectDelimiter(text)
  const rows = []
  let row = []
  let field = ''
  let inQuotes = false
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i += 1
        } else inQuotes = false
      } else field += ch
    } else if (ch === '"' && field === '') {
      inQuotes = true
    } else if (ch === delim) {
      row.push(field)
      field = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else field += ch
  }
  if (field !== '' || row.length) {
    row.push(field)
    rows.push(row)
  }
  const nonEmpty = rows.filter((r) => r.some((c) => c.trim() !== ''))
  if (nonEmpty.length === 0) return { columns: [], rows: [] }
  const header = uniqueHeaders(nonEmpty[0].map((h) => h.trim()))
  const body = nonEmpty.slice(1, MAX_ROWS + 1).map((r) => {
    const obj = {}
    header.forEach((h, idx) => {
      obj[h] = (r[idx] ?? '').trim()
    })
    return obj
  })
  return finalise(header, body)
}

function uniqueHeaders(headers) {
  const seen = new Map()
  return headers.map((h, i) => {
    const base = h || `Column ${i + 1}`
    const n = seen.get(base) || 0
    seen.set(base, n + 1)
    return n ? `${base} (${n + 1})` : base
  })
}

// Flattens nested objects to dot notation: { location: { lat } } becomes
// "location.lat", like the columns people see in other data tools.
function flatten(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj || {})) {
    const key = prefix ? `${prefix}.${k}` : k
    if (v && typeof v === 'object' && !Array.isArray(v)) flatten(v, key, out)
    else out[key] = Array.isArray(v) ? v.join(', ') : v
  }
  return out
}

export function parseJson(text) {
  let data = JSON.parse(text)
  if (data && data.type === 'FeatureCollection' && Array.isArray(data.features)) {
    data = data.features.map((f) => ({ ...f.properties, ...centroidOf(f.geometry) }))
  }
  if (!Array.isArray(data)) {
    const firstArray = Object.values(data || {}).find(Array.isArray)
    if (!firstArray) throw new Error('JSON must be a list of records, for example [{"country": "Uganda", "value": 12}].')
    data = firstArray
  }
  const rows = data.slice(0, MAX_ROWS).map((r) => (r && typeof r === 'object' ? flatten(r) : { value: r }))
  const header = []
  rows.forEach((r) => Object.keys(r).forEach((k) => !header.includes(k) && header.push(k)))
  return finalise(header, rows)
}

function centroidOf(geometry) {
  if (!geometry) return {}
  if (geometry.type === 'Point') return { lon: geometry.coordinates[0], lat: geometry.coordinates[1] }
  return {}
}

export function parseAny(text, fileName = '') {
  const trimmed = text.trim()
  if (/\.(geo)?json$/i.test(fileName) || trimmed.startsWith('[') || trimmed.startsWith('{')) {
    return parseJson(trimmed)
  }
  return parseDelimited(text)
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export function toNumber(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null
  if (v === null || v === undefined) return null
  let s = String(v).trim()
  if (s === '' || s === '-' || /^n\/?a$/i.test(s)) return null
  s = s.replace(/[\s%$€£]|UGX|KES|USD/gi, '')
  // 1,234,567.8 style thousands separators
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '')
  // 12,5 style decimal comma
  else if (/^-?\d+,\d+$/.test(s)) s = s.replace(',', '.')
  const n = Number(s)
  return Number.isFinite(n) ? n : null
}

const DATE_RE = /^(\d{4})(-\d{1,2}(-\d{1,2})?)?([T ][\d:.]+Z?)?$|^\d{1,2}[/.-]\d{1,2}[/.-]\d{4}$/

export function toDate(v) {
  if (v === null || v === undefined || v === '') return null
  if (typeof v === 'number') return v > 1000 && v < 3000 ? new Date(Date.UTC(v, 0, 1)) : null
  const s = String(v).trim()
  if (!DATE_RE.test(s)) return null
  if (/^\d{4}$/.test(s)) return new Date(Date.UTC(Number(s), 0, 1))
  if (/^\d{4}-\d{1,2}$/.test(s)) {
    const [y, m] = s.split('-').map(Number)
    return new Date(Date.UTC(y, m - 1, 1))
  }
  const dmy = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/)
  if (dmy) return new Date(Date.UTC(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1])))
  const d = new Date(s)
  return Number.isNaN(d.getTime()) ? null : d
}

export function inferColumns(header, rows) {
  return header.map((name) => {
    const values = rows.map((r) => r[name]).filter((v) => v !== '' && v !== null && v !== undefined)
    if (values.length === 0) return { name, type: 'text' }
    const nums = values.filter((v) => toNumber(v) !== null).length
    const dates = values.filter((v) => toDate(v) !== null).length
    const looksLikeYear = values.every((v) => /^\d{4}$/.test(String(v).trim()))
    if (looksLikeYear && /year|yr|date|period/i.test(name)) return { name, type: 'date' }
    if (nums / values.length >= 0.9) return { name, type: 'number' }
    if (dates / values.length >= 0.9) return { name, type: 'date' }
    return { name, type: 'text' }
  })
}

function finalise(header, rows) {
  const columns = inferColumns(header, rows)
  const typed = rows.map((r) => {
    const out = {}
    columns.forEach(({ name, type }) => {
      const v = r[name]
      out[name] = type === 'number' ? toNumber(v) : v === undefined || v === null ? '' : v
    })
    return out
  })
  return { columns, rows: typed }
}

// Builds a dataset back from an edited grid (all strings).
export function fromGrid(header, rows) {
  return finalise(uniqueHeaders(header), rows)
}

export function toCsv(columns, rows) {
  const esc = (v) => {
    const s = v === null || v === undefined ? '' : String(v)
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const names = columns.map((c) => c.name)
  return [names.map(esc).join(','), ...rows.map((r) => names.map((n) => esc(r[n])).join(','))].join('\n')
}

// ---------------------------------------------------------------------------
// Aggregation
// ---------------------------------------------------------------------------

export const AGGREGATES = [
  { id: 'sum', label: 'Sum of' },
  { id: 'mean', label: 'Average of' },
  { id: 'median', label: 'Median of' },
  { id: 'min', label: 'Minimum of' },
  { id: 'max', label: 'Maximum of' },
  { id: 'count', label: 'Count of rows' },
  { id: 'distinct', label: 'Count of distinct' },
]

export function aggregate(values, how) {
  if (how === 'count') return values.length
  if (how === 'distinct') return new Set(values.map(String)).size
  const nums = values.map(toNumber).filter((n) => n !== null)
  if (nums.length === 0) return null
  switch (how) {
    case 'mean':
      return nums.reduce((a, b) => a + b, 0) / nums.length
    case 'median': {
      const s = [...nums].sort((a, b) => a - b)
      const m = Math.floor(s.length / 2)
      return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
    }
    case 'min':
      return Math.min(...nums)
    case 'max':
      return Math.max(...nums)
    default:
      return nums.reduce((a, b) => a + b, 0)
  }
}

export function keyOf(v) {
  return v === null || v === undefined || v === '' ? '(blank)' : String(v)
}

// Groups rows by one or more keys and aggregates a measure.
export function groupBy(rows, keys, valueField, how) {
  const map = new Map()
  for (const r of rows) {
    const k = keys.map((key) => keyOf(r[key])).join('\u0000')
    if (!map.has(k)) map.set(k, { keys: keys.map((key) => keyOf(r[key])), values: [], rows: [] })
    const g = map.get(k)
    g.values.push(how === 'count' ? 1 : r[valueField])
    g.rows.push(r)
  }
  return [...map.values()].map((g) => ({ keys: g.keys, value: aggregate(g.values, how), rows: g.rows }))
}

export function quantiles(nums) {
  const s = [...nums].sort((a, b) => a - b)
  const q = (p) => {
    const pos = (s.length - 1) * p
    const lo = Math.floor(pos)
    const hi = Math.ceil(pos)
    return s[lo] + (s[hi] - s[lo]) * (pos - lo)
  }
  return [s[0], q(0.25), q(0.5), q(0.75), s[s.length - 1]]
}

// ---------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------

export function formatNumber(n, { full = false } = {}) {
  if (n === null || n === undefined || Number.isNaN(n)) return ''
  const abs = Math.abs(n)
  if (!full) {
    if (abs >= 1e9) return `${trim(n / 1e9)}B`
    if (abs >= 1e6) return `${trim(n / 1e6)}M`
    if (abs >= 1e4) return `${trim(n / 1e3)}k`
  }
  if (Number.isInteger(n)) return n.toLocaleString('en-GB')
  return n.toLocaleString('en-GB', { maximumFractionDigits: abs < 1 ? 3 : abs < 100 ? 2 : 1 })
}

function trim(n) {
  return Number(n.toFixed(Math.abs(n) < 10 ? 2 : 1)).toString()
}
