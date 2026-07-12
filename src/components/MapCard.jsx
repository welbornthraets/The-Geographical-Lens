import { ArrowSquareOut, DownloadSimple, FileArchive, FilePdf, Image as ImageIcon, MapTrifold } from '@phosphor-icons/react'
import { MAP_CATEGORIES } from '../data/maps'

function categoryLabel(id) {
  return MAP_CATEGORIES.find((c) => c.id === id)?.label ?? id
}

function CategoryIcon({ category, ...props }) {
  if (category === 'webmap') return <MapTrifold {...props} />
  if (category === 'pdf') return <FilePdf {...props} />
  if (category === 'package') return <FileArchive {...props} />
  return <ImageIcon {...props} />
}

export default function MapCard({ map }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <MapPreview map={map} />

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-scan/30 bg-scan/10 px-3 py-1 text-[11px] tracking-wide text-scan">
            <CategoryIcon category={map.category} size={12} weight="bold" />
            {categoryLabel(map.category)}
          </span>
          {map.region && <span className="coordinate text-[11px] text-muted-2">{map.region}</span>}
        </div>

        <h3 className="text-balance mt-4 font-display text-xl leading-snug text-paper">{map.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{map.description}</p>

        <a
          href={map.fileUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-flex w-fit items-center gap-2 text-sm text-scan"
        >
          {map.category === 'package' ? 'Download package' : 'Open full view'}
          {map.category === 'package' ? <DownloadSimple size={16} /> : <ArrowSquareOut size={16} />}
        </a>
      </div>
    </article>
  )
}

function MapPreview({ map }) {
  if (map.category === 'image') {
    return (
      <a href={map.fileUrl} target="_blank" rel="noreferrer" className="block aspect-[4/3] overflow-hidden bg-abyss">
        <img
          src={map.fileUrl}
          alt={map.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
        />
      </a>
    )
  }

  if (map.category === 'webmap') {
    return (
      <div className="aspect-[4/3] overflow-hidden border-b border-line bg-abyss">
        <iframe
          src={map.fileUrl}
          title={map.title}
          loading="lazy"
          sandbox="allow-scripts allow-same-origin"
          className="h-full w-full border-0"
        />
      </div>
    )
  }

  if (map.category === 'pdf') {
    return (
      <div className="aspect-[4/3] overflow-hidden border-b border-line bg-abyss">
        <iframe src={map.fileUrl} title={map.title} loading="lazy" className="h-full w-full border-0" />
      </div>
    )
  }

  return (
    <div className="flex aspect-[4/3] items-center justify-center border-b border-line bg-abyss">
      <FileArchive size={40} className="text-muted-2" />
    </div>
  )
}
