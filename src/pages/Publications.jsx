import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import Section, { PageHeader, Tag } from '../components/Section'
import PublicationCard from '../components/PublicationCard'
import { THEMES } from '../data/publications'
import { usePublicationsData } from '../lib/content'
import { PHOTOS } from '../data/photos'

export default function Publications() {
  const publications = usePublicationsData()
  const [params, setParams] = useSearchParams()
  const requested = params.get('theme')
  const activeTheme = THEMES.some((t) => t.id === requested) ? requested : 'all'

  function setTheme(id) {
    setParams(id === 'all' ? {} : { theme: id }, { replace: true })
  }

  const filtered = useMemo(() => {
    if (activeTheme === 'all') return publications
    return publications.filter((p) => p.theme === activeTheme)
  }, [publications, activeTheme])

  const themeInfo = THEMES.find((t) => t.id === activeTheme)

  return (
    <>
      <PageHeader photo={PHOTOS.victoria} eyebrow="Publications" title="The research archive">
        Summaries of peer-reviewed geospatial and remote sensing studies focused on Africa, rewritten for a general
        audience, with the original journal and satellite source always credited.
      </PageHeader>

      <Section className="py-12 sm:py-16">
        <div
          role="group"
          aria-label="Filter by research area"
          className="scrollbar-none -mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          <Tag active={activeTheme === 'all'} onClick={() => setTheme('all')}>
            All research areas
          </Tag>
          {THEMES.map((t) => (
            <Tag key={t.id} active={activeTheme === t.id} onClick={() => setTheme(t.id)}>
              {t.label}
            </Tag>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-4">
          <h2 className="text-2xl font-bold text-paper">{themeInfo ? themeInfo.label : 'All publications'}</h2>
          <p className="text-sm text-muted-2" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? 'study' : 'studies'}
          </p>
        </div>
        {themeInfo && <p className="mt-3 text-muted">{themeInfo.description}</p>}

        <ul className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((pub) => (
            <li key={pub.id}>
              <PublicationCard pub={pub} />
            </li>
          ))}
        </ul>

        {filtered.length === 0 && <p className="mt-10 text-muted">No publications in this research area yet.</p>}
      </Section>
    </>
  )
}
