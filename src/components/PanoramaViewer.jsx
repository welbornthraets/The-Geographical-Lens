import { useEffect, useRef, useState } from 'react'
import { ArrowsOutCardinal, Globe } from '@phosphor-icons/react'
import { describeCoverage } from '../lib/panorama'

let psvPromise
function loadPsv() {
  if (!psvPromise) {
    psvPromise = Promise.all([
      import('@photo-sphere-viewer/core'),
      import('@photo-sphere-viewer/autorotate-plugin'),
      import('@photo-sphere-viewer/core/index.css'),
    ]).then(([core, auto]) => ({ Viewer: core.Viewer, AutorotatePlugin: auto.AutorotatePlugin }))
    psvPromise.catch(() => {
      psvPromise = null
    })
  }
  return psvPromise
}

// Phones and tablets get the 4096 pixel copy: their graphics chips rarely
// accept larger textures, and it is a fraction of the download.
function pickSource(src, srcMedium) {
  if (!srcMedium) return src
  const small = Math.min(window.screen?.width || 0, window.innerWidth) < 1024 || (navigator.connection && navigator.connection.saveData)
  return small ? srcMedium : src
}

const DEG = Math.PI / 180

// Interactive 360 photo, in the spirit of ArcGIS StoryMaps' immersive
// blocks: a still preview first, then drag to look around, zoom, spin
// automatically and go full screen.
export default function PanoramaViewer({
  src,
  srcMedium,
  preview,
  caption = '',
  partial = false,
  yaw = 0,
  pitch = 0,
  zoom = 40,
  autorotate = false,
  autoload = false,
  onViewer,
  className = '',
}) {
  const containerRef = useRef(null)
  const viewerRef = useRef(null)
  const [active, setActive] = useState(autoload)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!active || !src) return
    let cancelled = false
    setError('')
    loadPsv()
      .then(({ Viewer, AutorotatePlugin }) => {
        if (cancelled || !containerRef.current) return
        const viewer = new Viewer({
          container: containerRef.current,
          panorama: pickSource(src, srcMedium),
          panoData: partial ? (image) => describeCoverage(image.width, image.height).panoData : undefined,
          caption,
          description: caption || undefined,
          defaultYaw: Number(yaw) * DEG,
          defaultPitch: Number(pitch) * DEG,
          defaultZoomLvl: Number(zoom),
          minFov: 20,
          maxFov: 100,
          sphereCorrection: undefined,
          mousewheelCtrlKey: true,
          touchmoveTwoFingers: false,
          moveInertia: true,
          loadingTxt: 'Loading the 360 view…',
          lang: {
            zoom: 'Zoom',
            zoomOut: 'Zoom out',
            zoomIn: 'Zoom in',
            moveUp: 'Look up',
            moveDown: 'Look down',
            moveLeft: 'Look left',
            moveRight: 'Look right',
            fullscreen: 'Full screen',
            ctrlZoom: 'Hold Ctrl and scroll to zoom',
            twoFingers: 'Use two fingers to move',
          },
          navbar: ['autorotate', 'zoom', 'move', 'caption', 'fullscreen'],
          plugins: [[AutorotatePlugin, { autostartDelay: autorotate ? 1500 : null, autostartOnIdle: Boolean(autorotate), autorotateSpeed: '1.2rpm', autorotatePitch: Number(pitch) * DEG }]],
        })
        viewer.addEventListener('panorama-error', () => setError('This 360 photo could not be loaded.'))
        viewerRef.current = viewer
        onViewer?.(viewer)
      })
      .catch(() => !cancelled && setError('The 360 viewer could not start in this browser.'))
    return () => {
      cancelled = true
      viewerRef.current?.destroy()
      viewerRef.current = null
      onViewer?.(null)
    }
    // Rebuild only when the photo itself changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, src, srcMedium, partial])

  // Caption and starting view can change while editing without a reload.
  useEffect(() => {
    viewerRef.current?.setOption('caption', caption)
  }, [caption])

  return (
    <div className={`panorama ${className}`}>
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#0b1220] sm:aspect-[16/9]">
        {!active && (
          <button type="button" onClick={() => setActive(true)} className="group absolute inset-0 z-10 block h-full w-full text-left" aria-label={`Explore this place in 360 degrees${caption ? `: ${caption}` : ''}`}>
            {preview && <img src={preview} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />}
            <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/20" />
            <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white">
              <Globe size={14} weight="bold" /> 360°
            </span>
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand shadow-lg group-hover:bg-leaf group-hover:text-white">
                <ArrowsOutCardinal size={18} weight="bold" /> Explore in 360°
              </span>
            </span>
          </button>
        )}
        <div ref={containerRef} className="absolute inset-0" />
        {error && <p className="absolute inset-x-0 bottom-0 bg-black/70 px-4 py-2 text-sm text-white">{error}</p>}
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
        <ArrowsOutCardinal size={16} className="text-brand" />
        <span>
          Drag to look around (360° panorama){caption ? <span className="text-muted-2">. {caption}</span> : null}
        </span>
      </p>
    </div>
  )
}
