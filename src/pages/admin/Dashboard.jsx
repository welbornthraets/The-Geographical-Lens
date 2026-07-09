import { useEffect, useState } from 'react'
import { SignOut, Trash, UploadSimple, Plus } from '@phosphor-icons/react'
import { supabase } from '../../lib/supabase'
import {
  fetchPublications,
  fetchFindings,
  upsertPublication,
  deletePublication,
  upsertFinding,
  deleteFinding,
  uploadAttachment,
} from '../../lib/content'
import { THEMES } from '../../data/publications'
import Section, { Eyebrow } from '../../components/Section'
import { useAuth } from '../../lib/AuthContext'

const EMPTY_PUB = {
  title: '', authors: '', theme: THEMES[0].id, date: '', journal: '', satellite: '', summary: '', attachment_url: '',
}
const EMPTY_FINDING = {
  title: '', stat: '', stat_label: '', region: '', lon: '', lat: '', body: '', attachment_url: '',
}

export default function AdminDashboard() {
  const { user } = useAuth()
  const [tab, setTab] = useState('publications')

  return (
    <Section className="py-28 sm:py-32">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Eyebrow>Admin</Eyebrow>
          <h1 className="mt-3 font-display text-3xl text-paper">Content dashboard</h1>
          <p className="mt-2 text-sm text-muted">Signed in as {user?.email}</p>
        </div>
        <button
          type="button"
          onClick={() => supabase.auth.signOut()}
          className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm text-paper hover:border-muted-2"
        >
          Sign out
          <SignOut size={16} />
        </button>
      </div>

      <div className="mt-8 flex gap-3">
        <TabButton active={tab === 'publications'} onClick={() => setTab('publications')}>
          Publications
        </TabButton>
        <TabButton active={tab === 'findings'} onClick={() => setTab('findings')}>
          Findings
        </TabButton>
      </div>

      <div className="mt-8">
        {tab === 'publications' ? <PublicationsPanel /> : <FindingsPanel />}
      </div>
    </Section>
  )
}

