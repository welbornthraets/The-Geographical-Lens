import { Link } from 'react-router-dom'
import africaMap from '../assets/africa-map.svg'
import { formatCoord } from '../lib/geo'

// The base map (src/assets/africa-map.svg) is an equirectangular projection
// spanning 20°W–55°E and 40°N–38°S, so a point's position is a straight
// linear scale of its longitude and latitude.
const LON_MIN = -20
const LON_MAX = 55
const LAT_MAX = 40
const LAT_MIN = -38

function position([lon, lat]) {
  return {
    left: `${((lon - LON_MIN) / (LON_MAX - LON_MIN)) * 100}%`,
    top: `${((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * 100}%`,
  }
}


// Static research figure: map of Africa with numbered study sites.
export default function StudyMap({ points = [], figure = 'Fig. 1', caption, linkTo = '/findings' }) {
  const located = points.filter((p) => Array.isArray(p.coords) && p.coords.every((n) => Number.isFinite(n)))

  return (
    <figure>
      <div className="relative overflow-hidden rounded-md border border-paper/20 bg-[#e6eef0] shadow-[0_1px_0_rgba(23,20,15,0.04)]">
        <img
          src={africaMap}
          alt="Map of Africa with graticule, the Equator and both Tropics"
          width="750"
          height="780"
          className="block h-auto w-full"
        />
        {located.map((p, i) => (
          <Link
            key={p.id}
            to={linkTo}
            title={`${i + 1}. ${p.region}: ${p.title}`}
            aria-label={`Study site ${i + 1}: ${p.region}, ${formatCoord(p.coords)}`}
            className="absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-scan text-[11px] font-bold text-white shadow-[0_1px_4px_rgba(0,0,0,0.35)] hover:bg-earth"
            style={position(p.coords)}
          >
            {i + 1}
          </Link>
        ))}
      </div>
      <figcaption className="mt-3 text-sm leading-relaxed text-muted-2">
        <span className="font-semibold text-paper">{figure}.</span>{' '}
        {caption ?? 'Locations of the featured findings, numbered as in Table 1.'} Equirectangular projection;
        boundaries from Natural Earth.
      </figcaption>
    </figure>
  )
}
