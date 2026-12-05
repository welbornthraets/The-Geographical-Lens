import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowDown } from '@phosphor-icons/react'
import { useHeroImagesData, useSiteCopy } from '../lib/content'
import { HERO_ROTATION } from '../data/photos'

const DEFAULT_HERO_SUBTITLE =
  "The Geographical Lens translates peer-reviewed remote sensing and geospatial research into stories any reader can follow — tracking how the continent's land, water, and cities are actually changing."

const WORDS = ['forests', 'rivers', 'cities', 'farmland', 'lakes', 'coastlines', 'savannas', 'climate']

const SLIDE_MS = 7000

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduce(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return reduce
}

// Downloads an image before it is shown, so the crossfade never reveals a
// half-loaded or broken frame.
function preload(src, srcSet) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    if (srcSet) {
      img.sizes = '100vw'
      img.srcset = srcSet
    }
    img.src = src
    img.onload = () => resolve()
    img.onerror = reject
  })
}

function useHeroSlides() {
  const adminImages = useHeroImagesData()
  // Admin-managed photos (from the Hero photos tab) take over the rotation
  // once they exist; the local set is the fast-loading default.
  const custom = adminImages.filter((img) => img.imageUrl)
  if (custom.length === 0) return HERO_ROTATION
  return [
    HERO_ROTATION[0],
    ...custom.map((img) => ({ id: img.id, src: img.imageUrl, alt: '', credit: img.caption })),
  ]
}

export default function HeroSection() {
  const reduce = usePrefersReducedMotion()
  const copy = useSiteCopy()
  const slides = useHeroSlides()
  const [ready, setReady] = useState([0]) // indexes that have finished downloading
  const [index, setIndex] = useState(0)

  // Advance only to slides whose image has downloaded.
  useEffect(() => {
    if (reduce || slides.length <= 1) return
    const id = setInterval(() => {
      setIndex((i) => {
        const next = (i + 1) % slides.length
        return ready.includes(next) ? next : ready.includes(0) && next !== 0 ? 0 : i
      })
    }, SLIDE_MS)
    return () => clearInterval(id)
  }, [reduce, slides.length, ready])

  // Warm the remaining slides after the first paint, one at a time.
  useEffect(() => {
    if (reduce || slides.length <= 1) return
    let cancelled = false
    const run = async () => {
      for (let i = 1; i < slides.length; i++) {
        try {
          await preload(slides[i].src, slides[i].srcSet)
          if (!cancelled) setReady((r) => (r.includes(i) ? r : [...r, i]))
        } catch {
          // skip images that fail to load
        }
      }
    }
    // Wait until the page has fully loaded and settled, so the slideshow
    // never competes with the first paint for bandwidth.
    let timer
    const start = () => {
      timer = setTimeout(run, 3000)
    }
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => {
      cancelled = true
      clearTimeout(timer)
      window.removeEventListener('load', start)
    }
  }, [slides, reduce])

  const current = slides[index] ?? slides[0]

  return (
    <section className="theme-dark relative isolate flex min-h-[88svh] items-end overflow-hidden bg-abyss text-paper">
      {slides.map((slide, i) =>
        i === 0 || ready.includes(i) ? (
          <img
            key={slide.id}
            src={slide.src}
            srcSet={slide.srcSet}
            sizes="100vw"
            alt={i === index ? slide.alt : ''}
            aria-hidden={i !== index}
            fetchPriority={i === 0 ? 'high' : 'low'}
            decoding={i === 0 ? 'sync' : 'async'}
            className={`absolute inset-0 -z-20 h-full w-full object-cover transition-opacity duration-[1600ms] ease-in-out ${
              i === index ? 'opacity-100' : 'opacity-0'
            } ${i === index && !reduce ? 'ken-burns' : ''}`}
          />
        ) : null,
      )}

      {/* Legibility scrims */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/35 to-black/30" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black/55 via-black/10 to-transparent" />

      <div className="mx-auto w-full max-w-6xl px-5 pb-16 pt-36 sm:px-8 sm:pb-24">
        <p className="kicker page-enter text-[#e9c46a]">Remote sensing · Africa</p>
        <h1
          className="text-balance page-enter mt-5 max-w-4xl font-display text-[2.75rem] font-normal leading-[1.02] text-white sm:text-7xl md:text-[5.5rem]"
          style={{ animationDelay: '60ms' }}
        >
          What satellites reveal about Africa’s <RotatingWord reduce={reduce} />
        </h1>

        <p
          className="text-pretty page-enter mt-7 max-w-xl text-lg leading-relaxed text-white/85 sm:text-xl"
          style={{ animationDelay: '140ms' }}
        >
          {copy.heroSubtitle || DEFAULT_HERO_SUBTITLE}
        </p>

        <div className="page-enter mt-10 flex flex-wrap items-center gap-3" style={{ animationDelay: '220ms' }}>
          <Link
            to="/findings"
            className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#17140f] transition-colors hover:bg-[#e9c46a]"
          >
            Explore the findings
            <ArrowRight size={16} weight="bold" className="transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
          <Link
            to="/publications"
            className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:border-white hover:bg-white/10"
          >
            Read the research
          </Link>
        </div>

        <div className="mt-14 flex items-end justify-between gap-6 border-t border-white/20 pt-5 text-xs text-white/70">
          <a href="#featured" className="inline-flex items-center gap-2 hover:text-white">
            <ArrowDown size={14} />
            Scroll to explore
          </a>
          {current.credit && <span className="text-right">Photo: {current.credit}</span>}
        </div>
      </div>
    </section>
  )
}

function RotatingWord({ reduce }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (reduce) return
    const id = setInterval(() => setIndex((i) => (i + 1) % WORDS.length), 2600)
    return () => clearInterval(id)
  }, [reduce])

  return (
    <span className="relative inline-block italic text-[#e9c46a]">
      {/* Invisible longest word reserves width so the line never reflows */}
      <span aria-hidden="true" className="invisible">coastlines.</span>
      <span key={WORDS[index]} className="fade-in absolute left-0 top-0" aria-live="off">
        {WORDS[index]}.
      </span>
    </span>
  )
}
