import { Suspense, lazy, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from '@phosphor-icons/react'
import HeroSection from '../components/Hero'
import Section, { Eyebrow } from '../components/Section'
import Reveal, { Stagger, StaggerItem } from '../components/Reveal'
import StatCounter from '../components/StatCounter'
import FindingCard from '../components/FindingCard'
import PublicationCard from '../components/PublicationCard'
import { usePublicationsData, useFindingsData } from '../lib/content'

const AfricaMap = lazy(() => import('../components/AfricaMap'))

const STATS = [
  { value: 58, suffix: '+', label: 'Peer-reviewed publications indexed' },
  { value: 6, suffix: '', label: 'Regional focus areas across the continent' },
  { value: 40, suffix: ' yrs', label: 'Of combined satellite archive analysed' },
  { value: 12, suffix: 'M km²', label: 'Land area covered by featured studies' },
]

export default function Home() {
  const findings = useFindingsData()
  const publications = usePublicationsData()
  const [activeFinding, setActiveFinding] = useState(null)
  const currentActiveFinding = activeFinding ?? findings[0]?.id
  const featured = findings.slice(0, 3)
  const latestPubs = publications.slice(0, 3)
  const activePoint = findings.find((f) => f.id === currentActiveFinding)

  return (
    <>
      <HeroSection />

      <Section className="py-16 sm:py-20">
        <Stagger className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {STATS.map((s) => (
            <StaggerItem key={s.label}>
              <StatCounter {...s} />
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      <Section className="border-t border-line py-20">
        <Reveal>
          <Eyebrow>Featured findings</Eyebrow>
          <h2 className="text-balance mt-3 max-w-2xl font-display text-3xl text-paper sm:text-4xl">
            What the data actually shows
          </h2>
        </Reveal>

        <Stagger className="mt-10 grid gap-5 md:grid-cols-3">
          {featured.map((f) => (
            <StaggerItem key={f.id}>
              <FindingCard finding={f} active={false} onSelect={() => {}} />
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal delay={0.1} className="mt-8">
          <Link
            to="/findings"
            className="group inline-flex items-center gap-2 text-sm text-scan"
          >
            See all findings
            <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </Section>

      <Section className="border-t border-line py-20">
        <Reveal>
          <Eyebrow>Where the research happens</Eyebrow>
          <h2 className="text-balance mt-3 max-w-2xl font-display text-3xl text-paper sm:text-4xl">
            An interactive map of the continent's changing ground truth
          </h2>
        </Reveal>

        <div className="mt-10 grid gap-10 md:grid-cols-[1.1fr_0.9fr] md:items-center">
          <Reveal delay={0.05}>
            <Suspense
              fallback={
                <div className="aspect-square w-full max-w-xl animate-pulse rounded-2xl border border-line bg-surface" />
              }
            >
              <AfricaMap
                points={findings}
                activeId={currentActiveFinding}
                onSelect={setActiveFinding}
              />
            </Suspense>
          </Reveal>

          <Reveal delay={0.15} className="flex flex-col gap-3">
            {findings.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveFinding(f.id)}
                className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                  currentActiveFinding === f.id
                    ? 'border-scan bg-scan/5 text-paper'
                    : 'border-line text-muted hover:border-muted-2'
                }`}
              >
                <span>{f.region}</span>
                <span className="coordinate text-earth">{f.stat}</span>
              </button>
            ))}
            {activePoint && (
              <p className="mt-2 text-sm leading-relaxed text-muted">{activePoint.body}</p>
            )}
          </Reveal>
        </div>
      </Section>

      <Section className="border-t border-line py-20">
        <Reveal>
          <Eyebrow>Latest publications</Eyebrow>
          <h2 className="text-balance mt-3 max-w-2xl font-display text-3xl text-paper sm:text-4xl">
            Fresh from the archive
          </h2>
        </Reveal>

        <Stagger className="mt-10 grid gap-5 md:grid-cols-3">
          {latestPubs.map((p) => (
            <StaggerItem key={p.id}>
              <PublicationCard pub={p} />
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal delay={0.1} className="mt-8">
          <Link to="/publications" className="group inline-flex items-center gap-2 text-sm text-scan">
            Browse the full archive
            <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </Section>

      <Section className="border-t border-line py-20">
        <Reveal className="flex flex-col items-start gap-6 rounded-3xl border border-line bg-surface p-10 sm:flex-row sm:items-center sm:justify-between sm:p-14">
          <div>
            <h2 className="text-balance max-w-md font-display text-3xl text-paper">
              Researching Africa from space? We want to feature your work.
            </h2>
            <p className="mt-3 max-w-md text-sm text-muted">
              We translate peer-reviewed geospatial research into accessible public stories —
              with full attribution and a link back to the original study.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-scan px-6 py-3 text-sm font-medium text-abyss transition-transform hover:scale-[1.03]"
          >
            Submit your research
            <ArrowRight size={16} />
          </Link>
        </Reveal>
      </Section>
    </>
  )
}
