import { Compass } from '@phosphor-icons/react'
import Section, { Eyebrow } from '../components/Section'
import Reveal, { Stagger, StaggerItem } from '../components/Reveal'
import ResourceCard from '../components/ResourceCard'
import LensMark from '../components/LensMark'
import { RESOURCE_CATEGORIES } from '../data/resources'
import { useResourcesData } from '../lib/content'

export default function ResourceHub() {
  const { items: resources, loading } = useResourcesData()

  return (
    <Section className="py-28 sm:py-32">
      <Reveal>
        <Eyebrow>Resource hub</Eyebrow>
        <h1 className="text-balance mt-3 max-w-2xl font-display text-4xl text-paper sm:text-5xl">
          Resource Hub
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
          Access a curated list of external resources, GIS tools, and maps to support your
          learning and projects.
        </p>
      </Reveal>

      {resources.length > 0 ? (
        <div className="mt-12 flex flex-col gap-16">
          {RESOURCE_CATEGORIES.map((cat) => {
            const items = resources.filter((r) => r.category === cat.id)
            if (items.length === 0) return null
            return (
              <div key={cat.id}>
                <Reveal>
                  <h2 className="font-display text-2xl text-paper">{cat.label}</h2>
                </Reveal>
                <Stagger className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((resource) => (
                    <StaggerItem key={resource.id}>
                      <ResourceCard resource={resource} />
                    </StaggerItem>
                  ))}
                </Stagger>
              </div>
            )
          })}
        </div>
      ) : (
        <Reveal delay={0.1} className="mt-14 flex flex-col items-center gap-4 rounded-2xl border border-line bg-surface py-20 text-center">
          {loading ? (
            <LensMark size={40} animated />
          ) : (
            <>
              <Compass size={36} className="text-muted-2" />
              <div>
                <h2 className="font-display text-lg text-paper">No resources published yet</h2>
                <p className="mt-2 max-w-sm text-sm text-muted">
                  Links to GIS tools, elevation data, and boundary files will appear here as
                  the editorial team adds them.
                </p>
              </div>
            </>
          )}
        </Reveal>
      )}
    </Section>
  )
}
