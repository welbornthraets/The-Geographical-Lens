// Boundary data for map charts. Africa and World ship with the site (Natural
// Earth, public domain, via world-atlas); custom GeoJSON comes from uploads.
const cache = new Map()

function normalise(s) {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

export function geoKey(base, url) {
  return base === 'custom' ? `custom:${url}` : base
}

export async function loadGeo(base, url) {
  const key = geoKey(base, url)
  if (!cache.has(key)) {
    const src = base === 'custom' ? url : `${import.meta.env.BASE_URL}geo/${base === 'world' ? 'world' : 'africa'}.json`
    const promise = fetch(src)
      .then((r) => {
        if (!r.ok) throw new Error('Could not load the map boundaries.')
        return r.json()
      })
      .then((json) => ({ key, json }))
    promise.catch(() => cache.delete(key))
    cache.set(key, promise)
  }
  return cache.get(key)
}

// Everyday names that differ from the official ones in the boundary data.
const ALIASES = {
  'dr congo': 'COD', drc: 'COD', 'd r congo': 'COD', 'congo kinshasa': 'COD', 'democratic republic of congo': 'COD',
  'democratic republic of the congo': 'COD', zaire: 'COD', 'congo brazzaville': 'COG', 'republic of congo': 'COG',
  'republic of the congo': 'COG', 'ivory coast': 'CIV', 'cote divoire': 'CIV', swaziland: 'SWZ', eswatini: 'SWZ',
  'cape verde': 'CPV', 'south sudan': 'SSD', 's sudan': 'SSD', 'western sahara': 'ESH', tanzania: 'TZA',
  'united republic of tanzania': 'TZA', 'the gambia': 'GMB', gambia: 'GMB', 'central african republic': 'CAF', car: 'CAF',
  'equatorial guinea': 'GNQ', 'guinea bissau': 'GNB', 'sao tome': 'STP', libya: 'LBY', usa: 'USA', 'united states': 'USA',
  us: 'USA', uk: 'GBR', 'united kingdom': 'GBR', britain: 'GBR', russia: 'RUS', 'south korea': 'KOR', 'north korea': 'PRK',
  uae: 'ARE', 'czech republic': 'CZE', turkey: 'TUR', turkiye: 'TUR', 'bosnia': 'BIH', 'dominican republic': 'DOM',
}

// Returns a resolver from any spelling (name, ISO2, ISO3, common alias, or a
// custom property) to the feature name the map uses.
export function nameResolver(geojson, nameField = 'name') {
  const lookup = new Map()
  for (const f of geojson.features || []) {
    const p = f.properties || {}
    const name = p[nameField] ?? p.name
    if (name === undefined || name === null) continue
    const variants = [name, p.iso2, p.iso3, ...(p.alt || [])]
    for (const v of variants) {
      const n = normalise(v)
      if (n && !lookup.has(n)) lookup.set(n, String(name))
    }
  }
  const byIso3 = new Map()
  for (const f of geojson.features || []) {
    const p = f.properties || {}
    if (p.iso3) byIso3.set(p.iso3, String(p[nameField] ?? p.name))
  }
  return (value) => {
    const n = normalise(value)
    return lookup.get(n) || (ALIASES[n] && byIso3.get(ALIASES[n])) || null
  }
}

export function propertyNames(geojson) {
  const keys = new Set()
  for (const f of (geojson.features || []).slice(0, 50)) Object.keys(f.properties || {}).forEach((k) => keys.add(k))
  return [...keys]
}

// A point inside each feature for placing circles: the centre of mass of
// its largest polygon.
export function featureCentroids(geojson, nameField = 'name') {
  const out = new Map()
  const ringCentroid = (ring) => {
    let a = 0
    let x = 0
    let y = 0
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const f = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1]
      a += f
      x += (ring[j][0] + ring[i][0]) * f
      y += (ring[j][1] + ring[i][1]) * f
    }
    return a ? { area: Math.abs(a / 2), c: [x / (3 * a), y / (3 * a)] } : { area: 0, c: ring[0] }
  }
  for (const f of geojson.features || []) {
    const g = f.geometry
    if (!g) continue
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []
    let best = null
    for (const poly of polys) {
      if (!poly?.[0]?.length) continue
      const r = ringCentroid(poly[0])
      if (!best || r.area > best.area) best = r
    }
    const name = (f.properties || {})[nameField] ?? f.properties?.name
    if (best && name !== undefined && name !== null) out.set(String(name), best.c)
  }
  return out
}
