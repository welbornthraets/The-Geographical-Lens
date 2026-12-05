import { Suspense, lazy, useState } from 'react'
import Section, { PageHeader } from '../components/Section'
import { Stagger, StaggerItem } from '../components/Reveal'
import FindingCard from '../components/FindingCard'
import { useFindingsData } from '../lib/content'

const AfricaMap = lazy(() => import('../components/AfricaMap'))

export default function Findings() {
  const findings = useFindingsData()
  const [activeId, setActiveId] = useState(null)
  const currentActiveId = activeId ?? findings[0]?.id

  return (
    <>
      <PageHeader eyebrow="Findings" title="What satellites are telling us about Africa right now">
        Data stories drawn from the publications archive — each one a single, concrete measurement rather than a
        broad claim. Select a story to find it on the map.
      </PageHeader>

      <Section className="py-12 sm:py-16">
        <div className="grid gap-10 md:grid-cols-2 md:items-start">
          <div className="md:sticky md:top-24">
            <Suspense
              fallback={<div className="aspect-square w-full animate-pulse rounded-2xl border border-line bg-surface" />}
            >
              <AfricaMap points={findings} activeId={currentActiveId} onSelect={setActiveId} />
            </Suspense>
          </div>

          <Stagger className="flex flex-col gap-5">
            {findings.map((f) => (
              <StaggerItem key={f.id}>
                <FindingCard finding={f} active={currentActiveId === f.id} onSelect={setActiveId} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </Section>
    </>
  )
}
