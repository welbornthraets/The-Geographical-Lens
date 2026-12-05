import { Link } from 'react-router-dom'
import LensMark from '../components/LensMark'
import Section from '../components/Section'

export default function NotFound() {
  return (
    <Section className="flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
      <LensMark size={56} animated />
      <p className="kicker mt-8 text-scan">Error 404 · Signal lost</p>
      <h1 className="text-balance mt-4 font-display text-5xl text-paper sm:text-6xl">This coordinate doesn't exist</h1>
      <p className="mt-4 max-w-md text-lg text-muted">
        The page you're looking for has drifted out of frame. Let's get you back on track.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full bg-paper px-6 py-3.5 text-sm font-semibold text-abyss transition-colors hover:bg-scan"
        >
          Back to home
        </Link>
        <Link
          to="/publications"
          className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3.5 text-sm font-semibold text-paper transition-colors hover:border-paper"
        >
          Browse publications
        </Link>
      </div>
    </Section>
  )
}
