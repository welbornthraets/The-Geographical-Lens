// Static editorial photography (WebP at 640, 960 and 1600px wide).
const base = '/images/forest-aerial'

export const PHOTOS = {
  forest: {
    id: 'forest',
    src: `${base}-1600.webp`,
    srcSet: `${base}-640.webp 640w, ${base}-960.webp 960w, ${base}-1600.webp 1600w`,
    alt: 'Aerial view of dense green woodland cut by a single dirt track',
    credit: 'Kelly / Pexels',
  },
}
