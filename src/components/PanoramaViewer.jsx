import { useEffect, useRef, useState } from 'react'
import { ArrowsOutCardinal, Globe } from '@phosphor-icons/react'
import { describeCoverage } from '../lib/panorama'
import SmartImage from './SmartImage'

let psvPromise
function loadPsv() {
  if (!psvPromise) {
    psvPromise = Promise.all([
      import('@photo-sphere-viewer/core'),
      import('@photo-sphere-viewer/autorotate-plugin'),
      import('@photo-sphere-viewer/markers-plugin'),
      import('@photo-sphere-viewer/core/index.css'),
      import('@photo-sphere-viewer/markers-plugin/index.css'),
    ]).then(([core, auto, markers]) => ({ Viewer: core.Viewer, AutorotatePlugin: auto.AutorotatePlugin, MarkersPlugin: markers.MarkersPlugin }))
    psvPromise.catch(() => {
      psvPromise = null
    })
  }
  return psvPromise
}

// The versions of a photo to show, smallest first. The small preview (already
// on screen) opens the viewer at once; sharper versions load behind it and
// replace it in place, so the reader can look around while they arrive and
// still ends up with the full detail. Phones and tablets stop at the 4096
// pixel copy: their graphics chips rarely accept larger textures.
function tiers(src, srcMedium, preview) {
  const small = Math.min(window.screen?.width || 0, window.innerWidth) < 1024 || Boolean(navigator.connection?.saveData)
  const best = small && srcMedium ? srcMedium : src
  const list = [preview, srcMedium && srcMedium !== best ? srcMedium : null, best].filter(Boolean)
  return list.filter((u, i) => list.indexOf(u) === i)
}

// Starts downloading a photo into the browser cache so the viewer finds it
// ready. Same CORS mode as the viewer, so the cached copy is reused.
const warmed = new Map()
function warm(url) {
  if (!url) return Promise.reject(new Error('No image'))
  if (!warmed.has(url)) {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.decoding = 'async'
    const done = new Promise((resolve, reject) => {
      img.onload = () => resolve()
      img.onerror = () => reject(new Error('Image failed'))
    })
    done.catch(() => warmed.delete(url))
    img.src = url
    warmed.set(url, done)
  }
  return warmed.get(url)
}

const DEG = Math.PI / 180

const escapeHtml = (t) =>
  String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

