import { useEffect, useState } from 'react'
import { CheckCircle, WarningCircle } from '@phosphor-icons/react'
import { UPLOAD_EVENT, formatBytes } from '../lib/upload'

// A labelled bar: "Uploading image… 45%  3.1 of 6.8 MB".
export function ProgressBar({ label, loaded = 0, total = 0, preparing = false }) {
  const pct = total ? Math.min(100, Math.round((loaded / total) * 100)) : 0
  return (
    <div className="w-full" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={preparing ? undefined : pct}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="truncate text-paper">{label}</span>
        <span className="shrink-0 tabular-nums text-muted">{preparing ? 'Preparing…' : `${pct}%`}</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line/70">
        <div className={`h-full rounded-full bg-brand ${preparing ? 'w-1/4 opacity-50' : ''}`} style={preparing ? undefined : { width: `${pct}%` }} />
      </div>
      {!preparing && total > 0 && (
        <p className="mt-1 text-xs tabular-nums text-muted-2">
          {formatBytes(loaded)} of {formatBytes(total)}
        </p>
      )}
    </div>
  )
}

// Fixed panel listing uploads in progress anywhere in the admin.
export default function UploadToast() {
  const [items, setItems] = useState({})

  useEffect(() => {
    const timers = new Map()
    const onEvent = (e) => {
      const d = e.detail
      setItems((prev) => ({ ...prev, [d.id]: { ...prev[d.id], ...d } }))
      if (d.phase === 'done' || d.phase === 'error') {
        clearTimeout(timers.get(d.id))
        timers.set(
          d.id,
          setTimeout(() => setItems(({ [d.id]: _gone, ...rest }) => rest), d.phase === 'done' ? 2500 : 8000),
        )
      }
    }
    window.addEventListener(UPLOAD_EVENT, onEvent)
    return () => {
      window.removeEventListener(UPLOAD_EVENT, onEvent)
      timers.forEach(clearTimeout)
    }
  }, [])

  const list = Object.values(items)
  if (!list.length) return null
  return (
    <div className="fixed bottom-4 left-1/2 z-[90] w-[min(24rem,calc(100vw-2rem))] -translate-x-1/2 space-y-2 sm:left-auto sm:right-4 sm:translate-x-0" aria-live="polite">
      {list.map((u) => (
        <div key={u.id} className="rounded-xl border border-line bg-white p-3 shadow-[0_12px_32px_rgba(6,39,95,0.18)]">
          {u.phase === 'done' ? (
            <p className="flex items-center gap-2 text-sm text-paper">
              <CheckCircle size={18} weight="fill" className="text-[#17a34a]" /> Uploaded {u.name}
            </p>
          ) : u.phase === 'error' ? (
            <p className="flex items-start gap-2 text-sm text-earth">
              <WarningCircle size={18} weight="fill" className="shrink-0" /> {u.name}: {u.message}
            </p>
          ) : (
            <ProgressBar label={`Uploading ${u.name}`} loaded={u.loaded} total={u.total} preparing={u.phase === 'preparing'} />
          )}
        </div>
      ))}
    </div>
  )
}
