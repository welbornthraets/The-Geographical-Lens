// Sample visualisation shown on /data until the first one is added in the
// admin dashboard. Figures: Uganda Bureau of Statistics national censuses
// (2024 figure from the National Population and Housing Census 2024 results).
export const VISUALIZATIONS = [
  {
    id: 'uganda-census-population',
    title: 'Uganda’s population by census, 1969 to 2024',
    description: 'Uganda’s population has grown almost fivefold in 55 years, from 9.5 million to 45.9 million people.',
    notes: '',
    source: 'Uganda Bureau of Statistics, National Population and Housing Census',
    chartType: 'line',
    data: {
      columns: [
        { name: 'Census year', type: 'date' },
        { name: 'Population', type: 'number' },
      ],
      rows: [
        { 'Census year': '1969', Population: 9548847 },
        { 'Census year': '1980', Population: 12636179 },
        { 'Census year': '1991', Population: 16671705 },
        { 'Census year': '2002', Population: 24227297 },
        { 'Census year': '2014', Population: 34634650 },
        { 'Census year': '2024', Population: 45905417 },
      ],
    },
    mapping: { category: 'Census year', series: '', value: 'Population', agg: 'sum' },
    options: { smooth: false, markers: true, labels: true, fullNumbers: false, zoom: false },
    updatedAt: '2025-01-01',
  },
]
