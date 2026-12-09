import { Children, startTransition, useDeferredValue, useEffect, useRef, useState } from 'react'
import {
  SignOut,
  Trash,
  UploadSimple,
  Plus,
  EnvelopeOpen,
  EnvelopeSimple,
  FloppyDisk,
  Image as ImageIcon,
  CaretDown,
  CornersIn,
  CornersOut,
} from '@phosphor-icons/react'
import xIcon from '../../social-icons/X.png'
import linkedinIcon from '../../social-icons/Linkedin.png'
import youtubeIcon from '../../social-icons/YouTube.png'
import githubIcon from '../../social-icons/Github.png'
import tiktokIcon from '../../social-icons/TikTok.png'
import instagramIcon from '../../social-icons/Instagram.png'
import facebookIcon from '../../social-icons/Facebook.png'
import { supabase } from '../../lib/supabaseClient'
import {
  fetchPublications,
  fetchFindings,
  fetchMaps,
  fetchFieldReports,
  upsertFieldReport,
  deleteFieldReport,
  fetchMessages,
  fetchTeamMembers,
  fetchSiteSettings,
  updateSiteSettings,
  fetchHeroImages,
  upsertHeroImage,
  deleteHeroImage,
  upsertPublication,
  deletePublication,
  upsertFinding,
  deleteFinding,
  upsertMap,
  deleteMap,
  markMessageRead,
  deleteMessage,
  upsertTeamMember,
  deleteTeamMember,
  fetchPartners,
  upsertPartner,
  deletePartner,
  fetchResources,
  upsertResource,
  deleteResource,
  fetchCourses,
  upsertCourse,
  deleteCourse,
  uploadAttachment,
} from '../../lib/content'
import { THEMES } from '../../data/publications'
import { MAP_CATEGORIES } from '../../data/maps'
import { RESOURCE_CATEGORIES } from '../../data/resources'
import { COURSE_STATUSES, COURSE_ICON_OPTIONS, courseStatusLabel } from '../../data/training'
import Section, { Eyebrow } from '../../components/Section'
import { useAuth } from '../../lib/AuthContext'
import RichTextEditor from '../../components/RichTextEditor'
import AnalyticsPanel from './AnalyticsPanel'
import VisualizationsPanel from './VisualizationsPanel'
import UploadToast from '../../components/UploadProgress'

const EMPTY_PUB = {
  title: '', authors: '', theme: THEMES[0].id, date: '', journal: '', satellite: '', summary: '', body_html: '', attachment_url: '',
}
const EMPTY_FINDING = {
  title: '', stat: '', stat_label: '', region: '', lon: '', lat: '', body: '', attachment_url: '',
}
const EMPTY_MAP = {
  title: '', description: '', category: MAP_CATEGORIES[0].id, region: '', file_url: '', file_name: '',
}
const EMPTY_FIELD_REPORT = {
  title: '', author: '', region: '', lon: '', lat: '', date: '', summary: '', body_html: '', cover_image_url: '',
}
const EMPTY_TEAM_MEMBER = {
  name: '', role: '', bio: '', link: '', sort_order: 0, photo_url: '',
}
const EMPTY_HERO_IMAGE = {
  caption: '', sort_order: 0, image_url: '',
}
const EMPTY_PARTNER = {
  name: '', link: '', sort_order: 0, logo_url: '',
}
const EMPTY_RESOURCE = {
  title: '', description: '', category: RESOURCE_CATEGORIES[0].id, link: '', sort_order: 0, icon_url: '',
}
const EMPTY_COURSE = {
  title: '', code: '', icon: 'gis', level: '', audience: '', summary: '', modules: '', tools: '', outcome: '',
  status: 'upcoming', schedule: '', apply_url: '', cover_image_url: '', sort_order: 0, slug: '',
}
const MAP_FILE_ACCEPT = '.pdf,.jpg,.jpeg,.png,.svg,.html,.htm,.zip'
const SOCIAL_FIELDS = [
  { key: 'twitter_url', label: 'X (Twitter)', icon: xIcon },
  { key: 'linkedin_url', label: 'LinkedIn', icon: linkedinIcon },
  { key: 'youtube_url', label: 'YouTube', icon: youtubeIcon },
  { key: 'github_url', label: 'GitHub', icon: githubIcon },
  { key: 'tiktok_url', label: 'TikTok', icon: tiktokIcon },
  { key: 'instagram_url', label: 'Instagram', icon: instagramIcon },
  { key: 'facebook_url', label: 'Facebook', icon: facebookIcon },
]
const SITE_COPY_FIELDS = [
  {
    key: 'hero_subtitle_text',
    label: 'Home page hero text (under "Mapping a changing Africa")',
    textarea: true,
    placeholder:
      'We are a youth led association of Makerere University students using GIS, remote sensing and field research to understand how Africa’s land, water, climate and cities are changing, and to share that knowledge with everyone.',
  },
  {
    key: 'footer_intro_text',
    label: 'Footer intro paragraph',
    textarea: true,
    placeholder:
      'A youth led association of geography and geospatial science students at Makerere University, using maps, satellite data and field research to understand a changing Africa.',
  },
  {
    key: 'footer_copyright_text',
    label: 'Footer copyright (year is added automatically)',
    placeholder: 'The Geographical Lens. All rights reserved.',
  },
]

