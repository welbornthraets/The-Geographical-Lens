import { useRef, useState } from 'react'
import { motion, useReducedMotion, animate } from 'framer-motion'

export default function StatCounter({ value, suffix = '', label, duration = 1.4 }) {
  const [display, setDisplay] = useState(reduceStart(value))
  const started = useRef(false)
  const reduce = useReducedMotion()

  const numeric = typeof value === 'number' ? value : parseFloat(value)
  const isNumeric = !Number.isNaN(numeric) && typeof value === 'number'

  const handleEnter = () => {
    if (started.current) return
    started.current = true
    if (reduce || !isNumeric) {
      setDisplay(value)
      return
    }
    animate(0, numeric, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    })
  }

  return (
    <motion.div onViewportEnter={handleEnter} viewport={{ once: true, margin: '-40px' }}>
      <div className="font-display text-4xl text-paper sm:text-5xl">
        {display}
        {suffix}
      </div>
      <p className="mt-2 text-sm text-muted">{label}</p>
    </motion.div>
  )
}

function reduceStart(value) {
  return typeof value === 'number' ? 0 : value
}
