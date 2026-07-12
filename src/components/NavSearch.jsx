import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { MagnifyingGlass, X } from '@phosphor-icons/react'
import { usePublicationsData, useFindingsData, useFieldReportsData } from '../lib/content'

export default function NavSearch() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const containerRef = useRef(null)
  const inputRef = useRef(null)

  const publications = usePublicationsData()
  const findings = useFindingsData()
  const { items: fieldReports } = useFieldReportsData()

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []

    const pubMatches = publications
      .filter((p) => p.title?.toLowerCase().includes(q) || p.authors?.toLowerCase().includes(q))
      .map((p) => ({ key: `pub-${p.id}`, type: 'Publication', title: p.title, meta: p.date, to: `/publications/${p.id}` }))

    const findingMatches = findings
      .filter((f) => f.title?.toLowerCase().includes(q) || f.region?.toLowerCase().includes(q))
      .map((f) => ({ key: `finding-${f.id}`, type: 'Finding', title: f.title, meta: f.region, to: '/findings' }))

    const reportMatches = fieldReports
      .filter((r) => r.title?.toLowerCase().includes(q) || r.author?.toLowerCase().includes(q))
      .map((r) => ({ key: `report-${r.id}`, type: 'Field report', title: r.title, meta: r.region, to: `/field-reports/${r.id}` }))

    return [...pubMatches, ...findingMatches, ...reportMatches].slice(0, 8)
  }, [query, publications, findings, fieldReports])

  function close() {
    setOpen(false)
    setQuery('')
  }

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()

    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) close()
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') close()
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={open ? 'Close search' : 'Search'}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-11 w-11 items-center justify-center rounded-full text-paper transition-colors hover:text-scan"
      >
        {open ? <X size={20} /> : <MagnifyingGlass size={20} />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-full mt-2 w-[min(90vw,380px)] rounded-2xl border border-line bg-abyss/40 p-3 shadow-xl backdrop-blur-xl"
          >
            <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2.5">
              <MagnifyingGlass size={16} className="shrink-0 text-muted-2" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search publications, findings, field reports…"
                className="w-full bg-transparent text-sm text-paper placeholder:text-muted-2 outline-none"
              />
              {query && (
                <button type="button" aria-label="Clear search" onClick={() => setQuery('')}>
                  <X size={14} className="text-muted-2 hover:text-paper" />
                </button>
              )}
            </div>

            {query.trim() && (
              <div className="mt-2 max-h-80 overflow-y-auto">
                {results.length > 0 ? (
                  <ul className="flex flex-col gap-1">
                    {results.map((r) => (
                      <li key={r.key}>
                        <Link
                          to={r.to}
                          onClick={close}
                          className="flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-surface"
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-paper">{r.title}</span>
                            {r.meta && <span className="block truncate text-xs text-muted-2">{r.meta}</span>}
                          </span>
                          <span className="coordinate shrink-0 text-[10px] text-scan">{r.type}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-3 py-6 text-center text-xs text-muted-2">No matches for "{query}"</p>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
