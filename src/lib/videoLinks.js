// Turns a pasted video link into something the editor can embed. Only
// YouTube, Google Drive and Vimeo are accepted, and every embed address is
// rebuilt from the video's ID, so no other site can be framed.

const YOUTUBE_ID = /^[\w-]{6,20}$/
const DRIVE_ID = /^[\w-]{10,100}$/

function parse(url) {
  try {
    return new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`)
  } catch {
    return null
  }
}

export function parseVideoLink(raw) {
  const url = parse(String(raw || '').trim())
  if (!url) return null
  const host = url.hostname.replace(/^(www|m|music)\./, '')

  if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'youtu.be') {
    let id = ''
    if (host === 'youtu.be') id = url.pathname.slice(1).split('/')[0]
    else if (url.searchParams.get('v')) id = url.searchParams.get('v')
    else {
      const m = url.pathname.match(/^\/(?:shorts|live|embed|v)\/([\w-]+)/)
      if (m) id = m[1]
    }
    if (!YOUTUBE_ID.test(id)) return null
    const t = parseInt(url.searchParams.get('t') || url.searchParams.get('start') || '', 10)
    return { kind: 'youtube', src: `https://www.youtube.com/watch?v=${id}`, start: Number.isFinite(t) ? t : 0 }
  }

  if (host === 'drive.google.com' || host === 'docs.google.com') {
    const m = url.pathname.match(/\/file\/d\/([\w-]+)/)
    const id = m ? m[1] : url.searchParams.get('id') || ''
    if (!DRIVE_ID.test(id)) return null
    return { kind: 'frame', provider: 'drive', src: `https://drive.google.com/file/d/${id}/preview` }
  }

  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const m = url.pathname.match(/\/(?:video\/)?(\d{5,12})/)
    if (!m) return null
    return { kind: 'frame', provider: 'vimeo', src: `https://player.vimeo.com/video/${m[1]}` }
  }

  return null
}

// Embeds allowed in saved articles (checked again when pages are shown).
export const SAFE_FRAME = /^https:\/\/(www\.)?(youtube\.com\/embed\/|youtube-nocookie\.com\/embed\/|player\.vimeo\.com\/video\/\d+|drive\.google\.com\/file\/d\/[\w-]+\/preview)/