export default function AdminDashboard() {
  const { user } = useAuth()
  const [tab, setTab] = useState('publications')
  // The tab highlights at once; the panel (with its editors) builds just
  // after, so the click never feels stuck.
  const shownTab = useDeferredValue(tab)

  return (
    <div className="theme-light admin-cream bg-abyss">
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

      {/* Phones: one row to swipe sideways instead of five rows of tabs. */}
      <div className="ribbon-strip -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:gap-3 sm:overflow-visible sm:px-0 sm:pb-0">
        <TabButton active={tab === 'publications'} onClick={() => setTab('publications')}>
          Publications
        </TabButton>
        <TabButton active={tab === 'findings'} onClick={() => setTab('findings')}>
          Findings
        </TabButton>
        <TabButton active={tab === 'maps'} onClick={() => setTab('maps')}>
          Maps
        </TabButton>
        <TabButton active={tab === 'field-reports'} onClick={() => setTab('field-reports')}>
          Field reports
        </TabButton>
        <TabButton active={tab === 'data'} onClick={() => setTab('data')}>
          Data visualisations
        </TabButton>
        <TabButton active={tab === 'training'} onClick={() => setTab('training')}>
          Training
        </TabButton>
        <TabButton active={tab === 'messages'} onClick={() => setTab('messages')}>
          Messages
        </TabButton>
        <TabButton active={tab === 'analytics'} onClick={() => setTab('analytics')}>
          Analytics
        </TabButton>
        <TabButton active={tab === 'team'} onClick={() => setTab('team')}>
          Team
        </TabButton>
        <TabButton active={tab === 'hero'} onClick={() => setTab('hero')}>
          Hero photos
        </TabButton>
        <TabButton active={tab === 'partners'} onClick={() => setTab('partners')}>
          Partners
        </TabButton>
        <TabButton active={tab === 'resources'} onClick={() => setTab('resources')}>
          Resources
        </TabButton>
        <TabButton active={tab === 'settings'} onClick={() => setTab('settings')}>
          Settings
        </TabButton>
      </div>

      <div className={`mt-8 ${shownTab !== tab ? 'opacity-60' : ''}`} aria-busy={shownTab !== tab}>
        {shownTab === 'publications' && <PublicationsPanel />}
        {shownTab === 'findings' && <FindingsPanel />}
        {shownTab === 'maps' && <MapsPanel />}
        {shownTab === 'field-reports' && <FieldReportsPanel />}
        {shownTab === 'data' && <VisualizationsPanel />}
        {shownTab === 'training' && <CoursesPanel />}
        {shownTab === 'messages' && <MessagesPanel />}
        {shownTab === 'analytics' && <AnalyticsPanel />}
        {shownTab === 'team' && <TeamPanel />}
        {shownTab === 'hero' && <HeroImagesPanel />}
        {shownTab === 'partners' && <PartnersPanel />}
        {shownTab === 'resources' && <ResourcesPanel />}
        {shownTab === 'settings' && <SettingsPanel />}
      </div>
    </Section>
    <UploadToast />
    </div>
  )
}

