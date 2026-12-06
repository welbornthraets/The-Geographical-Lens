// Info points are stored as JSON in data-markers. Anything malformed is
// dropped rather than breaking the article.
export function parseMarkers(raw) {
  if (!raw) return []
  try {
    const list = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (!Array.isArray(list)) return []
    return list
      .filter((m) => m && Number.isFinite(Number(m.yaw)) && Number.isFinite(Number(m.pitch)))
      .slice(0, 50)
      .map((m, i) => ({
        id: String(m.id || `p${i + 1}`).replace(/[^\w-]/g, '').slice(0, 40) || `p${i + 1}`,
        yaw: Number(m.yaw),
        pitch: Number(m.pitch),
        title: String(m.title || '').slice(0, 120),
        text: String(m.text || '').slice(0, 2000),
      }))
  } catch {
    return []
  }
}
