import { Link } from 'react-router-dom'

export default function FieldReportCard({ report }) {
  return (
    <Link
      to={`/field-reports/${report.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-paper/25 hover:shadow-[0_14px_40px_rgba(23,20,15,0.08)]"
    >
      {report.coverImageUrl ? (
        <div className="aspect-[16/10] overflow-hidden bg-surface-2">
          <img
            src={report.coverImageUrl}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        </div>
      ) : null}

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <span className="kicker text-earth">{report.region}</span>
          <span className="coordinate text-xs text-muted-2">{report.date}</span>
        </div>

        <h3 className="text-balance mt-4 font-display text-[1.45rem] leading-[1.15] text-paper transition-colors group-hover:text-scan">
          {report.title}
        </h3>

        <p className="mt-2 text-sm font-medium text-muted-2">By {report.author}</p>

        <p className="mt-4 line-clamp-3 flex-1 text-[0.95rem] leading-relaxed text-muted">{report.summary}</p>
      </div>
    </Link>
  )
}
