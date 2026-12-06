import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowSquareOut,
  ChartBar,
  ClipboardText,
  Copy,
  FileArrowUp,
  FloppyDisk,
  Plus,
  Table as TableIcon,
  Trash,
  X,
  CaretDown,
} from '@phosphor-icons/react'
import ChartTypePicker from '../../components/viz/ChartTypePicker'
import VizChart from '../../components/viz/VizChart'
import { CHART_TYPE_MAP, EMPTY_VISUALIZATION, OPTION_DEFS, defaultOptions, guessMapping } from '../../lib/viz/catalog'
import { RAMPS, RAMP_GROUPS, SCHEMES } from '../../lib/viz/palette'
import { AGGREGATES, fromGrid, parseAny, toNumber } from '../../lib/viz/data'
import { propertyNames } from '../../lib/viz/geo'
import {
  deleteVisualization,
  fetchVisualizations,
  normalizeVisualization,
  upsertVisualization,
  uploadAttachment,
} from '../../lib/content'

const inputClass =
  'w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-paper outline-none focus:border-brand'


export default function VisualizationsPanel() {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)

  async function load() {
    try {
      setItems((await fetchVisualizations()).map((r) => ({ ...normalizeVisualization(r), slug: r.slug })))
      setError('')
    } catch (err) {
      setError(
        /relation .*visualizations|does not exist|schema cache/i.test(err.message)
          ? 'The visualizations table is not set up yet. Run supabase/visualizations.sql in the Supabase SQL editor, then reload.'
          : err.message,
      )
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function remove(v) {
    if (!confirm(`Delete “${v.title}”? Charts inserted in articles will stop showing.`)) return
    try {
      await deleteVisualization(v.uuid)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  if (editing) {
    return (
      <VizEditor
        initial={editing}
        onClose={() => setEditing(null)}
        onSaved={async () => {
          setEditing(null)
          await load()
        }}
      />
    )
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl text-paper">Data visualisations</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Upload a spreadsheet, choose from 35 chart and map types, and publish interactive figures. They appear on the
            public Data page and can be inserted into publications and field reports.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_VISUALIZATION })}
          className="inline-flex items-center gap-2 rounded-full bg-scan px-5 py-2.5 text-sm font-medium text-abyss"
        >
          <Plus size={16} weight="bold" /> New visualisation
        </button>
      </div>

      {error && <p className="mt-4 rounded-lg border border-earth/40 bg-earth/5 px-4 py-3 text-sm text-earth">{error}</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((v) => (
          <div key={v.uuid} className="flex flex-col rounded-xl border border-line bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-2.5 py-0.5 text-xs text-brand">
                <ChartBar size={12} /> {CHART_TYPE_MAP[v.chartType]?.label || v.chartType}
              </span>
              {!v.published && <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs text-muted">Draft</span>}
            </div>
            <p className="mt-3 font-medium text-paper">{v.title}</p>
            <p className="mt-1 text-xs text-muted-2">
              {v.data.rows.length} rows, {v.data.columns.length} columns
            </p>
            <div className="mt-auto flex flex-wrap gap-3 pt-4 text-xs">
              <button type="button" onClick={() => setEditing(v)} className="font-semibold text-scan">
                Edit
              </button>
              <button
                type="button"
                onClick={() => setEditing({ ...v, uuid: null, slug: '', title: `${v.title} (copy)` })}
                className="inline-flex items-center gap-1 text-muted hover:text-paper"
              >
                <Copy size={12} /> Duplicate
              </button>
              <a href={`/data/${v.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted hover:text-paper">
                <ArrowSquareOut size={12} /> View
              </a>
              <button type="button" onClick={() => remove(v)} className="ml-auto text-earth" aria-label="Delete">
                <Trash size={15} />
              </button>
            </div>
          </div>
        ))}
        {items.length === 0 && !error && (
          <p className="text-sm text-muted">No visualisations yet. Click “New visualisation” to build the first one.</p>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------

export function VizEditor({ initial, onClose, onSaved }) {
  const [viz, setViz] = useState(() => ({ ...EMPTY_VISUALIZATION, ...initial, options: { ...defaultOptions(initial.chartType), ...initial.options } }))
  const [tab, setTab] = useState(initial.data?.rows?.length ? 'chart' : 'data')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const type = CHART_TYPE_MAP[viz.chartType]
  const columns = viz.data.columns

  function update(patch) {
    setViz((v) => ({ ...v, ...patch }))
  }

  function setData(data) {
    setViz((v) => ({
      ...v,
      data,
      mapping: guessMapping(v.chartType, data.columns),
    }))
  }

  function setChartType(id) {
    setViz((v) => {
      const keep = {}
      // Keep column choices that still fit the new chart type.
      for (const slot of CHART_TYPE_MAP[id].slots) if (v.mapping[slot.key]) keep[slot.key] = v.mapping[slot.key]
      const guessed = guessMapping(id, v.data.columns)
      const mapping = { ...guessed, ...keep }
      if (CHART_TYPE_MAP[id].measure && v.mapping.value) {
        mapping.value = v.mapping.value
        mapping.agg = v.mapping.agg || 'sum'
      }
      return { ...v, chartType: id, mapping, options: { ...defaultOptions(id), ...pickShared(v.options, id) } }
    })
  }

  async function save(publish) {
    if (!viz.title.trim()) {
      setError('Give the visualisation a title (it is shown above the chart).')
      setTab('chart')
      return
    }
    setBusy(true)
    setError('')
    try {
      const size = JSON.stringify(viz.data).length
      if (size > 5 * 1024 * 1024) throw new Error('This dataset is larger than 5 MB. Remove columns or rows you do not need, or summarise it first.')
      const saved = await upsertVisualization({
        ...(viz.uuid ? { id: viz.uuid } : {}),
        slug: viz.slug || undefined,
        title: viz.title.trim(),
        description: viz.description,
        notes: viz.notes,
        source: viz.source,
        chart_type: viz.chartType,
        data: viz.data,
        mapping: viz.mapping,
        options: viz.options,
        published: publish ?? viz.published,
      })
      await onSaved(saved)
    } catch (err) {
      setError(/visualizations/.test(err.message) ? `${err.message}. Run supabase/visualizations.sql in Supabase first.` : err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="rounded-2xl border border-line bg-surface">
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
        <input
          value={viz.title}
          onChange={(e) => update({ title: e.target.value })}
          placeholder="Title of the visualisation"
          className="min-w-[14rem] flex-1 border-0 bg-transparent font-display text-xl text-paper outline-none placeholder:text-muted-2"
        />
        <button type="button" onClick={onClose} className="inline-flex items-center gap-1 text-sm text-muted hover:text-paper">
          <X size={16} /> Close
        </button>
      </div>

      <div className="flex gap-6 border-b border-line px-5">
        {[
          ['data', 'Data', TableIcon],
          ['chart', 'Chart', ChartBar],
        ].map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`-mb-px inline-flex items-center gap-2 border-b-2 py-3 text-sm font-medium ${tab === id ? 'border-brand text-paper' : 'border-transparent text-muted hover:text-paper'}`}
          >
            <Icon size={16} /> {label}
            {id === 'data' && columns.length > 0 && <span className="text-xs text-muted-2">({viz.data.rows.length})</span>}
          </button>
        ))}
      </div>

      <div className="p-5">
        {tab === 'data' ? (
          <DataTab data={viz.data} onChange={setData} onDone={() => setTab('chart')} />
        ) : (
          <ChartTab viz={viz} type={type} update={update} setChartType={setChartType} goToData={() => setTab('data')} />
        )}
      </div>

      {/* Stays at the bottom of the screen while scrolling a long form on a phone. */}
      <div className="sticky bottom-0 z-20 flex flex-wrap items-center gap-3 rounded-b-2xl border-t border-line bg-surface px-5 py-3 shadow-[0_-6px_16px_rgba(6,39,95,0.06)] sm:py-4">
        {error && <p className="w-full text-sm text-earth">{error}</p>}
        <label className="mr-auto inline-flex items-center gap-2 text-sm text-paper">
          <input type="checkbox" checked={viz.published} onChange={(e) => update({ published: e.target.checked })} className="h-4 w-4 accent-[#0a3a8f]" />
          Published (visible on the website)
        </label>
        <button type="button" onClick={onClose} className="text-sm text-muted">
          Cancel
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => save()}
          className="inline-flex items-center gap-2 rounded-full bg-scan px-5 py-2.5 text-sm font-medium text-abyss disabled:opacity-60"
        >
          <FloppyDisk size={16} /> {busy ? 'Saving…' : viz.uuid ? 'Save changes' : 'Save visualisation'}
        </button>
      </div>
    </div>
  )
}

function pickShared(options, typeId) {
  const out = {}
  for (const key of CHART_TYPE_MAP[typeId].options) if (options?.[key] !== undefined) out[key] = options[key]
  if (options?.geoUrl) out.geoUrl = options.geoUrl
  if (options?.geoNameField) out.geoNameField = options.geoNameField
  return out
}

// ---------------------------------------------------------------------------
// Data tab: upload, paste, or type into a grid.

function DataTab({ data, onChange, onDone }) {
  const fileRef = useRef(null)
  const [paste, setPaste] = useState('')
  const [showPaste, setShowPaste] = useState(false)
  const [error, setError] = useState('')
  const [page, setPage] = useState(0)
  const pageSize = 50

  async function handleFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (/\.xlsx?$/i.test(file.name)) {
      setError('Excel files: open the file in Excel or Google Sheets and save it as CSV, or copy the cells and use “Paste data”.')
      return
    }
    try {
      const text = await file.text()
      const parsed = parseAny(text, file.name)
      if (!parsed.columns.length) throw new Error('No columns were found in this file.')
      setError('')
      onChange(parsed)
      setPage(0)
    } catch (err) {
      setError(`Could not read this file: ${err.message}`)
    }
  }

  function usePaste() {
    try {
      const parsed = parseAny(paste)
      if (!parsed.columns.length) throw new Error('Nothing to read. Copy cells including the header row.')
      onChange(parsed)
      setShowPaste(false)
      setPaste('')
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  function emptyTable() {
    onChange(
      fromGrid(
        ['Category', 'Value'],
        [
          { Category: 'A', Value: '10' },
          { Category: 'B', Value: '20' },
          { Category: 'C', Value: '15' },
        ],
      ),
    )
  }

  // Grid edits keep strings while typing; types are re-checked afterwards.
  function editCell(rowIndex, col, value) {
    const rows = data.rows.map((r, i) => (i === rowIndex ? { ...r, [col]: value } : r))
    onChange({ columns: data.columns, rows })
  }

  function retype() {
    const header = data.columns.map((c) => c.name)
    onChange(fromGrid(header, data.rows.map((r) => Object.fromEntries(header.map((h) => [h, r[h] === null || r[h] === undefined ? '' : String(r[h])])))))
  }

  function renameColumn(old, name) {
    if (!name || name === old || data.columns.some((c) => c.name === name)) return
    onChange({
      columns: data.columns.map((c) => (c.name === old ? { ...c, name } : c)),
      rows: data.rows.map((r) => {
        const { [old]: v, ...rest } = r
        return { ...rest, [name]: v }
      }),
    })
  }

  function setType(name, type) {
    onChange({
      columns: data.columns.map((c) => (c.name === name ? { ...c, type } : c)),
      rows: data.rows.map((r) => ({ ...r, [name]: type === 'number' ? toNumber(r[name]) : r[name] === null ? '' : r[name] })),
    })
  }

  function addRow() {
    onChange({ columns: data.columns, rows: [...data.rows, Object.fromEntries(data.columns.map((c) => [c.name, c.type === 'number' ? null : '']))] })
    setPage(Math.floor(data.rows.length / pageSize))
  }

  function addColumn() {
    let n = data.columns.length + 1
    while (data.columns.some((c) => c.name === `Column ${n}`)) n += 1
    const name = `Column ${n}`
    onChange({ columns: [...data.columns, { name, type: 'text' }], rows: data.rows.map((r) => ({ ...r, [name]: '' })) })
  }

  function deleteRow(i) {
    onChange({ columns: data.columns, rows: data.rows.filter((_, idx) => idx !== i) })
  }

  function deleteColumn(name) {
    if (!confirm(`Delete the column “${name}”?`)) return
    onChange({
      columns: data.columns.filter((c) => c.name !== name),
      rows: data.rows.map((r) => {
        const { [name]: _drop, ...rest } = r
        return rest
      }),
    })
  }

  const pages = Math.max(1, Math.ceil(data.rows.length / pageSize))
  const visible = data.rows.slice(page * pageSize, page * pageSize + pageSize)

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-2 text-sm text-paper hover:border-brand">
          <FileArrowUp size={16} /> Upload CSV, TSV, JSON or GeoJSON
        </button>
        <button type="button" onClick={() => setShowPaste((v) => !v)} className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-2 text-sm text-paper hover:border-brand">
          <ClipboardText size={16} /> Paste data
        </button>
        {data.columns.length === 0 && (
          <button type="button" onClick={emptyTable} className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-2 text-sm text-paper hover:border-brand">
            <TableIcon size={16} /> Type it in
          </button>
        )}
        <input ref={fileRef} type="file" accept=".csv,.tsv,.txt,.json,.geojson,.xls,.xlsx,text/csv,application/json" className="hidden" onChange={handleFile} />
      </div>
      <p className="mt-2 text-xs text-muted-2">
        From Excel or Google Sheets: select the cells including the header row, copy, then use Paste data. The first row is
        used as column names.
      </p>

      {showPaste && (
        <div className="mt-4">
          <textarea
            value={paste}
            onChange={(e) => setPaste(e.target.value)}
            rows={8}
            placeholder={'country\tvalue\nUganda\t45.9\nKenya\t52.4'}
            className={`${inputClass} font-mono text-xs`}
          />
          <button type="button" onClick={usePaste} className="mt-2 rounded-full bg-scan px-4 py-2 text-sm text-abyss">
            Use this data
          </button>
        </div>
      )}

      {error && <p className="mt-3 text-sm text-earth">{error}</p>}

      {data.columns.length > 0 && (
        <>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">
              {data.rows.length} rows and {data.columns.length} columns. Click a cell to edit it.
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={addRow} className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs text-paper hover:border-brand">
                Add row
              </button>
              <button type="button" onClick={addColumn} className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs text-paper hover:border-brand">
                Add column
              </button>
              <button type="button" onClick={retype} className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs text-paper hover:border-brand" title="Check every column again for numbers and dates">
                Detect column types
              </button>
            </div>
          </div>
          <div className="mt-3 max-h-[520px] overflow-auto rounded-lg border border-line bg-white">
            <table className="w-full min-w-max border-collapse text-sm">
              <thead className="sticky top-0 z-10 bg-surface-2">
                <tr>
                  <th className="w-10 border-b border-line" />
                  {data.columns.map((c) => (
                    <th key={c.name} className="min-w-[9rem] border-b border-l border-line px-2 py-1.5 text-left align-top">
                      <input
                        defaultValue={c.name}
                        key={c.name}
                        onBlur={(e) => renameColumn(c.name, e.target.value.trim())}
                        className="w-full bg-transparent font-semibold text-paper outline-none focus:bg-white"
                        aria-label="Column name"
                      />
                      <div className="mt-1 flex items-center gap-1">
                        <select value={c.type} onChange={(e) => setType(c.name, e.target.value)} className="rounded border border-line bg-white px-1 py-0.5 text-[11px] text-muted">
                          <option value="text">Text</option>
                          <option value="number">Number</option>
                          <option value="date">Date</option>
                        </select>
                        <button type="button" onClick={() => deleteColumn(c.name)} className="ml-auto text-muted-2 hover:text-earth" aria-label={`Delete column ${c.name}`}>
                          <X size={12} />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map((r, i) => {
                  const rowIndex = page * pageSize + i
                  return (
                    <tr key={rowIndex} className="group">
                      <td className="border-b border-line/70 px-1 text-center text-[11px] text-muted-2">
                        <span className="group-hover:hidden">{rowIndex + 1}</span>
                        <button type="button" onClick={() => deleteRow(rowIndex)} className="hidden text-earth group-hover:inline" aria-label={`Delete row ${rowIndex + 1}`}>
                          <X size={12} />
                        </button>
                      </td>
                      {data.columns.map((c) => (
                        <td key={c.name} className="border-b border-l border-line/70 p-0">
                          <input
                            value={r[c.name] === null || r[c.name] === undefined ? '' : String(r[c.name])}
                            onChange={(e) => editCell(rowIndex, c.name, e.target.value)}
                            onBlur={(e) => c.type === 'number' && editCell(rowIndex, c.name, toNumber(e.target.value))}
                            className={`w-full bg-transparent px-2 py-1 text-paper outline-none focus:bg-brand/5 ${c.type === 'number' ? 'text-right tabular-nums' : ''}`}
                          />
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {pages > 1 && (
            <div className="mt-2 flex items-center justify-end gap-3 text-sm text-muted">
              <button type="button" disabled={page === 0} onClick={() => setPage((p) => p - 1)} className="rounded border border-line px-3 py-1 disabled:opacity-40">
                Previous
              </button>
              <span>
                Rows {page * pageSize + 1} to {Math.min(data.rows.length, (page + 1) * pageSize)}
              </span>
              <button type="button" disabled={page >= pages - 1} onClick={() => setPage((p) => p + 1)} className="rounded border border-line px-3 py-1 disabled:opacity-40">
                Next
              </button>
            </div>
          )}
          <button type="button" onClick={onDone} className="mt-5 inline-flex items-center gap-2 rounded-full bg-scan px-5 py-2.5 text-sm font-medium text-abyss">
            <ChartBar size={16} /> Next: build the chart
          </button>
        </>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Chart tab: type, columns, live preview, annotate and refine.

function ColumnSelect({ label, value, onChange, columns, type, required, multi }) {
  const usable = columns.filter((c) => type !== 'number' || c.type === 'number')
  if (multi) {
    const selected = value || []
    return (
      <div className="min-w-[12rem] flex-1">
        <span className="text-xs text-muted">{label}</span>
        <div className="mt-1 flex flex-wrap gap-1.5 rounded-lg border border-line bg-white p-2">
          {usable.map((c) => {
            const on = selected.includes(c.name)
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => onChange(on ? selected.filter((n) => n !== c.name) : [...selected, c.name])}
                className={`rounded-full border px-2.5 py-0.5 text-xs ${on ? 'border-brand bg-brand text-white' : 'border-line text-paper'}`}
              >
                {c.name}
              </button>
            )
          })}
        </div>
      </div>
    )
  }
  return (
    <label className="min-w-[10rem] flex-1">
      <span className="text-xs text-muted">{label}</span>
      <select value={value || ''} onChange={(e) => onChange(e.target.value)} className={`${inputClass} mt-1`}>
        <option value="">{required ? 'Choose a column' : 'None'}</option>
        {usable.map((c) => (
          <option key={c.name} value={c.name}>
            {c.name}
            {c.type !== 'text' ? ` (${c.type})` : ''}
          </option>
        ))}
      </select>
    </label>
  )
}

function ChartTab({ viz, type, update, setChartType, goToData }) {
  const columns = viz.data.columns
  const m = viz.mapping
  const setMapping = (patch) => update({ mapping: { ...m, ...patch } })
  const setOption = (key, value) => update({ options: { ...viz.options, [key]: value } })

  const preview = useMemo(
    () => ({ ...viz }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [viz.chartType, viz.data, viz.mapping, viz.options, viz.title],
  )

  if (!columns.length) {
    return (
      <div className="rounded-lg border border-dashed border-line p-10 text-center">
        <p className="text-sm text-muted">Add data first.</p>
        <button type="button" onClick={goToData} className="mt-3 rounded-full bg-scan px-4 py-2 text-sm text-abyss">
          Go to Data
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-full sm:w-72">
          <span className="text-xs text-muted">Chart</span>
          <div className="mt-1">
            <ChartTypePicker value={viz.chartType} onChange={setChartType} />
          </div>
        </div>
        {type.slots.map((slot) => (
          <ColumnSelect
            key={slot.key}
            label={slot.label}
            value={m[slot.key]}
            onChange={(v) => setMapping({ [slot.key]: v })}
            columns={columns}
            type={slot.type}
            required={slot.required}
            multi={slot.multi}
          />
        ))}
        {type.measure && (
          <>
            <label className="min-w-[9rem]">
              <span className="text-xs text-muted">Measure</span>
              <select value={m.agg || 'sum'} onChange={(e) => setMapping({ agg: e.target.value })} className={`${inputClass} mt-1`}>
                {AGGREGATES.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </label>
            {m.agg !== 'count' && (
              <ColumnSelect
                label="Column"
                value={m.value}
                onChange={(v) => setMapping({ value: v })}
                columns={columns}
                type={m.agg === 'distinct' ? 'any' : 'number'}
                required
              />
            )}
          </>
        )}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0 rounded-xl border border-line bg-white p-4">
          {viz.title && <p className="text-lg font-bold text-paper">{viz.title}</p>}
          {viz.description && <p className="mt-1 text-sm text-muted">{viz.description}</p>}
          <div className="mt-3">
            <VizChart viz={preview} />
          </div>
          {viz.notes && <p className="mt-3 text-sm text-muted">{viz.notes}</p>}
          {viz.source && <p className="mt-3 border-t border-line pt-2 text-xs text-muted-2">Source: {viz.source}</p>}
        </div>

        <aside className="rounded-xl border border-line bg-surface-2 p-4">
          <p className="border-b border-line pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-2">Annotate</p>
          <div className="mt-3 space-y-3">
            <label className="block">
              <span className="text-sm text-paper">Description</span>
              <textarea rows={3} value={viz.description} onChange={(e) => update({ description: e.target.value })} placeholder="One or two sentences: what should readers notice?" className={`${inputClass} mt-1`} />
            </label>
            <label className="block">
              <span className="text-sm text-paper">Notes</span>
              <textarea rows={2} value={viz.notes} onChange={(e) => update({ notes: e.target.value })} placeholder="Method, caveats, definitions" className={`${inputClass} mt-1`} />
            </label>
            <label className="block">
              <span className="text-sm text-paper">Source</span>
              <input value={viz.source} onChange={(e) => update({ source: e.target.value })} placeholder="For example: UBOS, 2024 census" className={`${inputClass} mt-1`} />
            </label>
          </div>

          {type.options.length > 0 && (
            <>
              <p className="mt-6 border-b border-line pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-2">Refine</p>
              <div className="mt-3 space-y-3">
                {type.options.map((key) => (
                  <OptionControl key={key} id={key} def={OPTION_DEFS[key]} value={viz.options[key] ?? type.defaults?.[key] ?? OPTION_DEFS[key].default} onChange={(v) => setOption(key, v)} />
                ))}
                {type.options.includes('mapBase') && (viz.options.mapBase || 'africa') === 'custom' && (
                  <CustomBoundaries options={viz.options} update={(patch) => update({ options: { ...viz.options, ...patch } })} />
                )}
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  )
}

function OptionControl({ id, def, value, onChange }) {
  if (def.kind === 'ramp') {
    const groups = RAMP_GROUPS.map((g) => ({ label: g.label, items: g.items.map(([v, label]) => ({ value: v, label, colors: RAMPS[v], gradient: true })) }))
    return <SwatchPicker label={def.label} value={value} onChange={onChange} groups={groups} />
  }
  if (def.kind === 'scheme') {
    const groups = [{ label: '', items: Object.entries(SCHEMES).map(([v, s]) => ({ value: v, label: s.label, colors: s.colors })) }]
    return <SwatchPicker label={def.label} value={value} onChange={onChange} groups={groups} />
  }
  if (def.kind === 'bool') {
    return (
      <label className="flex items-start gap-2 text-sm text-paper">
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#0a3a8f]" />
        {def.label}
      </label>
    )
  }
  if (def.kind === 'radio') {
    return (
      <fieldset>
        <legend className="text-sm font-medium text-paper">{def.label}</legend>
        <div className="mt-1 space-y-1">
          {def.choices.map(([v, label]) => (
            <label key={v} className="flex items-center gap-2 text-sm text-paper">
              <input type="radio" name={id} checked={value === v} onChange={() => onChange(v)} className="h-4 w-4 accent-[#0a3a8f]" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
    )
  }
  if (def.kind === 'select') {
    return (
      <label className="block">
        <span className="text-sm text-paper">{def.label}</span>
        <select value={value} onChange={(e) => onChange(e.target.value)} className={`${inputClass} mt-1`}>
          {def.choices.map(([v, label]) => (
            <option key={v} value={v}>
              {label}
            </option>
          ))}
        </select>
      </label>
    )
  }
  if (def.kind === 'number') {
    return (
      <label className="block">
        <span className="text-sm text-paper">{def.label}</span>
        <input type="number" min={def.min} max={def.max} value={value} onChange={(e) => onChange(Number(e.target.value))} className={`${inputClass} mt-1`} />
        {def.hint && <span className="text-xs text-muted-2">{def.hint}</span>}
      </label>
    )
  }
  return (
    <label className="block">
      <span className="text-sm text-paper">{def.label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} className={`${inputClass} mt-1`} />
    </label>
  )
}

function Swatch({ colors, gradient }) {
  return gradient ? (
    <span className="block h-4 w-full rounded" style={{ background: `linear-gradient(90deg, ${colors.join(', ')})` }} />
  ) : (
    <span className="flex h-4 w-full overflow-hidden rounded">
      {colors.map((c) => (
        <span key={c} className="h-full flex-1" style={{ background: c }} />
      ))}
    </span>
  )
}

// A dropdown of colour scales or colour sets, each shown as a strip.
function SwatchPicker({ label, value, onChange, groups }) {
  const [open, setOpen] = useState(false)
  const all = groups.flatMap((g) => g.items)
  const current = all.find((i) => i.value === value) || all[0]
  return (
    <div>
      <span className="text-sm text-paper">{label}</span>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="mt-1 flex w-full items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-left text-sm text-paper hover:border-brand"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate">{current.label}</span>
          <span className="mt-1 block">
            <Swatch colors={current.colors} gradient={current.gradient} />
          </span>
        </span>
        <CaretDown size={14} className={`shrink-0 text-muted ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="mt-1 max-h-80 overflow-y-auto rounded-lg border border-line bg-white p-2 shadow-[0_12px_32px_rgba(6,39,95,0.12)]" role="listbox" aria-label={label}>
          {groups.map((g) => (
            <div key={g.label || 'all'} className="mb-2 last:mb-0">
              {g.label && <p className="px-1 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-wider text-muted-2">{g.label}</p>}
              {g.items.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  role="option"
                  aria-selected={item.value === current.value}
                  onClick={() => {
                    onChange(item.value)
                    setOpen(false)
                  }}
                  className={`block w-full rounded-md px-2 py-1.5 text-left text-xs text-paper hover:bg-surface-2 ${item.value === current.value ? 'bg-brand/10 ring-1 ring-brand/40' : ''}`}
                >
                  <span className="block pb-1">{item.label}</span>
                  <Swatch colors={item.colors} gradient={item.gradient} />
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function CustomBoundaries({ options, update }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [props, setProps] = useState([])

  useEffect(() => {
    if (!options.geoUrl) return
    let cancelled = false
    fetch(options.geoUrl)
      .then((r) => r.json())
      .then((json) => !cancelled && setProps(propertyNames(json)))
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [options.geoUrl])

  async function onFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const json = JSON.parse(await file.text())
      if (json.type !== 'FeatureCollection') throw new Error('The file must be a GeoJSON FeatureCollection.')
      const names = propertyNames(json)
      const url = await uploadAttachment(new File([JSON.stringify(json)], file.name.replace(/\.\w+$/, '') + '.geojson', { type: 'application/geo+json' }), 'boundaries')
      setProps(names)
      update({ geoUrl: url, geoNameField: names.find((n) => /name|district|region|county|admin/i.test(n)) || names[0] || 'name' })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="rounded-lg border border-line bg-white p-3">
      <p className="text-sm text-paper">Boundary file (GeoJSON in longitude and latitude, WGS 84)</p>
      <input type="file" accept=".json,.geojson,application/geo+json" onChange={onFile} className="mt-2 w-full text-xs text-muted" />
      {busy && <p className="mt-1 text-xs text-muted">Uploading…</p>}
      {error && <p className="mt-1 text-xs text-earth">{error}</p>}
      {options.geoUrl && props.length > 0 && (
        <label className="mt-3 block">
          <span className="text-xs text-muted">Property that holds the region name</span>
          <select value={options.geoNameField || ''} onChange={(e) => update({ geoNameField: e.target.value })} className={`${inputClass} mt-1`}>
            {props.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
      )}
      <p className="mt-2 text-xs text-muted-2">Tip: Uganda district boundaries can be exported as GeoJSON from QGIS or downloaded from the Humanitarian Data Exchange.</p>
    </div>
  )
}
