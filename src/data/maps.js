export const MAP_CATEGORIES = [
  { id: 'webmap', label: 'Interactive Web Map' },
  { id: 'pdf', label: 'PDF Map' },
  { id: 'image', label: 'Map Image' },
  { id: 'package', label: 'Map Package' },
]

// No fabricated placeholders here on purpose: unlike publications/findings,
// a map's whole value is the uploaded file, so a fake entry with no real
// file behind it would just be a broken-looking card. The public page shows
// an empty state until the admin uploads the first one.
export const MAPS = []
