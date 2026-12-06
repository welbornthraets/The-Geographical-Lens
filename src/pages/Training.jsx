import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, CalendarBlank, CheckCircle } from '@phosphor-icons/react'
import Section, { PageHeader, SectionHeading } from '../components/Section'
import CourseIcon from '../components/CourseIcon'
import CourseStatus from '../components/CourseStatus'
import { TRAINING_FORMATS, courseStatusLabel } from '../data/training'
import { useCoursesData } from '../lib/content'
import { PHOTOS } from '../data/photos'
import SmartImage from '../components/SmartImage'

function enquiryLink(course) {
  const params = new URLSearchParams({ reason: 'Training enquiry' })
  if (course) params.set('course', `${course.code} ${course.title}`)
  return `/contact?${params}`
}

function CourseAction({ course, size = 'md' }) {
  const pad = size === 'lg' ? 'px-6 py-3.5' : 'px-5 py-3'
  const base = `inline-flex items-center gap-2 rounded-sm text-sm font-semibold ${pad}`
  if (course.status === 'completed') {
    return (
      <span className={`${base} border border-white/40 text-white`}>
        <CheckCircle size={18} weight="bold" />
        Course completed
      </span>
    )
  }
  if (course.status === 'open' && course.applyUrl) {
    return (
      <a href={course.applyUrl} target="_blank" rel="noopener noreferrer" className={`${base} bg-leaf text-white hover:bg-leaf-dim`}>
        Apply now
        <ArrowUpRight size={16} weight="bold" />
      </a>
    )
  }
  return (
    <Link to={enquiryLink(course)} className={`${base} bg-leaf text-white hover:bg-leaf-dim`}>
      {course.status === 'open' ? 'Apply now' : 'Register interest'}
      <ArrowRight size={16} />
    </Link>
  )
}

function CourseBanner({ course }) {
  const done = course.status === 'completed'
  return (
    <div className="relative isolate overflow-hidden rounded-lg bg-brand-deep text-white">
      {course.coverImageUrl ? (
        <SmartImage
          src={course.coverImageUrl}
          sizes="(min-width: 1024px) 50vw, 100vw"
          max={1920}
          className={`absolute inset-0 -z-10 h-full w-full object-cover ${done ? 'grayscale' : ''}`}
        />
      ) : (
        <div className="course-fallback absolute inset-0 -z-10" aria-hidden="true" />
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-deep/95 via-brand-deep/75 to-brand-deep/25" aria-hidden="true" />
      <div className="flex min-h-[22rem] flex-col justify-end gap-5 p-6 sm:p-10">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-md border border-white/30 bg-white/10">
            <CourseIcon name={course.icon} size={24} />
          </span>
          {course.code && <span className="coordinate text-sm font-semibold text-white/75">{course.code}</span>}
          <CourseStatus status={course.status} />
        </div>
        <h3 className="text-balance max-w-3xl font-display text-3xl font-semibold leading-tight sm:text-4xl">{course.title}</h3>
        <p className="text-pretty max-w-2xl text-lg leading-relaxed text-white/85">{course.summary}</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <CourseAction course={course} />
          {course.schedule && (
            <span className="inline-flex items-center gap-2 text-sm text-white/80">
              <CalendarBlank size={18} />
              {course.schedule}
            </span>
          )}
        </div>
        {done && (
          <p className="text-sm text-white/70">
            This course has been delivered.{' '}
            <Link to={enquiryLink(course)} className="font-semibold text-white underline underline-offset-4">
              Ask about the next intake
            </Link>
          </p>
        )}
      </div>
    </div>
  )
}

function CourseSheet({ course }) {
  return (
    <article id={course.id} className="scroll-mt-32 py-10 sm:py-12">
      <CourseBanner course={course} />
      <div className="mt-10 grid gap-8 lg:grid-cols-[17rem_1fr] lg:gap-12">
        {/* Course details column */}
        <div>
          <dl className="grid gap-4 text-sm">
            <div>
              <dt className="kicker text-muted-2">Status</dt>
              <dd className="mt-1 font-semibold text-paper">{courseStatusLabel(course.status)}</dd>
            </div>
            {course.level && (
              <div>
                <dt className="kicker text-muted-2">Level</dt>
                <dd className="mt-1 font-semibold text-paper">{course.level}</dd>
              </div>
            )}
            {course.audience && (
              <div>
                <dt className="kicker text-muted-2">Suited to</dt>
                <dd className="mt-1 leading-relaxed text-muted">{course.audience}</dd>
              </div>
            )}
            {course.schedule && (
              <div>
                <dt className="kicker text-muted-2">Dates</dt>
                <dd className="mt-1 leading-relaxed text-muted">{course.schedule}</dd>
              </div>
            )}
          </dl>
        </div>

        {/* Syllabus column */}
        <div>
          <div className="grid gap-8 md:grid-cols-[1.4fr_1fr]">
            {course.modules.length > 0 && (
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
            )}
            <div>
              {course.tools.length > 0 && (
                <>
                  <h4 className="kicker mb-3 text-scan">Tools and data</h4>
                  <ul className="mb-8 flex flex-wrap gap-2">
                    {course.tools.map((t) => (
                      <li key={t} className="rounded-sm border border-line bg-surface px-2.5 py-1 text-sm text-paper">
                        {t}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {course.outcome && (
                <>
                  <h4 className="kicker text-scan">By the end</h4>
                  <p className="mt-3 leading-relaxed text-muted">{course.outcome}</p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function Training() {
  const { items: courses } = useCoursesData()
  const current = courses.filter((c) => c.status !== 'completed')
  const completed = courses.filter((c) => c.status === 'completed')

  return (
    <>
      <PageHeader photo={PHOTOS.terraces} eyebrow="Training" title="Training in geospatial science">
        Practical courses in GIS, remote sensing, AI and open data research, taught with African case studies and
        built on open data and open source tools wherever possible.
      </PageHeader>

      <Section className="py-12 sm:py-16">
        {/* Programme index */}
        <nav aria-label="Training programmes" className="rounded-md border border-line bg-surface">
          <p className="kicker border-b border-line px-5 py-3 text-muted-2">Programmes</p>
          <ol className="grid sm:grid-cols-2 lg:grid-cols-3">
            {[...current, ...completed].map((c) => (
              <li key={c.id} className="border-b border-line sm:odd:border-r lg:border-r lg:[&:nth-child(3n)]:border-r-0">
                <a href={`#${c.id}`} className="flex h-full items-start gap-3 px-5 py-4 hover:bg-abyss">
                  <CourseIcon name={c.icon} size={22} className="mt-0.5 shrink-0 text-scan" />
                  <span>
                    <span className="coordinate block text-xs font-semibold text-muted-2">
                      {[c.code, courseStatusLabel(c.status)].filter(Boolean).join(', ')}
                    </span>
                    <span className="mt-0.5 block font-semibold leading-snug text-paper">{c.title}</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-14">
          {current.map((c) => (
            <CourseSheet key={c.id} course={c} />
          ))}
        </div>

        {completed.length > 0 && (
          <div className="mt-10">
            <SectionHeading eyebrow="Past training" title="Completed courses">
              Courses we have already delivered. Ask us if you would like one of them run again.
            </SectionHeading>
            <div className="mt-6">
              {completed.map((c) => (
                <CourseSheet key={c.id} course={c} />
              ))}
            </div>
          </div>
        )}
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
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-leaf px-6 py-3.5 text-sm font-semibold text-white hover:bg-leaf-dim"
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
