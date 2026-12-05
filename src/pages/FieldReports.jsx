import { Notebook } from '@phosphor-icons/react'
import Section, { PageHeader, EmptyState } from '../components/Section'
import FieldReportCard from '../components/FieldReportCard'
import LensMark from '../components/LensMark'
import { useFieldReportsData } from '../lib/content'
import { PHOTOS } from '../data/photos'

export default function FieldReports() {
  const { items: reports, loading } = useFieldReportsData()

  return (
    <>
      <PageHeader photo={PHOTOS.murchison} eyebrow="Field reports" title="Dispatches from the field">
        First-hand accounts from researchers who visit the places behind the data, recording what satellite imagery
        cannot show on its own.
      </PageHeader>

      <Section className="py-12 sm:py-16">
        {reports.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {reports.map((report) => (
              <div key={report.id}>
                <FieldReportCard report={report} />
              </div>
            ))}
          </div>
        ) : loading ? (
          <div className="flex justify-center py-20">
            <LensMark size={40} />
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
