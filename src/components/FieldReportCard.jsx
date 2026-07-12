import { Link } from 'react-router-dom'

export default function FieldReportCard({ report }) {
  return (
    <Link
      to={`/field-reports/${report.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line backdrop-blur-sm transition-colors duration-300 hover:border-muted-2"
    >
      {report.coverImageUrl ? (
        <div className="aspect-[16/10] overflow-hidden bg-abyss">
          <img
            src={report.coverImageUrl}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
      ) : null}

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="coordinate text-[11px] font-semibold text-scan">{report.region}</span>
          <span className="coordinate text-[11px] text-muted-2">{report.date}</span>
        </div>

        <h3 className="text-balance mt-4 font-display text-xl leading-snug text-paper group-hover:text-scan">
          {report.title}
        </h3>

        <p className="mt-2 text-sm text-paper">{report.author}</p>

        <p className="mt-4 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">{report.summary}</p>
      </div>
    </Link>
  )
}
