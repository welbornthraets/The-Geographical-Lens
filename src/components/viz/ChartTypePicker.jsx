import { useEffect, useMemo, useRef, useState } from 'react'
import { CaretDown, MagnifyingGlass, X } from '@phosphor-icons/react'
import { CHART_GROUPS, CHART_TYPES, CHART_TYPE_MAP } from '../../lib/viz/catalog'

// Searchable, grouped chart type dropdown (type "S" to find Sankey,
// Sunburst, Stacked bars and so on).
export default function ChartTypePicker({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const boxRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onDoc = (e) => !boxRef.current?.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    setTimeout(() => inputRef.current?.focus(), 0)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = q
      ? CHART_TYPES.filter((t) => t.label.toLowerCase().includes(q) || t.description.toLowerCase().includes(q))
          .sort((a, b) => Number(!a.label.toLowerCase().startsWith(q)) - Number(!b.label.toLowerCase().startsWith(q)))
      : CHART_TYPES
    return list
  }, [query])

  const current = CHART_TYPE_MAP[value]

  function pick(id) {
    onChange(id)
    setOpen(false)
    setQuery('')
  }

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 rounded-lg border border-line bg-white px-3 py-2.5 text-left text-sm text-paper hover:border-muted-2"
      >
        <span className="truncate">{current?.label || 'Choose a chart'}</span>
        <CaretDown size={14} className={`shrink-0 text-muted ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-40 mt-1 w-[min(22rem,calc(100vw-2.5rem))] rounded-lg border border-line bg-white shadow-[0_18px_40px_rgba(6,39,95,0.18)]">
          <div className="p-2">
            <div className="flex items-center gap-2 rounded-md border-2 border-brand px-2.5 py-1.5">
              <MagnifyingGlass size={14} className="text-muted" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && results[0] && pick(results[0].id)}
                placeholder="Search chart types"
                className="w-full bg-transparent text-sm text-paper outline-none"
              />
              {query && (
                <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
                  <X size={14} className="text-muted" />
                </button>
              )}
            </div>
          </div>
          <ul role="listbox" className="max-h-80 overflow-y-auto pb-2">
            {query
              ? results.map((t) => <Option key={t.id} t={t} active={t.id === value} onPick={pick} />)
              : CHART_GROUPS.map((g) => (
                  <li key={g.id}>
                    <p className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-muted-2">{g.label}</p>
                    <ul>
                      {CHART_TYPES.filter((t) => t.group === g.id).map((t) => (
                        <Option key={t.id} t={t} active={t.id === value} onPick={pick} />
                      ))}
                    </ul>
                  </li>
                ))}
            {query && results.length === 0 && <li className="px-3 py-3 text-sm text-muted">No chart matches “{query}”.</li>}
          </ul>
        </div>
      )}
    </div>
  )
}

function Option({ t, active, onPick }) {
  return (
    <li role="option" aria-selected={active}>
      <button
        type="button"
        onClick={() => onPick(t.id)}
        className={`block w-full border-b border-line/60 px-3 py-2 text-left hover:bg-surface-2 ${active ? 'bg-brand/5' : ''}`}
      >
        <span className={`block text-sm ${active ? 'font-semibold text-brand' : 'text-paper'}`}>{t.label}</span>
        <span className="block text-xs text-muted-2">{t.description}</span>
      </button>
    </li>
  )
}
