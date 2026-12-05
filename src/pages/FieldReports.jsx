import { Notebook } from '@phosphor-icons/react'
import Section, { PageHeader, EmptyState } from '../components/Section'
import { Stagger, StaggerItem } from '../components/Reveal'
import FieldReportCard from '../components/FieldReportCard'
import LensMark from '../components/LensMark'
import { useFieldReportsData } from '../lib/content'

export default function FieldReports() {
  const { items: reports, loading } = useFieldReportsData()

  return (
    <>
      <PageHeader eyebrow="Field reports" title="Dispatches from the field">
        First-hand accounts from researchers visiting the sites behind the data — what satellite imagery can't show
        you on its own.
      </PageHeader>

      <Section className="py-12 sm:py-16">
        {reports.length > 0 ? (
          <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {reports.map((report) => (
              <StaggerItem key={report.id}>
                <FieldReportCard report={report} />
              </StaggerItem>
            ))}
          </Stagger>
        ) : loading ? (
          <div className="flex justify-center py-20">
            <LensMark size={40} animated />
          </div>
        ) : (
          <EmptyState icon={Notebook} title="No field reports published yet">
            Dispatches from active fieldwork will appear here as the editorial team publishes them.
          </EmptyState>
        )}
      </Section>
    </>
  )
}
