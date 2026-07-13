import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

const IMAGES = Object.values(
  import.meta.glob('../topo/*.{jpg,jpeg,png}', { eager: true, import: 'default' })
)

const SLIDE_MS = 9000

export default function SiteBackground() {
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (reduce || IMAGES.length <= 1) return
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % IMAGES.length)
    }, SLIDE_MS)
    return () => clearInterval(id)
  }, [reduce])

  if (IMAGES.length === 0) return null

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-abyss" aria-hidden="true">
      <AnimatePresence mode="sync" initial={false}>
        <motion.img
          key={IMAGES[index]}
          src={IMAGES[index]}
          alt=""
          decoding="async"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 2, ease: 'easeInOut' }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-b from-abyss/45 via-abyss/55 to-abyss/80" />
    </div>
  )
}
