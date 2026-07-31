import { useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured, ATTACHMENTS_BUCKET } from './supabase'
import { PUBLICATIONS as STATIC_PUBLICATIONS } from '../data/publications'
import { FINDINGS as STATIC_FINDINGS } from '../data/findings'
import { MAPS as STATIC_MAPS } from '../data/maps'
import { FIELD_REPORTS as STATIC_FIELD_REPORTS } from '../data/fieldReports'
import { TEAM_MEMBERS as STATIC_TEAM_MEMBERS } from '../data/team'
import { HERO_IMAGES as STATIC_HERO_IMAGES } from '../data/heroImages'
import { PARTNERS as STATIC_PARTNERS } from '../data/partners'
import { RESOURCES as STATIC_RESOURCES } from '../data/resources'

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export async function fetchPublications() {
  const { data, error } = await supabase
    .from('publications')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function fetchFindings() {
  const { data, error } = await supabase
    .from('findings')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function fetchPublicationBySlug(slug) {
  const { data, error } = await supabase.from('publications').select('*').eq('slug', slug).single()
  if (error) throw error
  return data
}

export async function upsertPublication(pub) {
  const row = { ...pub, slug: pub.slug || slugify(pub.title) }
  const { error } = await supabase.from('publications').upsert(row)
  if (error) throw error
}

export async function deletePublication(id) {
  const { error } = await supabase.from('publications').delete().eq('id', id)
  if (error) throw error
}

export async function upsertFinding(finding) {
  const row = { ...finding, slug: finding.slug || slugify(finding.title) }
  const { error } = await supabase.from('findings').upsert(row)
  if (error) throw error
}

export async function deleteFinding(id) {
  const { error } = await supabase.from('findings').delete().eq('id', id)
  if (error) throw error
}

export async function fetchMaps() {
  const { data, error } = await supabase
    .from('maps')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function upsertMap(map) {
  const row = { ...map, slug: map.slug || slugify(map.title) }
  const { error } = await supabase.from('maps').upsert(row)
  if (error) throw error
}

export async function deleteMap(id) {
  const { error } = await supabase.from('maps').delete().eq('id', id)
  if (error) throw error
}

export async function fetchFieldReports() {
  const { data, error } = await supabase
    .from('field_reports')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function fetchFieldReportBySlug(slug) {
  const { data, error } = await supabase.from('field_reports').select('*').eq('slug', slug).single()
  if (error) throw error
  return data
}

export async function upsertFieldReport(report) {
  const row = { ...report, slug: report.slug || slugify(report.title) }
  const { error } = await supabase.from('field_reports').upsert(row)
  if (error) throw error
}

export async function deleteFieldReport(id) {
  const { error } = await supabase.from('field_reports').delete().eq('id', id)
  if (error) throw error
}

export async function submitMessage({ name, email, reason, body }) {
  const { error } = await supabase.from('messages').insert({ name, email, reason, body })
  if (error) throw error
}

export async function fetchMessages() {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function markMessageRead(id, read = true) {
  const { error } = await supabase.from('messages').update({ read }).eq('id', id)
  if (error) throw error
}

export async function deleteMessage(id) {
  const { error } = await supabase.from('messages').delete().eq('id', id)
  if (error) throw error
}

export async function fetchAnalyticsEvents({ since, limit = 1000 } = {}) {
  let query = supabase.from('analytics_events').select('*').order('created_at', { ascending: false }).limit(limit)
  if (since) query = query.gte('created_at', since)
  const { data, error } = await query
  if (error) throw error
  return data
}

export async function clearAnalyticsEvents() {
  const { error } = await supabase.from('analytics_events').delete().neq('id', '00000000-0000-0000-0000-000000000000')
  if (error) throw error
}

export async function fetchTeamMembers() {
  const { data, error } = await supabase
    .from('team_members')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export async function upsertTeamMember(member) {
  const row = { ...member, slug: member.slug || slugify(member.name) }
  const { error } = await supabase.from('team_members').upsert(row)
  if (error) throw error
}

export async function deleteTeamMember(id) {
  const { error } = await supabase.from('team_members').delete().eq('id', id)
  if (error) throw error
}

export async function fetchPartners() {
  const { data, error } = await supabase
    .from('partners')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export async function upsertPartner(partner) {
  const row = { ...partner, slug: partner.slug || slugify(partner.name) }
  const { error } = await supabase.from('partners').upsert(row)
  if (error) throw error
}

export async function deletePartner(id) {
  const { error } = await supabase.from('partners').delete().eq('id', id)
  if (error) throw error
}

export async function fetchResources() {
  const { data, error } = await supabase
    .from('resources')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export async function upsertResource(resource) {
  const row = { ...resource, slug: resource.slug || slugify(resource.title) }
  const { error } = await supabase.from('resources').upsert(row)
  if (error) throw error
}

export async function deleteResource(id) {
  const { error } = await supabase.from('resources').delete().eq('id', id)
  if (error) throw error
}

export async function fetchSiteSettings() {
  const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).single()
  if (error) throw error
  return data
}

export async function updateSiteSettings(settings) {
  const { error } = await supabase
    .from('site_settings')
    .update({ ...settings, updated_at: new Date().toISOString() })
    .eq('id', 1)
  if (error) throw error
}

export async function fetchHeroImages() {
  const { data, error } = await supabase
    .from('hero_images')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export async function upsertHeroImage(image) {
  const row = { ...image, slug: image.slug || slugify(image.caption || `hero-${Date.now()}`) }
  const { error } = await supabase.from('hero_images').upsert(row)
  if (error) throw error
}

export async function deleteHeroImage(id) {
  const { error } = await supabase.from('hero_images').delete().eq('id', id)
  if (error) throw error
}

export async function uploadAttachment(file, folder) {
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

// Live data hooks: render static placeholder content immediately, then swap
// in real Supabase rows once fetched (only if the table actually has rows,
// so an empty/unconfigured backend never blanks out the demo content).
export function usePublicationsData() {
  const [items, setItems] = useState(STATIC_PUBLICATIONS)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let cancelled = false
    fetchPublications()
      .then((rows) => {
        if (!cancelled && rows.length > 0) setItems(rows.map(normalizePublication))
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  return items
}

export function usePublicationBySlug(slug) {
  const fallback = STATIC_PUBLICATIONS.find((p) => p.id === slug) || null
  const [item, setItem] = useState(fallback)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [notFound, setNotFound] = useState(false)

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
  }, [slug])

  return { item, loading, notFound: notFound && !item }
}

export function useFindingsData() {
  const [items, setItems] = useState(STATIC_FINDINGS)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let cancelled = false
    fetchFindings()
      .then((rows) => {
        if (!cancelled && rows.length > 0) setItems(rows.map(normalizeFinding))
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  return items
}

export function useMapsData() {
  const [items, setItems] = useState(STATIC_MAPS)
  const [loading, setLoading] = useState(isSupabaseConfigured)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let cancelled = false
    fetchMaps()
      .then((rows) => {
        if (!cancelled) setItems(rows.map(normalizeMap))
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  return { items, loading }
}

export function useFieldReportsData() {
  const [items, setItems] = useState(STATIC_FIELD_REPORTS)
  const [loading, setLoading] = useState(isSupabaseConfigured)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let cancelled = false
    fetchFieldReports()
      .then((rows) => {
        if (!cancelled) setItems(rows.map(normalizeFieldReport))
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  return { items, loading }
}

export function useFieldReportBySlug(slug) {
  const fallback = STATIC_FIELD_REPORTS.find((r) => r.id === slug) || null
  const [item, setItem] = useState(fallback)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [notFound, setNotFound] = useState(false)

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
  }, [slug])

  return { item, loading, notFound: notFound && !item }
}

export function useTeamMembersData() {
  const [items, setItems] = useState(STATIC_TEAM_MEMBERS)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let cancelled = false
    fetchTeamMembers()
      .then((rows) => {
        if (!cancelled && rows.length > 0) setItems(rows.map(normalizeTeamMember))
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  return items
}

export function usePartnersData() {
  const [items, setItems] = useState(STATIC_PARTNERS)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let cancelled = false
    fetchPartners()
      .then((rows) => {
        if (!cancelled) setItems(rows.map(normalizePartner))
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  return items
}

export function useResourcesData() {
  const [items, setItems] = useState(STATIC_RESOURCES)
  const [loading, setLoading] = useState(isSupabaseConfigured)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let cancelled = false
    fetchResources()
      .then((rows) => {
        if (!cancelled) setItems(rows.map(normalizeResource))
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  return { items, loading }
}

export function useHeroImagesData() {
  const [items, setItems] = useState(STATIC_HERO_IMAGES)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let cancelled = false
    fetchHeroImages()
      .then((rows) => {
        if (!cancelled && rows.length > 0) setItems(rows.map(normalizeHeroImage))
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  return items
}

export function useSocialLinks() {
  const [links, setLinks] = useState({})

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let cancelled = false
    fetchSiteSettings()
      .then((row) => {
        if (!cancelled) setLinks(normalizeSocialLinks(row))
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  return links
}

export function useSiteCopy() {
  const [copy, setCopy] = useState({})

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let cancelled = false
    fetchSiteSettings()
      .then((row) => {
        if (!cancelled) setCopy(normalizeSiteCopy(row))
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  return copy
}