function TabButton({ active, children, onClick }) {
  const ref = useRef(null)
  useEffect(() => {
    // Keep the chosen tab in view in the sideways row on phones.
    if (active) ref.current?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [active])
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-colors ${
        active ? 'border-scan bg-scan/10 text-scan' : 'border-line text-muted hover:text-paper'
      }`}
    >
      {children}
    </button>
  )
}

// `block` is for rich controls such as the editor: a <label> would send every
// click inside it to the first button it contains.
function Field({ label, children, hint = '', block = false }) {
  const Tag = block ? 'div' : 'label'
  return (
    <Tag className="flex flex-col gap-1.5 text-sm">
      <span className="text-paper">{label}</span>
      {children}
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </Tag>
  )
}

// Adding or editing gets the whole width (and can go full screen); what is
// already saved sits in a dropdown above the form.
function ContentLayout({ noun, count, editing, children }) {
  const [list, form] = Children.toArray(children)
  const [open, setOpen] = useState(false)
  const [full, setFull] = useState(false)
  const formRef = useRef(null)

  useEffect(() => {
    if (editing == null) return
    setOpen(false)
    // Wait for the list to close, then bring the form into view.
    const id = requestAnimationFrame(() => formRef.current?.scrollIntoView?.({ block: 'start' }))
    return () => cancelAnimationFrame(id)
  }, [editing])

  useEffect(() => {
    if (!full) return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && !document.querySelector('.rich-text-editor.fixed') && setFull(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [full])

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl border border-line bg-surface">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
        >
          <span className="text-sm font-semibold text-paper">
            Saved {noun} ({count})
            <span className="ml-2 font-normal text-muted">{open ? 'Hide' : 'Show to edit or delete'}</span>
          </span>
          <CaretDown size={18} className={`shrink-0 text-muted ${open ? 'rotate-180' : ''}`} />
        </button>
        {open && <div className="max-h-[60vh] overflow-y-auto border-t border-line p-4">{list}</div>}
      </div>

      <div ref={formRef} className={full ? 'fixed inset-0 z-[60] overflow-y-auto bg-abyss p-3 sm:p-6' : 'scroll-mt-24'}>
        <div className={full ? 'mx-auto max-w-6xl' : ''}>
          <div className="mb-2 flex justify-end">
            <button
              type="button"
              onClick={() => setFull((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs text-paper hover:border-scan"
            >
              {full ? <CornersIn size={14} /> : <CornersOut size={14} />}
              {full ? 'Exit full screen' : 'Full screen'}
            </button>
          </div>
          {form}
        </div>
      </div>
    </div>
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
      body_html: pub.body_html || '', attachment_url: pub.attachment_url || '',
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
    <ContentLayout noun="publications" count={items.length} editing={editingId}>
      <div className="flex flex-col gap-3">
        {items.map((pub) => (
          <div key={pub.id} className="rounded-xl border border-line bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-paper">{pub.title}</p>
                <p className="mt-1 text-xs text-muted-2">{pub.date} · {pub.theme}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={() => startTransition(() => startEdit(pub))} className="text-xs text-scan">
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
          <textarea required rows={3} className={inputClass} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
        </Field>
        <Field label="Full article" block>
          <RichTextEditor
            value={form.body_html}
            onChange={(html) => setForm({ ...form, body_html: html })}
            placeholder="Write the full publication here. This appears on the publication's own page…"
          />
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
    </ContentLayout>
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
    <ContentLayout noun="findings" count={items.length} editing={editingId}>
      <div className="flex flex-col gap-3">
        {items.map((f) => (
          <div key={f.id} className="rounded-xl border border-line bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-paper">{f.title}</p>
                <p className="mt-1 text-xs text-muted-2">{f.region} · {f.stat}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={() => startTransition(() => startEdit(f))} className="text-xs text-scan">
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
        <Field label="Body" block>
          <RichTextEditor
            value={form.body}
            onChange={(html) => setForm({ ...form, body: html })}
            placeholder="Write the full finding here. This appears on the findings page…"
          />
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
    </ContentLayout>
  )
}

function categoryLabel(id) {
  return MAP_CATEGORIES.find((c) => c.id === id)?.label ?? id
}

function MapsPanel() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(EMPTY_MAP)
  const [editingId, setEditingId] = useState(null)
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    try {
      setItems(await fetchMaps())
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function startEdit(map) {
    setEditingId(map.id)
    setForm({
      title: map.title, description: map.description, category: map.category,
      region: map.region || '', file_url: map.file_url, file_name: map.file_name,
    })
    setFile(null)
  }

  function resetForm() {
    setEditingId(null)
    setForm(EMPTY_MAP)
    setFile(null)
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!file && !form.file_url) {
      setError('Choose a file to upload.')
      return
    }
    setBusy(true)
    setError('')
    try {
      let file_url = form.file_url
      let file_name = form.file_name
      if (file) {
        file_url = await uploadAttachment(file, 'maps')
        file_name = file.name
      }
      await upsertMap({ ...form, file_url, file_name, id: editingId || undefined })
      resetForm()
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this map?')) return
    try {
      await deleteMap(id)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <ContentLayout noun="maps" count={items.length} editing={editingId}>
      <div className="flex flex-col gap-3">
        {items.map((map) => (
          <div key={map.id} className="rounded-xl border border-line bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-paper">{map.title}</p>
                <p className="mt-1 text-xs text-muted-2">
                  {categoryLabel(map.category)}
                  {map.region ? ` · ${map.region}` : ''}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={() => startTransition(() => startEdit(map))} className="text-xs text-scan">
                  Edit
                </button>
                <button type="button" onClick={() => handleDelete(map.id)} className="text-earth">
                  <Trash size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-sm text-muted">No maps yet.</p>}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-lg text-paper">{editingId ? 'Edit map' : 'Add map'}</h2>
        <Field label="Title">
          <input required className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </Field>
        <Field label="Description">
          <textarea required rows={3} className={inputClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Category">
            <select className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {MAP_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Region (optional)">
            <input className={inputClass} value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} />
          </Field>
        </div>
        <Field label="File">
          <div className="flex items-center gap-3">
            <input type="file" accept={MAP_FILE_ACCEPT} onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-xs text-muted" />
            <UploadSimple size={16} className="text-muted-2" />
          </div>
          <p className="text-xs text-muted-2">
            PDF, JPEG, PNG, or SVG for a static map. For an interactive web map, export a single
            self-contained HTML file so it can be previewed inline. ZIP bundles are offered as a
            download only.
          </p>
          {form.file_url && !file && (
            <a href={form.file_url} target="_blank" rel="noreferrer" className="text-xs text-scan">
              Current file: {form.file_name}
            </a>
          )}
        </Field>

        {error && <p className="text-xs text-earth">{error}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-scan px-5 py-2.5 text-sm font-medium text-abyss disabled:opacity-60">
            {busy ? 'Saving…' : editingId ? 'Save changes' : 'Add map'}
            {!busy && <Plus size={16} weight="bold" />}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-sm text-muted">
              Cancel
            </button>
          )}
        </div>
      </form>
    </ContentLayout>
  )
}

function FieldReportsPanel() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(EMPTY_FIELD_REPORT)
  const [editingId, setEditingId] = useState(null)
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    try {
      setItems(await fetchFieldReports())
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function startEdit(report) {
    setEditingId(report.id)
    setForm({
      title: report.title, author: report.author, region: report.region,
      lon: report.lon ?? '', lat: report.lat ?? '', date: report.date,
      summary: report.summary, body_html: report.body_html || '',
      cover_image_url: report.cover_image_url || '',
    })
    setFile(null)
  }

  function resetForm() {
    setEditingId(null)
    setForm(EMPTY_FIELD_REPORT)
    setFile(null)
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      let cover_image_url = form.cover_image_url
      if (file) {
        cover_image_url = await uploadAttachment(file, 'field-reports')
      }
      await upsertFieldReport({
        ...form,
        cover_image_url: cover_image_url || null,
        lon: form.lon === '' ? null : Number(form.lon),
        lat: form.lat === '' ? null : Number(form.lat),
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
    if (!confirm('Delete this field report?')) return
    try {
      await deleteFieldReport(id)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <ContentLayout noun="field reports" count={items.length} editing={editingId}>
      <div className="flex flex-col gap-3">
        {items.map((report) => (
          <div key={report.id} className="rounded-xl border border-line bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-paper">{report.title}</p>
                <p className="mt-1 text-xs text-muted-2">{report.date} · {report.region}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={() => startTransition(() => startEdit(report))} className="text-xs text-scan">
                  Edit
                </button>
                <button type="button" onClick={() => handleDelete(report.id)} className="text-earth">
                  <Trash size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-sm text-muted">No field reports yet.</p>}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-lg text-paper">
          {editingId ? 'Edit field report' : 'Add field report'}
        </h2>
        <Field label="Title">
          <input required className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Author">
            <input required className={inputClass} value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
          </Field>
          <Field label="Date (YYYY-MM-DD)">
            <input required className={inputClass} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </Field>
        </div>
        <Field label="Region">
          <input required className={inputClass} value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Longitude (optional)">
            <input type="number" step="any" className={inputClass} value={form.lon} onChange={(e) => setForm({ ...form, lon: e.target.value })} />
          </Field>
          <Field label="Latitude (optional)">
            <input type="number" step="any" className={inputClass} value={form.lat} onChange={(e) => setForm({ ...form, lat: e.target.value })} />
          </Field>
        </div>
        <Field label="Summary">
          <textarea required rows={3} className={inputClass} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
        </Field>
        <Field label="Full report" block>
          <RichTextEditor
            value={form.body_html}
            onChange={(html) => setForm({ ...form, body_html: html })}
            placeholder="Write the full field report here…"
          />
        </Field>
        <Field label="Cover photo (optional)">
          <div className="flex items-center gap-3">
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-xs text-muted" />
            <UploadSimple size={16} className="text-muted-2" />
          </div>
          {form.cover_image_url && !file && (
            <a href={form.cover_image_url} target="_blank" rel="noreferrer" className="text-xs text-scan">
              Current photo
            </a>
          )}
        </Field>

        {error && <p className="text-xs text-earth">{error}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-scan px-5 py-2.5 text-sm font-medium text-abyss disabled:opacity-60">
            {busy ? 'Saving…' : editingId ? 'Save changes' : 'Add field report'}
            {!busy && <Plus size={16} weight="bold" />}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-sm text-muted">
              Cancel
            </button>
          )}
        </div>
      </form>
    </ContentLayout>
  )
}

function MessagesPanel() {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function load() {
    try {
      setItems(await fetchMessages())
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function toggleRead(msg) {
    try {
      await markMessageRead(msg.id, !msg.read)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this message?')) return
    try {
      await deleteMessage(id)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  if (loading) return <p className="text-sm text-muted">Loading…</p>

  return (
    <div className="flex flex-col gap-3">
      {error && <p className="text-xs text-earth">{error}</p>}
      {items.map((msg) => (
        <div
          key={msg.id}
          className={`rounded-xl border p-5 ${msg.read ? 'border-line bg-surface' : 'border-scan/40 bg-scan/5'}`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm text-paper">
                {msg.name} <span className="text-muted-2">· {msg.email}</span>
              </p>
              <p className="mt-1 text-xs text-muted-2">
                {msg.reason} · {new Date(msg.created_at).toLocaleString()}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <button
                type="button"
                onClick={() => toggleRead(msg)}
                className="text-muted-2 hover:text-scan"
                aria-label={msg.read ? 'Mark as unread' : 'Mark as read'}
                title={msg.read ? 'Mark as unread' : 'Mark as read'}
              >
                {msg.read ? <EnvelopeOpen size={16} /> : <EnvelopeSimple size={16} weight="fill" />}
              </button>
              <button type="button" onClick={() => handleDelete(msg.id)} className="text-earth" aria-label="Delete message">
                <Trash size={16} />
              </button>
            </div>
          </div>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted">{msg.body}</p>
        </div>
      ))}
      {items.length === 0 && <p className="text-sm text-muted">No messages yet.</p>}
    </div>
  )
}

function TeamPanel() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(EMPTY_TEAM_MEMBER)
  const [editingId, setEditingId] = useState(null)
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    try {
      setItems(await fetchTeamMembers())
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function startEdit(member) {
    setEditingId(member.id)
    setForm({
      name: member.name, role: member.role, bio: member.bio,
      link: member.link || '', sort_order: member.sort_order ?? 0, photo_url: member.photo_url || '',
    })
    setFile(null)
  }

  function resetForm() {
    setEditingId(null)
    setForm(EMPTY_TEAM_MEMBER)
    setFile(null)
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      let photo_url = form.photo_url
      if (file) {
        photo_url = await uploadAttachment(file, 'team')
      }
      await upsertTeamMember({
        ...form,
        photo_url: photo_url || null,
        link: form.link || null,
        sort_order: Number(form.sort_order) || 0,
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
    if (!confirm('Remove this team member?')) return
    try {
      await deleteTeamMember(id)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <ContentLayout noun="team members" count={items.length} editing={editingId}>
      <div className="flex flex-col gap-3">
        {items.map((member) => (
          <div key={member.id} className="rounded-xl border border-line bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {member.photo_url ? (
                  <img src={member.photo_url} alt={member.name} className="h-9 w-9 rounded-full object-cover" />
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-scan/10 text-xs text-scan">
                    {member.name.charAt(0)}
                  </span>
                )}
                <div>
                  <p className="text-sm text-paper">{member.name}</p>
                  <p className="mt-0.5 text-xs text-muted-2">{member.role}</p>
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={() => startTransition(() => startEdit(member))} className="text-xs text-scan">
                  Edit
                </button>
                <button type="button" onClick={() => handleDelete(member.id)} className="text-earth">
                  <Trash size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-sm text-muted">No team members yet.</p>}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-lg text-paper">{editingId ? 'Edit team member' : 'Add team member'}</h2>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Name">
            <input required className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Role / title">
            <input required className={inputClass} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
          </Field>
        </div>
        <Field label="Bio" hint="Write as much as you like and leave a blank line between paragraphs. The card shows the first few lines; readers open the rest with Read full bio.">
          <textarea required rows={8} className={inputClass} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Profile link (optional)">
            <input type="url" className={inputClass} value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="https://" />
          </Field>
          <Field label="Display order">
            <input type="number" className={inputClass} value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
          </Field>
        </div>
        <Field label="Photo (optional)">
          <div className="flex items-center gap-3">
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-xs text-muted" />
            <UploadSimple size={16} className="text-muted-2" />
          </div>
          {form.photo_url && !file && (
            <a href={form.photo_url} target="_blank" rel="noreferrer" className="text-xs text-scan">
              Current photo
            </a>
          )}
        </Field>

        {error && <p className="text-xs text-earth">{error}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-scan px-5 py-2.5 text-sm font-medium text-abyss disabled:opacity-60">
            {busy ? 'Saving…' : editingId ? 'Save changes' : 'Add team member'}
            {!busy && <Plus size={16} weight="bold" />}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-sm text-muted">
              Cancel
            </button>
          )}
        </div>
      </form>
    </ContentLayout>
  )
}

function SettingsPanel() {
  const [form, setForm] = useState({})
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetchSiteSettings()
      .then((row) => setForm(row))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setSaved(false)
    try {
      const updates = Object.fromEntries(
        [...SOCIAL_FIELDS, ...SITE_COPY_FIELDS].map(({ key }) => [key, form[key]?.trim() || null])
      )
      await updateSiteSettings(updates)
      setSaved(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <p className="text-sm text-muted">Loading…</p>

  return (
    <form onSubmit={handleSubmit} className="flex max-w-2xl flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
      <div>
        <h2 className="font-display text-lg text-paper">Follow us links</h2>
        <p className="mt-1 text-sm text-muted">
          Leave a field blank to hide that icon from the site footer.
        </p>
      </div>

      {SOCIAL_FIELDS.map(({ key, label, icon }) => (
        <Field key={key} label={label}>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line bg-white p-1.5">
              <img src={icon} alt="" className="h-full w-full object-contain" />
            </span>
            <input
              type="url"
              placeholder="https://"
              className={inputClass}
              value={form[key] || ''}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            />
          </div>
        </Field>
      ))}

      <div className="mt-4 border-t border-line pt-4">
        <h2 className="font-display text-lg text-paper">Site copy</h2>
        <p className="mt-1 text-sm text-muted">
          Headlines and paragraphs used across the homepage and footer. Leave a field blank to
          use the site's default wording.
        </p>
      </div>

      {SITE_COPY_FIELDS.map(({ key, label, textarea, placeholder }) => (
        <Field key={key} label={label}>
          {textarea ? (
            <textarea
              rows={3}
              placeholder={placeholder}
              className={inputClass}
              value={form[key] || ''}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            />
          ) : (
            <input
              placeholder={placeholder}
              className={inputClass}
              value={form[key] || ''}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            />
          )}
        </Field>
      ))}

      {error && <p className="text-xs text-earth">{error}</p>}
      {saved && !busy && <p className="text-xs text-scan">Saved.</p>}

      <button
        type="submit"
        disabled={busy}
        className="mt-2 inline-flex w-fit items-center gap-2 rounded-full bg-scan px-5 py-2.5 text-sm font-medium text-abyss disabled:opacity-60"
      >
        {busy ? 'Saving…' : 'Save settings'}
        {!busy && <FloppyDisk size={16} weight="bold" />}
      </button>
    </form>
  )
}

function HeroImagesPanel() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(EMPTY_HERO_IMAGE)
  const [editingId, setEditingId] = useState(null)
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    try {
      setItems(await fetchHeroImages())
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function startEdit(image) {
    setEditingId(image.id)
    setForm({
      caption: image.caption || '', sort_order: image.sort_order ?? 0, image_url: image.image_url,
    })
    setFile(null)
  }

  function resetForm() {
    setEditingId(null)
    setForm(EMPTY_HERO_IMAGE)
    setFile(null)
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!file && !form.image_url.trim()) {
      setError('Upload a file or paste an image URL.')
      return
    }
    setBusy(true)
    setError('')
    try {
      let image_url = form.image_url.trim()
      if (file) {
        image_url = await uploadAttachment(file, 'hero')
      }
      await upsertHeroImage({
        ...form,
        image_url,
        sort_order: Number(form.sort_order) || 0,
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
    if (!confirm('Remove this hero photo?')) return
    try {
      await deleteHeroImage(id)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <ContentLayout noun="hero photos" count={items.length} editing={editingId}>
      <div className="flex flex-col gap-3">
        <p className="text-xs text-muted">
          Rotates behind the homepage hero, in order below. Add as many as you like, ten or
          more works well.
        </p>
        {items.map((image) => (
          <div key={image.id} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3">
            <img src={image.image_url} alt="" className="h-12 w-16 shrink-0 rounded object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-paper">{image.caption || 'Untitled'}</p>
              <p className="text-xs text-muted-2">Order {image.sort_order}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button type="button" onClick={() => startTransition(() => startEdit(image))} className="text-xs text-scan">
                Edit
              </button>
              <button type="button" onClick={() => handleDelete(image.id)} className="text-earth">
                <Trash size={16} />
              </button>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-sm text-muted">No hero photos yet.</p>}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-lg text-paper">{editingId ? 'Edit hero photo' : 'Add hero photo'}</h2>
        <Field label="Caption (optional)">
          <input className={inputClass} value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} placeholder="e.g. NASA VIIRS · June 2024" />
        </Field>
        <Field label="Display order">
          <input type="number" className={inputClass} value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
        </Field>
        <Field label="Upload a photo">
          <div className="flex items-center gap-3">
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-xs text-muted" />
            <UploadSimple size={16} className="text-muted-2" />
          </div>
        </Field>
        <Field label="…or paste an image URL">
          <input
            type="url"
            placeholder="https://"
            className={inputClass}
            value={form.image_url}
            onChange={(e) => setForm({ ...form, image_url: e.target.value })}
            disabled={Boolean(file)}
          />
          <p className="text-xs text-muted-2">
            Works with any direct image link, including NASA GIBS snapshot URLs.
          </p>
        </Field>

        {error && <p className="text-xs text-earth">{error}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-scan px-5 py-2.5 text-sm font-medium text-abyss disabled:opacity-60">
            {busy ? 'Saving…' : editingId ? 'Save changes' : 'Add photo'}
            {!busy && <ImageIcon size={16} weight="bold" />}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-sm text-muted">
              Cancel
            </button>
          )}
        </div>
      </form>
    </ContentLayout>
  )
}

function PartnersPanel() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(EMPTY_PARTNER)
  const [editingId, setEditingId] = useState(null)
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    try {
      setItems(await fetchPartners())
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function startEdit(partner) {
    setEditingId(partner.id)
    setForm({
      name: partner.name, link: partner.link, sort_order: partner.sort_order ?? 0,
      logo_url: partner.logo_url,
    })
    setFile(null)
  }

  function resetForm() {
    setEditingId(null)
    setForm(EMPTY_PARTNER)
    setFile(null)
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!file && !form.logo_url.trim()) {
      setError('Upload a logo or paste an image URL.')
      return
    }
    setBusy(true)
    setError('')
    try {
      let logo_url = form.logo_url.trim()
      if (file) {
        logo_url = await uploadAttachment(file, 'partners')
      }
      await upsertPartner({
        ...form,
        logo_url,
        sort_order: Number(form.sort_order) || 0,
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
    if (!confirm('Remove this partner?')) return
    try {
      await deletePartner(id)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <ContentLayout noun="partners" count={items.length} editing={editingId}>
      <div className="flex flex-col gap-3">
        <p className="text-xs text-muted">
          Shown as a logo row in the site footer under "Our partners," each linking out to the
          partner's site.
        </p>
        {items.map((partner) => (
          <div key={partner.id} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3">
            <span className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded bg-white p-1.5">
              <img src={partner.logo_url} alt="" className="h-full w-full object-contain" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-paper">{partner.name}</p>
              <p className="truncate text-xs text-muted-2">{partner.link}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button type="button" onClick={() => startTransition(() => startEdit(partner))} className="text-xs text-scan">
                Edit
              </button>
              <button type="button" onClick={() => handleDelete(partner.id)} className="text-earth">
                <Trash size={16} />
              </button>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-sm text-muted">No partners yet.</p>}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-lg text-paper">{editingId ? 'Edit partner' : 'Add partner'}</h2>
        <Field label="Partner name">
          <input required className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </Field>
        <Field label="Link to partner's site">
          <input required type="url" placeholder="https://" className={inputClass} value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} />
        </Field>
        <Field label="Display order">
          <input type="number" className={inputClass} value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
        </Field>
        <Field label="Upload a logo">
          <div className="flex items-center gap-3">
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-xs text-muted" />
            <UploadSimple size={16} className="text-muted-2" />
          </div>
        </Field>
        <Field label="…or paste an image URL">
          <input
            type="url"
            placeholder="https://"
            className={inputClass}
            value={form.logo_url}
            onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
            disabled={Boolean(file)}
          />
        </Field>

        {error && <p className="text-xs text-earth">{error}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-scan px-5 py-2.5 text-sm font-medium text-abyss disabled:opacity-60">
            {busy ? 'Saving…' : editingId ? 'Save changes' : 'Add partner'}
            {!busy && <Plus size={16} weight="bold" />}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-sm text-muted">
              Cancel
            </button>
          )}
        </div>
      </form>
    </ContentLayout>
  )
}

function resourceCategoryLabel(id) {
  return RESOURCE_CATEGORIES.find((c) => c.id === id)?.label ?? id
}

function ResourcesPanel() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(EMPTY_RESOURCE)
  const [editingId, setEditingId] = useState(null)
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    try {
      setItems(await fetchResources())
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function startEdit(resource) {
    setEditingId(resource.id)
    setForm({
      title: resource.title, description: resource.description || '', category: resource.category,
      link: resource.link, sort_order: resource.sort_order ?? 0, icon_url: resource.icon_url || '',
    })
    setFile(null)
  }

  function resetForm() {
    setEditingId(null)
    setForm(EMPTY_RESOURCE)
    setFile(null)
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      let icon_url = form.icon_url.trim()
      if (file) {
        icon_url = await uploadAttachment(file, 'resources')
      }
      await upsertResource({
        ...form,
        icon_url: icon_url || null,
        sort_order: Number(form.sort_order) || 0,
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
    if (!confirm('Remove this resource?')) return
    try {
      await deleteResource(id)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <ContentLayout noun="resources" count={items.length} editing={editingId}>
      <div className="flex flex-col gap-3">
        <p className="text-xs text-muted">
          Shown on the Resource Hub page, grouped by category: links to GIS tools, elevation
          data (SRTM/DEM), boundary polygons, and other downloadable resources.
        </p>
        {items.map((resource) => (
          <div key={resource.id} className="rounded-xl border border-line bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-paper">{resource.title}</p>
                <p className="mt-1 text-xs text-muted-2">{resourceCategoryLabel(resource.category)}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={() => startTransition(() => startEdit(resource))} className="text-xs text-scan">
                  Edit
                </button>
                <button type="button" onClick={() => handleDelete(resource.id)} className="text-earth">
                  <Trash size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-sm text-muted">No resources yet.</p>}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-lg text-paper">{editingId ? 'Edit resource' : 'Add resource'}</h2>
        <Field label="Title">
          <input required className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. SRTM 30m Global DEM" />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Category">
            <select className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {RESOURCE_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Display order">
            <input type="number" className={inputClass} value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
          </Field>
        </div>
        <Field label="Link (where the resource can be visited or downloaded)">
          <input required type="url" placeholder="https://" className={inputClass} value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} />
        </Field>
        <Field label="Description (optional)">
          <textarea rows={3} className={inputClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </Field>
        <Field label="Icon / image (optional)">
          <div className="flex items-center gap-3">
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-xs text-muted" />
            <UploadSimple size={16} className="text-muted-2" />
          </div>
        </Field>
        <Field label="…or paste an image URL">
          <input
            type="url"
            placeholder="https://"
            className={inputClass}
            value={form.icon_url}
            onChange={(e) => setForm({ ...form, icon_url: e.target.value })}
            disabled={Boolean(file)}
          />
        </Field>

        {error && <p className="text-xs text-earth">{error}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-scan px-5 py-2.5 text-sm font-medium text-abyss disabled:opacity-60">
            {busy ? 'Saving…' : editingId ? 'Save changes' : 'Add resource'}
            {!busy && <Plus size={16} weight="bold" />}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-sm text-muted">
              Cancel
            </button>
          )}
        </div>
      </form>
    </ContentLayout>
  )
}

function CoursesPanel() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(EMPTY_COURSE)
  const [editingId, setEditingId] = useState(null)
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    try {
      setItems(await fetchCourses())
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  function startEdit(course) {
    setEditingId(course.id)
    setForm({
      title: course.title, code: course.code || '', icon: course.icon || 'map', level: course.level || '',
      audience: course.audience || '', summary: course.summary || '', modules: course.modules || '',
      tools: course.tools || '', outcome: course.outcome || '', status: course.status || 'upcoming',
      schedule: course.schedule || '', apply_url: course.apply_url || '',
      cover_image_url: course.cover_image_url || '', sort_order: course.sort_order ?? 0, slug: course.slug,
    })
    setFile(null)
    window.scrollTo({ top: 0 })
  }

  function resetForm() {
    setEditingId(null)
    setForm(EMPTY_COURSE)
    setFile(null)
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      let cover_image_url = form.cover_image_url.trim()
      if (file) {
        cover_image_url = await uploadAttachment(file, 'courses')
      }
      await upsertCourse({
        ...form,
        apply_url: form.apply_url.trim() || null,
        cover_image_url: cover_image_url || null,
        sort_order: Number(form.sort_order) || 0,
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
    if (!confirm('Remove this course?')) return
    try {
      await deleteCourse(id)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function markCompleted(course) {
    try {
      await upsertCourse({ ...course, status: 'completed' })
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  const coverPreview = file ? null : form.cover_image_url.trim()

  return (
    <ContentLayout noun="courses" count={items.length} editing={editingId}>
      <div className="flex flex-col gap-3">
        <p className="text-xs text-muted">
          Courses appear on the Training page and the home page, in display order. Set the status to
          Applications open and add an application link to show an Apply now button. Courses marked
          Completed show a Completed badge and no longer take applications.
        </p>
        {items.map((course) => (
          <div key={course.id} className="overflow-hidden rounded-xl border border-line bg-surface">
            {course.cover_image_url && (
              <img src={course.cover_image_url} alt="" className="h-24 w-full object-cover" loading="lazy" />
            )}
            <div className="flex items-start justify-between gap-3 p-4">
              <div>
                <p className="text-sm text-paper">{course.title}</p>
                <p className="mt-1 text-xs text-muted-2">
                  {[course.code, courseStatusLabel(course.status), course.schedule].filter(Boolean).join(', ')}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                {course.status !== 'completed' && (
                  <button type="button" onClick={() => markCompleted(course)} className="text-xs text-muted">
                    Mark done
                  </button>
                )}
                <button type="button" onClick={() => startTransition(() => startEdit(course))} className="text-xs text-scan">
                  Edit
                </button>
                <button type="button" aria-label="Delete course" onClick={() => handleDelete(course.id)} className="text-earth">
                  <Trash size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-sm text-muted">
            No courses saved yet, so the site shows the six default programmes. Add a course here (or run
            supabase/courses.sql to load the defaults) to start managing them.
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-lg text-paper">{editingId ? 'Edit course' : 'Add course'}</h2>
        <Field label="Course title">
          <input required className={inputClass} value={form.title} onChange={set('title')} placeholder="e.g. Remote Sensing and Earth Observation" />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Course code">
            <input className={inputClass} value={form.code} onChange={set('code')} placeholder="GL-T102" />
          </Field>
          <Field label="Icon">
            <select className={inputClass} value={form.icon} onChange={set('icon')}>
              {COURSE_ICON_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Status">
            <select className={inputClass} value={form.status} onChange={set('status')}>
              {COURSE_STATUSES.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Display order">
            <input type="number" className={inputClass} value={form.sort_order} onChange={set('sort_order')} />
          </Field>
        </div>
        <Field label="Dates or schedule (optional)">
          <input className={inputClass} value={form.schedule} onChange={set('schedule')} placeholder="e.g. 3 to 28 March 2027, online" />
        </Field>
        <Field label="Application link (shown as Apply now while applications are open)">
          <input type="url" placeholder="https://forms.example.org/apply" className={inputClass} value={form.apply_url} onChange={set('apply_url')} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Level">
            <input className={inputClass} value={form.level} onChange={set('level')} placeholder="Intermediate" />
          </Field>
          <Field label="Suited to">
            <input className={inputClass} value={form.audience} onChange={set('audience')} placeholder="Researchers and analysts" />
          </Field>
        </div>
        <Field label="Description (shown over the background image)">
          <textarea required rows={4} className={inputClass} value={form.summary} onChange={set('summary')} />
        </Field>
        <Field label="Modules (one per line)">
          <textarea rows={5} className={inputClass} value={form.modules} onChange={set('modules')} />
        </Field>
        <Field label="Tools and data (separate with commas)">
          <input className={inputClass} value={form.tools} onChange={set('tools')} placeholder="QGIS, Google Earth Engine, Sentinel-2" />
        </Field>
        <Field label="By the end, participants can">
          <textarea rows={2} className={inputClass} value={form.outcome} onChange={set('outcome')} />
        </Field>
        <Field label="Background image (optional)">
          <div className="flex items-center gap-3">
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-xs text-muted" />
            <UploadSimple size={16} className="text-muted-2" />
          </div>
        </Field>
        <Field label="Or paste an image URL">
          <input
            type="url"
            placeholder="https://"
            className={inputClass}
            value={form.cover_image_url}
            onChange={set('cover_image_url')}
            disabled={Boolean(file)}
          />
        </Field>
        {coverPreview && <img src={coverPreview} alt="" className="h-32 w-full rounded-lg object-cover" />}

        {error && <p className="text-xs text-earth">{error}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-scan px-5 py-2.5 text-sm font-medium text-abyss disabled:opacity-60">
            {busy ? 'Saving…' : editingId ? 'Save changes' : 'Add course'}
            {!busy && <Plus size={16} weight="bold" />}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-sm text-muted">
              Cancel
            </button>
          )}
        </div>
      </form>
    </ContentLayout>
  )
}
