import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowSquareOut,
  BookOpenText,
  ChalkboardTeacher,
  Compass,
  Eye,
  Globe,
  Handshake,
  HeartStraight,
  Lightbulb,
  MagnifyingGlass,
  MapTrifold,
  Megaphone,
  Rocket,
  ShieldCheck,
  UsersThree,
} from '@phosphor-icons/react'
import Section, { PageHeader, SectionHeading } from '../components/Section'
import { PHOTOS } from '../data/photos'
import { useTeamMembersData } from '../lib/content'
import SmartImage from '../components/SmartImage'

const JOURNEY = [
  {
    step: '01',
    title: 'It started with a question',
    body: 'As geography students at Makerere University we kept asking the same thing: why does so much research about African landscapes stay locked in journals, far from the people who live in them? The Geographical Lens is our answer.',
  },
  {
    step: '02',
    title: 'Students teaching students',
    body: 'We began by sharing what we were learning in GIS and remote sensing with each other: software, open datasets and field methods. Peer learning is still at the heart of everything we do.',
  },
  {
    step: '03',
    title: 'From classroom to community',
    body: 'Our members map real places and real problems, from wetlands and farmland to growing towns, and explain the results in plain language so anyone can use them.',
  },
  {
    step: '04',
    title: 'A network for young geographers',
    body: 'Today we are building a home for young geospatial talent across Uganda and East Africa, open to students, graduates and early career professionals who want to use geography for good.',
  },
]

const VALUES = [
  { icon: MagnifyingGlass, title: 'Curiosity', body: 'We ask questions about places and keep asking until the data gives an honest answer.' },
  { icon: ShieldCheck, title: 'Scientific integrity', body: 'Every claim is sourced, every method is open, and uncertainty is always stated.' },
  { icon: UsersThree, title: 'Inclusion', body: 'Geography belongs to everyone. We welcome members of every background, discipline and level.' },
  { icon: Handshake, title: 'Collaboration', body: 'We work with universities, communities and organisations, and share what we learn freely.' },
  { icon: Lightbulb, title: 'Innovation', body: 'We embrace new tools, from open satellite data to AI, and use them responsibly.' },
  { icon: HeartStraight, title: 'Service', body: 'Our work aims to be useful to communities, researchers and decision makers in Africa.' },
]

const PILLARS = [
  { icon: Globe, title: 'Research', body: 'Original studies and plain language summaries of geospatial research on land, water, climate and cities.' },
  { icon: ChalkboardTeacher, title: 'Training', body: 'Practical courses and workshops in GIS, remote sensing, open data and AI for geography.' },
  { icon: MapTrifold, title: 'Mapping projects', body: 'Student led mapping of real places, shared openly through our map library.' },
  { icon: Megaphone, title: 'Science communication', body: 'Articles, field reports and talks that make Earth observation understandable to everyone.' },
  { icon: Rocket, title: 'Mentorship and careers', body: 'Connecting students with mentors, internships and opportunities in the geospatial sector.' },
  { icon: BookOpenText, title: 'Open resources', body: 'Curated datasets, tools and guides in our resource hub, free for anyone to use.' },
]

function Photo({ photo, sizes, className }) {
  return (
    <img
      src={photo.src}
      srcSet={photo.srcSet}
      sizes={sizes}
      alt={photo.alt}
      loading="lazy"
      decoding="async"
      className={className}
    />
  )
}

