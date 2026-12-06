import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarBlank,
  MapPin,
  MapTrifold,
  Target,
  UsersThree,
  Lightbulb,
} from '@phosphor-icons/react'
import HeroSection from '../components/Hero'
import Section, { SectionHeading } from '../components/Section'
import CourseIcon from '../components/CourseIcon'
import CourseStatus from '../components/CourseStatus'
import { THEMES } from '../data/publications'
import { PHOTOS, THEME_PHOTOS } from '../data/photos'
import { formatMonth } from '../lib/format'
import { usePublicationsData, useFindingsData, useFieldReportsData, useCoursesData } from '../lib/content'
import SmartImage from '../components/SmartImage'

function PillLink({ to, children, variant = 'blue' }) {
  const styles = {
    blue: 'bg-brand text-white hover:bg-brand-deep',
    green: 'bg-leaf text-white hover:bg-leaf-dim',
    outline: 'border-2 border-brand text-brand hover:bg-brand hover:text-white',
  }
  return (
    <Link
      to={to}
      className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-[0.95rem] font-semibold ${styles[variant]}`}
    >
      {children}
      <ArrowRight size={16} weight="bold" />
    </Link>
  )
}

function Photo({ photo, sizes, className = '' }) {
  return (
    <img
      src={photo.src}
      srcSet={photo.srcSet}
      sizes={sizes}
      alt=""
      loading="lazy"
      decoding="async"
      className={className}
    />
  )
}

export default function Home() {
  const findings = useFindingsData()
  const publications = usePublicationsData()
  const { items: fieldReports } = useFieldReportsData()
  const { items: courses } = useCoursesData()

  const stats = [
    { value: publications.length, label: 'Research summaries' },
    { value: findings.length, label: 'Featured findings' },
    { value: courses.length, label: 'Training programmes' },
    { value: THEMES.length, label: 'Research areas' },
  ]

  const featuredCourse = courses.find((c) => c.status === 'open') || courses.find((c) => c.status !== 'completed') || courses[0]
  const otherCourses = courses.filter((c) => c !== featuredCourse).slice(0, 4)

  const news = [
    ...fieldReports.slice(0, 3).map((r) => ({
      key: `r-${r.id}`,
      to: `/field-reports/${r.id}`,
      title: r.title,
      date: formatMonth(r.date),
      kind: 'Field report',
      image: r.coverImageUrl ? { src: r.coverImageUrl } : PHOTOS.terraces,
    })),
    ...publications.slice(0, 3).map((p) => ({
      key: `p-${p.id}`,
      to: `/publications/${p.id}`,
      title: p.title,
      date: formatMonth(p.date),
      kind: 'Publication',
      image: THEME_PHOTOS[p.theme] || PHOTOS.terraces,
    })),
  ].slice(0, 3)

  return (
    <>
      <HeroSection />

      {/* Statement band */}
      <section className="theme-dark bg-brand">
        <div className="mx-auto max-w-7xl px-5 py-14 text-center sm:px-8 sm:py-16">
          <p className="text-pretty mx-auto max-w-4xl text-lg leading-relaxed text-white sm:text-xl">
            The Geographical Lens is a youth led association founded by students of Makerere University in Kampala,
            Uganda. We bring together young geographers, GIS analysts and remote sensing enthusiasts to research,
            map and explain the changes shaping our continent, and to train the next generation of geospatial
            professionals.
          </p>
          <dl className="mx-auto mt-12 grid max-w-5xl grid-cols-2 gap-px overflow-hidden rounded-xl bg-white/15 md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="bg-brand px-4 py-7">
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="block text-4xl font-bold text-white sm:text-5xl">{s.value}</span>
                  <span className="mt-2 block text-sm font-medium uppercase tracking-wider text-white/80">{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Research areas */}
      <Section className="py-20 sm:py-24">
        <SectionHeading center eyebrow="What we study" title="Research areas">
          Five themes guide the research we carry out, summarise and teach.
        </SectionHeading>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {THEMES.map((t) => {
            const photo = THEME_PHOTOS[t.id] || PHOTOS.terraces
            return (
              <li key={t.id}>
                <Link
                  to={`/publications?theme=${t.id}`}
                  className="group relative isolate flex aspect-[4/3] items-end overflow-hidden rounded-lg sm:aspect-[3/4]"
                >
                  <Photo
                    photo={photo}
                    sizes="(min-width: 1024px) 20vw, (min-width: 640px) 50vw, 100vw"
                    className="absolute inset-0 -z-20 h-full w-full object-cover"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-deep/95 via-brand-deep/40 to-transparent"
                  />
                  <span className="p-5">
                    <span className="block text-xl font-bold leading-snug text-white">{t.label}</span>
                    <span className="mt-2 block text-sm leading-relaxed text-white/85">{t.description}</span>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-leaf group-hover:underline">
                      View studies
                      <ArrowRight size={14} weight="bold" />
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </Section>

      {/* Who we are */}
      <section className="bg-surface-2">
        <Section className="grid items-center gap-12 py-20 sm:py-24 lg:grid-cols-2 lg:gap-16">
          <div className="relative">
            <Photo
              photo={PHOTOS.makerere}
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="aspect-[4/3] w-full rounded-lg object-cover shadow-[0_24px_60px_rgba(6,39,95,0.22)]"
            />
            <div className="absolute -bottom-6 left-6 right-6 rounded-lg bg-leaf px-6 py-5 text-white shadow-lg sm:left-auto sm:right-[-1.5rem] sm:max-w-xs">
              <p className="text-sm font-medium uppercase tracking-wider text-white/85">Where we started</p>
              <p className="mt-1 text-lg font-bold leading-snug">Makerere University, Kampala</p>
            </div>
          </div>
          <div className="pt-6 lg:pt-0">
            <SectionHeading eyebrow="Who we are" title="Young geographers, mapping the future">
              We are students and recent graduates who believe that geography is one of the most powerful tools for
              solving Africa’s challenges. Through research, mapping projects, training and public writing, we turn
              satellite data and fieldwork into knowledge that communities, researchers and decision makers can use.
            </SectionHeading>
            <ul className="mt-8 grid gap-5 sm:grid-cols-3">
              {[
                { icon: Target, title: 'Research', body: 'Studies on land, water, climate and cities.' },
                { icon: UsersThree, title: 'Community', body: 'A network of young geospatial minds.' },
                { icon: Lightbulb, title: 'Skills', body: 'Hands on training in GIS and remote sensing.' },
              ].map(({ icon: Icon, title, body }) => (
                <li key={title} className="rounded-lg border border-line bg-white p-5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand text-white">
                    <Icon size={22} weight="bold" />
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-paper">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <PillLink to="/about">More about us</PillLink>
            </div>
          </div>
        </Section>
      </section>

      {/* Training */}
      {featuredCourse && (
        <Section className="py-20 sm:py-24">
          <SectionHeading center eyebrow="Learn with us" title="Training and events">
            Practical courses in GIS, remote sensing, AI and open data research.
          </SectionHeading>

          <div className="mt-12 grid gap-8 lg:grid-cols-[1.1fr_1fr]">
            <Link
              to={`/training#${featuredCourse.id}`}
              className="group overflow-hidden rounded-lg border border-line bg-white shadow-[0_12px_36px_rgba(6,39,95,0.10)]"
            >
              <div className="relative isolate flex aspect-[16/9] items-start p-4">
                {featuredCourse.coverImageUrl ? (
                  <SmartImage
                    src={featuredCourse.coverImageUrl}
                    sizes="(min-width: 1024px) 55vw, 100vw"
                    max={1920}
                    className="absolute inset-0 -z-10 h-full w-full object-cover"
                  />
                ) : (
                  <Photo photo={PHOTOS.terraces} sizes="(min-width: 1024px) 55vw, 100vw" className="absolute inset-0 -z-10 h-full w-full object-cover" />
                )}
                <span className="rounded-md bg-leaf px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white">
                  Featured course
                </span>
              </div>
              <div className="p-6 sm:p-7">
                <div className="flex flex-wrap items-center gap-3">
                  <CourseStatus status={featuredCourse.status} />
                  {featuredCourse.code && <span className="text-sm font-semibold text-muted-2">{featuredCourse.code}</span>}
                </div>
                <h3 className="mt-3 text-2xl font-bold leading-snug text-paper group-hover:text-brand">
                  {featuredCourse.title}
                </h3>
                <p className="mt-2 line-clamp-3 leading-relaxed text-muted">{featuredCourse.summary}</p>
                {featuredCourse.schedule && (
                  <p className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-paper">
                    <CalendarBlank size={18} className="text-brand" />
                    {featuredCourse.schedule}
                  </p>
                )}
              </div>
            </Link>

            <div className="flex flex-col">
              <p className="text-lg font-medium text-muted">Programmes running and coming up at The Geographical Lens.</p>
              <ul className="mt-5 flex flex-col gap-4">
                {otherCourses.map((c) => (
                  <li key={c.id}>
                    <Link
                      to={`/training#${c.id}`}
                      className="group flex items-center gap-5 rounded-lg border border-line bg-white p-4 shadow-[0_6px_20px_rgba(6,39,95,0.06)] hover:border-brand"
                    >
                      <span className="flex w-16 shrink-0 flex-col overflow-hidden rounded-md border-2 border-brand text-center">
                        <span className="bg-sun py-0.5 text-[0.7rem] font-bold uppercase tracking-wider text-white">
                          {c.code ? c.code.split('-')[0] : 'GL'}
                        </span>
                        <span className="flex h-10 items-center justify-center bg-brand text-white">
                          <CourseIcon name={c.icon} size={22} />
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold leading-snug text-paper group-hover:text-brand">{c.title}</span>
                        <span className="mt-1 block text-sm text-muted-2">
                          {c.schedule || c.level}
                        </span>
                      </span>
                      <CourseStatus status={c.status} className="hidden sm:inline-flex" />
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <PillLink to="/training" variant="outline">
                  All training programmes
                </PillLink>
              </div>
            </div>
          </div>
        </Section>
      )}

      {/* Findings */}
      <section className="theme-dark relative isolate overflow-hidden bg-brand-deep">
        <Photo
          photo={PHOTOS.victoria}
          sizes="100vw"
          className="absolute inset-0 -z-20 h-full w-full object-cover opacity-30"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-deep/80 to-brand-deep" />
        <Section className="py-20 sm:py-24">
          <div className="text-center">
            <p className="kicker text-scan">From the research</p>
            <h2 className="mt-3 text-3xl font-bold uppercase tracking-wide text-white sm:text-[2.4rem]">Key findings</h2>
            <span aria-hidden="true" className="mx-auto mt-4 block h-1 w-16 rounded-full bg-leaf" />
          </div>
          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {findings.slice(0, 3).map((f) => (
              <li key={f.id}>
                <Link
                  to="/findings"
                  className="flex h-full flex-col rounded-lg border border-white/15 bg-white/[0.07] p-7 backdrop-blur-sm hover:bg-white/[0.12]"
                >
                  <span className="text-4xl font-bold text-leaf">{f.stat}</span>
                  {f.statLabel && <span className="mt-2 text-sm text-white/75">{f.statLabel}</span>}
                  <span className="mt-5 flex-1 text-lg font-bold leading-snug text-white">{f.title}</span>
                  {f.region && (
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm text-white/75">
                      <MapPin size={16} weight="fill" className="text-leaf" />
                      {f.region}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex justify-center">
            <Link
              to="/findings"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-brand hover:bg-leaf hover:text-white"
            >
              Explore the findings map
              <ArrowRight size={16} weight="bold" />
            </Link>
          </div>
        </Section>
      </section>

      {/* News */}
      <Section className="py-20 sm:py-24">
        <SectionHeading center eyebrow="Latest" title="News and articles" />
        <ul className="mt-12 grid gap-7 md:grid-cols-3">
          {news.map((n) => (
            <li key={n.key}>
              <article className="group flex h-full flex-col overflow-hidden rounded-lg bg-white shadow-[0_10px_34px_rgba(6,39,95,0.12)]">
                <Link to={n.to} tabIndex={-1} aria-hidden="true" className="block aspect-[16/10] overflow-hidden">
                  {n.image.srcSet ? (
                    <Photo photo={n.image} sizes="(min-width: 768px) 33vw, 100vw" className="h-full w-full object-cover" />
                  ) : (
                    <SmartImage src={n.image.src} sizes="(min-width: 768px) 33vw, 100vw" max={1280} className="h-full w-full object-cover" />
                  )}
                </Link>
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <p className="flex items-center gap-4 text-sm text-muted-2">
                    {n.date && (
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarBlank size={16} />
                        {n.date}
                      </span>
                    )}
                    <span className="font-semibold text-leaf">{n.kind}</span>
                  </p>
                  <h3 className="mt-3 flex-1 text-xl font-bold leading-snug text-paper">
                    <Link to={n.to} className="hover:text-brand">
                      {n.title}
                    </Link>
                  </h3>
                  <div className="mt-6">
                    <Link
                      to={n.to}
                      className="inline-flex rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-deep"
                    >
                      Read more
                    </Link>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
        <div className="mt-12 flex justify-center">
          <PillLink to="/publications" variant="outline">
            All publications
          </PillLink>
        </div>
      </Section>

      {/* Map library */}
      <section className="relative isolate overflow-hidden">
        <Photo photo={PHOTOS.terraces} sizes="100vw" className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-deep/95 via-brand/80 to-brand/30" />
        <Section className="py-20 sm:py-24">
          <div className="max-w-xl text-white">
            <MapTrifold size={40} className="text-leaf" />
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">Explore our map library</h2>
            <p className="mt-4 text-lg leading-relaxed text-white/90">
              Interactive web maps, map sheets and satellite imagery from the studies and projects we work on.
            </p>
            <div className="mt-8">
              <PillLink to="/maps" variant="green">
                Open the map library
              </PillLink>
            </div>
          </div>
        </Section>
      </section>
    </>
  )
}
