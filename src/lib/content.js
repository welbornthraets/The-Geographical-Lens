import { useEffect, useState } from 'react'
import { getSupabase, isSupabaseConfigured, ATTACHMENTS_BUCKET } from './supabase'
import { PUBLICATIONS as STATIC_PUBLICATIONS } from '../data/publications'
import { FINDINGS as STATIC_FINDINGS } from '../data/findings'
import { MAPS as STATIC_MAPS } from '../data/maps'
import { FIELD_REPORTS as STATIC_FIELD_REPORTS } from '../data/fieldReports'
import { TEAM_MEMBERS as STATIC_TEAM_MEMBERS } from '../data/team'
import { HERO_IMAGES as STATIC_HERO_IMAGES } from '../data/heroImages'
import { PARTNERS as STATIC_PARTNERS } from '../data/partners'
import { RESOURCES as STATIC_RESOURCES } from '../data/resources'
import { COURSES as STATIC_COURSES } from '../data/training'
import { VISUALIZATIONS as STATIC_VISUALIZATIONS } from '../data/visualizations'

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export async function fetchPublications() {
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('publications')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function fetchFindings() {
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('findings')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function fetchPublicationBySlug(slug) {
  const supabase = await getSupabase()
  const { data, error } = await supabase.from('publications').select('*').eq('slug', slug).single()
  if (error) throw error
  return data
}

export async function upsertPublication(pub) {
  const supabase = await getSupabase()
  const row = { ...pub, slug: pub.slug || slugify(pub.title) }
  const { error } = await supabase.from('publications').upsert(row)
  if (error) throw error
  notifyChange('publications')
}

export async function deletePublication(id) {
  const supabase = await getSupabase()
  const { error } = await supabase.from('publications').delete().eq('id', id)
  if (error) throw error
  notifyChange('publications')
}

export async function upsertFinding(finding) {
  const supabase = await getSupabase()
  const row = { ...finding, slug: finding.slug || slugify(finding.title) }
  const { error } = await supabase.from('findings').upsert(row)
  if (error) throw error
  notifyChange('findings')
}

export async function deleteFinding(id) {
  const supabase = await getSupabase()
  const { error } = await supabase.from('findings').delete().eq('id', id)
  if (error) throw error
  notifyChange('findings')
}

export async function fetchMaps() {
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('maps')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function upsertMap(map) {
  const supabase = await getSupabase()
  const row = { ...map, slug: map.slug || slugify(map.title) }
  const { error } = await supabase.from('maps').upsert(row)
  if (error) throw error
  notifyChange('maps')
}

export async function deleteMap(id) {
  const supabase = await getSupabase()
  const { error } = await supabase.from('maps').delete().eq('id', id)
  if (error) throw error
  notifyChange('maps')
}

export async function fetchFieldReports() {
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('field_reports')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function fetchFieldReportBySlug(slug) {
  const supabase = await getSupabase()
  const { data, error } = await supabase.from('field_reports').select('*').eq('slug', slug).single()
  if (error) throw error
  return data
}

export async function upsertFieldReport(report) {
  const supabase = await getSupabase()
  const row = { ...report, slug: report.slug || slugify(report.title) }
  const { error } = await supabase.from('field_reports').upsert(row)
  if (error) throw error
  notifyChange('field_reports')
}

export async function deleteFieldReport(id) {
  const supabase = await getSupabase()
  const { error } = await supabase.from('field_reports').delete().eq('id', id)
  if (error) throw error
  notifyChange('field_reports')
}

export async function submitMessage({ name, email, reason, body }) {
  const supabase = await getSupabase()
  const { error } = await supabase.from('messages').insert({ name, email, reason, body })
  if (error) throw error
}

export async function fetchMessages() {
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function markMessageRead(id, read = true) {
  const supabase = await getSupabase()
  const { error } = await supabase.from('messages').update({ read }).eq('id', id)
  if (error) throw error
}

export async function deleteMessage(id) {
  const supabase = await getSupabase()
  const { error } = await supabase.from('messages').delete().eq('id', id)
  if (error) throw error
  notifyChange('messages')
}

export async function fetchAnalyticsEvents({ since, limit = 1000 } = {}) {
  const supabase = await getSupabase()
  let query = supabase.from('analytics_events').select('*').order('created_at', { ascending: false }).limit(limit)
  if (since) query = query.gte('created_at', since)
  const { data, error } = await query
  if (error) throw error
  return data
}

export async function clearAnalyticsEvents() {
  const supabase = await getSupabase()
  const { error } = await supabase.from('analytics_events').delete().neq('id', '00000000-0000-0000-0000-000000000000')
  if (error) throw error
}

export async function fetchTeamMembers() {
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('team_members')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export async function upsertTeamMember(member) {
  const supabase = await getSupabase()
  const row = { ...member, slug: member.slug || slugify(member.name) }
  const { error } = await supabase.from('team_members').upsert(row)
  if (error) throw error
  notifyChange('team_members')
}

export async function deleteTeamMember(id) {
  const supabase = await getSupabase()
  const { error } = await supabase.from('team_members').delete().eq('id', id)
  if (error) throw error
  notifyChange('team_members')
}

export async function fetchPartners() {
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('partners')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export async function upsertPartner(partner) {
  const supabase = await getSupabase()
  const row = { ...partner, slug: partner.slug || slugify(partner.name) }
  const { error } = await supabase.from('partners').upsert(row)
  if (error) throw error
  notifyChange('partners')
}

export async function deletePartner(id) {
  const supabase = await getSupabase()
  const { error } = await supabase.from('partners').delete().eq('id', id)
  if (error) throw error
  notifyChange('partners')
}

export async function fetchResources() {
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('resources')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export async function upsertResource(resource) {
  const supabase = await getSupabase()
  const row = { ...resource, slug: resource.slug || slugify(resource.title) }
  const { error } = await supabase.from('resources').upsert(row)
  if (error) throw error
  notifyChange('resources')
}

export async function deleteResource(id) {
  const supabase = await getSupabase()
  const { error } = await supabase.from('resources').delete().eq('id', id)
  if (error) throw error
  notifyChange('resources')
}

export async function fetchSiteSettings() {
  const supabase = await getSupabase()
  const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).single()
  if (error) throw error
  return data
}

export async function updateSiteSettings(settings) {
  const supabase = await getSupabase()
  const { error } = await supabase
    .from('site_settings')
    .update({ ...settings, updated_at: new Date().toISOString() })
    .eq('id', 1)
  if (error) throw error
  notifyChange('site_settings')
}

export async function fetchHeroImages() {
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('hero_images')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export async function upsertHeroImage(image) {
  const supabase = await getSupabase()
  const row = { ...image, slug: image.slug || slugify(image.caption || `hero-${Date.now()}`) }
  const { error } = await supabase.from('hero_images').upsert(row)
  if (error) throw error
  notifyChange('hero_images')
}

export async function deleteHeroImage(id) {
  const supabase = await getSupabase()
  const { error } = await supabase.from('hero_images').delete().eq('id', id)
  if (error) throw error
  notifyChange('hero_images')
}

export async function fetchCourses() {
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export async function upsertCourse(course) {
  const supabase = await getSupabase()
  const row = { ...course, slug: course.slug || slugify(course.title) }
  const { error } = await supabase.from('courses').upsert(row)
  if (error) throw error
  notifyChange('courses')
}

export async function deleteCourse(id) {
  const supabase = await getSupabase()
  const { error } = await supabase.from('courses').delete().eq('id', id)
  if (error) throw error
  notifyChange('courses')
}

export async function fetchVisualizations() {
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('visualizations')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function fetchVisualizationBySlug(slug) {
  const supabase = await getSupabase()
  const { data, error } = await supabase.from('visualizations').select('*').eq('slug', slug).single()
  if (error) throw error
  return data
}

export async function upsertVisualization(viz) {
  const supabase = await getSupabase()
  const row = { ...viz, slug: viz.slug || slugify(viz.title), updated_at: new Date().toISOString() }
  const { data, error } = await supabase.from('visualizations').upsert(row).select().single()
  if (error) throw error
  notifyChange('visualizations')
  return data
}

export async function deleteVisualization(id) {
  const supabase = await getSupabase()
  const { error } = await supabase.from('visualizations').delete().eq('id', id)
  if (error) throw error
  notifyChange('visualizations')
}

export async function uploadAttachment(file, folder) {
  const supabase = await getSupabase()
  const cleanName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_')
  const path = `${folder}/${Date.now()}-${cleanName}`
  const { error } = await supabase.storage.from(ATTACHMENTS_BUCKET).upload(path, file)
  if (error) throw error
  const { data } = supabase.storage.from(ATTACHMENTS_BUCKET).getPublicUrl(path)
  return data.publicUrl
}

function normalizePublication(row) {
  return {
    id: row.slug,
    title: row.title,
    authors: row.authors,
    theme: row.theme,
    date: row.date,
    journal: row.journal,
    satellite: row.satellite,
    summary: row.summary,
    bodyHtml: row.body_html,
    attachmentUrl: row.attachment_url,
  }
}

function normalizeFinding(row) {
  return {
    id: row.slug,
    title: row.title,
    stat: row.stat,
    statLabel: row.stat_label,
    region: row.region,
    coords: [row.lon, row.lat],
    body: row.body,
    attachmentUrl: row.attachment_url,
  }
}

function normalizeMap(row) {
  return {
    id: row.slug,
    title: row.title,
    description: row.description,
    category: row.category,
    region: row.region,
    fileUrl: row.file_url,
    fileName: row.file_name,
  }
}

function normalizeFieldReport(row) {
  return {
    id: row.slug,
    title: row.title,
    author: row.author,
    region: row.region,
    coords: row.lon != null && row.lat != null ? [row.lon, row.lat] : null,
    date: row.date,
    summary: row.summary,
    bodyHtml: row.body_html,
    coverImageUrl: row.cover_image_url,
  }
}

function normalizeTeamMember(row) {
  return {
    id: row.slug,
    name: row.name,
    role: row.role,
    bio: row.bio,
    photoUrl: row.photo_url,
    link: row.link,
  }
}

function normalizePartner(row) {
  return {
    id: row.slug,
    name: row.name,
    logoUrl: row.logo_url,
    link: row.link,
  }
}

function normalizeResource(row) {
  return {
    id: row.slug,
    title: row.title,
    description: row.description,
    category: row.category,
    link: row.link,
    iconUrl: row.icon_url,
  }
}

function splitLines(text) {
  return (text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

function normalizeCourse(row) {
  return {
    id: row.slug,
    code: row.code || '',
    icon: row.icon || 'map',
    title: row.title,
    level: row.level || '',
    audience: row.audience || '',
    summary: row.summary || '',
    modules: splitLines(row.modules),
    tools: (row.tools || '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),
    outcome: row.outcome || '',
    status: row.status || 'upcoming',
    schedule: row.schedule || '',
    applyUrl: row.apply_url || '',
    coverImageUrl: row.cover_image_url || '',
  }
}

export function normalizeVisualization(row) {
  return {
    id: row.slug,
    uuid: row.id,
    title: row.title,
    description: row.description || '',
    notes: row.notes || '',
    source: row.source || '',
    chartType: row.chart_type,
    data: row.data || { columns: [], rows: [] },
    mapping: row.mapping || {},
    options: row.options || {},
    published: row.published !== false,
    updatedAt: row.updated_at,
  }
}

function normalizeHeroImage(row) {
  return {
    id: row.slug,
    imageUrl: row.image_url,
    caption: row.caption,
  }
}

function normalizeSocialLinks(row) {
  if (!row) return {}
  return {
    twitter: row.twitter_url || '',
    linkedin: row.linkedin_url || '',
    youtube: row.youtube_url || '',
    github: row.github_url || '',
    tiktok: row.tiktok_url || '',
    instagram: row.instagram_url || '',
    facebook: row.facebook_url || '',
  }
}

function normalizeSiteCopy(row) {
  if (!row) return {}
  return {
    footerCopyright: row.footer_copyright_text || '',
    footerTagline: row.footer_tagline_text || '',
    footerIntro: row.footer_intro_text || '',
    footerCoordinates: row.footer_coordinates_text || '',
    homeMapHeading: row.home_map_heading || '',
    satelliteBannerHeading: row.satellite_banner_heading || '',
    heroSubtitle: row.hero_subtitle_text || '',
  }
}


// ---------------------------------------------------------------------------
// Read cache for the public hooks: several components ask for the same table
// on one page (e.g. site settings in the hero, banner and footer), so each
// request is shared, and the last good result is kept in localStorage so a
// returning visitor sees the real content immediately instead of the demo
// placeholders while the network catches up.
// ---------------------------------------------------------------------------
const inflight = new Map()
const CACHE_PREFIX = 'gl-cache:'

function readCache(key) {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key)
    return raw ? JSON.parse(raw) : undefined
  } catch {
    return undefined
  }
}

function writeCache(key, value) {
  try {
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(value))
  } catch {
    // storage full or unavailable: caching is best-effort
  }
}

// Shares one request between components that ask at the same moment; once
// it settles the next request goes to the database again, so new content
// shows up without reloading the page.
function sharedFetch(key, fetcher) {
  if (!inflight.has(key)) {
    const promise = fetcher().then((value) => {
      writeCache(key, value)
      return value
    })
    inflight.set(key, promise)
    promise.finally(() => inflight.delete(key)).catch(() => {})
  }
  return inflight.get(key)
}

// Content changes made in the admin reach every open page straight away:
// this tab through an event, other tabs through a broadcast channel.
const CHANGE_EVENT = 'gl:content-changed'
let channel = null
function getChannel() {
  if (channel === null) channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('gl-content') : false
  return channel
}

export function notifyChange(table) {
  if (typeof window === 'undefined') return
  if (table === 'visualizations') vizBySlug.clear()
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { table } }))
  try {
    getChannel()?.postMessage({ table })
  } catch {
    // broadcasting is best-effort
  }
}

// Calls `onChange` when the given table changes in this or another tab,
// when the reader returns to the tab, and every two minutes while visible.
function useContentRefresh(table, onChange) {
  useEffect(() => {
    if (!isSupabaseConfigured) return undefined
    let last = Date.now()
    const run = () => {
      last = Date.now()
      onChange()
    }
    const onEvent = (e) => (!e.detail?.table || e.detail.table === table) && run()
    const onMessage = (e) => {
      if (e.data?.table === 'visualizations') vizBySlug.clear()
      if (!e.data?.table || e.data.table === table) run()
    }
    const onVisible = () => document.visibilityState === 'visible' && Date.now() - last > 15000 && run()
    const timer = setInterval(() => document.visibilityState === 'visible' && run(), 120000)
    window.addEventListener(CHANGE_EVENT, onEvent)
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', onVisible)
    const ch = getChannel()
    if (ch) ch.addEventListener('message', onMessage)
    return () => {
      clearInterval(timer)
      window.removeEventListener(CHANGE_EVENT, onEvent)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', onVisible)
      if (ch) ch.removeEventListener('message', onMessage)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table])
}

// Generic list hook: starts from cached rows (or the static fallback), then
// refreshes from Supabase. keepFallbackWhenEmpty preserves demo content for
// tables that have never been filled in.
function useRemoteList(key, fetcher, normalize, fallback, { keepFallbackWhenEmpty = false } = {}) {
  const cached = isSupabaseConfigured ? readCache(key) : undefined
  const initial = cached && (!keepFallbackWhenEmpty || cached.length > 0) ? cached.map(normalize) : fallback
  const [items, setItems] = useState(initial)
  const [loading, setLoading] = useState(isSupabaseConfigured && cached === undefined)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let cancelled = false
    sharedFetch(key, fetcher)
      .then((rows) => {
        if (cancelled) return
        if (rows.length > 0 || !keepFallbackWhenEmpty) setItems(rows.map(normalize))
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, version])

  useContentRefresh(key, () => setVersion((v) => v + 1))

  return { items, loading }
}

function useSiteSettingsRow() {
  const [row, setRow] = useState(() => (isSupabaseConfigured ? readCache('site_settings') : undefined))
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let cancelled = false
    sharedFetch('site_settings', fetchSiteSettings)
      .then((value) => {
        if (!cancelled) setRow(value)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [version])

  useContentRefresh('site_settings', () => setVersion((v) => v + 1))

  return row
}

// Live data hooks: render cached or static placeholder content immediately,
// then swap in real Supabase rows once fetched.
export function usePublicationsData() {
  return useRemoteList('publications', fetchPublications, normalizePublication, STATIC_PUBLICATIONS, {
    keepFallbackWhenEmpty: true,
  }).items
}

export function usePublicationBySlug(slug) {
  const fallback = STATIC_PUBLICATIONS.find((p) => p.id === slug) || null
  const [item, setItem] = useState(fallback)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [notFound, setNotFound] = useState(false)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let cancelled = false
    fetchPublicationBySlug(slug)
      .then((row) => {
        if (!cancelled) setItem(normalizePublication(row))
      })
      .catch(() => {
        if (!cancelled && !fallback) setNotFound(true)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, version])

  useContentRefresh('publications', () => setVersion((v) => v + 1))

  return { item, loading, notFound: notFound && !item }
}

export function useFindingsData() {
  return useRemoteList('findings', fetchFindings, normalizeFinding, STATIC_FINDINGS, {
    keepFallbackWhenEmpty: true,
  }).items
}

export function useMapsData() {
  return useRemoteList('maps', fetchMaps, normalizeMap, STATIC_MAPS)
}

export function useFieldReportsData() {
  return useRemoteList('field_reports', fetchFieldReports, normalizeFieldReport, STATIC_FIELD_REPORTS)
}

export function useFieldReportBySlug(slug) {
  const fallback = STATIC_FIELD_REPORTS.find((r) => r.id === slug) || null
  const [item, setItem] = useState(fallback)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [notFound, setNotFound] = useState(false)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let cancelled = false
    fetchFieldReportBySlug(slug)
      .then((row) => {
        if (!cancelled) setItem(normalizeFieldReport(row))
      })
      .catch(() => {
        if (!cancelled && !fallback) setNotFound(true)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, version])

  useContentRefresh('field_reports', () => setVersion((v) => v + 1))

  return { item, loading, notFound: notFound && !item }
}

export function useTeamMembersData() {
  return useRemoteList('team_members', fetchTeamMembers, normalizeTeamMember, STATIC_TEAM_MEMBERS, {
    keepFallbackWhenEmpty: true,
  }).items
}

export function usePartnersData() {
  return useRemoteList('partners', fetchPartners, normalizePartner, STATIC_PARTNERS).items
}

export function useResourcesData() {
  return useRemoteList('resources', fetchResources, normalizeResource, STATIC_RESOURCES)
}

export function useCoursesData() {
  return useRemoteList('courses', fetchCourses, normalizeCourse, STATIC_COURSES, {
    keepFallbackWhenEmpty: true,
  })
}

export function useVisualizationsData() {
  return useRemoteList('visualizations', fetchVisualizations, normalizeVisualization, STATIC_VISUALIZATIONS, {
    keepFallbackWhenEmpty: true,
  })
}

// One visualisation by slug, shared across every embed of it on a page.
const vizBySlug = new Map()
export function useVisualizationBySlug(slug) {
  const fallback = STATIC_VISUALIZATIONS.find((v) => v.id === slug) || null
  const [item, setItem] = useState(fallback)
  const [loading, setLoading] = useState(isSupabaseConfigured && Boolean(slug))
  const [notFound, setNotFound] = useState(false)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!isSupabaseConfigured || !slug) return
    let cancelled = false
    if (!vizBySlug.has(slug)) {
      const p = fetchVisualizationBySlug(slug)
      p.catch(() => vizBySlug.delete(slug))
      vizBySlug.set(slug, p)
    }
    vizBySlug
      .get(slug)
      .then((row) => {
        if (!cancelled) setItem(normalizeVisualization(row))
      })
      .catch(() => {
        if (!cancelled && !fallback) setNotFound(true)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, version])

  useContentRefresh('visualizations', () => setVersion((v) => v + 1))

  return { item, loading, notFound: notFound && !item }
}

export function useHeroImagesData() {
  return useRemoteList('hero_images', fetchHeroImages, normalizeHeroImage, STATIC_HERO_IMAGES, {
    keepFallbackWhenEmpty: true,
  }).items
}

export function useSocialLinks() {
  return normalizeSocialLinks(useSiteSettingsRow())
}

export function useSiteCopy() {
  return normalizeSiteCopy(useSiteSettingsRow())
}
