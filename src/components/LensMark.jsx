export default function LensMark({ size = 32, animated = false }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" fill="#0E1626" />
      <circle
        cx="27"
        cy="27"
        r="15"
        stroke="#33E1C8"
        strokeWidth="4"
        className={animated ? 'origin-center animate-[spin_16s_linear_infinite]' : ''}
        strokeDasharray={animated ? '8 5' : undefined}
      />
      <circle cx="27" cy="27" r="7" stroke="#E08D3C" strokeWidth="2.5" />
      <line
        x1="38"
        y1="38"
        x2="50"
        y2="50"
        stroke="#33E1C8"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  )
}
