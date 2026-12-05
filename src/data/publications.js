export const THEMES = [
  {
    id: 'land-cover',
    label: 'Land Cover & Forests',
    description: 'Forest cover, deforestation and land-use change, mapped from optical and radar imagery.',
  },
  {
    id: 'water',
    label: 'Water & Hydrology',
    description: 'Lakes, rivers and wetlands, tracked through surface-water mapping and satellite altimetry.',
  },
  {
    id: 'climate',
    label: 'Climate & Drought',
    description: 'Drought, rainfall anomalies and vegetation response, measured across seasons and decades.',
  },
  {
    id: 'urban',
    label: 'Urban Growth',
    description: 'City expansion, impervious surfaces and urban heat, measured from multispectral and thermal data.',
  },
  {
    id: 'agriculture',
    label: 'Agriculture & Food Security',
    description: 'Cropland condition, soil salinity and food-security risk, monitored from orbit.',
  },
]

// Legend colors mirroring real land-classification cartography (forest
// green, water blue, arid/drought ochre, built-up slate, cropland gold) so
// theme badges read like a map legend rather than one flat accent color.
// Written as complete literal class strings so Tailwind's scanner can find
// them (dynamic `bg-${x}/10` interpolation would not be detected).
export function themeLabel(id) {
  return THEMES.find((t) => t.id === id)?.label ?? id
}

export const THEME_BADGE_CLASSES = {
  'land-cover': 'text-canopy',
  water: 'text-scan',
  climate: 'text-earth',
  urban: 'text-urban',
  agriculture: 'text-gold',
}

// Solid swatch used as a small legend dot / top rule on cards.
export const THEME_SWATCH_CLASSES = {
  'land-cover': 'bg-canopy',
  water: 'bg-scan',
  climate: 'bg-earth',
  urban: 'bg-urban',
  agriculture: 'bg-gold',
}

export const PUBLICATIONS = [
  {
    id: 'congo-canopy-loss',
    title: 'Canopy Loss Along the Congo Basin Frontier, 2015-2024',
    authors: 'A. Mbeki-Louw, T. Nzeyimana, R. Okonkwo',
    theme: 'land-cover',
    date: '2024-11',
    journal: 'Remote Sensing of Environment',
    satellite: 'Sentinel-2, Landsat 8/9',
    summary:
      'A decade of optical time-series shows accelerating canopy loss along logging-road corridors in the eastern Congo Basin, with clearing rates tightly correlated to new road segments detected via SAR.',
  },
  {
    id: 'lake-chad-retreat',
    title: 'Four Decades of Surface Water Change in the Lake Chad Basin',
    authors: 'F. Adeyemi, S. Boubacar, L. Chen',
    theme: 'water',
    date: '2023-06',
    journal: 'Journal of Hydrology: Regional Studies',
    satellite: 'Landsat MSS and OLI archive',
    summary:
      'Reconstructing the lake surface from 1983 to present reveals a non-linear retreat pattern, with partial recovery since 2018 tied to rainfall anomalies rather than a stable long-term trend.',
  },
  {
    id: 'sahel-greening',
    title: 'Re-examining the "Sahel Greening" Signal with Higher-Resolution NDVI',
    authors: 'K. Diallo, M. van der Berg',
    theme: 'climate',
    date: '2024-02',
    journal: 'Global Change Biology',
    satellite: 'MODIS, PlanetScope',
    summary:
      'Finer spatial resolution disaggregates the coarse "greening" trend into a mosaic of managed regreening, cropland expansion, and continued degradation hotspots across the Sahel corridor.',
  },
  {
    id: 'lagos-impervious',
    title: 'Impervious Surface Expansion and Flood Exposure in Greater Lagos',
    authors: 'O. Adebayo, N. Ibrahim, P. Souza',
    theme: 'urban',
    date: '2024-08',
    journal: 'Cities',
    satellite: 'Sentinel-1 SAR, Sentinel-2',
    summary:
      'Impervious cover in the Lagos metropolitan region grew 38% between 2016 and 2024; overlaying elevation models shows expansion concentrated in flood-prone low-lying wetlands.',
  },
  {
    id: 'nile-delta-salinity',
    title: 'Soil Salinity Mapping in the Nile Delta Using Multispectral Indices',
    authors: 'H. El-Sayed, Y. Farouk',
    theme: 'agriculture',
    date: '2023-11',
    journal: 'Agricultural Water Management',
    satellite: 'Sentinel-2, ASTER DEM',
    summary:
      'Salinity indices derived from multispectral bands identify a slow landward migration of saline soils in the northern Delta, threatening an estimated 210,000 hectares of cropland.',
  },
  {
    id: 'rift-valley-lakes',
    title: 'Rapid Lake-Level Rise Across the East African Rift, 2010-2023',
    authors: 'W. Kiptoo, A. Haile, D. Mwangi',
    theme: 'water',
    date: '2023-09',
    journal: 'Remote Sensing Letters',
    satellite: 'Sentinel-3 altimetry, Landsat',
    summary:
      'Satellite altimetry confirms sustained lake-level rise across six Rift Valley lakes, displacing shoreline communities and reshaping regional flood-risk maps.',
  },
  {
    id: 'kalahari-drought-index',
    title: 'A Composite Drought Index for the Kalahari-Namib Transition Zone',
    authors: 'T. Nkosi, C. Mbatha',
    theme: 'climate',
    date: '2024-04',
    journal: 'International Journal of Applied Earth Observation',
    satellite: 'MODIS LST, CHIRPS rainfall',
    summary:
      'Combining land-surface temperature and rainfall anomalies produces an early-warning drought index that outperforms single-variable indices in the arid transition zone.',
  },
  {
    id: 'addis-urban-heat',
    title: 'Urban Heat Island Intensification in Addis Ababa’s Expanding Periphery',
    authors: 'B. Tesfaye, R. Gebremedhin',
    theme: 'urban',
    date: '2024-05',
    journal: 'Urban Climate',
    satellite: 'Landsat 9 TIRS',
    summary:
      'Thermal band analysis links a 2.3°C rise in peripheral surface temperature to the loss of peri-urban vegetation buffers over the past twelve years.',
  },
  {
    id: 'sahara-dust-cropland',
    title: 'Trans-Saharan Dust Deposition and Its Signature in Sahelian Cropland NDVI',
    authors: 'I. Ba, M. Cissé, G. Almeida',
    theme: 'agriculture',
    date: '2022-12',
    journal: 'Science of Remote Sensing',
    satellite: 'MODIS Aerosol, Sentinel-2',
    summary:
      'Episodic dust plumes measurably suppress short-term NDVI in downwind cropland, complicating yield forecasts that rely on vegetation indices alone.',
  },
]

// Satellite mission "families" referenced in a publication's data-source
// line, e.g. "Sentinel-2, Landsat 8/9" -> ["Sentinel", "Landsat"].
export function missionFamilies(satellite = '') {
  return satellite
    .split(/[,;&]| and /)
    .map((part) => part.trim().match(/^[A-Za-z]+/)?.[0])
    .filter(Boolean)
    .map((name) => (name === name.toUpperCase() ? name : name[0].toUpperCase() + name.slice(1)))
}
