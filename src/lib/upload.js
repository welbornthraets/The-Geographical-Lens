// Uploads to Supabase storage with live progress, after shrinking photos in
// the browser: a 12 MB phone photo becomes a few hundred kilobytes that look
// the same on screen, so it uploads (and later loads for readers) far faster.
import { getSupabase, SUPABASE_URL, SUPABASE_ANON_KEY, ATTACHMENTS_BUCKET } from './supabase'

// Longest side, in pixels, for photos in each folder. Folders not listed
// (downloadable attachments, map files, panoramas) are uploaded untouched.
const MAX_SIDE = {
  'editor-images': 2400,
  'field-reports': 2400,
  courses: 2000,
  hero: 2800,
  team: 1000,
  partners: 800,
  resources: 800,
}

const SHRINKABLE = /^image\/(jpeg|png|webp|heic|heif)$/
const SMALL_ENOUGH = 350 * 1024

export const UPLOAD_EVENT = 'gl:upload-progress'

function emit(detail) {
  window.dispatchEvent(new CustomEvent(UPLOAD_EVENT, { detail }))
}

async function decode(file) {
  if ('createImageBitmap' in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' })
    } catch {
      // fall back to <img>
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    return img
  } finally {
    URL.revokeObjectURL(url)
  }
}

function encode(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality))
}

// Returns a smaller copy of a photo, or the original when shrinking would
// not help (already small, GIF or SVG, or the browser cannot do it).
export async function shrinkImage(file, maxSide) {
  if (!maxSide || !SHRINKABLE.test(file.type) || (file.size <= SMALL_ENOUGH && file.type !== 'image/heic')) return file
  let source
  try {
    source = await decode(file)
  } catch {
    return file
  }
  const scale = Math.min(1, maxSide / Math.max(source.width, source.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(source.width * scale)
  canvas.height = Math.round(source.height * scale)
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height)
  source.close?.()
  // WebP keeps transparency (logos) and is smallest; older Safari falls back
  // to JPEG for photos, and PNGs stay PNG there to keep transparency.
  let blob = await encode(canvas, 'image/webp', 0.84)
  if (!blob || blob.type !== 'image/webp') blob = file.type === 'image/png' ? null : await encode(canvas, 'image/jpeg', 0.85)
  if (!blob || blob.size >= file.size) return file
  const ext = blob.type === 'image/webp' ? 'webp' : 'jpg'
  return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.' + ext, { type: blob.type })
}

function errorMessage(xhr) {
  try {
    const body = JSON.parse(xhr.responseText)
    return body.message || body.error || `Upload failed (${xhr.status}).`
  } catch {
    return `Upload failed (${xhr.status}).`
  }
}

function send(path, file, token, onBytes) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    const safePath = path.split('/').map(encodeURIComponent).join('/')
    xhr.open('POST', `${SUPABASE_URL}/storage/v1/object/${ATTACHMENTS_BUCKET}/${safePath}`)
    xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    xhr.setRequestHeader('apikey', SUPABASE_ANON_KEY)
    xhr.setRequestHeader('x-upsert', 'false')
    // Names are unique, so readers' browsers may keep files for a year.
    xhr.setRequestHeader('cache-control', 'max-age=31536000')
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream')
    xhr.upload.onprogress = (e) => onBytes(e.loaded, e.lengthComputable ? e.total : file.size)
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(errorMessage(xhr))))
    xhr.onerror = () => reject(new Error('The connection dropped during the upload. Check the internet connection and try again.'))
    xhr.send(file)
  })
}

// onProgress({ phase: 'preparing' | 'uploading', loaded, total, name })
// `quiet` keeps the upload out of the page-wide progress bar.
export async function uploadFile(original, folder, { onProgress, quiet = false } = {}) {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  const report = (detail) => {
    const full = { id, name: original.name, ...detail }
    onProgress?.(full)
    if (!quiet) emit(full)
  }
  try {
    report({ phase: 'preparing', loaded: 0, total: original.size })
    const file = await shrinkImage(original, MAX_SIDE[folder])
    const supabase = await getSupabase()
    const { data } = await supabase.auth.getSession()
    const token = data.session?.access_token || SUPABASE_ANON_KEY
    const cleanName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_')
    const path = `${folder}/${Date.now()}-${cleanName}`
    report({ phase: 'uploading', loaded: 0, total: file.size, saved: original.size - file.size })
    await send(path, file, token, (loaded, total) => report({ phase: 'uploading', loaded, total, saved: original.size - file.size }))
    report({ phase: 'done', loaded: file.size, total: file.size })
    return supabase.storage.from(ATTACHMENTS_BUCKET).getPublicUrl(path).data.publicUrl
  } catch (err) {
    report({ phase: 'error', message: err.message })
    throw err
  }
}

export function formatBytes(n) {
  if (!Number.isFinite(n)) return ''
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`
  return `${(n / 1024 / 1024).toFixed(n < 10 * 1024 * 1024 ? 1 : 0)} MB`
}
