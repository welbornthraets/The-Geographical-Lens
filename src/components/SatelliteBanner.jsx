import { useEffect, useRef, useState } from 'react'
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
  src: `${SNAPSHOT_BASE}?REQUEST=GetSnapshot&LAYERS=VIIRS_SNPP_CorrectedReflectance_TrueColor&CRS=EPSG:4326&TIME=${frame.date}&WRAP=day&BBOX=${AFRICA_BBOX}&FORMAT=image/jpeg&WIDTH=1100&HEIGHT=1100`,
}))

const SLIDE_MS = 7000

export default function SatelliteBanner() {
  const ref = useRef(null)
  const copy = useSiteCopy()
  const [inView, setInView] = useState(false)
  const [loaded, setLoaded] = useState([]) // frame indexes that finished downloading
  const [index, setIndex] = useState(0)

  // Nothing is requested from NASA until the section is near the viewport.
  useEffect(() => {
    if (!ref.current) return
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: '300px' })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  // Only rotate while visible, and only to frames that have already loaded.
  useEffect(() => {
    if (!inView || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => {
      setIndex((i) => {
        const next = (i + 1) % FRAMES.length
        return loaded.includes(next) ? next : i
      })
    }, SLIDE_MS)
    return () => clearInterval(id)
  }, [inView, loaded])

  // Preload one frame ahead of the one showing.
  const nextIndex = (index + 1) % FRAMES.length
  const markLoaded = (i) => setLoaded((l) => (l.includes(i) ? l : [...l, i]))
  const frame = FRAMES[index]

  return (
    <section ref={ref} className="theme-dark bg-abyss text-paper">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 sm:px-8 sm:py-28 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
        <div>
          <p className="kicker text-[#e9c46a]">Seen from orbit</p>
          <h2 className="text-balance mt-4 font-display text-4xl leading-[1.08] text-paper sm:text-5xl">
            {copy.satelliteBannerHeading || DEFAULT_SATELLITE_HEADING}
          </h2>
          <p className="text-pretty mt-5 max-w-md text-lg leading-relaxed text-muted">
            Pulled live from NASA's GIBS imagery service, the same open feed behind NASA Worldview. The image
            cycles through real capture dates across the year.
          </p>
          <div className="mt-8 flex flex-col gap-3 border-t border-line pt-5">
            <span className="coordinate text-sm text-paper" aria-live="polite">
              {frame.label}
            </span>
            <a
              href="https://worldview.earthdata.nasa.gov"
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-scan hover:underline"
            >
              Explore NASA Worldview
              <ArrowSquareOut size={14} />
            </a>
          </div>
        </div>

        <figure className="relative aspect-square w-full overflow-hidden rounded-3xl bg-surface">
          {inView || loaded.length > 0
            ? FRAMES.map((f, i) =>
                i === index || i === nextIndex || loaded.includes(i) ? (
                  <img
                    key={f.src}
                    src={f.src}
                    alt={i === index ? f.alt : ''}
                    aria-hidden={i !== index}
                    decoding="async"
                    onLoad={() => markLoaded(i)}
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1400ms] ${
                      i === index && loaded.includes(i) ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                ) : null,
              )
            : null}
          {!loaded.includes(index) && (
            <div aria-hidden="true" className="absolute inset-0 animate-pulse bg-surface-2" />
          )}
          <div className="absolute bottom-0 left-0 flex gap-1.5 p-4">
            {FRAMES.map((f, i) => (
              <button
                key={f.date}
                type="button"
                aria-label={`Show ${f.label}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === index ? 'w-6 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        </figure>
      </div>
    </section>
  )
}
