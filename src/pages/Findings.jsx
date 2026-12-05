import { Suspense, lazy, useState } from 'react'
import Section, { PageHeader } from '../components/Section'
import FindingCard from '../components/FindingCard'
import { useFindingsData } from '../lib/content'
import { PHOTOS } from '../data/photos'

const AfricaMap = lazy(() => import('../components/AfricaMap'))

export default function Findings() {
  const findings = useFindingsData()
  const [activeId, setActiveId] = useState(null)
  const currentActiveId = activeId ?? findings[0]?.id

  return (
    <>
      <PageHeader photo={PHOTOS.globe} eyebrow="Findings" title="What satellites are telling us about Africa right now">
        Data stories drawn from the publications archive, each built around one measurement. Select a story to find
        it on the map.
      </PageHeader>

      <Section className="py-12 sm:py-16">
        <div className="grid gap-10 md:grid-cols-2 md:items-start">
          <div className="md:sticky md:top-24">
            <Suspense
              fallback={<div className="aspect-square w-full rounded-md border border-line bg-surface" />}
            >
              <AfricaMap points={findings} activeId={currentActiveId} onSelect={setActiveId} />
            </Suspense>
          </div>

          <div className="flex flex-col gap-5">
            {findings.map((f) => (
              <div key={f.id}>
                <FindingCard finding={f} active={currentActiveId === f.id} onSelect={setActiveId} />
              </div>
            ))}
          </div>
        </div>
      </Section>
    </>
  )
}
