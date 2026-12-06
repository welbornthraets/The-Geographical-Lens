import { useRef } from 'react'
import { NodeViewWrapper } from '@tiptap/react'
import { Crosshair, Trash } from '@phosphor-icons/react'
import PanoramaViewer from '../PanoramaViewer'

const RAD = 180 / Math.PI

// The 360 block inside the editor: a live viewer plus its settings.
export default function PanoramaNodeView({ node, updateAttributes, deleteNode, selected }) {
  const viewer = useRef(null)
  const a = node.attrs

  function useCurrentView() {
    const v = viewer.current
    if (!v) {
      alert('Click “Explore in 360°” first, turn to the view you want, then press this button again.')
      return
    }
    const { yaw, pitch } = v.getPosition()
    updateAttributes({ yaw: Math.round(yaw * RAD * 10) / 10, pitch: Math.round(pitch * RAD * 10) / 10, zoom: Math.round(v.getZoomLevel()) })
  }

  return (
    <NodeViewWrapper className={`my-4 rounded-xl border p-3 ${selected ? 'border-brand ring-2 ring-brand/20' : 'border-line'}`} data-drag-handle="">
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
        onViewer={(v) => {
          viewer.current = v
        }}
      />
      <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]">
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
    </NodeViewWrapper>
  )
}
