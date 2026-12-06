import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChartBar, Globe, Plus, X } from '@phosphor-icons/react'
import { processPanorama } from '../../lib/panorama'
import { ProgressBar } from '../UploadProgress'
import { fetchVisualizations } from '../../lib/content'
import { CHART_TYPE_MAP, EMPTY_VISUALIZATION } from '../../lib/viz/catalog'
import { parseVideoLink } from '../../lib/videoLinks'
import { VizEditor } from '../../pages/admin/VisualizationsPanel'

// Dialogs open on top of the page, outside the article form: a button or
// the Enter key inside a dialog must never submit (and reset) the form
// that holds the editor.
export function Dialog({ title, onClose, children, wide = false, full = false }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])
  const size = full ? 'max-w-6xl' : wide ? 'max-w-3xl' : 'max-w-lg'
  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#06275f]/40 p-2 sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      onSubmit={(e) => e.stopPropagation()}
    >
      <div role="dialog" aria-modal="true" aria-label={title} className={`theme-light admin-cream max-h-[94vh] w-full overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl sm:p-6 ${size}`}>
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-lg font-semibold text-paper">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close" className="text-muted hover:text-paper">
            <X size={18} />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>,
    document.body,
  )
}

export function PanoramaDialog({ onInsert, onClose }) {
  const fileRef = useRef(null)
  const [status, setStatus] = useState('')
  const [bytes, setBytes] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    setError('')
    try {
      setBytes(null)
      const result = await processPanorama(file, (text, progress) => {
        setStatus(text)
        setBytes(progress || null)
      })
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
      {status && busy && (
        <div className="mt-4">
          {bytes ? <ProgressBar label="Uploading the 360 photo" loaded={bytes.loaded} total={bytes.total} /> : <ProgressBar label={status} preparing />}
        </div>
      )}
      {error && <p className="mt-3 text-sm text-earth">{error}</p>}
    </Dialog>
  )
}

export function VizDialog({ onInsert, onClose }) {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    fetchVisualizations()
      .then((rows) => {
        setItems(rows)
        // Nothing to pick yet: go straight to building the first chart.
        if (rows.length === 0) setCreating(true)
      })
      .catch((err) => setError(/visualizations/.test(err.message) ? 'Set up the visualizations table first (run supabase/visualizations.sql).' : err.message))
  }, [])

  if (creating) {
    return (
      <Dialog title="Create a chart or map" onClose={onClose} full>
        <p className="mb-4 text-sm text-muted">
          1. Add your data (upload a file, paste from Excel or type it in). 2. Press “Next: build the chart” and choose a chart type. 3. Give it a
          title and save: it goes straight into your article and also appears in the Data visualisations tab.
        </p>
        <VizEditor
          initial={{ ...EMPTY_VISUALIZATION }}
          onClose={() => (items?.length ? setCreating(false) : onClose())}
          onSaved={async (row) => {
            if (row?.slug) onInsert({ slug: row.slug, title: row.title })
            else onClose()
          }}
        />
      </Dialog>
    )
  }

  const list = (items || []).filter((v) => v.title.toLowerCase().includes(query.toLowerCase()))

  return (
    <Dialog title="Insert a data visualisation" onClose={onClose} wide>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">Pick a chart or map, or build a new one. Inserted charts stay live: edits to the chart show here automatically.</p>
        <button
          type="button"
          onClick={() => setCreating(true)}
          disabled={Boolean(error)}
          className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          <Plus size={16} weight="bold" /> Create a new chart
        </button>
      </div>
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
    </Dialog>
  )
}

export function EmbedVideoDialog({ onInsert, onClose }) {
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  function submit(e) {
    e.preventDefault()
    e.stopPropagation()
    const video = parseVideoLink(url)
    if (!video) {
      setError('That link was not recognised. Paste a YouTube, Google Drive or Vimeo video link.')
      return
    }
    onInsert(video)
  }
  return (
    <Dialog title="Add an online video" onClose={onClose}>
      <form onSubmit={submit}>
        <label className="block text-sm text-paper" htmlFor="video-link">
          Video link
        </label>
        <input
          id="video-link"
          autoFocus
          value={url}
          onChange={(e) => {
            setUrl(e.target.value)
            setError('')
          }}
          placeholder="https://www.youtube.com/watch?v=… or https://drive.google.com/file/d/…"
          className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-brand"
        />
        {error && <p className="mt-2 text-sm text-earth">{error}</p>}
        <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-muted">
          <li>YouTube: any video, Short or live link.</li>
          <li>
            Google Drive: open the video in Drive, choose Share, set General access to “Anyone with the link”, then Copy link and paste it here.
          </li>
          <li>Vimeo: the address of the video page.</li>
        </ul>
        <button type="submit" className="mt-4 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white">
          Add video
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
          e.stopPropagation()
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
