-- Run this once in your Supabase project's SQL editor
-- (Dashboard -> SQL Editor -> New query -> paste -> Run).

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Publications
-- ---------------------------------------------------------------------------
create table if not exists publications (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  authors text not null,
  theme text not null,
  date text not null,
  journal text not null,
  satellite text not null,
  summary text not null,
  attachment_url text,
  created_at timestamptz not null default now()
);

alter table publications enable row level security;

create policy "Public can read publications"
  on publications for select
  to anon, authenticated
  using (true);

create policy "Authenticated users can manage publications"
  on publications for all
  to authenticated
  using (true)
  with check (true);

-- ---------------------------------------------------------------------------
-- Findings
-- ---------------------------------------------------------------------------
create table if not exists findings (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  stat text not null,
  stat_label text not null,
  region text not null,
  lon double precision not null,
  lat double precision not null,
  body text not null,
  attachment_url text,
  created_at timestamptz not null default now()
);

alter table findings enable row level security;

create policy "Public can read findings"
  on findings for select
  to anon, authenticated
  using (true);

create policy "Authenticated users can manage findings"
  on findings for all
  to authenticated
  using (true)
  with check (true);

-- ---------------------------------------------------------------------------
-- Storage bucket for uploaded PDFs/images
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('attachments', 'attachments', true)
on conflict (id) do nothing;

create policy "Public can read attachments"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'attachments');

create policy "Authenticated users can upload attachments"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'attachments');

create policy "Authenticated users can update their attachments"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'attachments');

create policy "Authenticated users can delete attachments"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'attachments');

-- ---------------------------------------------------------------------------
-- Seed data (matches the placeholder content already on the site)
-- ---------------------------------------------------------------------------
insert into publications (slug, title, authors, theme, date, journal, satellite, summary) values
('congo-canopy-loss', 'Canopy Loss Along the Congo Basin Frontier, 2015–2024', 'A. Mbeki-Louw, T. Nzeyimana, R. Okonkwo', 'land-cover', '2024-11', 'Remote Sensing of Environment', 'Sentinel-2, Landsat 8/9', 'A decade of optical time-series shows accelerating canopy loss along logging-road corridors in the eastern Congo Basin, with clearing rates tightly correlated to new road segments detected via SAR.'),
('lake-chad-retreat', 'Four Decades of Surface Water Change in the Lake Chad Basin', 'F. Adeyemi, S. Boubacar, L. Chen', 'water', '2023-06', 'Journal of Hydrology: Regional Studies', 'Landsat MSS–OLI archive', 'Reconstructing the lake surface from 1983 to present reveals a non-linear retreat pattern, with partial recovery since 2018 tied to rainfall anomalies rather than a stable long-term trend.'),
('sahel-greening', 'Re-examining the "Sahel Greening" Signal with Higher-Resolution NDVI', 'K. Diallo, M. van der Berg', 'climate', '2024-02', 'Global Change Biology', 'MODIS, PlanetScope', 'Finer spatial resolution disaggregates the coarse "greening" trend into a mosaic of managed regreening, cropland expansion, and continued degradation hotspots across the Sahel corridor.'),
('lagos-impervious', 'Impervious Surface Expansion and Flood Exposure in Greater Lagos', 'O. Adebayo, N. Ibrahim, P. Souza', 'urban', '2024-08', 'Cities', 'Sentinel-1 SAR, Sentinel-2', 'Impervious cover in the Lagos metropolitan region grew 38% between 2016 and 2024; overlaying elevation models shows expansion concentrated in flood-prone low-lying wetlands.'),
('nile-delta-salinity', 'Soil Salinity Mapping in the Nile Delta Using Multispectral Indices', 'H. El-Sayed, Y. Farouk', 'agriculture', '2023-11', 'Agricultural Water Management', 'Sentinel-2, ASTER DEM', 'Salinity indices derived from multispectral bands identify a slow landward migration of saline soils in the northern Delta, threatening an estimated 210,000 hectares of cropland.'),
('rift-valley-lakes', 'Rapid Lake-Level Rise Across the East African Rift, 2010–2023', 'W. Kiptoo, A. Haile, D. Mwangi', 'water', '2023-09', 'Remote Sensing Letters', 'Sentinel-3 altimetry, Landsat', 'Satellite altimetry confirms sustained lake-level rise across six Rift Valley lakes, displacing shoreline communities and reshaping regional flood-risk maps.'),
('kalahari-drought-index', 'A Composite Drought Index for the Kalahari–Namib Transition Zone', 'T. Nkosi, C. Mbatha', 'climate', '2024-04', 'International Journal of Applied Earth Observation', 'MODIS LST, CHIRPS rainfall', 'Combining land-surface temperature and rainfall anomalies produces an early-warning drought index that outperforms single-variable indices in the arid transition zone.'),
('addis-urban-heat', 'Urban Heat Island Intensification in Addis Ababa''s Expanding Periphery', 'B. Tesfaye, R. Gebremedhin', 'urban', '2024-05', 'Urban Climate', 'Landsat 9 TIRS', 'Thermal band analysis links a 2.3°C rise in peripheral surface temperature to the loss of peri-urban vegetation buffers over the past twelve years.'),
('sahara-dust-cropland', 'Trans-Saharan Dust Deposition and Its Signature in Sahelian Cropland NDVI', 'I. Ba, M. Cissé, G. Almeida', 'agriculture', '2022-12', 'Science of Remote Sensing', 'MODIS Aerosol, Sentinel-2', 'Episodic dust plumes measurably suppress short-term NDVI in downwind cropland, complicating yield forecasts that rely on vegetation indices alone.')
on conflict (slug) do nothing;

