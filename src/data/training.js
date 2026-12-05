// Course status values the admin can choose from.
export const COURSE_STATUSES = [
  { id: 'open', label: 'Applications open' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'in-progress', label: 'In progress' },
  { id: 'completed', label: 'Completed' },
]

export function courseStatusLabel(id) {
  return COURSE_STATUSES.find((s) => s.id === id)?.label ?? 'Upcoming'
}

// Icon keys the admin can pick for a course (rendered by CourseIcon).
export const COURSE_ICON_OPTIONS = [
  { id: 'gis', label: 'GIS (polygon)' },
  { id: 'satellite', label: 'Remote sensing (globe)' },
  { id: 'research', label: 'Research (book)' },
  { id: 'ai', label: 'AI (chip)' },
  { id: 'climate', label: 'Climate (rain cloud)' },
  { id: 'osint', label: 'OSINT (detective)' },
  { id: 'map', label: 'Mapping (map)' },
  { id: 'data', label: 'Data (database)' },
]

// Default training programmes. Courses are managed from the admin dashboard
// (Training tab); this list is shown until the courses table has rows.
// Each course gets its own anchor on /training.
export const COURSES = [
  {
    id: 'gis',
    code: 'GL-T101',
    icon: 'gis',
    status: 'upcoming',
    schedule: '',
    applyUrl: '',
    coverImageUrl: '',
    title: 'Geographic Information Systems for Research',
    level: 'Foundation',
    audience: 'Students, early-career researchers and analysts new to spatial data',
    summary:
      'A practical grounding in GIS for people who need to collect, manage, analyse and map spatial data in their own research. Exercises use African datasets throughout, from district boundaries to health facility locations.',
    modules: [
      'Coordinate reference systems, projections and why they matter for measurement',
      'Vector and raster data: sources, formats, cleaning and quality checks',
      'Spatial queries, joins, buffers and overlay analysis',
      'Field data collection with mobile forms and GPS',
      'Cartographic design: making maps that are accurate, legible and honest',
    ],
    tools: ['QGIS', 'OpenStreetMap', 'GeoPackage', 'KoboToolbox', 'Humanitarian Data Exchange'],
    outcome: 'Plan and carry out a complete GIS workflow, from raw data to a publication-ready map.',
  },
  {
    id: 'remote-sensing',
    code: 'GL-T102',
    icon: 'satellite',
    status: 'upcoming',
    schedule: '',
    applyUrl: '',
    coverImageUrl: '',
    title: 'Remote Sensing and Earth Observation',
    level: 'Foundation to intermediate',
    audience: 'Geographers, environmental scientists and GIS users moving into satellite data',
    summary:
      'How satellites measure the Earth and how to turn their images into reliable information. The course moves from the physics of reflectance to land cover classification and change detection over real landscapes across the continent.',
    modules: [
      'Electromagnetic spectrum, sensors and resolution: spatial, spectral, temporal and radiometric',
      'Finding and downloading Landsat and Sentinel imagery',
      'Pre-processing: atmospheric correction, cloud masking and compositing',
      'Spectral indices such as NDVI, NDWI and NBR, and what they can and cannot tell you',
      'Supervised classification, accuracy assessment and change detection',
    ],
    tools: ['Google Earth Engine', 'Copernicus Browser', 'QGIS', 'SNAP', 'Landsat', 'Sentinel-1 and 2'],
    outcome: 'Produce and validate a land cover map and a change analysis for a study area of your choice.',
  },
  {
    id: 'geo-research-ai',
    code: 'GL-T201',
    icon: 'research',
    status: 'upcoming',
    schedule: '',
    applyUrl: '',
    coverImageUrl: '',
    title: 'Geographic Research in the Age of AI',
    level: 'All levels',
    audience: 'Researchers, lecturers, postgraduate students and research managers',
    summary:
      'Generative AI is changing how research is searched, written, coded and reviewed. This course looks at where these tools genuinely help geographic research, where they mislead, and how to use them in a way that is transparent and defensible to reviewers and funders.',
    modules: [
      'What large language models are, and the limits that matter for research',
      'Literature discovery and synthesis, and how to check every source',
      'Writing and debugging spatial analysis code with an AI assistant',
      'Reproducibility, data provenance and disclosure of AI use',
      'Ethics, bias and the representation of African places and people in AI systems',
    ],
    tools: ['Python', 'R', 'Jupyter', 'Zotero', 'Git'],
    outcome: 'Set out a responsible AI policy and workflow for your own research project or team.',
  },
  {
    id: 'ai-gis-rs',
    code: 'GL-T202',
    icon: 'ai',
    status: 'upcoming',
    schedule: '',
    applyUrl: '',
    coverImageUrl: '',
    title: 'AI in GIS and Remote Sensing',
    level: 'Intermediate to advanced',
    audience: 'Analysts and researchers comfortable with GIS and basic Python',
    summary:
      'Applied machine learning for spatial data. Participants build models that classify satellite imagery, detect features such as buildings and roads, and predict spatial patterns, and learn to judge when a model is good enough to trust.',
    modules: [
      'Preparing training data: labelling, sampling and avoiding spatial leakage',
      'Random forests and gradient boosting for land cover and suitability mapping',
      'Deep learning for imagery: segmentation and object detection',
      'Geospatial foundation models and pre-trained embeddings',
      'Validation, uncertainty and communicating model limits',
    ],
    tools: ['Python', 'scikit-learn', 'PyTorch', 'GeoPandas', 'rasterio', 'Google Earth Engine'],
    outcome: 'Train, validate and document a machine learning model on a real Earth observation problem.',
  },
  {
    id: 'climate-open-data',
    code: 'GL-T203',
    icon: 'climate',
    status: 'upcoming',
    schedule: '',
    applyUrl: '',
    coverImageUrl: '',
    title: 'Climate Research Using Open Data',
    level: 'Intermediate',
    audience: 'Climate, agriculture, water and disaster-risk researchers and practitioners',
    summary:
      'Free, global climate datasets now make it possible to study rainfall, temperature, drought and vegetation anywhere in Africa without an expensive data licence. This course shows how to find, combine and analyse them with sound statistics.',
    modules: [
      'A tour of open climate data: reanalysis, satellite rainfall and land surface temperature',
      'Working with gridded time series in NetCDF and cloud-optimised formats',
      'Anomalies, trends and drought indices such as SPI',
      'Linking climate signals to vegetation, crops and water bodies',
      'Presenting climate evidence clearly for policy and public audiences',
    ],
    tools: ['ERA5', 'CHIRPS', 'MODIS', 'Climate Data Store', 'Python xarray', 'Google Earth Engine'],
    outcome: 'Complete a climate trend and anomaly analysis for a region and write up the evidence.',
  },
  {
    id: 'osint-geography',
    code: 'GL-T204',
    icon: 'osint',
    status: 'upcoming',
    schedule: '',
    applyUrl: '',
    coverImageUrl: '',
    title: 'OSINT in Geography',
    level: 'Intermediate',
    audience: 'Journalists, researchers, human rights and humanitarian practitioners',
    summary:
      'Open source intelligence uses publicly available imagery, maps and media to establish where and when something happened. This course teaches geolocation and verification methods grounded in geographic reasoning, together with the ethics and safety practice the work requires.',
    modules: [
      'Reading landscapes: terrain, vegetation, buildings and infrastructure as clues',
      'Geolocating photos and video using maps and satellite imagery',
      'Chronolocation with shadows, sun position and historical imagery',
      'Monitoring change: fires, flooding, construction and displacement',
      'Verification standards, documentation, ethics and personal safety',
    ],
    tools: ['Google Earth Pro', 'Copernicus Browser', 'OpenStreetMap', 'Overpass Turbo', 'SunCalc'],
    outcome: 'Geolocate, date and document an open source case to a verifiable standard.',
  },
]

// Ways organisations and individuals can take part.
export const TRAINING_FORMATS = [
  {
    title: 'Open cohorts',
    body: 'Individuals register interest in a programme and are contacted when the next group is being formed.',
  },
  {
    title: 'Training for organisations',
    body: 'Universities, government agencies, NGOs and newsrooms can request a programme adapted to their data, region and level.',
  },
  {
    title: 'Workshops and talks',
    body: 'Shorter sessions on a single topic, suited to conferences, departments and student societies.',
  },
]
