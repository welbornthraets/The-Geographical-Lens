import { BookOpenText, Compass, MagnifyingGlass, ShieldCheck } from '@phosphor-icons/react'
import Section, { Eyebrow } from '../components/Section'
import Reveal, { Stagger, StaggerItem } from '../components/Reveal'

const PRINCIPLES = [
  {
    icon: MagnifyingGlass,
    title: 'Source every claim',
    body: 'Every figure on this site traces back to a specific peer-reviewed publication or public satellite archive, linked in full on the Publications page.',
  },
  {
    icon: BookOpenText,
    title: 'Write for a general reader',
    body: 'We strip out jargon without stripping out nuance — if a finding is contested or partial, we say so.',
  },
  {
    icon: Compass,
    title: 'Stay regionally grounded',
    body: 'We prioritise research led by or conducted in partnership with African institutions, and credit local context alongside the remote sensing.',
  },
  {
    icon: ShieldCheck,
    title: 'Separate data from opinion',
    body: 'Findings pages report what the data shows. Interpretation and policy implications are always labelled as such.',
  },
]

const ROLES = [
  { role: 'Editorial Lead', focus: 'Translates published research into public-facing writing' },
  { role: 'Geospatial Analyst', focus: 'Verifies figures against source imagery and datasets' },
  { role: 'Cartography & Data Viz', focus: 'Builds the maps and charts that carry each story' },
  { role: 'Research Liaison', focus: 'Coordinates with authors and institutions for accuracy' },
]

export default function About() {
  return (
    <>
      <Section className="py-28 sm:py-32">
        <Reveal>
          <Eyebrow>About the project</Eyebrow>
          <h1 className="text-balance mt-3 max-w-2xl font-display text-4xl text-paper sm:text-5xl">
            Satellite science, written for everyone
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
            The Geographical Lens is an independent public-science digest. We read the geospatial
            and remote sensing literature on Africa so that journalists, students, policymakers,
            and the simply curious don't have to start from a paywall.
          </p>
        </Reveal>
      </Section>

      <Section className="border-t border-line py-20">
        <Reveal>
          <Eyebrow>How we work</Eyebrow>
          <h2 className="mt-3 font-display text-3xl text-paper sm:text-4xl">Editorial principles</h2>
        </Reveal>

        <Stagger className="mt-10 grid gap-5 sm:grid-cols-2">
          {PRINCIPLES.map(({ icon: Icon, title, body }) => (
            <StaggerItem key={title}>
              <div className="flex h-full gap-4 rounded-2xl border border-line bg-surface p-6">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-scan/10 text-scan">
                  <Icon size={20} weight="bold" />
                </span>
                <div>
                  <h3 className="font-display text-lg text-paper">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
                </div>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      <Section className="border-t border-line py-20">
        <Reveal>
          <Eyebrow>Who's behind it</Eyebrow>
          <h2 className="mt-3 font-display text-3xl text-paper sm:text-4xl">A small, focused team</h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
            The Geographical Lens is run by a small editorial team working with contributing
            researchers across the continent.
          </p>
        </Reveal>

        <Stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ROLES.map((r) => (
            <StaggerItem key={r.role}>
              <div className="rounded-2xl border border-line bg-surface p-6">
                <h3 className="font-display text-base text-paper">{r.role}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{r.focus}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>
    </>
  )
}
