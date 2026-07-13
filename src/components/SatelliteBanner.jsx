import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowSquareOut } from '@phosphor-icons/react'
import { useSiteCopy } from '../lib/content'

const DEFAULT_SATELLITE_HEADING = "This isn't a rendering — it's Africa, photographed by satellite"

// Real true-color satellite photographs of Africa, served live from NASA's
// GIBS imagery API (the same open service NASA's own Worldview tool is
// built on) — not a static asset, this fetches fresh from NASA each load.
const SNAPSHOT_BASE = 'https://wvs.earthdata.nasa.gov/api/v1/snapshot'
const AFRICA_BBOX = '-38,-20,40,52'

const FRAMES = [
  {
    date: '2024-06-15',
    label: 'June 2024 · dry season, northern Sahel',
    alt: 'True-color satellite photograph of Africa from NASA VIIRS, June 2024, showing clear skies over the Sahara and cloud bands near the equator.',
  },
  {
    date: '2024-01-15',
    label: 'January 2024 · wet season, southern Africa',
    alt: 'True-color satellite photograph of Africa from NASA VIIRS, January 2024, showing heavy cloud cover over southern Africa during its summer rains.',
  },
  {
    date: '2024-03-15',
    label: 'March 2024 · equinox transition, equatorial belt',
    alt: 'True-color satellite photograph of Africa from NASA VIIRS, March 2024, showing the seasonal cloud band shifting across the equatorial belt.',
  },
  {
    date: '2024-05-01',
    label: 'May 2024 · early rains, West Africa',
    alt: 'True-color satellite photograph of Africa from NASA VIIRS, May 2024, showing the onset of the wet season across West Africa.',
  },
  {
    date: '2024-07-01',
    label: 'July 2024 · Saharan dust plume, North Africa',
    alt: 'True-color satellite photograph of Africa from NASA VIIRS, July 2024, showing a large Saharan dust plume drifting over North Africa and the Sahel.',
  },
  {
    date: '2024-09-15',
    label: 'September 2024 · short rains, East Africa',
    alt: 'True-color satellite photograph of Africa from NASA VIIRS, September 2024, showing cloud cover associated with East Africa’s short rains.',
  },
  {
    date: '2024-10-15',
    label: 'October 2024 · wet season, Central Africa',
    alt: 'True-color satellite photograph of Africa from NASA VIIRS, October 2024, showing dense cloud cover over the Congo Basin during peak wet season.',
  },
  {
    date: '2024-12-15',
    label: 'December 2024 · Harmattan dust season, West Africa',
    alt: 'True-color satellite photograph of Africa from NASA VIIRS, December 2024, showing dry Harmattan haze over West Africa.',
  },
].map((frame) => ({
  ...frame,
  src: `${SNAPSHOT_BASE}?REQUEST=GetSnapshot&LAYERS=VIIRS_SNPP_CorrectedReflectance_TrueColor&CRS=EPSG:4326&TIME=${frame.date}&WRAP=day&BBOX=${AFRICA_BBOX}&FORMAT=image/jpeg&WIDTH=1600&HEIGHT=1600`,
}))

export default function SatelliteBanner() {
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const copy = useSiteCopy()

  useEffect(() => {
    if (reduce) return
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % FRAMES.length)
    }, 7000)
    return () => clearInterval(id)
  }, [reduce])

  const frame = FRAMES[index]

  return (
    <div className="relative h-[70vh] min-h-[420px] w-full overflow-hidden border-y border-line bg-abyss">
      <AnimatePresence mode="sync" initial={false}>
        <motion.img
          key={frame.src}
          src={frame.src}
          alt={frame.alt}
          loading="lazy"
          decoding="async"
          initial={{ opacity: 0, scale: reduce ? 1 : 1.02 }}
          animate={{ opacity: 1, scale: reduce ? 1 : 1.08 }}
          exit={{ opacity: 0 }}
          transition={{
            opacity: { duration: 1.6, ease: 'easeInOut' },
            scale: { duration: 7.6, ease: 'linear' },
          }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </AnimatePresence>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-abyss via-abyss/40 to-abyss/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-abyss/70 via-transparent to-transparent"
      />

      <div className="relative flex h-full items-end">
        <div className="mx-auto w-full max-w-6xl px-5 pb-10 sm:px-8 sm:pb-14">
          <h2 className="text-balance max-w-xl font-display text-3xl text-paper sm:text-4xl">
            {copy.satelliteBannerHeading || DEFAULT_SATELLITE_HEADING}
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
            Pulled live from NASA's GIBS imagery service, the same open feed behind NASA
            Worldview. The image above cycles through real capture dates across the year.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="coordinate text-[11px] text-scan">{frame.label}</span>
            <a
              href="https://worldview.earthdata.nasa.gov"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-muted-2 hover:text-scan"
            >
              Explore NASA Worldview
              <ArrowSquareOut size={12} />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
