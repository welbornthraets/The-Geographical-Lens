// Chart colours. The categorical order was checked with the colour blind
// safety validator (adjacent CVD separation and normal vision floor pass).
// Slot 1 is the association's blue.
export const CATEGORICAL = ['#1d5fd1', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647']
export const OTHER = '#a3acbd'

// Single hue ramps, light to dark, for magnitude (heatmaps, choropleths).
export const RAMPS = {
  blue: ['#cce3fd', '#9dc8f7', '#6aabf1', '#338ced', '#2370cd', '#1757ac', '#0e3d7e'],
  green: ['#d5f5dd', '#a6e6b6', '#6fd08a', '#36b35f', '#17a34a', '#11803a', '#0b5a29'],
  orange: ['#fde2cc', '#fbc59a', '#f7a161', '#f47230', '#d65a1b', '#ad4513', '#7c310d'],
  diverging: ['#1757ac', '#519ced', '#b6d5f8', '#efefef', '#f6b4b4', '#ec4647', '#a82526'],
}

export const INK = {
  primary: '#131a2b',
  secondary: '#5b6680',
  grid: '#e6ebf3',
  axis: '#c9d1df',
  surface: '#ffffff',
}

export const SINGLE = { brand: '#1d5fd1', green: '#17a34a', orange: '#f47230' }

// Colour follows the entity, not its rank: keys get slots in the order they
// first appear in the full data, so filtering never repaints survivors.
export function colorAssigner(keysInOrder, cap = CATEGORICAL.length) {
  const map = new Map()
  keysInOrder.forEach((k) => {
    if (!map.has(k)) map.set(k, map.size < cap ? CATEGORICAL[map.size] : OTHER)
  })
  return (k) => map.get(k) || OTHER
}
