import { Link } from 'react-router-dom'
import { ArrowRight, MapTrifold, PaperPlaneTilt } from '@phosphor-icons/react'
import HeroSection from '../components/Hero'
import Section, { SectionHeading } from '../components/Section'
import PublicationCitation from '../components/PublicationCitation'
import FieldReportCard from '../components/FieldReportCard'
import SatelliteBanner from '../components/SatelliteBanner'
import { formatCoord } from '../lib/geo'
import { THEMES, THEME_SWATCH_CLASSES } from '../data/publications'
import { MISSION, PRINCIPLES } from '../data/principles'
import CourseIcon from '../components/CourseIcon'
import CourseStatus from '../components/CourseStatus'
import { usePublicationsData, useFindingsData, useFieldReportsData, useCoursesData } from '../lib/content'

function TextLink({ to, children }) {
  return (
    <Link
      to={to}
      className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-paper underline decoration-paper/30 decoration-2 underline-offset-[6px] hover:text-scan hover:decoration-scan"
    >
      {children}
      <ArrowRight size={16} />
    </Link>
  )
}

export default function Home() {
  const findings = useFindingsData()
  const publications = usePublicationsData()
  const { items: fieldReports } = useFieldReportsData()
  const { items: courses } = useCoursesData()
  const latestPubs = publications.slice(0, 4)
  const latestReports = fieldReports.slice(0, 3)

  return (
    <>
      <HeroSection />

      {/* 01 Who we are */}
      <Section className="py-16 sm:py-24">
        <SectionHeading number="01" eyebrow="Who we are" title="Satellite science, written for everyone">
          {MISSION}
        </SectionHeading>

        <div className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {PRINCIPLES.map(({ icon: Icon, title, body }) => (
            <div key={title}>
              <Icon size={26} className="text-scan" />
              <h3 className="mt-4 font-display text-xl font-semibold text-paper">{title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{body}</p>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <TextLink to="/about">More about the project</TextLink>
        </div>
      </Section>

      {/* 02 Research areas */}
      <div className="graticule-bg border-y border-line bg-surface-2/50">
        <Section className="py-16 sm:py-24">
          <SectionHeading
            number="02"
            eyebrow="Research areas"
            title="Our research areas"
            action={<TextLink to="/publications">Browse the archive</TextLink>}
          >
            The studies we cover fall into five areas of Earth observation.
          </SectionHeading>

          <ol className="mt-12 grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
            {THEMES.map((t, i) => {
              const count = publications.filter((p) => p.theme === t.id).length
              return (
                <li key={t.id} className="bg-surface">
                  <Link to={`/publications?theme=${t.id}`} className="group flex h-full flex-col p-6 hover:bg-abyss">
                    <span className="flex items-center justify-between">
                      <span aria-hidden="true" className={`h-3 w-3 rounded-sm ${THEME_SWATCH_CLASSES[t.id]}`} />
                      <span className="coordinate text-sm text-muted-2">{String(i + 1).padStart(2, '0')}</span>
                    </span>
                    <h3 className="mt-5 font-display text-xl font-semibold leading-snug text-paper group-hover:text-scan">
                      {t.label}
                    </h3>
                    <p className="mt-2 flex-1 text-[0.95rem] leading-relaxed text-muted">{t.description}</p>
                    <p className="mt-5 text-sm font-semibold text-paper/80">
                      {count} {count === 1 ? 'study' : 'studies'}
                    </p>
                  </Link>
                </li>
              )
            })}
          </ol>
        </Section>
      </div>

      {/* 03 Training */}
      <Section className="py-16 sm:py-24">
        <SectionHeading
          number="03"
          eyebrow="Training"
          title="Courses in GIS, remote sensing and open data research"
          action={<TextLink to="/training">See all programmes</TextLink>}
        >
          Practical training for students, researchers and organisations, taught with African case studies.
        </SectionHeading>

        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => (
            <li key={c.id}>
              <Link
                to={`/training#${c.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-md border border-line bg-surface hover:border-paper"
              >
                <div className="relative isolate flex h-36 items-end justify-between bg-[#17140f] p-4 text-white">
                  {c.coverImageUrl ? (
                    <img
                      src={c.coverImageUrl}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className={`absolute inset-0 -z-10 h-full w-full object-cover ${c.status === 'completed' ? 'grayscale' : ''}`}
                    />
                  ) : (
                    <span className="course-fallback absolute inset-0 -z-10" aria-hidden="true" />
                  )}
                  <span className="absolute inset-0 -z-10 bg-gradient-to-t from-[#17140f]/85 to-[#17140f]/20" aria-hidden="true" />
                  <CourseIcon name={c.icon} size={28} />
                  <CourseStatus status={c.status} />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <span className="coordinate text-xs font-semibold text-muted-2">{c.code}</span>
                  <h3 className="text-balance mt-2 font-display text-xl font-semibold leading-snug text-paper group-hover:text-scan">
                    {c.title}
                  </h3>
                  <p className="mt-2 flex-1 text-[0.95rem] leading-relaxed text-muted">{c.audience}</p>
                  <p className="mt-5 border-t border-line pt-4 text-sm font-semibold text-paper/80">
                    {c.schedule || (c.level && `Level: ${c.level}`)}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </Section>

      {/* 04 Findings table */}
      <Section className="py-16 sm:py-24">
        <SectionHeading
          number="04"
          eyebrow="Findings"
          title="Selected findings"
          action={<TextLink to="/findings">All findings on the map</TextLink>}
        >
          Key measurements from the studies in our archive. Site numbers match Fig. 1.
        </SectionHeading>

        <div className="mt-10 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <caption className="caption-top pb-3 text-left text-sm text-muted-2">
              <span className="font-semibold text-paper">Table 1.</span> Featured findings by region.
            </caption>
            <thead>
              <tr className="border-y-2 border-paper text-xs font-semibold uppercase tracking-wider text-muted-2">
                <th scope="col" className="w-12 py-3 pr-4">
                  Site
                </th>
                <th scope="col" className="py-3 pr-6">
                  Region
                </th>
                <th scope="col" className="py-3 pr-6">
                  Measurement
                </th>
                <th scope="col" className="py-3">
                  Finding
                </th>
              </tr>
            </thead>
            <tbody>
              {findings.map((f, i) => (
                <tr key={f.id} className="border-b border-line align-top">
                  <td className="py-5 pr-4">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-scan text-[11px] font-bold text-white">
                      {i + 1}
                    </span>
                  </td>
                  <td className="py-5 pr-6">
                    <span className="block font-semibold text-paper">{f.region}</span>
                    {Array.isArray(f.coords) && f.coords.every(Number.isFinite) && (
                      <span className="coordinate mt-1 block text-xs text-muted-2">{formatCoord(f.coords)}</span>
                    )}
                  </td>
                  <td className="py-5 pr-6">
                    <span className="coordinate block whitespace-nowrap font-display text-2xl font-semibold text-paper">
                      {f.stat}
                    </span>
                    {f.statLabel && <span className="mt-1 block max-w-[16rem] text-sm text-muted-2">{f.statLabel}</span>}
                  </td>
                  <td className="py-5">
                    <Link to="/findings" className="font-display text-lg font-semibold leading-snug text-paper hover:text-scan hover:underline">
                      {f.title}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* 05 Recent publications */}
      <div className="border-y border-line bg-surface">
        <Section className="py-16 sm:py-24">
          <SectionHeading
            number="05"
            eyebrow="Recent publications"
            title="From the research archive"
            action={<TextLink to="/publications">Full reference list</TextLink>}
          >
            Each summary credits the original authors, journal and satellite data.
          </SectionHeading>

          <ol className="mt-6">
            {latestPubs.map((p, i) => (
              <PublicationCitation key={p.id} pub={p} index={i + 1} />
            ))}
          </ol>
        </Section>
      </div>

      {/* 06 Earth observation */}
      <Section className="py-16 sm:py-24">
        <SectionHeading number="06" eyebrow="Earth observation" title="The data behind the research" />
        <div className="mt-12">
          <SatelliteBanner publications={publications} />
        </div>
      </Section>

      {latestReports.length > 0 && (
        <Section className="pb-16 sm:pb-24">
          <SectionHeading
            number="07"
            eyebrow="Field reports"
            title="Dispatches from the field"
            action={<TextLink to="/field-reports">All field reports</TextLink>}
          />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {latestReports.map((report) => (
              <FieldReportCard key={report.id} report={report} />
            ))}
          </div>
        </Section>
      )}

      {/* Get involved */}
      <div className="theme-dark topo-bg bg-abyss text-paper">
        <Section className="py-16 sm:py-20">
          <div className="grid gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-2">
            <Link to="/maps" className="group flex flex-col bg-abyss p-8 hover:bg-surface sm:p-10">
              <MapTrifold size={30} className="text-scan" />
              <h2 className="text-balance mt-5 font-display text-3xl font-semibold leading-tight text-paper">
                Map library
              </h2>
              <p className="mt-3 flex-1 leading-relaxed text-muted">
                Interactive web maps, scanned map documents and map imagery from the studies we cover.
              </p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-scan group-hover:underline">
                Open the map library
                <ArrowRight size={16} />
              </span>
            </Link>
            <Link to="/contact" className="group flex flex-col bg-abyss p-8 hover:bg-surface sm:p-10">
              <PaperPlaneTilt size={30} className="text-scan" />
              <h2 className="text-balance mt-5 font-display text-3xl font-semibold leading-tight text-paper">
                Share your research with us
              </h2>
              <p className="mt-3 flex-1 leading-relaxed text-muted">
                If you work on remote sensing or geospatial research in Africa, we would like to hear from you. Every
                summary we publish credits the authors and links to the original study.
              </p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-scan group-hover:underline">
                Submit your research
                <ArrowRight size={16} />
              </span>
            </Link>
          </div>
        </Section>
      </div>
    </>
  )
}
