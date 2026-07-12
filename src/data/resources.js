export const RESOURCE_CATEGORIES = [
  { id: 'external', label: 'External Resources' },
  { id: 'toolkit', label: 'Spatial Tool Kit' },
]

// No fabricated placeholders here on purpose: a resource link implies a real,
// working destination (a dataset, a tool), so a fake entry would just be a
// broken link. The public page shows an empty state per category until the
// admin adds the first one.
export const RESOURCES = []
