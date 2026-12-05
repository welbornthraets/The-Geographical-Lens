// [lon, lat] -> "0.2°S, 21.8°E"
export function formatCoord([lon, lat]) {
  const la = `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'N' : 'S'}`
  const lo = `${Math.abs(lon).toFixed(1)}°${lon >= 0 ? 'E' : 'W'}`
  return `${la}, ${lo}`
}
