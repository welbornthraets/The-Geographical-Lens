import { CheckCircle } from '@phosphor-icons/react'
import { courseStatusLabel } from '../data/training'

const STYLES = {
  open: 'bg-scan text-white',
  upcoming: 'bg-gold text-white',
  'in-progress': 'bg-canopy text-white',
  completed: 'bg-white text-[#17140f]',
}

export default function CourseStatus({ status, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${
        STYLES[status] ?? STYLES.upcoming
      } ${className}`}
    >
      {status === 'completed' && <CheckCircle size={14} weight="bold" />}
      {courseStatusLabel(status)}
    </span>
  )
}
