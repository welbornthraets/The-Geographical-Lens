import { Suspense, lazy, useState } from 'react'
import { Link } from 'react-router-dom'
import DOMPurify from 'dompurify'
import { ArrowRight } from '@phosphor-icons/react'
import HeroSection from '../components/Hero'
import Section, { Eyebrow } from '../components/Section'
import Reveal, { Stagger, StaggerItem } from '../components/Reveal'
import FindingCard from '../components/FindingCard'
import PublicationCard from '../components/PublicationCard'
import FieldReportCard from '../components/FieldReportCard'
import SatelliteBanner from '../components/SatelliteBanner'
import LazyMount from '../components/LazyMount'
import { PHOTOS } from '../data/photos'
import { usePublicationsData, useFindingsData, useFieldReportsData, useSiteCopy } from '../lib/content'

const AfricaMap = lazy(() => import('../components/AfricaMap'))
const DEFAULT_HOME_MAP_HEADING = "An interactive map of the continent's changing ground truth"

function SectionHeading({ eyebrow, title, link, linkLabel, children }) {
  return (
    <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="text-balance mt-4 font-display text-4xl leading-[1.08] text-paper sm:text-5xl">{title}</h2>
        {children && <p className="text-pretty mt-4 text-lg leading-relaxed text-muted">{children}</p>}
      </div>
      {link && (
        <Link
          to={link}
          className="group inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-paper underline decoration-line decoration-2 underline-offset-[6px] transition-colors hover:text-scan hover:decoration-scan"
        >
          {linkLabel}
          <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      )}
    </Reveal>
  )
}

