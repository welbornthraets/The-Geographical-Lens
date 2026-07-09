import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ArrowRight, Compass } from '@phosphor-icons/react'
import Globe from './Globe'

const WORDS = ['Forests.', 'Rivers.', 'Cities.', 'Farmland.']

const TRUST_ITEMS = [
  { label: '58+ studies reviewed', dot: 'bg-scan' },
  { label: '6 regions covered', dot: 'bg-earth' },
  { label: '40 yrs of satellite archive', dot: 'bg-scan' },
]

export default function HeroSection() {
  const reduce = useReducedMotion()

  return (
    <div className="relative overflow-hidden border-b border-line bg-topo">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(51,225,200,0.10),transparent)]"
      />

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-40 sm:opacity-90">
        <Globe size={560} className="h-[420px] w-[420px] sm:h-[560px] sm:w-[560px]" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-abyss via-abyss/75 to-abyss/10 sm:from-abyss sm:via-abyss/50 sm:to-transparent"
      />

      {!reduce && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-scan/70 to-transparent"
          initial={{ top: '-5%' }}
          animate={{ top: '105%' }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
        />
      )}

      <div className="relative mx-auto flex max-w-6xl flex-col px-5 pb-20 pt-32 sm:px-8 sm:pb-28 sm:pt-40">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-surface/60 py-1.5 pl-2.5 pr-3.5 backdrop-blur"
        >
          <span className="relative flex h-1.5 w-1.5">
            {!reduce && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-scan opacity-75" />
            )}
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-scan" />
          </span>
          <span className="coordinate text-[11px] text-scan">
            SATELLITE-DERIVED RESEARCH · PUBLIC EDITION
          </span>
        </motion.div>

        <motion.h1
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="text-balance mt-6 max-w-3xl font-display text-5xl font-medium leading-[1.05] text-paper sm:text-6xl md:text-7xl"
        >
          Watching Africa's{' '}
          <span className="italic text-scan">
            <RotatingWord reduce={reduce} />
          </span>
          <br />
          from orbit.
        </motion.h1>

        <motion.p
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="text-balance mt-6 max-w-xl text-lg leading-relaxed text-muted"
        >
          The Geographical Lens translates peer-reviewed remote sensing and geospatial
          research into stories any reader can follow — tracking how the continent's land,
          water, and cities are actually changing.
        </motion.p>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="mt-9 flex flex-wrap items-center gap-4"
        >
          <Link
            to="/findings"
            className="group inline-flex items-center gap-2 rounded-full bg-scan px-6 py-3 text-sm font-medium text-abyss shadow-[0_0_0_rgba(51,225,200,0)] transition-all duration-200 hover:scale-[1.03] hover:shadow-[0_0_28px_rgba(51,225,200,0.35)] active:scale-[0.98]"
          >
            Explore the findings
            <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
          <Link
            to="/publications"
            className="group inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 text-sm text-paper transition-all duration-200 hover:border-scan/50 hover:bg-surface"
          >
            <Compass size={16} className="text-muted transition-colors duration-200 group-hover:text-scan" />
            Browse publications
          </Link>
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line/70 pt-6"
        >
          {TRUST_ITEMS.map((item) => (
            <span key={item.label} className="coordinate flex items-center gap-2 text-[11px] text-muted-2">
              <span className={`h-1 w-1 rounded-full ${item.dot}`} />
              {item.label}
            </span>
          ))}
        </motion.div>
      </div>
    </div>
  )
}

function RotatingWord({ reduce }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (reduce) return
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % WORDS.length)
    }, 2400)
    return () => clearInterval(id)
  }, [reduce])

  if (reduce) return <span>{WORDS[0]}</span>

  return (
    <span className="relative inline-block h-[1.1em] w-[10ch] overflow-hidden align-bottom">
      <AnimatePresence mode="wait">
        <motion.span
          key={WORDS[index]}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          {WORDS[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
