import { NodeViewWrapper } from '@tiptap/react'
import { Trash } from '@phosphor-icons/react'
import VizEmbedView from '../viz/VizEmbedView'

export default function VizNodeView({ node, deleteNode, selected }) {
  return (
    <NodeViewWrapper className={`my-4 rounded-xl border p-2 ${selected ? 'border-brand ring-2 ring-brand/20' : 'border-transparent'}`} data-drag-handle="">
      <VizEmbedView slug={node.attrs.slug} title={node.attrs.title} />
      <div className="mt-1 flex justify-end">
        <button type="button" onClick={deleteNode} className="inline-flex items-center gap-1 px-2 py-1 text-xs text-earth">
          <Trash size={14} /> Remove chart
        </button>
      </div>
    </NodeViewWrapper>
  )
}
