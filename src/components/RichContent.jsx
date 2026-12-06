import { useEffect, useMemo, useRef } from 'react'
import DOMPurify from 'dompurify'
import PanoramaViewer from './PanoramaViewer'
import VizEmbedView from './viz/VizEmbedView'
import ErrorBoundary from './ErrorBoundary'
import { parseMarkers } from '../lib/panoramaMarkers'
import { SAFE_FRAME } from '../lib/videoLinks'
import { canOptimize, optimizedUrl, fallBack } from '../lib/imageCdn'

const VIDEO_HOSTS = SAFE_FRAME

let hooked = false
function sanitize(html) {
  if (!hooked) {
    // Only allow embedded frames from YouTube and Vimeo.
    DOMPurify.addHook('uponSanitizeElement', (node, data) => {
      if (data.tagName === 'iframe' && !VIDEO_HOSTS.test(node.getAttribute('src') || '')) node.remove()
    })
    hooked = true
  }
  return DOMPurify.sanitize(html, {
    ADD_TAGS: ['iframe'],
    ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'target', 'loading'],
  })
}

const truthy = (v) => v === 'true'
const escapeText = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Splits the saved HTML into plain HTML runs and interactive blocks (360
// photos and charts), so React draws each block as a component. The saved
// HTML keeps a still picture or caption for anything that cannot run it.
function splitContent(html) {
  const tpl = document.createElement('template')
  tpl.innerHTML = html
  // Wide tables scroll sideways on small screens instead of overflowing.
  tpl.content.querySelectorAll('table').forEach((table) => {
    if (table.parentElement?.classList?.contains('table-scroll')) return
    const wrap = document.createElement('div')
    wrap.className = 'table-scroll'
    table.replaceWith(wrap)
    wrap.appendChild(table)
  })
  // Pictures load lazily, at the size the screen needs.
  tpl.content.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src') || ''
    img.setAttribute('loading', 'lazy')
    img.setAttribute('decoding', 'async')
    if (!canOptimize(src)) return
    img.setAttribute('data-orig', src)
    img.setAttribute('srcset', [640, 960, 1280, 1920].map((w) => `${optimizedUrl(src, w)} ${w}w`).join(', '))
    img.setAttribute('sizes', '(min-width: 1024px) 900px, 100vw')
    img.setAttribute('src', optimizedUrl(src, 1280))
  })
  const parts = []
  let buffer = ''
  const flush = () => {
    if (buffer.trim()) parts.push({ type: 'html', html: buffer })
    buffer = ''
  }
  tpl.content.childNodes.forEach((node) => {
    const figure = node.nodeType === 1 && node.tagName === 'FIGURE' ? node : null
    if (figure?.hasAttribute('data-panorama') && figure.dataset.src) {
      flush()
      const d = figure.dataset
      parts.push({
        type: 'panorama',
        props: {
          src: d.src,
          srcMedium: d.srcMedium || '',
          preview: d.preview || '',
          caption: d.caption || '',
          partial: truthy(d.partial),
          yaw: Number(d.yaw) || 0,
          pitch: Number(d.pitch) || 0,
          zoom: Number(d.zoom) || 40,
          autorotate: truthy(d.autorotate),
          markers: parseMarkers(d.markers),
        },
      })
    } else if (figure?.dataset.viz) {
      flush()
      parts.push({ type: 'viz', props: { slug: figure.dataset.viz, title: figure.dataset.title || '' } })
    } else if (node.nodeType === 1) {
      buffer += node.outerHTML
    } else if (node.nodeType === 3) {
      buffer += escapeText(node.textContent)
    }
  })
  flush()
  return parts
}

// Renders saved article HTML with its 360 photos and charts as live,
// interactive blocks.
export default function RichContent({ html, className = 'prose-content prose-article' }) {
  const parts = useMemo(() => splitContent(sanitize(html || '')), [html])
  const ref = useRef(null)

  // Error events do not bubble, so listen while capturing.
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const onError = (e) => e.target?.dataset?.orig && fallBack(e.target, e.target.dataset.orig)
    el.addEventListener('error', onError, true)
    el.querySelectorAll('img[data-orig]').forEach((img) => img.complete && img.naturalWidth === 0 && fallBack(img, img.dataset.orig))
    return () => el.removeEventListener('error', onError, true)
  }, [parts])

  return (
    <div ref={ref} className={className}>
      {parts.map((part, i) =>
        part.type === 'html' ? (
          <div key={i} className="rich-html" dangerouslySetInnerHTML={{ __html: part.html }} />
        ) : (
          <div key={i} className="rich-embed not-prose">
            <ErrorBoundary fallback={<p className="rounded-lg bg-surface-2 px-4 py-3 text-sm text-muted">This {part.type === 'panorama' ? '360 photo' : 'chart'} could not be shown in this browser.</p>}>
              {part.type === 'panorama' ? <PanoramaViewer {...part.props} /> : <VizEmbedView {...part.props} linked />}
            </ErrorBoundary>
          </div>
        ),
      )}
    </div>
  )
}
