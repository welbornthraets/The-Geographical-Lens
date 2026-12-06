import { NodeViewWrapper } from '@tiptap/react'
import { DotsSixVertical, Trash } from '@phosphor-icons/react'
import VizEmbedView from '../viz/VizEmbedView'

export default function VizNodeView({ node, deleteNode, selected }) {
  return (
    <NodeViewWrapper className={`my-4 rounded-xl border p-2 ${selected ? 'border-brand ring-2 ring-brand/20' : 'border-line'}`}>
      {/* Only this bar moves the block, so maps and charts stay interactive. */}
      <div data-drag-handle="" draggable="true" contentEditable={false} className="mb-1 flex cursor-grab items-center gap-1.5 px-1 text-xs text-muted-2" title="Drag to move this chart in the article">
        <DotsSixVertical size={16} /> Chart
      </div>
      <VizEmbedView slug={node.attrs.slug} title={node.attrs.title} />
      <div className="mt-1 flex justify-end">
        <button type="button" onClick={deleteNode} className="inline-flex items-center gap-1 px-2 py-1 text-xs text-earth">
          <Trash size={14} /> Remove chart
        </button>
      </div>
    </NodeViewWrapper>
  )
}
