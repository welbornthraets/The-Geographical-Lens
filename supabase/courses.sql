-- Adds the training courses table. Run once in the Supabase SQL editor.
-- Safe to run again: it skips anything that already exists.

-- ---------------------------------------------------------------------------
-- Training courses: shown on /training and the home page. Managed from the
-- admin dashboard (Training tab). status is open, upcoming, in-progress or
-- completed; apply_url is where the "Apply now" button points.
-- ---------------------------------------------------------------------------
create table if not exists courses (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  code text,
  title text not null,
  icon text not null default 'map',
  level text,
  audience text,
  summary text,
  modules text,
  tools text,
  outcome text,
  status text not null default 'upcoming' check (status in ('open', 'upcoming', 'in-progress', 'completed')),
  schedule text,
  apply_url text,
  cover_image_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table courses enable row level security;

drop policy if exists "Public can read courses" on courses;
create policy "Public can read courses"
  on courses for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin can manage courses" on courses;
create policy "Admin can manage courses"
  on courses for all
  to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'))
  with check (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'));

insert into courses (slug, code, title, icon, level, audience, summary, modules, tools, outcome, status, sort_order) values
('gis', 'GL-T101', 'Geographic Information Systems for Research', 'gis', 'Foundation', 'Students, early-career researchers and analysts new to spatial data', 'A practical grounding in GIS for people who need to collect, manage, analyse and map spatial data in their own research. Exercises use African datasets throughout, from district boundaries to health facility locations.', 'Coordinate reference systems, projections and why they matter for measurement
Vector and raster data: sources, formats, cleaning and quality checks
Spatial queries, joins, buffers and overlay analysis
Field data collection with mobile forms and GPS
Cartographic design: making maps that are accurate, legible and honest', 'QGIS, OpenStreetMap, GeoPackage, KoboToolbox, Humanitarian Data Exchange', 'Plan and carry out a complete GIS workflow, from raw data to a publication-ready map.', 'upcoming', 10),
('remote-sensing', 'GL-T102', 'Remote Sensing and Earth Observation', 'satellite', 'Foundation to intermediate', 'Geographers, environmental scientists and GIS users moving into satellite data', 'How satellites measure the Earth and how to turn their images into reliable information. The course moves from the physics of reflectance to land cover classification and change detection over real landscapes across the continent.', 'Electromagnetic spectrum, sensors and resolution: spatial, spectral, temporal and radiometric
Finding and downloading Landsat and Sentinel imagery
Pre-processing: atmospheric correction, cloud masking and compositing
Spectral indices such as NDVI, NDWI and NBR, and what they can and cannot tell you
Supervised classification, accuracy assessment and change detection', 'Google Earth Engine, Copernicus Browser, QGIS, SNAP, Landsat, Sentinel-1 and 2', 'Produce and validate a land cover map and a change analysis for a study area of your choice.', 'upcoming', 20),
('geo-research-ai', 'GL-T201', 'Geographic Research in the Age of AI', 'research', 'All levels', 'Researchers, lecturers, postgraduate students and research managers', 'Generative AI is changing how research is searched, written, coded and reviewed. This course looks at where these tools genuinely help geographic research, where they mislead, and how to use them in a way that is transparent and defensible to reviewers and funders.', 'What large language models are, and the limits that matter for research
Literature discovery and synthesis, and how to check every source
Writing and debugging spatial analysis code with an AI assistant
Reproducibility, data provenance and disclosure of AI use
Ethics, bias and the representation of African places and people in AI systems', 'Python, R, Jupyter, Zotero, Git', 'Set out a responsible AI policy and workflow for your own research project or team.', 'upcoming', 30),
('ai-gis-rs', 'GL-T202', 'AI in GIS and Remote Sensing', 'ai', 'Intermediate to advanced', 'Analysts and researchers comfortable with GIS and basic Python', 'Applied machine learning for spatial data. Participants build models that classify satellite imagery, detect features such as buildings and roads, and predict spatial patterns, and learn to judge when a model is good enough to trust.', 'Preparing training data: labelling, sampling and avoiding spatial leakage
Random forests and gradient boosting for land cover and suitability mapping
Deep learning for imagery: segmentation and object detection
Geospatial foundation models and pre-trained embeddings
Validation, uncertainty and communicating model limits', 'Python, scikit-learn, PyTorch, GeoPandas, rasterio, Google Earth Engine', 'Train, validate and document a machine learning model on a real Earth observation problem.', 'upcoming', 40),
('climate-open-data', 'GL-T203', 'Climate Research Using Open Data', 'climate', 'Intermediate', 'Climate, agriculture, water and disaster-risk researchers and practitioners', 'Free, global climate datasets now make it possible to study rainfall, temperature, drought and vegetation anywhere in Africa without an expensive data licence. This course shows how to find, combine and analyse them with sound statistics.', 'A tour of open climate data: reanalysis, satellite rainfall and land surface temperature
Working with gridded time series in NetCDF and cloud-optimised formats
Anomalies, trends and drought indices such as SPI
Linking climate signals to vegetation, crops and water bodies
Presenting climate evidence clearly for policy and public audiences', 'ERA5, CHIRPS, MODIS, Climate Data Store, Python xarray, Google Earth Engine', 'Complete a climate trend and anomaly analysis for a region and write up the evidence.', 'upcoming', 50),
('osint-geography', 'GL-T204', 'OSINT in Geography', 'osint', 'Intermediate', 'Journalists, researchers, human rights and humanitarian practitioners', 'Open source intelligence uses publicly available imagery, maps and media to establish where and when something happened. This course teaches geolocation and verification methods grounded in geographic reasoning, together with the ethics and safety practice the work requires.', 'Reading landscapes: terrain, vegetation, buildings and infrastructure as clues
Geolocating photos and video using maps and satellite imagery
Chronolocation with shadows, sun position and historical imagery
Monitoring change: fires, flooding, construction and displacement
Verification standards, documentation, ethics and personal safety', 'Google Earth Pro, Copernicus Browser, OpenStreetMap, Overpass Turbo, SunCalc', 'Geolocate, date and document an open source case to a verifiable standard.', 'upcoming', 60)
on conflict (slug) do nothing;
