import { Link } from 'react-router-dom'
import { ArrowRight } from '@phosphor-icons/react'
import StudyMap from './StudyMap'
import { useFindingsData, usePublicationsData, useSiteCopy } from '../lib/content'
import { missionFamilies } from '../data/publications'

const DEFAULT_HERO_SUBTITLE =
  "The Geographical Lens translates peer-reviewed remote sensing and geospatial research into stories any reader can follow — tracking how the continent's land, water, and cities are actually changing."

// Static research masthead: who we are on the left, a map of the study
// sites on the right. No slideshows or motion.
export default function HeroSection() {
  const copy = useSiteCopy()
  const findings = useFindingsData()
  const publications = usePublicationsData()

  const regions = new Set(findings.map((f) => f.region).filter(Boolean))
  const missions = new Set(publications.flatMap((p) => missionFamilies(p.satellite)))
  const stats = [
    { value: publications.length, label: 'peer-reviewed studies summarised' },
    { value: findings.length, label: 'featured findings' },
    { value: regions.size, label: 'African regions covered' },
    { value: missions.size, label: 'satellite data sources referenced' },
  ]

  return (
    <section className="topo-bg border-b border-line">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 pb-16 pt-12 sm:px-8 sm:pb-20 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-14">
        <div>
          <p className="kicker text-scan">Geospatial research on Africa</p>
          <h1 className="text-balance mt-5 font-display text-[2.6rem] font-semibold leading-[1.08] text-paper sm:text-6xl">
            What satellite data reveals about Africa’s land, water and cities
          </h1>
          <p className="text-pretty mt-6 max-w-xl text-lg leading-relaxed text-muted">
            {copy.heroSubtitle || DEFAULT_HERO_SUBTITLE}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/findings"
              className="inline-flex items-center gap-2 rounded-sm bg-paper px-6 py-3.5 text-sm font-semibold text-abyss hover:bg-scan"
            >
              Explore the findings
              <ArrowRight size={16} weight="bold" />
            </Link>
            <Link
              to="/publications"
              className="inline-flex items-center gap-2 rounded-sm border border-paper/30 bg-surface px-6 py-3.5 text-sm font-semibold text-paper hover:border-paper"
            >
              Browse the research archive
            </Link>
          </div>

          <dl className="mt-12 grid grid-cols-2 border-t border-paper/80 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="border-b border-line py-4 pr-4 sm:border-b-0">
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="coordinate block font-display text-4xl font-semibold text-paper">{s.value}</span>
                  <span className="mt-1 block text-sm leading-snug text-muted-2">{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <StudyMap points={findings} />
      </div>
    </section>
  )
}
