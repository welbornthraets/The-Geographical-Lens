import { ArrowSquareOut } from '@phosphor-icons/react'
import { useSiteCopy } from '../lib/content'
import { missionFamilies } from '../data/publications'

const DEFAULT_SATELLITE_HEADING = "This isn't a rendering — it's Africa, photographed by satellite"

// One fixed true-colour satellite photograph of Africa from NASA's GIBS
// imagery service (the open feed behind NASA Worldview). Static: no rotation.
const SNAPSHOT_URL =
  'https://wvs.earthdata.nasa.gov/api/v1/snapshot?REQUEST=GetSnapshot&LAYERS=VIIRS_SNPP_CorrectedReflectance_TrueColor&CRS=EPSG:4326&TIME=2024-06-15&WRAP=day&BBOX=-38,-20,40,52&FORMAT=image/jpeg&WIDTH=1000&HEIGHT=1000'

export default function SatelliteBanner({ publications = [], figure = 'Fig. 2' }) {
  const copy = useSiteCopy()

  // Data sources table: how many summarised studies use each mission family.
  const counts = new Map()
  for (const p of publications) {
    for (const m of new Set(missionFamilies(p.satellite))) counts.set(m, (counts.get(m) || 0) + 1)
  }
  const sources = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))

  return (
    <div className="grid gap-12 md:grid-cols-[1.1fr_0.9fr] md:gap-16">
      <figure>
        <div className="aspect-square w-full overflow-hidden rounded-md border border-line bg-surface-2">
          <img
            src={SNAPSHOT_URL}
            alt="True-colour satellite photograph of Africa from NASA VIIRS, 15 June 2024, with clear skies over the Sahara and cloud bands near the Equator."
            loading="lazy"
            decoding="async"
            width="1000"
            height="1000"
            className="h-full w-full object-cover"
          />
        </div>
        <figcaption className="mt-3 text-sm leading-relaxed text-muted-2">
          <span className="font-semibold text-paper">{figure}.</span> Africa in true colour, 15 June 2024 (dry season
          in the northern Sahel). Suomi NPP / VIIRS corrected reflectance, via NASA GIBS.{' '}
          <a
            href="https://worldview.earthdata.nasa.gov"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-scan hover:underline"
          >
            Explore NASA Worldview
            <ArrowSquareOut size={12} />
          </a>
        </figcaption>
      </figure>

      <div>
        <h3 className="text-balance font-display text-3xl font-semibold leading-tight text-paper">
          {copy.satelliteBannerHeading || DEFAULT_SATELLITE_HEADING}
        </h3>
        <p className="text-pretty mt-4 leading-relaxed text-muted">
          Every study we summarise is built on open or commercial Earth-observation data. These are the satellite
          missions behind the research in our archive.
        </p>

        {sources.length > 0 && (
          <table className="mt-8 w-full border-collapse text-left">
            <caption className="caption-top pb-3 text-left text-sm text-muted-2">
              <span className="font-semibold text-paper">Table 2.</span> Satellite data sources, by number of studies.
            </caption>
            <thead>
              <tr className="border-y-2 border-paper text-xs font-semibold uppercase tracking-wider text-muted-2">
                <th scope="col" className="py-2.5 pr-4">
                  Mission
                </th>
                <th scope="col" className="py-2.5 text-right">
                  Studies
                </th>
              </tr>
            </thead>
            <tbody>
              {sources.map(([name, n]) => (
                <tr key={name} className="border-b border-line">
                  <td className="py-2.5 pr-4 font-semibold text-paper">{name}</td>
                  <td className="coordinate py-2.5 text-right text-muted">{n}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
