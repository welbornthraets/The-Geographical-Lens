import { getSupabase, isSupabaseConfigured } from './supabase'

function parseUserAgent(ua) {
  let browser = 'Unknown'
  if (/edg\//i.test(ua)) browser = 'Edge'
  else if (/opr\//i.test(ua) || /opera/i.test(ua)) browser = 'Opera'
  else if (/firefox|fxios/i.test(ua)) browser = 'Firefox'
  else if (/chrome|crios/i.test(ua)) browser = 'Chrome'
  else if (/safari/i.test(ua)) browser = 'Safari'

  let os = 'Unknown'
  if (/windows/i.test(ua)) os = 'Windows'
  else if (/android/i.test(ua)) os = 'Android'
  else if (/iphone|ipad|ipod/i.test(ua)) os = 'iOS'
  else if (/mac os/i.test(ua)) os = 'macOS'
  else if (/linux/i.test(ua)) os = 'Linux'

  const deviceType = /ipad|tablet/i.test(ua) ? 'Tablet' : /mobi/i.test(ua) ? 'Mobile' : 'Desktop'

  return { browser, os, deviceType }
}

function getSessionId() {
  try {
    let id = sessionStorage.getItem('gl_session_id')
    if (!id) {
      id = crypto.randomUUID()
      sessionStorage.setItem('gl_session_id', id)
    }
    return id
  } catch {
    return 'unknown'
  }
}

let cachedIp
async function getClientIp() {
  if (cachedIp !== undefined) return cachedIp
  try {
    const res = await fetch('https://api.ipify.org?format=json')
    const data = await res.json()
    cachedIp = data.ip || null
  } catch {
    cachedIp = null
  }
  return cachedIp
}

async function logEvent(eventType, { path, label } = {}) {
  if (!isSupabaseConfigured) return
  try {
    const ip = await getClientIp()
    const { browser, os, deviceType } = parseUserAgent(navigator.userAgent)
    const supabase = await getSupabase()
    await supabase.from('analytics_events').insert({
      session_id: getSessionId(),
      event_type: eventType,
      path: path ?? window.location.pathname,
      label: label ?? null,
      referrer: document.referrer || null,
      ip_address: ip,
      user_agent: navigator.userAgent,
      browser,
      os,
      device_type: deviceType,
    })
  } catch {
    // analytics must never break the app
  }
}

export function trackPageView(path) {
  logEvent('page_view', { path })
}

export function trackLinkClick(label) {
  logEvent('link_click', { label })
}

export function trackShare(label) {
  logEvent('share', { label })
}

// Delegated click listener so every outbound/internal link tap gets logged
// without instrumenting each individual <a> in the app.
export function initLinkTracking() {
  document.addEventListener(
    'click',
    (e) => {
      const link = e.target.closest?.('a[href]')
      if (!link) return
      if (link.closest('.rich-text-editor')) return
      trackLinkClick(link.getAttribute('href'))
    },
    { capture: true },
  )
}
