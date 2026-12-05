import { themeLabel, THEME_BADGE_CLASSES, THEME_SWATCH_CLASSES } from '../data/publications'

// Map-legend style theme marker: a coloured dot followed by the theme name.
export default function ThemeLabel({ theme, className = '' }) {
  return (
    <span className={`kicker inline-flex items-center gap-2 ${THEME_BADGE_CLASSES[theme] ?? 'text-scan'} ${className}`}>
      <span aria-hidden="true" className={`h-2 w-2 rounded-full ${THEME_SWATCH_CLASSES[theme] ?? 'bg-scan'}`} />
      {themeLabel(theme)}
    </span>
  )
}
