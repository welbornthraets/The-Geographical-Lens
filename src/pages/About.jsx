import { BookOpenText, Compass, MagnifyingGlass, ShieldCheck, ArrowSquareOut } from '@phosphor-icons/react'
import Section, { Eyebrow, PageHeader } from '../components/Section'
import { PHOTOS } from '../data/photos'
import Reveal, { Stagger, StaggerItem } from '../components/Reveal'
import { useTeamMembersData } from '../lib/content'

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

export default function About() {
  const team = useTeamMembersData()

  return (
    <>
      <PageHeader eyebrow="About the project" title="Satellite science, written for everyone">
        The Geographical Lens is an independent public-science digest. We read the geospatial and remote sensing
        literature on Africa so that journalists, students, policymakers, and the simply curious don't have to
        start from a paywall.
      </PageHeader>

      <Section className="pt-12 sm:pt-16">
        <figure>
          <img
            src={PHOTOS.forest.src}
            srcSet={PHOTOS.forest.srcSet}
            sizes="(min-width: 1152px) 1088px, 100vw"
            alt={PHOTOS.forest.alt}
            loading="lazy"
            decoding="async"
            className="aspect-[21/9] w-full rounded-3xl object-cover"
          />
          <figcaption className="mt-3 text-right text-xs text-muted-2">Photo: {PHOTOS.forest.credit}</figcaption>
        </figure>
      </Section>

      <Section className="py-20 sm:py-24">
        <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <Eyebrow>How we work</Eyebrow>
            <h2 className="text-balance mt-4 font-display text-4xl leading-[1.08] text-paper sm:text-5xl">
              Editorial principles
            </h2>
          </Reveal>

          <Stagger className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
            {PRINCIPLES.map(({ icon: Icon, title, body }) => (
              <StaggerItem key={title}>
                <div className="border-t-2 border-paper pt-5">
                  <Icon size={24} className="text-scan" />
                  <h3 className="mt-4 font-display text-2xl text-paper">{title}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{body}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </Section>

      <div className="border-t border-line bg-surface-2/60">
        <Section className="py-20 sm:py-24">
          <Reveal className="max-w-2xl">
            <Eyebrow>Who's behind it</Eyebrow>
            <h2 className="mt-4 font-display text-4xl leading-[1.08] text-paper sm:text-5xl">A small, focused team</h2>
            <p className="mt-4 text-lg leading-relaxed text-muted">
              The Geographical Lens is run by a small editorial team working with contributing researchers across
              the continent.
            </p>
          </Reveal>

          <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member) => (
              <StaggerItem key={member.id}>
                <div className="h-full overflow-hidden rounded-2xl border border-line bg-surface">
                  {member.photoUrl ? (
                    <div className="aspect-[4/5] w-full bg-surface-2">
                      <img
                        src={member.photoUrl}
                        alt={member.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-[4/5] w-full items-center justify-center bg-surface-3">
                      <span className="font-display text-6xl text-muted-2">{member.name.charAt(0)}</span>
                    </div>
                  )}
                  <div className="p-6">
                    <h3 className="font-display text-xl text-paper">{member.name}</h3>
                    <p className="kicker mt-2 text-scan">{member.role}</p>
                    <p className="mt-3 text-sm leading-relaxed text-muted">{member.bio}</p>
                    {member.link && (
                      <a
                        href={member.link}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-scan hover:underline"
                      >
                        View profile
                        <ArrowSquareOut size={14} />
                      </a>
                    )}
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </Section>
      </div>
    </>
  )
}
