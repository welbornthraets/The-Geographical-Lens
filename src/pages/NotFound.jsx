import { Link } from 'react-router-dom'
import LensMark from '../components/LensMark'
import Section from '../components/Section'

export default function NotFound() {
  return (
    <Section className="flex min-h-[70vh] flex-col items-center justify-center py-28 text-center">
      <LensMark size={56} animated />
      <p className="coordinate mt-6 text-xs text-scan">SIGNAL LOST</p>
      <h1 className="mt-3 font-display text-4xl text-paper">This coordinate doesn't exist</h1>
      <p className="mt-3 max-w-sm text-sm text-muted">
        The page you're looking for has drifted out of frame. Let's get you back on track.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-scan px-6 py-3 text-sm font-medium text-abyss transition-transform hover:scale-[1.03]"
      >
        Back to home
      </Link>
    </Section>
  )
}
