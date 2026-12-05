import { Link } from 'react-router-dom'
import { ArrowRight } from '@phosphor-icons/react'
import Section, { PageHeader, SectionHeading } from '../components/Section'
import { COURSES, TRAINING_FORMATS } from '../data/training'

function enquiryLink(course) {
  const params = new URLSearchParams({ reason: 'Training enquiry' })
  if (course) params.set('course', `${course.code} ${course.title}`)
  return `/contact?${params}`
}

function CourseSheet({ course }) {
  const Icon = course.icon
  return (
    <article id={course.id} className="scroll-mt-24 border-t-2 border-paper py-10 sm:py-12">
      <div className="grid gap-8 lg:grid-cols-[17rem_1fr] lg:gap-12">
        {/* Course details column */}
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-md border border-line bg-surface text-scan">
              <Icon size={26} />
            </span>
            <span className="coordinate text-sm font-semibold text-muted-2">{course.code}</span>
          </div>
          <dl className="mt-6 grid gap-4 text-sm">
            <div>
              <dt className="kicker text-muted-2">Level</dt>
              <dd className="mt-1 font-semibold text-paper">{course.level}</dd>
            </div>
            <div>
              <dt className="kicker text-muted-2">Suited to</dt>
              <dd className="mt-1 leading-relaxed text-muted">{course.audience}</dd>
            </div>
          </dl>
          <Link
            to={enquiryLink(course)}
            className="mt-6 inline-flex items-center gap-2 rounded-sm bg-paper px-5 py-3 text-sm font-semibold text-abyss hover:bg-scan"
          >
            Register interest
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Syllabus column */}
        <div>
          <h3 className="text-balance font-display text-3xl font-semibold leading-tight text-paper">{course.title}</h3>
          <p className="text-pretty mt-4 max-w-3xl text-lg leading-relaxed text-muted">{course.summary}</p>

          <div className="mt-8 grid gap-8 md:grid-cols-[1.4fr_1fr]">
            <div>
              <h4 className="kicker text-scan">Modules</h4>
              <ol className="mt-3 border-t border-line">
                {course.modules.map((m, i) => (
                  <li key={m} className="flex gap-4 border-b border-line py-3 leading-relaxed text-paper/90">
                    <span className="coordinate w-6 shrink-0 font-semibold text-muted-2">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span>{m}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h4 className="kicker text-scan">Tools and data</h4>
              <ul className="mt-3 flex flex-wrap gap-2">
                {course.tools.map((t) => (
                  <li key={t} className="rounded-sm border border-line bg-surface px-2.5 py-1 text-sm text-paper">
                    {t}
                  </li>
                ))}
              </ul>
              <h4 className="kicker mt-8 text-scan">By the end</h4>
              <p className="mt-3 leading-relaxed text-muted">{course.outcome}</p>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function Training() {
  return (
    <>
      <PageHeader eyebrow="Training" title="Training in geospatial science">
        Practical courses in GIS, remote sensing, AI and open data research, taught with African case studies and
        built on open data and open source tools wherever possible.
      </PageHeader>

      <Section className="py-12 sm:py-16">
        {/* Programme index */}
        <nav aria-label="Training programmes" className="rounded-md border border-line bg-surface">
          <p className="kicker border-b border-line px-5 py-3 text-muted-2">Programmes</p>
          <ol className="grid sm:grid-cols-2 lg:grid-cols-3">
            {COURSES.map((c) => {
              const Icon = c.icon
              return (
                <li key={c.id} className="border-b border-line sm:odd:border-r lg:border-r lg:[&:nth-child(3n)]:border-r-0">
                  <a href={`#${c.id}`} className="flex h-full items-start gap-3 px-5 py-4 hover:bg-abyss">
                    <Icon size={22} className="mt-0.5 shrink-0 text-scan" />
                    <span>
                      <span className="coordinate block text-xs font-semibold text-muted-2">{c.code}</span>
                      <span className="mt-0.5 block font-semibold leading-snug text-paper">{c.title}</span>
                    </span>
                  </a>
                </li>
              )
            })}
          </ol>
        </nav>

        <div className="mt-14">
          {COURSES.map((c) => (
            <CourseSheet key={c.id} course={c} />
          ))}
        </div>
      </Section>

      <div className="graticule-bg border-y border-line bg-surface-2/50">
        <Section className="py-16 sm:py-20">
          <SectionHeading eyebrow="How to take part" title="Ways to train with us" />
          <div className="mt-10 grid gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-3">
            {TRAINING_FORMATS.map((f) => (
              <div key={f.title} className="bg-surface p-7">
                <h3 className="font-display text-xl font-semibold text-paper">{f.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{f.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xl text-lg text-muted">
              Tell us which programme you are interested in, or describe the training your team needs.
            </p>
            <Link
              to={enquiryLink()}
              className="inline-flex shrink-0 items-center gap-2 rounded-sm bg-paper px-6 py-3.5 text-sm font-semibold text-abyss hover:bg-scan"
            >
              Make a training enquiry
              <ArrowRight size={16} />
            </Link>
          </div>
        </Section>
      </div>
    </>
  )
}
