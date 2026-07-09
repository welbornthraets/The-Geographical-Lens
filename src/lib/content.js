import { useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured, ATTACHMENTS_BUCKET } from './supabase'
import { PUBLICATIONS as STATIC_PUBLICATIONS } from '../data/publications'
import { FINDINGS as STATIC_FINDINGS } from '../data/findings'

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
    .order('date', { ascending: false })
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
