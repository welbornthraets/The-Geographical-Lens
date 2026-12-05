import { Link } from 'react-router-dom'
import LensMark from '../components/LensMark'
import Section from '../components/Section'

export default function NotFound() {
  return (
    <Section className="flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
      <LensMark size={56} />
      <p className="kicker mt-8 text-scan">Error 404</p>
      <h1 className="text-balance mt-4 font-display text-5xl font-semibold text-paper sm:text-6xl">Page not found</h1>
      <p className="mt-4 max-w-md text-lg text-muted">
        The page you are looking for may have moved or been removed. Try one of the links below.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full bg-leaf px-6 py-3.5 text-sm font-semibold text-white hover:bg-leaf-dim"
        >
          Home page
        </Link>
        <Link
          to="/publications"
          className="inline-flex items-center gap-2 rounded-full border-2 border-brand px-6 py-3 text-sm font-semibold text-paper hover:border-paper"
        >
          Research archive
        </Link>
      </div>
    </Section>
  )
}
