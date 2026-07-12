import { Suspense, lazy, useState } from 'react'
import DOMPurify from 'dompurify'
import Section, { Eyebrow } from '../components/Section'
import Reveal, { Stagger, StaggerItem } from '../components/Reveal'
import { useFindingsData } from '../lib/content'

const AfricaMap = lazy(() => import('../components/AfricaMap'))

export default function Findings() {
  const findings = useFindingsData()
  const [activeId, setActiveId] = useState(null)
  const currentActiveId = activeId ?? findings[0]?.id

  return (
    <div className="theme-light bg-abyss">
      <Section className="py-28 sm:py-32">
        <Reveal>
          <Eyebrow>Findings</Eyebrow>
          <h1 className="text-balance mt-3 max-w-2xl font-display text-4xl text-paper sm:text-5xl">
            What satellites are telling us about Africa right now
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
            Six data stories drawn from the publications archive — each one a single, concrete
            measurement rather than a broad claim.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-10 md:grid-cols-[1fr_1fr] md:items-start">
          <Reveal className="md:sticky md:top-24">
            <Suspense
              fallback={
                <div className="aspect-square w-full max-w-xl animate-pulse rounded-2xl border border-line bg-surface" />
              }
            >
              <AfricaMap points={findings} activeId={currentActiveId} onSelect={setActiveId} />
            </Suspense>
          </Reveal>

          <Stagger className="flex flex-col gap-5">
            {findings.map((f) => (
              <StaggerItem key={f.id}>
                <button
                  type="button"
                  onClick={() => setActiveId(f.id)}
                  className={`w-full rounded-2xl border p-6 text-left transition-colors duration-300 ${
                    currentActiveId === f.id
                      ? 'border-scan bg-scan/5'
                      : 'border-line bg-surface hover:border-muted-2'
                  }`}
                >
                  <span className="coordinate text-[11px] font-semibold text-scan">{f.region}</span>
                  <h2 className="text-balance mt-3 font-display text-xl leading-snug text-paper">
                    {f.title}
                  </h2>
                  <div
                    className="prose-content mt-4 text-sm text-muted"
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(f.body || '') }}
                  />
                </button>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </Section>
    </div>
  )
}
