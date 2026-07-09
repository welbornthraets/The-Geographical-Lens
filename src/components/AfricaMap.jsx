import { useState } from 'react'
import { MapContainer, TileLayer, Marker, Tooltip, useMap } from 'react-leaflet'
import L from 'leaflet'
import { Minus, Plus, ArrowCounterClockwise } from '@phosphor-icons/react'
import 'leaflet/dist/leaflet.css'

const AFRICA_CENTER = [2, 20] // [lat, lon]
const DEFAULT_ZOOM = 3.3
const MIN_ZOOM = 3
const MAX_ZOOM = 8
const AFRICA_BOUNDS = [
  [-42, -32],
  [42, 62],
]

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
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface/90 text-paper backdrop-blur transition-colors hover:border-scan hover:text-scan"
      >
        <Plus size={14} weight="bold" />
      </button>
      <button
        type="button"
        onClick={() => map.zoomOut()}
        aria-label="Zoom out"
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface/90 text-paper backdrop-blur transition-colors hover:border-scan hover:text-scan"
      >
        <Minus size={14} weight="bold" />
      </button>
      <button
        type="button"
        onClick={() => map.setView(AFRICA_CENTER, DEFAULT_ZOOM)}
        aria-label="Reset map view"
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface/90 text-paper backdrop-blur transition-colors hover:border-scan hover:text-scan"
      >
        <ArrowCounterClockwise size={14} weight="bold" />
      </button>
    </div>
  )
}

export default function AfricaMap({ points = [], onSelect, activeId }) {
  const [hovered, setHovered] = useState(null)

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-line"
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
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          subdomains="abcd"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions" target="_blank" rel="noreferrer">CARTO</a>'
        />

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

      <p className="coordinate pointer-events-none absolute bottom-3 left-3 z-[1000] text-[10px] text-muted-2">
        DRAG TO PAN · PINCH OR USE +/− TO ZOOM
      </p>
    </div>
  )
}
