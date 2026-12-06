// Serves photos stored in Supabase through Vercel's image optimiser, which
// resizes each one to the size the reader's screen needs and converts it to
// WebP, then caches it. A 9 MB upload reaches a phone as ~100 KB. If the
// optimiser is not available (local development, another host), images fall
// back to the original file.
import { SUPABASE_URL } from './supabase'

const WIDTHS = [320, 640, 960, 1280, 1920, 2560]
const QUALITY = 75
const STORAGE = SUPABASE_URL ? `${SUPABASE_URL}/storage/v1/object/public/` : null
const OFF_KEY = 'gl:img-cdn-off'

function enabled() {
  if (typeof window === 'undefined' || !import.meta.env.PROD) return false
  if (/^(localhost|127\.|0\.0\.0\.0)/.test(window.location.hostname)) return false
  try {
    return sessionStorage.getItem(OFF_KEY) !== '1'
  } catch {
    return true
  }
}

export function canOptimize(url) {
  return Boolean(STORAGE && typeof url === 'string' && url.startsWith(STORAGE) && /\.(jpe?g|png|webp)(\?|$)/i.test(url) && enabled())
}

export function optimizedUrl(url, width) {
  const w = WIDTHS.find((x) => x >= width) || WIDTHS[WIDTHS.length - 1]
  return `/_vercel/image?url=${encodeURIComponent(url)}&w=${w}&q=${QUALITY}`
}

// src, srcSet and sizes for an <img>. `max` caps the largest width offered.
export function responsive(url, { sizes = '100vw', max = 2560 } = {}) {
  if (!canOptimize(url)) return { src: url }
  const widths = WIDTHS.filter((w) => w <= max)
  return {
    src: optimizedUrl(url, Math.min(1280, max)),
    srcSet: widths.map((w) => `${optimizedUrl(url, w)} ${w}w`).join(', '),
    sizes,
  }
}

// If the optimiser fails once, use original files for the rest of the visit.
export function fallBack(img, original) {
  if (!img || img.dataset.fallback === '1' || !original) return
  img.dataset.fallback = '1'
  img.removeAttribute('srcset')
  img.removeAttribute('sizes')
  img.src = original
  try {
    sessionStorage.setItem(OFF_KEY, '1')
  } catch {
    // ignore
  }
}
