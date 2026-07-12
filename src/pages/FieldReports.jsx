import { Notebook } from '@phosphor-icons/react'
import Section, { Eyebrow } from '../components/Section'
import Reveal, { Stagger, StaggerItem } from '../components/Reveal'
import FieldReportCard from '../components/FieldReportCard'
import LensMark from '../components/LensMark'
import { useFieldReportsData } from '../lib/content'

export default function FieldReports() {
  const { items: reports, loading } = useFieldReportsData()

  return (
    <div className="theme-light bg-abyss">
      <Section className="py-28 sm:py-32">
        <Reveal>
          <Eyebrow>Field reports</Eyebrow>
          <h1 className="text-balance mt-3 max-w-2xl font-display text-4xl text-paper sm:text-5xl">
            Dispatches from the field
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
            First-hand accounts from researchers actually visiting the sites behind the data —
            what satellite imagery can't show you on its own.
          </p>
        </Reveal>

        {reports.length > 0 ? (
          <Stagger className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {reports.map((report) => (
              <StaggerItem key={report.id}>
                <FieldReportCard report={report} />
              </StaggerItem>
            ))}
          </Stagger>
        ) : (
          <Reveal delay={0.1} className="mt-14 flex flex-col items-center gap-4 rounded-2xl border border-line bg-surface py-20 text-center">
            {loading ? (
              <LensMark size={40} animated />
            ) : (
              <>
                <Notebook size={36} className="text-muted-2" />
                <div>
                  <h2 className="font-display text-lg text-paper">No field reports published yet</h2>
                  <p className="mt-2 max-w-sm text-sm text-muted">
                    Dispatches from active fieldwork will appear here as the editorial team
                    publishes them.
                  </p>
                </div>
              </>
            )}
          </Reveal>
        )}
      </Section>
    </div>
  )
}
