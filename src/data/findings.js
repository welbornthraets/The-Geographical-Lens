export const FINDINGS = [
  {
    id: 'canopy',
    title: 'Congo Basin canopy loss has accelerated near new roads',
    stat: '2.4x',
    statLabel: 'faster clearing within 5km of new logging roads',
    region: 'Central Africa',
    coords: [21.7587, -0.228],
    body:
      'Cross-referencing SAR-detected road construction with optical canopy-loss maps shows clearing accelerates sharply once a road segment appears. Researchers can use this pattern to flag high-risk frontier zones months in advance.',
  },
  {
    id: 'chad',
    title: 'Lake Chad’s retreat is not the straight line the headlines suggest',
    stat: '90%→~50%',
    statLabel: 'surface-area loss since 1963, partially recovering since 2018',
    region: 'Sahel',
    coords: [14.2, 13.15],
    body:
      'Long-run Landsat reconstructions show the lake shrank dramatically through the 20th century, but the last six years show a partial rebound driven by rainfall. That detail is often missing from the "vanishing lake" story.',
  },
  {
    id: 'lagos',
    title: 'Lagos is paving over the wetlands that once absorbed its floods',
    stat: '+38%',
    statLabel: 'impervious surface growth, 2016-2024',
    region: 'West Africa',
    coords: [3.3792, 6.5244],
    body:
      'Radar-based surface mapping shows new construction concentrated in low-lying wetland zones, directly increasing flood exposure for the communities that move in.',
  },
  {
    id: 'riftlakes',
    title: 'East African Rift lakes are rising, not shrinking',
    stat: '+3m',
    statLabel: 'average lake-level rise across six Rift Valley lakes since 2010',
    region: 'East Africa',
    coords: [36.3, 0.5],
    body:
      'Satellite altimetry shows a sustained rise linked to shifting rainfall patterns, submerging shoreline infrastructure and forcing new flood-risk maps in Kenya and Ethiopia.',
  },
  {
    id: 'delta',
    title: 'Salt is creeping into the Nile Delta’s best farmland',
    stat: '210k ha',
    statLabel: 'cropland at risk from advancing soil salinity',
    region: 'North Africa',
    coords: [31.0, 31.2],
    body:
      'Multispectral salinity indices reveal a slow but steady landward migration of saline soils, linked to sea-level rise and reduced sediment-carrying floods since the Aswan High Dam.',
  },
  {
    id: 'kalahari',
    title: 'A new early-warning signal for drought in the Kalahari transition zone',
    stat: '6 to 8 wks',
    statLabel: 'earlier drought detection than rainfall-only indices',
    region: 'Southern Africa',
    coords: [21.8, -23.0],
    body:
      'Combining thermal and rainfall satellite data produces a composite index that flags emerging drought conditions weeks before traditional indices, giving pastoral communities more time to respond.',
  },
]
