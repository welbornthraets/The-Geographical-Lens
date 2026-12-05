import { useMemo, useState } from 'react'
import Section, { PageHeader, Tag } from '../components/Section'
import { Stagger, StaggerItem } from '../components/Reveal'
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
    <>
      <PageHeader eyebrow="Publications" title="The research archive">
        Summaries of peer-reviewed geospatial and remote sensing studies focused on Africa — rewritten for a
        general audience, with the original journal and satellite source always credited.
      </PageHeader>

      <Section className="py-12 sm:py-16">
        <div
          role="group"
          aria-label="Filter by theme"
          className="scrollbar-none -mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          <Tag active={activeTheme === 'all'} onClick={() => setActiveTheme('all')}>
            All themes
          </Tag>
          {THEMES.map((t) => (
            <Tag key={t.id} active={activeTheme === t.id} onClick={() => setActiveTheme(t.id)}>
              {t.label}
            </Tag>
          ))}
        </div>

        <p className="mt-6 text-sm text-muted-2" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? 'study' : 'studies'}
        </p>

        <Stagger key={activeTheme} className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((pub) => (
            <StaggerItem key={pub.id}>
              <PublicationCard pub={pub} />
            </StaggerItem>
          ))}
        </Stagger>

        {filtered.length === 0 && (
          <p className="mt-10 text-muted">No publications tagged for this theme yet.</p>
        )}
      </Section>
    </>
  )
}
