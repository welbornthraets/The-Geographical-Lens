import { Link } from 'react-router-dom'
import { ArrowRight, GraduationCap } from '@phosphor-icons/react'
import { useSiteCopy } from '../lib/content'
import { PHOTOS } from '../data/photos'

const DEFAULT_HERO_SUBTITLE =
  'We are a youth led association of Makerere University students using GIS, remote sensing and field research to understand how Africa’s land, water, climate and cities are changing, and to share that knowledge with everyone.'

// Full width hero: Africa seen from orbit, with the association's headline.
// A single still image, no slideshow or motion.
export default function HeroSection() {
  const copy = useSiteCopy()
  const globe = PHOTOS.globe

  return (
    <section className="theme-dark relative isolate overflow-hidden bg-black">
      <img
        src={globe.src}
        srcSet={globe.srcSet}
        sizes="(min-width: 1024px) 62vw, 120vw"
        alt={globe.alt}
        fetchPriority="high"
        className="absolute -z-20 h-auto object-contain max-lg:-right-[30%] max-lg:top-1/2 max-lg:w-[120vw] max-lg:-translate-y-1/2 max-lg:opacity-60 lg:-right-[6%] lg:top-1/2 lg:w-[62vw] lg:max-w-[1000px] lg:-translate-y-1/2"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/80 to-black/0"
      />

      <div className="mx-auto flex min-h-[34rem] max-w-7xl items-center px-5 py-20 sm:px-8 lg:min-h-[40rem]">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm font-medium text-white">
            <GraduationCap size={18} weight="fill" className="text-leaf" />
            Youth led, student driven, Makerere University
          </p>
          <h1 className="text-balance mt-6 text-5xl font-bold leading-[1.04] tracking-tight text-white sm:text-6xl lg:text-7xl">
            Mapping a changing Africa
          </h1>
          <p className="text-pretty mt-6 max-w-xl text-lg leading-relaxed text-white/85">
            {copy.heroSubtitle || DEFAULT_HERO_SUBTITLE}
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              to="/publications"
              className="inline-flex items-center gap-2 rounded-full bg-leaf px-7 py-3.5 font-semibold text-white hover:bg-leaf-dim"
            >
              Explore our research
              <ArrowRight size={18} weight="bold" />
            </Link>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 rounded-full border-2 border-white/80 px-7 py-3 font-semibold text-white hover:bg-white hover:text-brand"
            >
              Who we are
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