insert into findings (slug, title, stat, stat_label, region, lon, lat, body) values
('canopy', 'Congo Basin canopy loss has accelerated near new roads', '2.4x', 'faster clearing within 5km of new logging roads', 'Central Africa', 21.7587, -0.228, 'Cross-referencing SAR-detected road construction with optical canopy-loss maps shows clearing accelerates sharply once a road segment appears — a pattern that lets researchers flag high-risk frontier zones months in advance.'),
('chad', 'Lake Chad''s retreat is not the straight line the headlines suggest', '90%→~50%', 'surface-area loss since 1963, partially recovering since 2018', 'Sahel', 14.2, 13.15, 'Long-run Landsat reconstructions show the lake shrank dramatically through the 20th century, but the last six years show a rainfall-driven partial rebound — nuance often lost in the "vanishing lake" narrative.'),
('lagos', 'Lagos is paving over the wetlands that once absorbed its floods', '+38%', 'impervious surface growth, 2016–2024', 'West Africa', 3.3792, 6.5244, 'Radar-based surface mapping shows new construction concentrated in low-lying wetland zones, directly increasing flood exposure for the communities that move in.'),
('riftlakes', 'East African Rift lakes are rising, not shrinking', '+3m', 'average lake-level rise across six Rift Valley lakes since 2010', 'East Africa', 36.3, 0.5, 'Satellite altimetry shows a sustained rise linked to shifting rainfall patterns, submerging shoreline infrastructure and forcing new flood-risk maps in Kenya and Ethiopia.'),
('delta', 'Salt is creeping into the Nile Delta''s best farmland', '210k ha', 'cropland at risk from advancing soil salinity', 'North Africa', 31.0, 31.2, 'Multispectral salinity indices reveal a slow but steady landward migration of saline soils, linked to sea-level rise and reduced sediment-carrying floods since the Aswan High Dam.'),
('kalahari', 'A new early-warning signal for drought in the Kalahari transition zone', '6–8 wks', 'earlier drought detection than rainfall-only indices', 'Southern Africa', 21.8, -23.0, 'Combining thermal and rainfall satellite data produces a composite index that flags emerging drought conditions weeks before traditional indices, giving pastoral communities more time to respond.')
on conflict (slug) do nothing;
