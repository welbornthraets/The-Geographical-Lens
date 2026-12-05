import { useMemo, useState } from 'react'
import { MapTrifold } from '@phosphor-icons/react'
import Section, { PageHeader, Tag, EmptyState } from '../components/Section'
import { Stagger, StaggerItem } from '../components/Reveal'
import MapCard from '../components/MapCard'
import LensMark from '../components/LensMark'
import { MAP_CATEGORIES } from '../data/maps'
import { useMapsData } from '../lib/content'

export default function Maps() {
  const { items: maps, loading } = useMapsData()
  const [activeCategory, setActiveCategory] = useState('all')

  const filtered = useMemo(() => {
    if (activeCategory === 'all') return maps
    return maps.filter((m) => m.category === activeCategory)
  }, [maps, activeCategory])

  return (
    <>
      <PageHeader eyebrow="Map library" title="Explore the source maps">
        Interactive web maps, scanned map documents, and raw map images published alongside the research — browse
        them directly, or open the full file for a closer look.
      </PageHeader>

      <Section className="py-12 sm:py-16">
        {maps.length > 0 ? (
          <>
            <div
              role="group"
              aria-label="Filter by map type"
              className="scrollbar-none -mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
            >
              <Tag active={activeCategory === 'all'} onClick={() => setActiveCategory('all')}>
                All maps
              </Tag>
              {MAP_CATEGORIES.map((c) => (
                <Tag key={c.id} active={activeCategory === c.id} onClick={() => setActiveCategory(c.id)}>
                  {c.label}
                </Tag>
              ))}
            </div>

            <Stagger key={activeCategory} className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((map) => (
                <StaggerItem key={map.id}>
                  <MapCard map={map} />
                </StaggerItem>
              ))}
            </Stagger>

            {filtered.length === 0 && <p className="mt-10 text-muted">No maps in this category yet.</p>}
          </>
        ) : loading ? (
          <div className="flex justify-center py-20">
            <LensMark size={40} animated />
          </div>
        ) : (
          <EmptyState icon={MapTrifold} title="No maps published yet">
            Interactive web maps, PDF map documents, and map images will appear here as the editorial team publishes
            them.
          </EmptyState>
        )}
      </Section>
    </>
  )
}
