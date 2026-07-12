import { ArrowSquareOut, Link as LinkIcon } from '@phosphor-icons/react'

export default function ResourceCard({ resource }) {
  return (
    <a
      href={resource.link}
      target="_blank"
      rel="noreferrer"
      className="group flex h-full flex-col gap-4 rounded-2xl border border-line bg-surface p-6 transition-colors duration-300 hover:border-muted-2"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white">
          {resource.iconUrl ? (
            <img src={resource.iconUrl} alt="" className="h-full w-full object-contain p-1" />
          ) : (
            <LinkIcon size={18} weight="bold" className="text-abyss" />
          )}
        </span>
        <h3 className="text-balance font-display text-base leading-snug text-paper group-hover:text-scan">
          {resource.title}
        </h3>
      </div>

      {resource.description && (
        <p className="flex-1 text-sm leading-relaxed text-muted">{resource.description}</p>
      )}

      <span className="inline-flex items-center gap-1.5 text-xs text-muted-2 group-hover:text-scan">
        Visit resource
        <ArrowSquareOut size={12} />
      </span>
    </a>
  )
}