export default function About() {
  const team = useTeamMembersData()

  return (
    <>
      <PageHeader eyebrow="About us" title="Young minds, mapping Africa’s future" photo={PHOTOS.makerere}>
        The Geographical Lens is a youth led association founded by students of Makerere University in Kampala,
        Uganda, united by a love of geography and a belief that maps, data and fieldwork can change lives.
      </PageHeader>

      {/* Who we are */}
      <Section className="grid items-center gap-12 py-20 sm:py-24 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div>
          <SectionHeading eyebrow="Who we are" title="A student movement for geospatial science" />
          <div className="text-pretty mt-6 space-y-5 text-lg leading-relaxed text-muted">
            <p>
              We are undergraduates, postgraduates and recent graduates of Makerere University, East Africa’s oldest
              university, who share one conviction: geography is one of the most powerful tools we have to
              understand and solve the challenges facing our continent.
            </p>
            <p>
              Led entirely by young people, the association brings together students of geography, environmental
              science, land economics, surveying, computer science and beyond. Together we research, map and explain
              how Africa’s land, water, climate and cities are changing, and we train one another in the skills the
              geospatial world needs.
            </p>
            <p>
              Our name says what we do. Like a lens, we bring complex science into focus, and we make sure that
              what we see is shared with the communities, researchers and decision makers who need it.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-leaf px-6 py-3 font-semibold text-white hover:bg-leaf-dim"
            >
              Join the association
              <ArrowRight size={16} weight="bold" />
            </Link>
            <Link
              to="/training"
              className="inline-flex items-center gap-2 rounded-full border-2 border-brand px-6 py-2.5 font-semibold text-brand hover:bg-brand hover:text-white"
            >
              See our training
            </Link>
          </div>
        </div>
        <div className="relative">
          <Photo
            photo={PHOTOS.makerereLawn}
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="aspect-[4/3] w-full rounded-lg object-cover shadow-[0_24px_60px_rgba(6,39,95,0.22)]"
          />
          <div className="absolute -bottom-6 -left-4 rounded-lg bg-brand px-6 py-5 text-white shadow-lg sm:-left-8">
            <p className="text-3xl font-bold">100%</p>
            <p className="text-sm font-medium uppercase tracking-wider text-white/85">Youth led</p>
          </div>
        </div>
      </Section>

      {/* Vision and mission */}
      <section id="vision" className="theme-dark scroll-mt-28 bg-brand-bright">
        <Section className="grid gap-6 py-16 sm:py-20 md:grid-cols-2">
          <div className="rounded-xl bg-white/10 p-8 ring-1 ring-white/20 sm:p-10">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-brand">
              <Eye size={28} weight="bold" />
            </span>
            <h2 className="mt-6 text-2xl font-bold uppercase tracking-wide text-white">Our vision</h2>
            <p className="mt-4 text-xl leading-relaxed text-white">
              A generation of young Africans who use geographic knowledge and technology to build a fairer, more
              sustainable continent.
            </p>
          </div>
          <div className="rounded-xl bg-white/10 p-8 ring-1 ring-white/20 sm:p-10">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-brand">
              <Compass size={28} weight="bold" />
            </span>
            <h2 className="mt-6 text-2xl font-bold uppercase tracking-wide text-white">Our mission</h2>
            <p className="mt-4 text-xl leading-relaxed text-white">
              To empower students and young professionals through research, training and collaboration in GIS,
              remote sensing and geographic science, and to make that knowledge accessible to everyone.
            </p>
          </div>
        </Section>
      </section>

      {/* Our story */}
      <Section className="py-20 sm:py-24">
        <SectionHeading center eyebrow="Our story" title="From the lecture hall to the map">
          How a group of Makerere geography students became an association.
        </SectionHeading>
        <ol className="relative mx-auto mt-14 max-w-4xl">
          <span aria-hidden="true" className="absolute bottom-4 left-6 top-4 w-[3px] rounded-full bg-brand/20 md:left-1/2 md:-ml-px" />
          {JOURNEY.map((j, i) => (
            <li key={j.step} className={`relative mb-10 pl-20 last:mb-0 md:w-1/2 md:pl-0 ${i % 2 ? 'md:ml-auto md:pl-14' : 'md:pr-14 md:text-right'}`}>
              <span
                className={`absolute left-0 top-0 flex h-12 w-12 items-center justify-center rounded-full bg-brand text-lg font-bold text-white ring-8 ring-white md:top-1 ${
                  i % 2 ? 'md:-left-6' : 'md:left-auto md:-right-6'
                }`}
              >
                {j.step}
              </span>
              <div className="rounded-lg border border-line bg-white p-6 shadow-[0_10px_30px_rgba(6,39,95,0.08)]">
                <h3 className="text-xl font-bold text-paper">{j.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{j.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      {/* What we do */}
      <section className="bg-surface-2">
        <Section className="py-20 sm:py-24">
          <SectionHeading center eyebrow="What we do" title="Our programmes" />
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PILLARS.map(({ icon: Icon, title, body }) => (
              <li key={title} className="rounded-lg border-t-4 border-leaf bg-white p-7 shadow-[0_10px_30px_rgba(6,39,95,0.08)]">
                <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-brand text-white">
                  <Icon size={28} />
                </span>
                <h3 className="mt-5 text-xl font-bold text-paper">{title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{body}</p>
              </li>
            ))}
          </ul>
        </Section>
      </section>

      {/* Core values */}
      <Section className="py-20 sm:py-24">
        <SectionHeading center eyebrow="What guides us" title="Core values" />
        <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {VALUES.map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex gap-5">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-leaf/10 text-leaf">
                <Icon size={28} weight="bold" />
              </span>
              <div>
                <h3 className="text-xl font-bold text-paper">{title}</h3>
                <p className="mt-1.5 leading-relaxed text-muted">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      {/* Why youth */}
      <section className="theme-dark relative isolate overflow-hidden bg-brand-deep">
        <Photo
          photo={PHOTOS.terraces}
          sizes="100vw"
          className="absolute inset-0 -z-20 h-full w-full object-cover opacity-35"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-deep via-brand-deep/90 to-brand-deep/50" />
        <Section className="py-20 sm:py-24">
          <div className="max-w-3xl">
            <p className="kicker text-scan">Why youth</p>
            <blockquote className="mt-5 text-3xl font-bold leading-snug text-white sm:text-4xl">
              Africa is the youngest continent on Earth. The people who will live with tomorrow’s changes in land,
              water and climate are the young people learning to map them today.
            </blockquote>
            <p className="mt-6 text-lg text-white/85">
              That is why The Geographical Lens is run by young people, for young people, with an open door to
              everyone who shares our curiosity about the world.
            </p>
          </div>
        </Section>
      </section>

      {/* Team */}
      <Section id="team" className="scroll-mt-28 py-20 sm:py-24">
        <SectionHeading center eyebrow="Leadership" title="Meet the team">
          The students and young professionals who lead the association.
        </SectionHeading>

        <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((member) => (
            <div key={member.id} className="overflow-hidden rounded-lg bg-white text-center shadow-[0_10px_34px_rgba(6,39,95,0.12)]">
              {member.photoUrl ? (
                <div className="aspect-square w-full bg-surface-2">
                  <SmartImage src={member.photoUrl} alt={member.name} sizes="320px" max={640} className="h-full w-full object-cover" />
                </div>
              ) : (
                <div className="flex aspect-square w-full items-center justify-center bg-gradient-to-br from-brand-bright to-brand-deep">
                  <span className="text-7xl font-bold text-white/90">{member.name.charAt(0)}</span>
                </div>
              )}
              <div className="p-6">
                <h3 className="text-xl font-bold text-paper">{member.name}</h3>
                {member.role && member.role !== member.name && <p className="mt-1 font-semibold text-leaf">{member.role}</p>}
                {member.bio && <p className="mt-3 text-sm leading-relaxed text-muted">{member.bio}</p>}
                {member.link && (
                  <a
                    href={member.link}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
                  >
                    View profile
                    <ArrowSquareOut size={14} />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Photo credits */}
      <Section className="pb-16">
        <details className="rounded-lg border border-line bg-surface-2 px-6 py-4 text-sm text-muted">
          <summary className="cursor-pointer font-semibold text-paper">Photo credits</summary>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {Object.values(PHOTOS).map((p) => (
              <li key={p.src}>
                <a href={p.url} target="_blank" rel="noreferrer" className="hover:text-brand hover:underline">
                  {p.alt}
                </a>
                : {p.credit}, {p.license}
              </li>
            ))}
          </ul>
        </details>
      </Section>
    </>
  )
}
