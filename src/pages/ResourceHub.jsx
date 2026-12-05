import { Compass } from '@phosphor-icons/react'
import Section, { PageHeader, EmptyState } from '../components/Section'
import ResourceCard from '../components/ResourceCard'
import LensMark from '../components/LensMark'
import { RESOURCE_CATEGORIES } from '../data/resources'
import { useResourcesData } from '../lib/content'
import { PHOTOS } from '../data/photos'

export default function ResourceHub() {
  const { items: resources, loading } = useResourcesData()

  return (
    <>
      <PageHeader photo={PHOTOS.tea} eyebrow="Resource hub" title="Resources">
        A curated list of GIS software, open data portals and learning materials for students and researchers.
      </PageHeader>

      <Section className="py-12 sm:py-16">
        {resources.length > 0 ? (
          <div className="flex flex-col gap-16">
            {RESOURCE_CATEGORIES.map((cat) => {
              const items = resources.filter((r) => r.category === cat.id)
              if (items.length === 0) return null
              return (
                <div key={cat.id}>
                  <div className="flex items-baseline justify-between gap-4 border-b border-line pb-4">
                    <h2 className="font-display text-3xl text-paper">{cat.label}</h2>
                    <span className="coordinate text-sm text-muted-2">{items.length}</span>
                  </div>
                  <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((resource) => (
                      <div key={resource.id}>
                        <ResourceCard resource={resource} />
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        ) : loading ? (
          <div className="flex justify-center py-20">
            <LensMark size={40} />
          </div>
        ) : (
          <EmptyState icon={Compass} title="No resources published yet">
            Links to GIS tools, elevation data, and boundary files will appear here as the editorial team adds them.
          </EmptyState>
        )}
      </Section>
    </>
  )
}
