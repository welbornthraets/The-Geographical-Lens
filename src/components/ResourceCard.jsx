import { ArrowSquareOut, Link as LinkIcon } from '@phosphor-icons/react'

export default function ResourceCard({ resource }) {
  return (
    <a
      href={resource.link}
      target="_blank"
      rel="noreferrer"
      className="group flex h-full flex-col gap-4 rounded-2xl border border-line bg-surface p-6 transition-[border-color,box-shadow] duration-300 hover:border-paper/25 hover:shadow-[0_14px_40px_rgba(23,20,15,0.08)]"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-white">
          {resource.iconUrl ? (
            <img src={resource.iconUrl} alt="" loading="lazy" className="h-full w-full object-contain p-1" />
          ) : (
            <LinkIcon size={18} weight="bold" className="text-abyss" />
          )}
        </span>
        <h3 className="text-balance font-display text-lg leading-snug text-paper group-hover:text-scan">
          {resource.title}
        </h3>
      </div>

      {resource.description && (
        <p className="flex-1 text-sm leading-relaxed text-muted">{resource.description}</p>
      )}

      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-scan">
        Visit resource
        <ArrowSquareOut size={12} />
      </span>
    </a>
  )
}
