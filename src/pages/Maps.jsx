import { useMemo, useState } from 'react'
import { MapTrifold } from '@phosphor-icons/react'
import Section, { Eyebrow, Tag } from '../components/Section'
import Reveal, { Stagger, StaggerItem } from '../components/Reveal'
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
    <Section className="py-28 sm:py-32">
      <Reveal>
        <Eyebrow>Map library</Eyebrow>
        <h1 className="text-balance mt-3 max-w-2xl font-display text-4xl text-paper sm:text-5xl">
          Explore the source maps
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
          Interactive web maps, scanned map documents, and raw map images published alongside the
          research — browse them directly, or open the full file for a closer look.
        </p>
      </Reveal>

      {maps.length > 0 && (
        <Reveal delay={0.1} className="mt-10 flex flex-wrap gap-3">
          <Tag active={activeCategory === 'all'} onClick={() => setActiveCategory('all')}>
            All maps
          </Tag>
          {MAP_CATEGORIES.map((c) => (
            <Tag key={c.id} active={activeCategory === c.id} onClick={() => setActiveCategory(c.id)}>
              {c.label}
            </Tag>
          ))}
        </Reveal>
      )}

      {maps.length > 0 ? (
        <>
          <Stagger key={activeCategory} className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((map) => (
              <StaggerItem key={map.id}>
                <MapCard map={map} />
              </StaggerItem>
            ))}
          </Stagger>

          {filtered.length === 0 && (
            <p className="mt-10 text-sm text-muted">No maps in this category yet.</p>
          )}
        </>
      ) : (
        <Reveal delay={0.1} className="mt-14 flex flex-col items-center gap-4 rounded-2xl border border-line bg-surface py-20 text-center">
          {loading ? (
            <LensMark size={40} animated />
          ) : (
            <>
              <MapTrifold size={36} className="text-muted-2" />
              <div>
                <h2 className="font-display text-lg text-paper">No maps published yet</h2>
                <p className="mt-2 max-w-sm text-sm text-muted">
                  Interactive web maps, PDF map documents, and map images will appear here as the
                  editorial team publishes them.
                </p>
              </div>
            </>
          )}
        </Reveal>
      )}
    </Section>
  )
}