export default function Home() {
  const findings = useFindingsData()
  const publications = usePublicationsData()
  const { items: fieldReports } = useFieldReportsData()
  const copy = useSiteCopy()
  const [activeFinding, setActiveFinding] = useState(null)
  const currentActiveFinding = activeFinding ?? findings[0]?.id
  const [leadPub, ...otherPubs] = publications.slice(0, 3)
  const latestReports = fieldReports.slice(0, 3)
  const activePoint = findings.find((f) => f.id === currentActiveFinding)

  return (
    <>
      <HeroSection />

      {/* Featured findings */}
      <Section id="featured" className="scroll-mt-20 py-20 sm:py-28">
        <SectionHeading
          eyebrow="Featured findings"
          title="What the data actually shows"
          link="/findings"
          linkLabel="See all findings"
        >
          Single, concrete measurements from the research — not broad claims.
        </SectionHeading>

        <Stagger className="mt-12 grid gap-5 md:grid-cols-3">
          {findings.slice(0, 3).map((f) => (
            <StaggerItem key={f.id}>
              <FindingCard finding={f} />
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      {/* Interactive map */}
      <div className="border-y border-line bg-surface-2/60">
        <Section className="py-20 sm:py-28">
          <SectionHeading eyebrow="Where the research happens" title={copy.homeMapHeading || DEFAULT_HOME_MAP_HEADING} />

          <div className="mt-12 grid gap-10 md:grid-cols-[1.15fr_0.85fr] md:items-start">
            <Reveal>
              <LazyMount
                className="aspect-square w-full"
                placeholder={<div className="aspect-square w-full animate-pulse rounded-2xl border border-line bg-surface" />}
              >
                <Suspense
                  fallback={<div className="aspect-square w-full animate-pulse rounded-2xl border border-line bg-surface" />}
                >
                  <AfricaMap points={findings} activeId={currentActiveFinding} onSelect={setActiveFinding} />
                </Suspense>
              </LazyMount>
            </Reveal>

            <Reveal delay={0.1} className="flex flex-col">
              <ul className="flex flex-col border-t border-line">
                {findings.map((f) => (
                  <li key={f.id} className="border-b border-line">
                    <button
                      type="button"
                      onClick={() => setActiveFinding(f.id)}
                      aria-pressed={currentActiveFinding === f.id}
                      className={`flex w-full items-center justify-between gap-4 py-4 text-left transition-colors ${
                        currentActiveFinding === f.id ? 'text-paper' : 'text-muted hover:text-paper'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={`h-2.5 w-2.5 rounded-full transition-colors ${
                            currentActiveFinding === f.id ? 'bg-scan' : 'bg-earth/60'
                          }`}
                        />
                        <span className="font-medium">{f.region}</span>
                      </span>
                      <span className="coordinate font-display text-lg text-paper">{f.stat}</span>
                    </button>
                  </li>
                ))}
              </ul>
              {activePoint && (
                <div key={activePoint.id} className="fade-in mt-6">
                  <h3 className="text-balance font-display text-2xl leading-snug text-paper">{activePoint.title}</h3>
                  <div
                    className="prose-content mt-3 text-base text-muted"
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(activePoint.body || '') }}
                  />
                </div>
              )}
            </Reveal>
          </div>
        </Section>
      </div>

      {/* Latest publications: lead story + two secondary */}
      <Section className="py-20 sm:py-28">
        <SectionHeading
          eyebrow="Latest publications"
          title="Fresh from the archive"
          link="/publications"
          linkLabel="Browse the full archive"
        />

        {leadPub && (
          <div className="mt-12 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
            <Reveal className="h-full">
              <PublicationCard pub={leadPub} size="lead" />
            </Reveal>
            <Stagger className="grid gap-5">
              {otherPubs.map((p) => (
                <StaggerItem key={p.id}>
                  <PublicationCard pub={p} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        )}
      </Section>

      <SatelliteBanner />

      {latestReports.length > 0 && (
        <Section className="py-20 sm:py-28">
          <SectionHeading
            eyebrow="Field reports"
            title="Dispatches from the field"
            link="/field-reports"
            linkLabel="All field reports"
          />

          <Stagger className="mt-12 grid gap-5 md:grid-cols-3">
            {latestReports.map((report) => (
              <StaggerItem key={report.id}>
                <FieldReportCard report={report} />
              </StaggerItem>
            ))}
          </Stagger>
        </Section>
      )}

      {/* Map library + submit research */}
      <Section className="py-20 sm:py-28">
        <div className="grid gap-5 lg:grid-cols-2">
          <Reveal className="h-full">
            <Link
              to="/maps"
              className="theme-dark group relative isolate flex h-full min-h-[380px] flex-col justify-end overflow-hidden rounded-3xl p-8 text-paper sm:p-10"
            >
              <img
                src={PHOTOS.canyon.src}
                srcSet={PHOTOS.canyon.srcSet}
                sizes="(min-width: 1024px) 50vw, 100vw"
                alt=""
                loading="lazy"
                decoding="async"
                className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
              <Eyebrow className="text-[#e9c46a]">Map library</Eyebrow>
              <h2 className="text-balance mt-3 max-w-md font-display text-3xl leading-tight text-white sm:text-4xl">
                Every map behind the research, in one place
              </h2>
              <p className="mt-3 max-w-md text-white/80">
                Interactive web maps, scanned map documents, and raw map imagery.
              </p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white">
                Browse the map library
                <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
              </span>
            </Link>
          </Reveal>

          <Reveal delay={0.08} className="h-full">
            <div className="flex h-full min-h-[380px] flex-col justify-between rounded-3xl border border-line bg-surface p-8 sm:p-10">
              <div>
                <Eyebrow>For researchers</Eyebrow>
                <h2 className="text-balance mt-3 max-w-md font-display text-3xl leading-tight text-paper sm:text-4xl">
                  Researching Africa from space? We want to feature your work.
                </h2>
                <p className="text-pretty mt-4 max-w-md text-lg leading-relaxed text-muted">
                  We translate peer-reviewed geospatial research into accessible public stories — with full
                  attribution and a link back to the original study.
                </p>
              </div>
              <Link
                to="/contact"
                className="group mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-paper px-6 py-3.5 text-sm font-semibold text-abyss transition-colors hover:bg-scan"
              >
                Submit your research
                <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </div>
      </Section>
    </>
  )
}
