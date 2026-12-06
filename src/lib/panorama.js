// Prepares a 360 photo for the web. The original keeps its full detail (up to
// 8192 pixels wide, the largest texture most graphics cards accept); a 4096
// pixel copy serves phones and tablets, and a small preview is shown until a
// reader chooses to explore the scene, which saves mobile data.
import { uploadAttachment } from './content'

const FULL_MAX = 8192
const MEDIUM_MAX = 4096
const PREVIEW_MAX = 1600
const KEEP_ORIGINAL_BYTES = 30 * 1024 * 1024

async function decode(file) {
  if ('createImageBitmap' in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' })
    } catch {
      // fall through to <img>
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.decoding = 'async'
    img.src = url
    await img.decode()
    return img
  } finally {
    URL.revokeObjectURL(url)
  }
}

function resize(source, maxWidth, quality) {
  const w = source.width
  const h = source.height
  const scale = Math.min(1, maxWidth / w)
  const cw = Math.round(w * scale)
  const ch = Math.round(h * scale)
  const canvas = document.createElement('canvas')
  canvas.width = cw
  canvas.height = ch
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, 0, 0, cw, ch)
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('This browser could not process the image.'))), 'image/jpeg', quality)
  })
}

// Works out how the photo covers the sphere. A full 360 by 180 photo is twice
// as wide as it is tall; wider photos (phone panoramas) cover the full circle
// but only part of the height.
export function describeCoverage(width, height) {
  const ratio = width / height
  if (ratio >= 1.9 && ratio <= 2.1) return { panoData: null, warning: '' }
  if (ratio > 2.1) {
    const fullHeight = Math.round(width / 2)
    return {
      panoData: { fullWidth: width, fullHeight, croppedWidth: width, croppedHeight: height, croppedX: 0, croppedY: Math.round((fullHeight - height) / 2) },
      warning: 'This looks like a panorama that does not cover the full sky and ground. It will show as a horizontal band you can spin around.',
    }
  }
  const fullWidth = height * 2
  return {
    panoData: { fullWidth, fullHeight: height, croppedWidth: width, croppedHeight: height, croppedX: Math.round((fullWidth - width) / 2), croppedY: 0 },
    warning:
      'This photo is not twice as wide as it is tall, so it is probably not a 360 photo. For the best result use an equirectangular image from a 360 camera, Google Street View app or phone panorama mode.',
  }
}

export async function processPanorama(file, onProgress = () => {}) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('Use a JPEG, PNG or WebP 360 photo.')
  onProgress('Reading the photo…')
  const source = await decode(file)
  const { width, height } = source
  if (width < 1000) throw new Error('This photo is too small for a 360 view. Use one at least 4000 pixels wide.')
  const coverage = describeCoverage(width, height)

  onProgress('Preparing sharp and mobile versions…')
  const keepOriginal = file.type !== 'image/png' && width <= FULL_MAX && file.size <= KEEP_ORIGINAL_BYTES
  const full = keepOriginal ? file : await resize(source, FULL_MAX, 0.92)
  const medium = width > MEDIUM_MAX ? await resize(source, MEDIUM_MAX, 0.88) : full
  const preview = await resize(source, PREVIEW_MAX, 0.82)
  source.close?.()

  const base = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 40) || 'panorama'
  // The three versions upload side by side; progress covers all of them.
  const files = [
    new File([full], `${base}-full.jpg`, { type: 'image/jpeg' }),
    medium === full ? null : new File([medium], `${base}-4096.jpg`, { type: 'image/jpeg' }),
    new File([preview], `${base}-preview.jpg`, { type: 'image/jpeg' }),
  ]
  const total = files.reduce((sum, f) => sum + (f ? f.size : 0), 0)
  const sent = files.map(() => 0)
  const tick = () => {
    const loaded = sent.reduce((a, b) => a + b, 0)
    onProgress(`Uploading the 360 photo… ${Math.round((loaded / total) * 100)}%`, { loaded, total })
  }
  tick()
  const urls = await Promise.all(
    files.map((f, i) =>
      f
        ? uploadAttachment(f, 'panoramas', {
            quiet: true,
            onProgress: (p) => {
              if (p.phase === 'uploading') {
                sent[i] = p.loaded
                tick()
              }
            },
          })
        : null,
    ),
  )
  const [src, mediumUrl, previewUrl] = urls
  const srcMedium = mediumUrl || src

  return {
    src,
    srcMedium,
    preview: previewUrl,
    // Partial photos are mapped onto the sphere when loaded, at whatever size
    // the reader's device downloads (see PanoramaViewer).
    partial: Boolean(coverage.panoData),
    warning: coverage.warning,
  }
}