function TabButton({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-4 py-2 text-sm transition-colors ${
        active ? 'border-scan bg-scan/10 text-scan' : 'border-line text-muted hover:text-paper'
      }`}
    >
      {children}
    </button>
  )
}

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="text-paper">{label}</span>
      {children}
    </label>
  )
}

const inputClass =
  'w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-paper outline-none focus:border-scan'

function PublicationsPanel() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(EMPTY_PUB)
  const [editingId, setEditingId] = useState(null)
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    try {
      setItems(await fetchPublications())
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function startEdit(pub) {
    setEditingId(pub.id)
    setForm({
      title: pub.title, authors: pub.authors, theme: pub.theme, date: pub.date,
      journal: pub.journal, satellite: pub.satellite, summary: pub.summary,
      attachment_url: pub.attachment_url || '',
    })
    setFile(null)
  }

  function resetForm() {
    setEditingId(null)
    setForm(EMPTY_PUB)
    setFile(null)
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      let attachment_url = form.attachment_url
      if (file) {
        attachment_url = await uploadAttachment(file, 'publications')
      }
      await upsertPublication({ ...form, attachment_url, id: editingId || undefined })
      resetForm()
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this publication?')) return
    try {
      await deletePublication(id)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
      <div className="flex flex-col gap-3">
        {items.map((pub) => (
          <div key={pub.id} className="rounded-xl border border-line bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-paper">{pub.title}</p>
                <p className="mt-1 text-xs text-muted-2">{pub.date} · {pub.theme}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={() => startEdit(pub)} className="text-xs text-scan">
                  Edit
                </button>
                <button type="button" onClick={() => handleDelete(pub.id)} className="text-earth">
                  <Trash size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-sm text-muted">No publications yet.</p>}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-lg text-paper">
          {editingId ? 'Edit publication' : 'Add publication'}
        </h2>
        <Field label="Title">
          <input required className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </Field>
        <Field label="Authors">
          <input required className={inputClass} value={form.authors} onChange={(e) => setForm({ ...form, authors: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Theme">
            <select className={inputClass} value={form.theme} onChange={(e) => setForm({ ...form, theme: e.target.value })}>
              {THEMES.map((t) => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Date (YYYY-MM)">
            <input required className={inputClass} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Journal">
            <input required className={inputClass} value={form.journal} onChange={(e) => setForm({ ...form, journal: e.target.value })} />
          </Field>
          <Field label="Satellite / source">
            <input required className={inputClass} value={form.satellite} onChange={(e) => setForm({ ...form, satellite: e.target.value })} />
          </Field>
        </div>
        <Field label="Summary">
          <textarea required rows={4} className={inputClass} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
        </Field>
        <Field label="Attachment (PDF or image)">
          <div className="flex items-center gap-3">
            <input type="file" accept=".pdf,image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-xs text-muted" />
            <UploadSimple size={16} className="text-muted-2" />
          </div>
          {form.attachment_url && !file && (
            <a href={form.attachment_url} target="_blank" rel="noreferrer" className="text-xs text-scan">
              Current file
            </a>
          )}
        </Field>

        {error && <p className="text-xs text-earth">{error}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-scan px-5 py-2.5 text-sm font-medium text-abyss disabled:opacity-60">
            {busy ? 'Saving…' : editingId ? 'Save changes' : 'Add publication'}
            {!busy && <Plus size={16} weight="bold" />}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-sm text-muted">
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  )
}

function FindingsPanel() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(EMPTY_FINDING)
  const [editingId, setEditingId] = useState(null)
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    try {
      setItems(await fetchFindings())
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function startEdit(f) {
    setEditingId(f.id)
    setForm({
      title: f.title, stat: f.stat, stat_label: f.stat_label, region: f.region,
      lon: f.lon, lat: f.lat, body: f.body, attachment_url: f.attachment_url || '',
    })
    setFile(null)
  }

  function resetForm() {
    setEditingId(null)
    setForm(EMPTY_FINDING)
    setFile(null)
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      let attachment_url = form.attachment_url
      if (file) {
        attachment_url = await uploadAttachment(file, 'findings')
      }
      await upsertFinding({
        ...form,
        attachment_url,
        lon: Number(form.lon),
        lat: Number(form.lat),
        id: editingId || undefined,
      })
      resetForm()
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this finding?')) return
    try {
      await deleteFinding(id)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
      <div className="flex flex-col gap-3">
        {items.map((f) => (
          <div key={f.id} className="rounded-xl border border-line bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-paper">{f.title}</p>
                <p className="mt-1 text-xs text-muted-2">{f.region} · {f.stat}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={() => startEdit(f)} className="text-xs text-scan">
                  Edit
                </button>
                <button type="button" onClick={() => handleDelete(f.id)} className="text-earth">
                  <Trash size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-sm text-muted">No findings yet.</p>}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-lg text-paper">{editingId ? 'Edit finding' : 'Add finding'}</h2>
        <Field label="Title">
          <input required className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Headline stat (e.g. +38%)">
            <input required className={inputClass} value={form.stat} onChange={(e) => setForm({ ...form, stat: e.target.value })} />
          </Field>
          <Field label="Region">
            <input required className={inputClass} value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} />
          </Field>
        </div>
        <Field label="Stat label">
          <input required className={inputClass} value={form.stat_label} onChange={(e) => setForm({ ...form, stat_label: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Longitude">
            <input required type="number" step="any" className={inputClass} value={form.lon} onChange={(e) => setForm({ ...form, lon: e.target.value })} />
          </Field>
          <Field label="Latitude">
            <input required type="number" step="any" className={inputClass} value={form.lat} onChange={(e) => setForm({ ...form, lat: e.target.value })} />
          </Field>
        </div>
        <Field label="Body">
          <textarea required rows={4} className={inputClass} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
        </Field>
        <Field label="Attachment (PDF or image)">
          <div className="flex items-center gap-3">
            <input type="file" accept=".pdf,image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-xs text-muted" />
            <UploadSimple size={16} className="text-muted-2" />
          </div>
          {form.attachment_url && !file && (
            <a href={form.attachment_url} target="_blank" rel="noreferrer" className="text-xs text-scan">
              Current file
            </a>
          )}
        </Field>

        {error && <p className="text-xs text-earth">{error}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-scan px-5 py-2.5 text-sm font-medium text-abyss disabled:opacity-60">
            {busy ? 'Saving…' : editingId ? 'Save changes' : 'Add finding'}
            {!busy && <Plus size={16} weight="bold" />}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-sm text-muted">
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  )
}
