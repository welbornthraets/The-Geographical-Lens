import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ArrowRight, Compass } from '@phosphor-icons/react'
import { useHeroImagesData, useSiteCopy } from '../lib/content'

const DEFAULT_HERO_SUBTITLE =
  "The Geographical Lens translates peer-reviewed remote sensing and geospatial research into stories any reader can follow — tracking how the continent's land, water, and cities are actually changing."

const WORDS = [
  'Forests.',
  'Rivers.',
  'Cities.',
  'Farmland.',
  'Topography.',
  'Lakes.',
  'National Parks.',
  'Land Cover.',
  'Climate.',
]

export default function HeroSection() {
  const reduce = useReducedMotion()
  const heroImages = useHeroImagesData()
  const copy = useSiteCopy()

  return (
    <div
      className="relative overflow-hidden bg-abyss"
      style={{
        maskImage: 'linear-gradient(to bottom, black 0%, black 88%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 88%, transparent 100%)',
      }}
    >
      <HeroBackgroundPhotos images={heroImages} reduce={reduce} />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-abyss/85 via-abyss/55 to-abyss/5 sm:from-abyss sm:via-abyss/50 sm:to-transparent"
      />

      <div className="relative mx-auto flex max-w-6xl flex-col px-5 pb-20 pt-32 sm:px-8 sm:pb-28 sm:pt-40">
        <motion.h1
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="text-balance mt-6 max-w-3xl font-display text-5xl font-medium leading-[1.05] text-paper sm:text-6xl md:text-7xl"
        >
          What satellite data reveals about Africa's{' '}
          <span className="italic text-scan">
            <RotatingWord reduce={reduce} />
          </span>
        </motion.h1>

        <motion.p
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="text-balance mt-6 max-w-xl text-lg leading-relaxed text-muted"
        >
          {copy.heroSubtitle || DEFAULT_HERO_SUBTITLE}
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
      </div>
    </div>
  )
}

function HeroBackgroundPhotos({ images, reduce }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (reduce || images.length <= 1) return
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % images.length)
    }, 5000)
    return () => clearInterval(id)
  }, [reduce, images.length])

  if (images.length === 0) return null

  const current = images[index % images.length]

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-45 sm:opacity-55">
      <AnimatePresence mode="sync" initial={false}>
        <motion.img
          key={current.id}
          src={current.imageUrl}
          alt=""
          decoding="async"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.8, ease: 'easeInOut' }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </AnimatePresence>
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
    <span className="relative inline-block h-[1.1em] w-[16ch] overflow-hidden align-bottom">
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
