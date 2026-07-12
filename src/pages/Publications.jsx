import { useMemo, useState } from 'react'
import Section, { Eyebrow, Tag } from '../components/Section'
import Reveal, { Stagger, StaggerItem } from '../components/Reveal'
import PublicationCard from '../components/PublicationCard'
import { THEMES } from '../data/publications'
import { usePublicationsData } from '../lib/content'

export default function Publications() {
  const publications = usePublicationsData()
  const [activeTheme, setActiveTheme] = useState('all')

  const filtered = useMemo(() => {
    if (activeTheme === 'all') return publications
    return publications.filter((p) => p.theme === activeTheme)
  }, [publications, activeTheme])

  return (
    <div className="theme-light bg-abyss">
      <Section className="py-28 sm:py-32">
        <Reveal>
          <Eyebrow>Publications</Eyebrow>
          <h1 className="text-balance mt-3 max-w-2xl font-display text-4xl text-paper sm:text-5xl">
            The research archive
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
            Summaries of peer-reviewed geospatial and remote sensing studies focused on Africa —
            rewritten for a general audience, with the original journal and satellite source
            always credited.
          </p>
        </Reveal>

        <Reveal delay={0.1} className="mt-10 flex flex-wrap gap-3">
          <Tag active={activeTheme === 'all'} onClick={() => setActiveTheme('all')}>
            All themes
          </Tag>
          {THEMES.map((t) => (
            <Tag key={t.id} active={activeTheme === t.id} onClick={() => setActiveTheme(t.id)}>
              {t.label}
            </Tag>
          ))}
        </Reveal>

        <Stagger key={activeTheme} className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((pub) => (
            <StaggerItem key={pub.id}>
              <PublicationCard pub={pub} />
            </StaggerItem>
          ))}
        </Stagger>

        {filtered.length === 0 && (
          <p className="mt-10 text-sm text-muted">No publications tagged for this theme yet.</p>
        )}
      </Section>
    </div>
  )
}