// Info points: numbered pins with a title on hover or tap and a panel with
// the full description. Text is escaped, so it can never inject HTML.
function toPsvMarker(m, i) {
  const title = escapeHtml(m.title || `Point ${i + 1}`)
  const text = escapeHtml(m.text || '').replace(/\n/g, '<br>')
  return {
    id: m.id,
    position: { yaw: Number(m.yaw) * DEG, pitch: Number(m.pitch) * DEG },
    html: `<span class="gl-hotspot" aria-hidden="true">${i + 1}</span>`,
    size: { width: 34, height: 34 },
    anchor: 'center center',
    tooltip: { content: title, position: 'top center' },
    content: `<div class="gl-hotspot-panel"><p class="gl-hotspot-num">Info point ${i + 1}</p><h3>${title}</h3>${text ? `<p>${text}</p>` : ''}</div>`,
  }
}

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
  markers = [],
  crosshair = false,
  showPointList = true,
  onViewer,
  className = '',
}) {
  const containerRef = useRef(null)
  const viewerRef = useRef(null)
  const [active, setActive] = useState(autoload)
  const [error, setError] = useState('')
  const [ready, setReady] = useState(false)
  const pendingMarker = useRef(null)
  const markersRef = useRef(markers)
  markersRef.current = markers
  const appliedKey = useRef('')

  useEffect(() => {
    if (!active || !src) return
    let cancelled = false
    setError('')
    loadPsv()
      .then(({ Viewer, AutorotatePlugin, MarkersPlugin }) => {
        if (cancelled || !containerRef.current) return
        const steps = tiers(src, srcMedium, preview)
        const viewer = new Viewer({
          container: containerRef.current,
          panorama: steps[0],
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
          plugins: [
            [AutorotatePlugin, { autostartDelay: autorotate ? 1500 : null, autostartOnIdle: Boolean(autorotate), autorotateSpeed: '1.2rpm', autorotatePitch: Number(pitch) * DEG }],
            [MarkersPlugin, { markers: (markersRef.current || []).map(toPsvMarker) }],
          ],
        })
        appliedKey.current = JSON.stringify(markersRef.current || [])
        viewer.addEventListener(
          'ready',
          () => {
            setReady(true)
            sharpen(viewer, steps.slice(1), () => cancelled)
            if (pendingMarker.current) {
              openMarker(viewer, pendingMarker.current)
              pendingMarker.current = null
            }
          },
          { once: true },
        )
        viewer.addEventListener('panorama-error', () => {
          if (!viewer.state.ready) setError('This 360 photo could not be loaded.')
        })
        viewerRef.current = viewer
        onViewer?.(viewer)
      })
      .catch(() => !cancelled && setError('The 360 viewer could not start in this browser.'))
    return () => {
      cancelled = true
      viewerRef.current?.destroy()
      viewerRef.current = null
      setReady(false)
      onViewer?.(null)
    }
    // Rebuild only when the photo itself changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, src, srcMedium, preview, partial])

  // Get the viewer code and the first image ready while the reader scrolls
  // towards the photo, so pressing Explore opens it straight away.
  useEffect(() => {
    if (active || !src) return
    const el = containerRef.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        loadPsv().catch(() => {})
        warm(tiers(src, srcMedium, preview)[0]).catch(() => {})
      },
      { rootMargin: '600px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [active, src, srcMedium, preview])

  // A hover or touch on Explore is a strong hint: start the sharp version.
  function prime() {
    const steps = tiers(src, srcMedium, preview)
    warm(steps[1] || steps[0]).catch(() => {})
  }

  // Caption and starting view can change while editing without a reload.
  useEffect(() => {
    viewerRef.current?.setOption('caption', caption)
  }, [caption])

  // Info points can be added and edited while the viewer is open.
  const markersKey = JSON.stringify(markers || [])
  useEffect(() => {
    // Only when the points really changed: reloading them closes any open panel.
    if (!ready || appliedKey.current === markersKey) return
    appliedKey.current = markersKey
    viewerRef.current?.getPlugin('markers')?.setMarkers((markersRef.current || []).map(toPsvMarker))
  }, [ready, markersKey])

  // Swaps in each sharper version as it downloads, keeping the reader's view.
  async function sharpen(viewer, rest, isCancelled) {
    for (const url of rest) {
      try {
        // Download first, so a failed or slow copy never covers the view
        // already showing with a loader or an error.
        await warm(url)
        if (isCancelled()) return
        const ok = await viewer.setPanorama(url, { transition: false, showLoader: false })
        if (!ok) return
      } catch {
        return // keep the version already showing
      }
    }
  }

  function openMarker(viewer, id) {
    const m = (markersRef.current || []).find((x) => x.id === id)
    if (!m) return
    viewer.rotate({ yaw: Number(m.yaw) * DEG, pitch: Number(m.pitch) * DEG })
    viewer.getPlugin('markers')?.showMarkerPanel(id)
  }

  function goToPoint(id) {
    if (viewerRef.current && ready) openMarker(viewerRef.current, id)
    else {
      pendingMarker.current = id
      setActive(true)
    }
  }

  return (
    <div className={`panorama ${className}`}>
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#0b1220] sm:aspect-[16/9]">
        {!active && (
          <button type="button" onClick={() => setActive(true)} onPointerEnter={prime} onPointerDown={prime} onFocus={prime} className="group absolute inset-0 z-10 block h-full w-full text-left" aria-label={`Explore this place in 360 degrees${caption ? `: ${caption}` : ''}`}>
            {preview && <SmartImage src={preview} sizes="(min-width: 900px) 900px, 100vw" max={1920} className="absolute inset-0 h-full w-full object-cover" />}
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
        {crosshair && active && ready && (
          <span className="pointer-events-none absolute left-1/2 top-1/2 z-[5] -ml-4 -mt-4 h-8 w-8" aria-hidden="true">
            <span className="absolute left-1/2 top-0 h-full w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.45)]" />
            <span className="absolute left-0 top-1/2 h-0.5 w-full -translate-y-1/2 bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.45)]" />
          </span>
        )}
        {error && <p className="absolute inset-x-0 bottom-0 bg-black/70 px-4 py-2 text-sm text-white">{error}</p>}
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
        <ArrowsOutCardinal size={16} className="text-brand" />
        <span>
          Drag to look around (360° panorama){caption ? <span className="text-muted-2">. {caption}</span> : null}
        </span>
      </p>
      {showPointList && markers?.length > 0 && (
        <div className="mt-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-2">Info points</p>
          <ol className="m-0 mt-2 flex list-none flex-wrap gap-2 p-0">
            {markers.map((m, i) => (
              <li key={m.id} className="m-0 p-0">
                <button
                  type="button"
                  onClick={() => goToPoint(m.id)}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-3 text-left text-sm text-paper hover:border-brand"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white">{i + 1}</span>
                  {m.title || `Point ${i + 1}`}
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
