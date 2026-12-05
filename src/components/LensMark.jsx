// The Geographical Lens mark: a lens over a meridian and parallel.
export default function LensMark({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#ffffff" />
      <circle cx="28" cy="28" r="15" fill="#0a3a8f" />
      <ellipse cx="28" cy="28" rx="6.5" ry="15" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="2" />
      <line x1="13" y1="28" x2="43" y2="28" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="2" />
      <circle cx="28" cy="28" r="15" stroke="#17a34a" strokeWidth="4" />
      <line x1="39.5" y1="39.5" x2="51" y2="51" stroke="#17a34a" strokeWidth="6" strokeLinecap="round" />
    </svg>
  )
}
