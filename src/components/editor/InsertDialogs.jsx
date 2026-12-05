import { useEffect, useRef, useState } from 'react'
import { ChartBar, Globe, X } from '@phosphor-icons/react'
import { processPanorama } from '../../lib/panorama'
import { fetchVisualizations } from '../../lib/content'
import { CHART_TYPE_MAP } from '../../lib/viz/catalog'

export function Dialog({ title, onClose, children, wide = false }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#06275f]/40 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className={`max-h-[90vh] w-full overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl ${wide ? 'max-w-3xl' : 'max-w-lg'}`}>
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-lg font-semibold text-paper">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close" className="text-muted hover:text-paper">
            <X size={18} />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  )
}

export function PanoramaDialog({ onInsert, onClose }) {
  const fileRef = useRef(null)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const result = await processPanorama(file, setStatus)
      if (result.warning && !confirm(`${result.warning}\n\nInsert it anyway?`)) {
        setBusy(false)
        setStatus('')
        return
      }
      onInsert({ src: result.src, srcMedium: result.srcMedium, preview: result.preview, partial: result.partial, caption: '' })
    } catch (err) {
      setError(err.message || 'Upload failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog title="Insert a 360° photo" onClose={onClose}>
      <p className="text-sm text-muted">
        Choose an equirectangular 360 photo (twice as wide as it is tall), for example from a 360 camera (Insta360, Ricoh
        Theta, GoPro Max), the Google Street View app, or a drone panorama. Readers can drag to look around, zoom and go full
        screen.
      </p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted">
        <li>Best quality: 6000 to 8000 pixels wide, JPEG. Larger photos are reduced to 8192 pixels so every device can show them.</li>
        <li>A lighter 4096 pixel copy is made for phones, and a small preview loads first to save data.</li>
      </ul>
      <button
        type="button"
        disabled={busy}
        onClick={() => fileRef.current?.click()}
        className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
      >
        <Globe size={16} /> {busy ? 'Working…' : 'Choose 360 photo'}
      </button>
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onFile} />
      {status && busy && <p className="mt-3 text-sm text-muted">{status}</p>}
      {error && <p className="mt-3 text-sm text-earth">{error}</p>}
    </Dialog>
  )
}

export function VizDialog({ onInsert, onClose }) {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')

  useEffect(() => {
    fetchVisualizations()
      .then(setItems)
      .catch((err) => setError(/visualizations/.test(err.message) ? 'Set up the visualizations table first (run supabase/visualizations.sql).' : err.message))
  }, [])

  const list = (items || []).filter((v) => v.title.toLowerCase().includes(query.toLowerCase()))

  return (
    <Dialog title="Insert a data visualisation" onClose={onClose} wide>
      <p className="text-sm text-muted">
        Pick a chart or map you built in the Data visualisations tab. It stays live: edits to the chart show here
        automatically.
      </p>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by title" className="mt-4 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-brand" />
      {error && <p className="mt-3 text-sm text-earth">{error}</p>}
      {!items && !error && <p className="mt-3 text-sm text-muted">Loading…</p>}
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {list.map((v) => (
          <li key={v.id}>
            <button type="button" onClick={() => onInsert({ slug: v.slug, title: v.title })} className="flex w-full items-start gap-3 rounded-xl border border-line p-3 text-left hover:border-brand hover:bg-brand/5">
              <ChartBar size={20} className="mt-0.5 shrink-0 text-brand" />
              <span>
                <span className="block text-sm font-medium text-paper">{v.title}</span>
                <span className="block text-xs text-muted-2">
                  {CHART_TYPE_MAP[v.chart_type]?.label || v.chart_type}
                  {v.published ? '' : ', draft'}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {items && items.length === 0 && <p className="mt-3 text-sm text-muted">No visualisations yet. Create one in the Data visualisations tab first.</p>}
    </Dialog>
  )
}

export function EmbedVideoDialog({ onInsert, onClose }) {
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  function submit(e) {
    e.preventDefault()
    if (!/^(https?:\/\/)?(www\.|m\.)?(youtube\.com|youtu\.be|youtube-nocookie\.com)\//i.test(url.trim())) {
      setError('Paste a YouTube link, for example https://www.youtube.com/watch?v=…')
      return
    }
    onInsert(url.trim())
  }
  return (
    <Dialog title="Embed a YouTube video" onClose={onClose}>
      <form onSubmit={submit}>
        <input autoFocus value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=…" className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-brand" />
        {error && <p className="mt-2 text-sm text-earth">{error}</p>}
        <button type="submit" className="mt-4 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white">
          Embed video
        </button>
      </form>
    </Dialog>
  )
}

export function LinkDialog({ initial, onSubmit, onClose }) {
  const [url, setUrl] = useState(initial || 'https://')
  return (
    <Dialog title="Link" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onSubmit(url.trim())
        }}
      >
        <input autoFocus value={url} onChange={(e) => setUrl(e.target.value)} className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-brand" />
        <div className="mt-4 flex gap-3">
          <button type="submit" className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white">
            Apply link
          </button>
          {initial && (
            <button type="button" onClick={() => onSubmit('')} className="text-sm text-earth">
              Remove link
            </button>
          )}
        </div>
      </form>
    </Dialog>
  )
}
