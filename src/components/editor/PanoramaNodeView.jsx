import { useRef, useState } from 'react'
import { NodeViewWrapper } from '@tiptap/react'
import { ArrowsClockwise, Crosshair, DotsSixVertical, Eye, MapPin, Plus, Trash } from '@phosphor-icons/react'
import PanoramaViewer from '../PanoramaViewer'
import { parseMarkers } from '../../lib/panoramaMarkers'

const RAD = 180 / Math.PI
const round = (n) => Math.round(n * RAD * 10) / 10

// The 360 block inside the editor: a live viewer, its settings and its
// info points.
export default function PanoramaNodeView({ node, updateAttributes, deleteNode, selected }) {
  const viewer = useRef(null)
  const [hint, setHint] = useState('')
  const [openId, setOpenId] = useState(null)
  const a = node.attrs
  const markers = parseMarkers(a.markers)

  function needViewer() {
    if (viewer.current) return viewer.current
    setHint('Press “Explore in 360°” first, then turn the view so the cross is on the spot you want.')
    return null
  }

  function centre() {
    const v = needViewer()
    if (!v) return null
    const { yaw, pitch } = v.getPosition()
    return { yaw: round(yaw), pitch: round(pitch) }
  }

  function useCurrentView() {
    const v = needViewer()
    if (!v) return
    const { yaw, pitch } = v.getPosition()
    updateAttributes({ yaw: round(yaw), pitch: round(pitch), zoom: Math.round(v.getZoomLevel()) })
    setHint('Readers will start looking this way.')
  }

  function setMarkers(list) {
    updateAttributes({ markers: list })
  }

  function addPoint() {
    const at = centre()
    if (!at) return
    const id = `p${Date.now().toString(36)}`
    setMarkers([...markers, { id, ...at, title: '', text: '' }])
    setOpenId(id)
    setHint('Point added where the cross is. Give it a title and a short description below.')
  }

  function patch(id, values) {
    setMarkers(markers.map((m) => (m.id === id ? { ...m, ...values } : m)))
  }

  function movePoint(id) {
    const at = centre()
    if (!at) return
    patch(id, at)
    setHint('Point moved to where the cross is.')
  }

  function lookAt(m) {
    const v = needViewer()
    if (!v) return
    v.rotate({ yaw: m.yaw / RAD, pitch: m.pitch / RAD })
  }

  function removePoint(id) {
    setMarkers(markers.filter((m) => m.id !== id))
  }

  return (
    <NodeViewWrapper className={`my-4 rounded-xl border p-3 ${selected ? 'border-brand ring-2 ring-brand/20' : 'border-line'}`}>
      {/* Only this bar moves the block, so dragging the photo turns the view. */}
      <div data-drag-handle="" draggable="true" contentEditable={false} className="mb-2 flex cursor-grab items-center gap-1.5 text-xs text-muted-2" title="Drag to move this 360 photo in the article">
        <DotsSixVertical size={16} /> 360° photo
      </div>
      <PanoramaViewer
        src={a.src}
        srcMedium={a.srcMedium}
        preview={a.preview}
        caption={a.caption}
        partial={a.partial}
        yaw={a.yaw}
        pitch={a.pitch}
        zoom={a.zoom}
        autorotate={a.autorotate}
        markers={markers}
        crosshair
        showPointList={false}
        onViewer={(v) => {
          viewer.current = v
          if (v) setHint('')
        }}
      />
      <div className="mt-3 flex flex-col gap-2">
        <input
          value={a.caption || ''}
          onChange={(e) => updateAttributes({ caption: e.target.value })}
          placeholder="Caption, for example: Rwenzori foothills above Kasese, March 2025"
          className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-paper outline-none focus:border-brand"
        />
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={useCurrentView} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-xs text-paper hover:border-brand" title="Readers will start looking in this direction">
            <Crosshair size={14} /> Use this view as the start
          </button>
          <label className="inline-flex items-center gap-1.5 text-xs text-paper">
            <input type="checkbox" checked={Boolean(a.autorotate)} onChange={(e) => updateAttributes({ autorotate: e.target.checked })} className="h-4 w-4 accent-[#0a3a8f]" />
            Spin slowly
          </label>
          <button type="button" onClick={deleteNode} className="ml-auto inline-flex items-center gap-1 rounded-lg px-2 py-2 text-xs text-earth" aria-label="Remove 360 photo">
            <Trash size={14} /> Remove
          </button>
        </div>
      </div>

      <div className="mt-3 rounded-lg border border-line bg-white p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-paper">
            <MapPin size={16} className="text-brand" /> Info points ({markers.length})
          </p>
          <button type="button" onClick={addPoint} className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-deep">
            <Plus size={14} weight="bold" /> Add info point
          </button>
        </div>
        <p className="mt-1 text-xs text-muted">
          Turn the 360 view so the white cross sits on a feature (a landslide scar, a river, a farm), then press Add info point. Readers tap the numbered pin to read about it.
        </p>
        {hint && <p className="mt-2 rounded-md bg-brand/5 px-3 py-2 text-xs text-brand">{hint}</p>}
        {markers.length > 0 && (
          <ol className="m-0 mt-3 list-none space-y-2 p-0">
            {markers.map((m, i) => {
              const open = openId === m.id
              return (
                <li key={m.id} className="m-0 rounded-lg border border-line p-0">
                  <div className="flex items-center gap-2 p-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white">{i + 1}</span>
                    <button type="button" onClick={() => setOpenId(open ? null : m.id)} className="min-w-0 flex-1 truncate text-left text-sm text-paper">
                      {m.title || <span className="text-muted-2">Untitled point</span>}
                    </button>
                    <button type="button" onClick={() => lookAt(m)} title="Turn the view to this point" aria-label="Look at this point" className="rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-brand">
                      <Eye size={16} />
                    </button>
                    <button type="button" onClick={() => movePoint(m.id)} title="Move this point to where the cross is" aria-label="Move this point to the cross" className="rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-brand">
                      <ArrowsClockwise size={16} />
                    </button>
                    <button type="button" onClick={() => removePoint(m.id)} title="Delete this point" aria-label="Delete this point" className="rounded-md p-1.5 text-earth hover:bg-surface-2">
                      <Trash size={16} />
                    </button>
                  </div>
                  {open && (
                    <div className="space-y-2 border-t border-line p-2">
                      <input
                        autoFocus
                        value={m.title}
                        maxLength={120}
                        onChange={(e) => patch(m.id, { title: e.target.value })}
                        placeholder="Title, for example: Landslide scar from 2023"
                        className="w-full rounded-md border border-line px-3 py-2 text-sm text-paper outline-none focus:border-brand"
                      />
                      <textarea
                        rows={3}
                        value={m.text}
                        maxLength={2000}
                        onChange={(e) => patch(m.id, { text: e.target.value })}
                        placeholder="What should readers know about this spot?"
                        className="w-full rounded-md border border-line px-3 py-2 text-sm text-paper outline-none focus:border-brand"
                      />
                    </div>
                  )}
                </li>
              )
            })}
          </ol>
        )}
      </div>
    </NodeViewWrapper>
  )
}
