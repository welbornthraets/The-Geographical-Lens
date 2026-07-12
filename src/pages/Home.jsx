import { Suspense, lazy, useState } from 'react'
import { Link } from 'react-router-dom'
import DOMPurify from 'dompurify'
import { ArrowRight, MapTrifold } from '@phosphor-icons/react'
import HeroSection from '../components/Hero'
import Section, { Eyebrow } from '../components/Section'
import Reveal, { Stagger, StaggerItem } from '../components/Reveal'
import FindingsCarousel from '../components/FindingsCarousel'
import PublicationCard from '../components/PublicationCard'
import FieldReportCard from '../components/FieldReportCard'
import SatelliteBanner from '../components/SatelliteBanner'
import { usePublicationsData, useFindingsData, useFieldReportsData, useSiteCopy } from '../lib/content'

const AfricaMap = lazy(() => import('../components/AfricaMap'))
const DEFAULT_HOME_MAP_HEADING = "An interactive map of the continent's changing ground truth"

export default function Home() {
  const findings = useFindingsData()
  const publications = usePublicationsData()
  const { items: fieldReports } = useFieldReportsData()
  const copy = useSiteCopy()
  const [activeFinding, setActiveFinding] = useState(null)
  const currentActiveFinding = activeFinding ?? findings[0]?.id
  const latestPubs = publications.slice(0, 3)
  const latestReports = fieldReports.slice(0, 3)
  const activePoint = findings.find((f) => f.id === currentActiveFinding)

  return (
    <>
      <HeroSection />

      <Section className="border-t border-line py-20">
        <Reveal>
          <Eyebrow>Featured findings</Eyebrow>
          <h2 className="text-balance mt-3 max-w-2xl font-display text-3xl text-paper sm:text-4xl">
            What the data actually shows
          </h2>
        </Reveal>

        <Reveal delay={0.05} className="mt-10">
          <FindingsCarousel findings={findings} />
        </Reveal>

        <Reveal delay={0.1} className="mt-8">
          <Link
            to="/findings"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-scan"
          >
            See all findings
            <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </Section>

      <SatelliteBanner />

      <Section className="border-t border-line py-20">
        <Reveal>
          <Eyebrow>Where the research happens</Eyebrow>
          <h2 className="text-balance mt-3 max-w-2xl font-display text-3xl text-paper sm:text-4xl">
            {copy.homeMapHeading || DEFAULT_HOME_MAP_HEADING}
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
              <div
                className="prose-content mt-2 text-sm text-muted"
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(activePoint.body || '') }}
              />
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
          <Link to="/publications" className="group inline-flex items-center gap-2 text-sm font-semibold text-scan">
            Browse the full archive
            <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </Section>

      {latestReports.length > 0 && (
        <Section className="border-t border-line py-20">
          <Reveal>
            <Eyebrow>Field reports</Eyebrow>
            <h2 className="text-balance mt-3 max-w-2xl font-display text-3xl text-paper sm:text-4xl">
              Dispatches from the field
            </h2>
          </Reveal>

          <Stagger className="mt-10 grid gap-5 md:grid-cols-3">
            {latestReports.map((report) => (
              <StaggerItem key={report.id}>
                <FieldReportCard report={report} />
              </StaggerItem>
            ))}
          </Stagger>

          <Reveal delay={0.1} className="mt-8">
            <Link to="/field-reports" className="group inline-flex items-center gap-2 text-sm font-semibold text-scan">
              Browse all field reports
              <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </Section>
      )}

      <Section className="border-t border-line py-20">
        <Reveal className="flex flex-col items-start gap-6 rounded-3xl border border-line p-10 sm:flex-row sm:items-center sm:justify-between sm:p-14">
          <div className="flex items-start gap-5">
            <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-scan/10 text-scan sm:flex">
              <MapTrifold size={22} weight="bold" />
            </span>
            <div>
              <Eyebrow>Map library</Eyebrow>
              <h2 className="text-balance mt-2 max-w-md font-display text-3xl text-paper">
                Every map behind the research, in one place
              </h2>
              <p className="mt-3 max-w-md text-sm text-muted">
                Interactive web maps, scanned map documents, and raw map imagery — browse them
                directly or open the full file for a closer look.
              </p>
            </div>
          </div>
          <Link
            to="/maps"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line px-6 py-3 text-sm text-paper transition-colors hover:border-scan/50 hover:bg-abyss"
          >
            Browse the map library
            <ArrowRight size={16} />
          </Link>
        </Reveal>
      </Section>

      <Section className="border-t border-line py-20">
        <Reveal className="flex flex-col items-start gap-6 rounded-3xl border border-line p-10 sm:flex-row sm:items-center sm:justify-between sm:p-14">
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
