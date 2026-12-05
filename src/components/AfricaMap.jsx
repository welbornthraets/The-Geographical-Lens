import { useState } from 'react'
import { MapContainer, TileLayer, Marker, Tooltip, useMap } from 'react-leaflet'
import L from 'leaflet'
import { Minus, Plus, ArrowCounterClockwise, MapTrifold, Planet } from '@phosphor-icons/react'
import 'leaflet/dist/leaflet.css'

const AFRICA_CENTER = [2, 20] // [lat, lon]
const DEFAULT_ZOOM = 3.3
const MIN_ZOOM = 3
const MAX_ZOOM = 8
const AFRICA_BOUNDS = [
  [-42, -32],
  [42, 62],
]

// Real true-color imagery from NASA's GIBS service (the same feed behind
// NASA Worldview), served as an ordinary Leaflet tile layer. Only a handful
// of known-good dates are offered since arbitrary dates can have cloud
// gaps or missing tiles.
const SATELLITE_DATES = [
  { date: '2024-06-15', label: 'Jun 2024' },
  { date: '2024-01-15', label: 'Jan 2024' },
]
const SATELLITE_URL_BASE =
  'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_SNPP_CorrectedReflectance_TrueColor/default'
const SATELLITE_ATTRIBUTION =
  '&copy; <a href="https://worldview.earthdata.nasa.gov" target="_blank" rel="noreferrer">NASA EOSDIS GIBS / Worldview</a>'
const MAP_TILE_URL = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png'
const MAP_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions" target="_blank" rel="noreferrer">CARTO</a>'

function markerIcon(active) {
  return L.divIcon({
    className: '',
    html: `<span class="map-marker-dot${active ? ' map-marker-dot--active' : ''}"></span>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  })
}

function ZoomControls() {
  const map = useMap()

  return (
    <div className="absolute right-3 top-3 z-[1000] flex flex-col gap-1.5">
      <button
        type="button"
        onClick={() => map.zoomIn()}
        aria-label="Zoom in"
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-paper shadow-sm transition-colors hover:border-scan hover:text-scan"
      >
        <Plus size={14} weight="bold" />
      </button>
      <button
        type="button"
        onClick={() => map.zoomOut()}
        aria-label="Zoom out"
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-paper shadow-sm transition-colors hover:border-scan hover:text-scan"
      >
        <Minus size={14} weight="bold" />
      </button>
      <button
        type="button"
        onClick={() => map.setView(AFRICA_CENTER, DEFAULT_ZOOM)}
        aria-label="Reset map view"
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-paper shadow-sm transition-colors hover:border-scan hover:text-scan"
      >
        <ArrowCounterClockwise size={14} weight="bold" />
      </button>
    </div>
  )
}

export default function AfricaMap({ points = [], onSelect, activeId }) {
  const [hovered, setHovered] = useState(null)
  const [mode, setMode] = useState('map')
  const [dateIndex, setDateIndex] = useState(0)
  const isSatellite = mode === 'satellite'
  const satelliteDate = SATELLITE_DATES[dateIndex]

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_10px_40px_rgba(23,20,15,0.06)]"
      role="img"
      aria-label="Map of Africa with markers for featured research locations. Use the on-screen controls or drag and pinch to zoom and pan."
    >
      <MapContainer
        center={AFRICA_CENTER}
        zoom={DEFAULT_ZOOM}
        minZoom={MIN_ZOOM}
        maxZoom={MAX_ZOOM}
        maxBounds={AFRICA_BOUNDS}
        maxBoundsViscosity={0.8}
        scrollWheelZoom={false}
        zoomControl={false}
        className="h-[420px] w-full sm:h-[520px]"
      >
        {isSatellite ? (
          <TileLayer
            key={`satellite-${satelliteDate.date}`}
            url={`${SATELLITE_URL_BASE}/${satelliteDate.date}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg`}
            maxNativeZoom={9}
            attribution={SATELLITE_ATTRIBUTION}
          />
        ) : (
          <TileLayer key="map" url={MAP_TILE_URL} subdomains="abcd" attribution={MAP_ATTRIBUTION} />
        )}

        {points.map((point) => {
          const isActive = activeId === point.id
          const isHovered = hovered === point.id
          return (
            <Marker
              key={point.id}
              position={[point.coords[1], point.coords[0]]}
              icon={markerIcon(isActive)}
              eventHandlers={{
                click: () => onSelect?.(point.id),
                mouseover: () => setHovered(point.id),
                mouseout: () => setHovered(null),
              }}
            >
              {(isActive || isHovered) && (
                <Tooltip permanent direction="top" offset={[0, -6]} className="map-tooltip">
                  {point.region}
                </Tooltip>
              )}
            </Marker>
          )
        })}

        <ZoomControls />
      </MapContainer>

      <div className="absolute left-3 top-3 z-[1000] flex flex-col gap-1.5">
        <div className="flex overflow-hidden rounded-lg border border-line bg-surface shadow-sm">
          <button
            type="button"
            onClick={() => setMode('map')}
            aria-pressed={!isSatellite}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors ${
              !isSatellite ? 'bg-paper text-abyss' : 'text-muted hover:text-paper'
            }`}
          >
            <MapTrifold size={13} weight="bold" />
            Map
          </button>
          <button
            type="button"
            onClick={() => setMode('satellite')}
            aria-pressed={isSatellite}
            className={`flex items-center gap-1.5 border-l border-line px-3 py-1.5 text-xs font-semibold transition-colors ${
              isSatellite ? 'bg-paper text-abyss' : 'text-muted hover:text-paper'
            }`}
          >
            <Planet size={13} weight="bold" />
            Satellite
          </button>
        </div>

        {isSatellite && (
          <div className="flex overflow-hidden rounded-lg border border-line bg-surface shadow-sm">
            {SATELLITE_DATES.map((d, i) => (
              <button
                key={d.date}
                type="button"
                onClick={() => setDateIndex(i)}
                aria-pressed={dateIndex === i}
                className={`coordinate px-2.5 py-1.5 text-[10px] transition-colors ${
                  i > 0 ? 'border-l border-line' : ''
                } ${dateIndex === i ? 'bg-paper text-abyss' : 'text-muted-2 hover:text-paper'}`}
              >
                {d.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="pointer-events-none absolute bottom-3 left-3 z-[1000] rounded bg-surface/85 px-2 py-0.5 text-[11px] text-muted">
        {isSatellite ? `NASA VIIRS · ${satelliteDate.label}` : 'Drag to pan · pinch or use +/− to zoom'}
      </p>
    </div>
  )
}
