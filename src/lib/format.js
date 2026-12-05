const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

// "2024-11" or "2024-11-05" becomes "November 2024"; anything else is
// returned unchanged.
export function formatMonth(value) {
  const m = /^(\d{4})-(\d{2})/.exec(value || '')
  if (!m) return value || ''
  const month = MONTHS[Number(m[2]) - 1]
  return month ? `${month} ${m[1]}` : value
}
