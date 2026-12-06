// Chart colours. Every categorical set below was run through the colour
// blind safety validator (lightness band, chroma floor, adjacent CVD
// separation and the normal vision floor) and ordered so that neighbours
// stay distinct. Slot 1 of the default set is the association's blue.

export const SCHEMES = {
  default: { label: 'Geographical Lens', colors: ['#1d5fd1', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'] },
  landcover: { label: 'Land cover', colors: ['#1a7f37', '#d9ab00', '#2f7fd8', '#c2412d', '#8fc54b', '#905719', '#4fc6c8', '#9a6fd0'] },
  earth: { label: 'Earth tones', colors: ['#8c510a', '#00928a', '#c58a2c', '#4f7a28', '#6b6fb5', '#b0584a', '#56c7b8', '#a76e32'] },
  ocean: { label: 'Ocean', colors: ['#1f6fb2', '#14a3a3', '#6a5acd', '#3fb57a', '#2b9be0', '#8b5fbf', '#4fc5cf', '#2e8b57'] },
  warm: { label: 'Warm', colors: ['#d1495b', '#e2a43d', '#a23e8c', '#e07a5f', '#7f5a00', '#f28482', '#5b6abf', '#c9a227'] },
  vivid: { label: 'Vivid', colors: ['#4379b1', '#f28e2b', '#48beb7', '#e15759', '#d1ae21', '#b775a5', '#59a14f', '#f2919b'] },
  okabe: { label: 'Okabe Ito (colour blind safe)', colors: ['#0072b2', '#e69f00', '#009e73', '#cc79a7', '#56b4e9', '#d55e00', '#c7b328', '#7a5aa6'] },
}

export const CATEGORICAL = SCHEMES.default.colors
export const OTHER = '#a3acbd'

// Colour scales for magnitude (choropleths, heatmaps, calendars), light to
// dark. `diverging` scales have a neutral middle and are centred on zero.
export const RAMPS = {
  // Single hue
  blue: ['#cce3fd', '#9dc8f7', '#6aabf1', '#338ced', '#2370cd', '#1757ac', '#0e3d7e'],
  green: ['#d5f5dd', '#a6e6b6', '#6fd08a', '#36b35f', '#17a34a', '#11803a', '#0b5a29'],
  orange: ['#fde2cc', '#fbc59a', '#f7a161', '#f47230', '#d65a1b', '#ad4513', '#7c310d'],
  red: ['#fee0d2', '#fcbba1', '#fc9272', '#fb6a4a', '#ef3b2c', '#cb181d', '#99000d'],
  purple: ['#efedf5', '#dadaeb', '#bcbddc', '#9e9ac8', '#807dba', '#6a51a3', '#4a1486'],
  teal: ['#d5f2ef', '#a8e1db', '#73cbc3', '#3fb0a8', '#1e8f89', '#126f6b', '#0a4f4d'],
  grey: ['#f0f0f0', '#d9d9d9', '#bdbdbd', '#969696', '#737373', '#525252', '#252525'],
  // Multi hue
  ylgn: ['#f7fcb9', '#d9f0a3', '#addd8e', '#78c679', '#41ab5d', '#238443', '#005a32'],
  ylgnbu: ['#edf8b1', '#c7e9b4', '#7fcdbb', '#41b6c4', '#1d91c0', '#225ea8', '#0c2c84'],
  ylorrd: ['#ffeda0', '#fed976', '#feb24c', '#fd8d3c', '#fc4e2a', '#e31a1c', '#b10026'],
  ylorbr: ['#fff7bc', '#fee391', '#fec44f', '#fe9929', '#ec7014', '#cc4c02', '#8c2d04'],
  bupu: ['#e0ecf4', '#bfd3e6', '#9ebcda', '#8c96c6', '#8c6bb1', '#88419d', '#6e016b'],
  rdpu: ['#fde0dd', '#fcc5c0', '#fa9fb5', '#f768a1', '#dd3497', '#ae017e', '#7a0177'],
  // Perceptual (even steps, readable in grey and by colour blind readers)
  viridis: ['#fde725', '#90d743', '#35b779', '#21918c', '#31688e', '#443983', '#440154'],
  magma: ['#fcfdbf', '#feb078', '#f1605d', '#b73779', '#721f81', '#2c115f', '#000004'],
  inferno: ['#fcffa4', '#f9b621', '#f37819', '#d44842', '#932667', '#4a0c6b', '#000004'],
  cividis: ['#fee838', '#cbba69', '#a59c74', '#7c7b78', '#575d6d', '#2a4870', '#00224e'],
  // Geography
  ndvi: ['#a6611a', '#c99a5b', '#e6d49b', '#d9ef8b', '#91cf60', '#1a9850', '#006837'],
  elevation: ['#4c9a52', '#9cc56b', '#e8e39a', '#d6b26b', '#a9784a', '#8a6a5c', '#f2f2f2'],
  rainfall: ['#f7fbff', '#c6dbef', '#6baed6', '#2171b5', '#08519c', '#54278f', '#3f007d'],
  bathymetry: ['#e0f7fa', '#a8e0ec', '#6cc3dc', '#3a9bc8', '#2271a8', '#174e85', '#0b2d5b'],
  heat: ['#fff5c4', '#ffd76a', '#ffa83a', '#f06b2a', '#cf3a26', '#9b1c26', '#5c0a1e'],
  // Diverging (two hues through a neutral grey)
  diverging: ['#1757ac', '#519ced', '#b6d5f8', '#efefef', '#f6b4b4', '#ec4647', '#a82526'],
  temperature: ['#2166ac', '#67a9cf', '#d1e5f0', '#f0f0f0', '#fddbc7', '#ef8a62', '#b2182b'],
  drought: ['#8c510a', '#d8b365', '#f6e8c3', '#f0f0f0', '#c7eae5', '#5ab4ac', '#01665e'],
  piyg: ['#c51b7d', '#e9a3c9', '#fde0ef', '#f0f0f0', '#e6f5d0', '#a1d76a', '#4d9221'],
  puor: ['#b35806', '#f1a340', '#fee0b6', '#f0f0f0', '#d8daeb', '#998ec3', '#542788'],
}

export const DIVERGING = new Set(['diverging', 'temperature', 'drought', 'piyg', 'puor'])

// Grouped for the picker in the studio.
export const RAMP_GROUPS = [
  { label: 'Single colour', items: [['blue', 'Blue'], ['green', 'Green'], ['orange', 'Orange'], ['red', 'Red'], ['purple', 'Purple'], ['teal', 'Teal'], ['grey', 'Grey']] },
  { label: 'Blended', items: [['ylgn', 'Yellow to green'], ['ylgnbu', 'Yellow, green, blue'], ['ylorrd', 'Yellow, orange, red'], ['ylorbr', 'Yellow, orange, brown'], ['bupu', 'Blue to purple'], ['rdpu', 'Pink to plum']] },
  { label: 'Even steps (colour blind friendly)', items: [['viridis', 'Viridis'], ['magma', 'Magma'], ['inferno', 'Inferno'], ['cividis', 'Cividis']] },
  { label: 'Geography', items: [['ndvi', 'Vegetation (NDVI)'], ['elevation', 'Elevation'], ['rainfall', 'Rainfall'], ['bathymetry', 'Water depth'], ['heat', 'Heat and risk']] },
  { label: 'Above and below a midpoint', items: [['diverging', 'Blue to red'], ['temperature', 'Temperature anomaly'], ['drought', 'Dry to wet'], ['piyg', 'Pink to green'], ['puor', 'Orange to purple']] },
]

export const INK = {
  primary: '#131a2b',
  secondary: '#5b6680',
  grid: '#e6ebf3',
  axis: '#c9d1df',
  surface: '#ffffff',
}

export const SINGLE = {
  brand: '#1d5fd1',
  green: '#17a34a',
  orange: '#f47230',
  red: '#d1343a',
  purple: '#6a4ce2',
  teal: '#14928c',
  gold: '#c9930a',
  brown: '#8c5a2b',
  grey: '#5b6680',
}

// The categorical set in use while a chart is being built.
let active = SCHEMES.default.colors

export function setScheme(id) {
  active = (SCHEMES[id] || SCHEMES.default).colors
}

export function cat(i) {
  return active[i] || OTHER
}

export function ramp(id, reverse = false) {
  const r = RAMPS[id] || RAMPS.blue
  return reverse ? [...r].reverse() : r
}

// Colour follows the entity, not its rank: keys get slots in the order they
// first appear in the full data, so filtering never repaints survivors.
export function colorAssigner(keysInOrder, cap = active.length) {
  const map = new Map()
  keysInOrder.forEach((k) => {
    if (!map.has(k)) map.set(k, map.size < cap ? active[map.size] : OTHER)
  })
  return (k) => map.get(k) || OTHER
}
