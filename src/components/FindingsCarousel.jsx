import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import FindingCard from './FindingCard'

const SLIDE_MS = 7000

// Cards per page must match the grid's column count at each breakpoint —
// otherwise a page holding more cards than fit in a row wraps and stacks
// vertically instead of staying a single sideways-sliding row.
function getPerPage() {
  if (typeof window === 'undefined') return 3
  if (window.innerWidth < 640) return 1
  if (window.innerWidth < 1024) return 2
  return 3
}

export default function FindingsCarousel({ findings }) {
  const reduce = useReducedMotion()
  const [perPage, setPerPage] = useState(getPerPage)
  const [page, setPage] = useState(0)

  useEffect(() => {
    function onResize() {
      setPerPage(getPerPage())
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const pageCount = Math.max(1, Math.ceil(findings.length / perPage))

  useEffect(() => {
    if (page >= pageCount) setPage(0)
  }, [pageCount, page])

  useEffect(() => {
    if (reduce || pageCount <= 1) return
    const id = setInterval(() => {
      setPage((p) => (p + 1) % pageCount)
    }, SLIDE_MS)
    return () => clearInterval(id)
  }, [reduce, pageCount])

  const current = findings.slice(page * perPage, page * perPage + perPage)
  const gridClass = perPage === 1 ? 'grid gap-5' : perPage === 2 ? 'grid gap-5 sm:grid-cols-2' : 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3'

  return (
    <div>
      <div className="relative overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={page}
            initial={reduce ? false : { x: 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={reduce ? undefined : { x: -60, opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className={gridClass}
          >
            {current.map((f) => (
              <FindingCard key={f.id} finding={f} active={false} onSelect={() => {}} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {pageCount > 1 && (
        <div className="mt-6 flex items-center gap-2">
          {Array.from({ length: pageCount }).map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Show findings page ${i + 1}`}
              onClick={() => setPage(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === page ? 'w-6 bg-scan' : 'w-1.5 bg-line hover:bg-muted-2'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
