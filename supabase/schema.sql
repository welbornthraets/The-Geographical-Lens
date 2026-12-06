-- Run this in your Supabase project's SQL editor
-- (Dashboard -> SQL Editor -> New query -> paste -> Run).
-- Safe to re-run: every policy is dropped and recreated, so this file also
-- serves as the migration when the admin policies change.

create extension if not exists "pgcrypto";

-- Only this email may create/edit/delete content. Update it here if the
-- admin's email ever changes, then re-run this whole file.
-- (Kept in sync with ADMIN_EMAIL in src/lib/supabase.js.)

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
  body_html text,
  attachment_url text,
  created_at timestamptz not null default now()
);

alter table publications add column if not exists body_html text;

alter table publications enable row level security;

drop policy if exists "Public can read publications" on publications;
create policy "Public can read publications"
  on publications for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated users can manage publications" on publications;
drop policy if exists "Admin can manage publications" on publications;
create policy "Admin can manage publications"
  on publications for all
  to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'))
  with check (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'));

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

drop policy if exists "Public can read findings" on findings;
create policy "Public can read findings"
  on findings for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated users can manage findings" on findings;
drop policy if exists "Admin can manage findings" on findings;
create policy "Admin can manage findings"
  on findings for all
  to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'))
  with check (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'));

-- ---------------------------------------------------------------------------
-- Maps (uploaded PDFs, JPEG/PNG/SVG images, or self-contained interactive
-- webmap HTML files)
-- ---------------------------------------------------------------------------
create table if not exists maps (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text not null,
  category text not null default 'image' check (category in ('webmap', 'pdf', 'image', 'package')),
  region text,
  file_url text not null,
  file_name text not null,
  created_at timestamptz not null default now()
);

alter table maps enable row level security;

drop policy if exists "Public can read maps" on maps;
create policy "Public can read maps"
  on maps for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin can manage maps" on maps;
create policy "Admin can manage maps"
  on maps for all
  to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'))
  with check (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'));

-- ---------------------------------------------------------------------------
-- Contact messages
-- Anyone can submit one (that's the point of a public contact form); only
-- the admin (welborn@thraets.org, via the auth policies above) can read or
-- delete them, since sign-in is already restricted to that one email.
-- ---------------------------------------------------------------------------
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  reason text not null,
  body text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table messages enable row level security;

drop policy if exists "Anyone can submit a message" on messages;
create policy "Anyone can submit a message"
  on messages for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admin can read messages" on messages;
create policy "Admin can read messages"
  on messages for select
  to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'));

drop policy if exists "Admin can update messages" on messages;
create policy "Admin can update messages"
  on messages for update
  to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'))
  with check (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'));

drop policy if exists "Admin can delete messages" on messages;
create policy "Admin can delete messages"
  on messages for delete
  to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'));

-- ---------------------------------------------------------------------------
-- Team members (About page)
-- ---------------------------------------------------------------------------
create table if not exists team_members (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  role text not null,
  bio text not null,
  photo_url text,
  link text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table team_members enable row level security;

drop policy if exists "Public can read team members" on team_members;
create policy "Public can read team members"
  on team_members for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin can manage team members" on team_members;
create policy "Admin can manage team members"
  on team_members for all
  to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'))
  with check (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'));

-- ---------------------------------------------------------------------------
-- Resource hub: curated external links (GIS tools, SRTM/DEM downloads,
-- boundary polygons, etc.), grouped into categories
-- ---------------------------------------------------------------------------
create table if not exists resources (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text,
  category text not null default 'external' check (category in ('external', 'toolkit')),
  link text not null,
  icon_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table resources enable row level security;

drop policy if exists "Public can read resources" on resources;
create policy "Public can read resources"
  on resources for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin can manage resources" on resources;
create policy "Admin can manage resources"
  on resources for all
  to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'))
  with check (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'));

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

-- ---------------------------------------------------------------------------
-- Partners: logos shown in the footer, each linking out to the partner's site
-- ---------------------------------------------------------------------------
create table if not exists partners (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  logo_url text not null,
  link text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table partners enable row level security;

drop policy if exists "Public can read partners" on partners;
create policy "Public can read partners"
  on partners for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin can manage partners" on partners;
create policy "Admin can manage partners"
  on partners for all
  to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'))
  with check (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'));

-- ---------------------------------------------------------------------------
-- Site settings (singleton row) — currently just the "Follow us" social links
-- ---------------------------------------------------------------------------
create table if not exists site_settings (
  id int primary key default 1,
  twitter_url text,
  linkedin_url text,
  youtube_url text,
  github_url text,
  tiktok_url text,
  instagram_url text,
  facebook_url text,
  footer_copyright_text text,
  footer_tagline_text text,
  footer_intro_text text,
  footer_coordinates_text text,
  home_map_heading text,
  satellite_banner_heading text,
  hero_subtitle_text text,
  updated_at timestamptz not null default now(),
  constraint site_settings_singleton check (id = 1)
);

alter table site_settings add column if not exists instagram_url text;
alter table site_settings add column if not exists facebook_url text;
alter table site_settings add column if not exists footer_copyright_text text;
alter table site_settings add column if not exists footer_tagline_text text;
alter table site_settings add column if not exists footer_intro_text text;
alter table site_settings add column if not exists footer_coordinates_text text;
alter table site_settings add column if not exists home_map_heading text;
alter table site_settings add column if not exists satellite_banner_heading text;
alter table site_settings add column if not exists hero_subtitle_text text;

insert into site_settings (id) values (1) on conflict (id) do nothing;

alter table site_settings enable row level security;

drop policy if exists "Public can read site settings" on site_settings;
create policy "Public can read site settings"
  on site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin can update site settings" on site_settings;
create policy "Admin can update site settings"
  on site_settings for update
  to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'))
  with check (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'));

-- ---------------------------------------------------------------------------
-- Hero background images: the rotating photo set behind the homepage hero
-- ---------------------------------------------------------------------------
create table if not exists hero_images (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  image_url text not null,
  caption text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table hero_images enable row level security;

drop policy if exists "Public can read hero images" on hero_images;
create policy "Public can read hero images"
  on hero_images for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin can manage hero images" on hero_images;
create policy "Admin can manage hero images"
  on hero_images for all
  to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'))
  with check (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'));

insert into hero_images (slug, image_url, caption, sort_order) values
('nasa-2023-08', 'https://wvs.earthdata.nasa.gov/api/v1/snapshot?REQUEST=GetSnapshot&LAYERS=VIIRS_SNPP_CorrectedReflectance_TrueColor&CRS=EPSG:4326&TIME=2023-08-15&WRAP=day&BBOX=-38,-20,40,52&FORMAT=image/jpeg&WIDTH=1600&HEIGHT=1600', 'NASA VIIRS · August 2023', 1),
('nasa-2023-11', 'https://wvs.earthdata.nasa.gov/api/v1/snapshot?REQUEST=GetSnapshot&LAYERS=VIIRS_SNPP_CorrectedReflectance_TrueColor&CRS=EPSG:4326&TIME=2023-11-15&WRAP=day&BBOX=-38,-20,40,52&FORMAT=image/jpeg&WIDTH=1600&HEIGHT=1600', 'NASA VIIRS · November 2023', 2),
('nasa-2024-01', 'https://wvs.earthdata.nasa.gov/api/v1/snapshot?REQUEST=GetSnapshot&LAYERS=VIIRS_SNPP_CorrectedReflectance_TrueColor&CRS=EPSG:4326&TIME=2024-01-15&WRAP=day&BBOX=-38,-20,40,52&FORMAT=image/jpeg&WIDTH=1600&HEIGHT=1600', 'NASA VIIRS · January 2024', 3),
('nasa-2024-03', 'https://wvs.earthdata.nasa.gov/api/v1/snapshot?REQUEST=GetSnapshot&LAYERS=VIIRS_SNPP_CorrectedReflectance_TrueColor&CRS=EPSG:4326&TIME=2024-03-15&WRAP=day&BBOX=-38,-20,40,52&FORMAT=image/jpeg&WIDTH=1600&HEIGHT=1600', 'NASA VIIRS · March 2024', 4),
('nasa-2024-05', 'https://wvs.earthdata.nasa.gov/api/v1/snapshot?REQUEST=GetSnapshot&LAYERS=VIIRS_SNPP_CorrectedReflectance_TrueColor&CRS=EPSG:4326&TIME=2024-05-15&WRAP=day&BBOX=-38,-20,40,52&FORMAT=image/jpeg&WIDTH=1600&HEIGHT=1600', 'NASA VIIRS · May 2024', 5),
('nasa-2024-06', 'https://wvs.earthdata.nasa.gov/api/v1/snapshot?REQUEST=GetSnapshot&LAYERS=VIIRS_SNPP_CorrectedReflectance_TrueColor&CRS=EPSG:4326&TIME=2024-06-15&WRAP=day&BBOX=-38,-20,40,52&FORMAT=image/jpeg&WIDTH=1600&HEIGHT=1600', 'NASA VIIRS · June 2024', 6),
('nasa-2024-07', 'https://wvs.earthdata.nasa.gov/api/v1/snapshot?REQUEST=GetSnapshot&LAYERS=VIIRS_SNPP_CorrectedReflectance_TrueColor&CRS=EPSG:4326&TIME=2024-07-01&WRAP=day&BBOX=-38,-20,40,52&FORMAT=image/jpeg&WIDTH=1600&HEIGHT=1600', 'NASA VIIRS · July 2024', 7),
('nasa-2024-09', 'https://wvs.earthdata.nasa.gov/api/v1/snapshot?REQUEST=GetSnapshot&LAYERS=VIIRS_SNPP_CorrectedReflectance_TrueColor&CRS=EPSG:4326&TIME=2024-09-15&WRAP=day&BBOX=-38,-20,40,52&FORMAT=image/jpeg&WIDTH=1600&HEIGHT=1600', 'NASA VIIRS · September 2024', 8),
('nasa-2024-10', 'https://wvs.earthdata.nasa.gov/api/v1/snapshot?REQUEST=GetSnapshot&LAYERS=VIIRS_SNPP_CorrectedReflectance_TrueColor&CRS=EPSG:4326&TIME=2024-10-15&WRAP=day&BBOX=-38,-20,40,52&FORMAT=image/jpeg&WIDTH=1600&HEIGHT=1600', 'NASA VIIRS · October 2024', 9),
('nasa-2024-12', 'https://wvs.earthdata.nasa.gov/api/v1/snapshot?REQUEST=GetSnapshot&LAYERS=VIIRS_SNPP_CorrectedReflectance_TrueColor&CRS=EPSG:4326&TIME=2024-12-15&WRAP=day&BBOX=-38,-20,40,52&FORMAT=image/jpeg&WIDTH=1600&HEIGHT=1600', 'NASA VIIRS · December 2024', 10)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Field reports: on-the-ground dispatches from environmental fieldwork,
-- distinct from Publications (peer-reviewed journal summaries) and Findings
-- (single-stat satellite readings) — these are narrative accounts written by
-- researchers actually visiting a site.
-- ---------------------------------------------------------------------------
create table if not exists field_reports (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  author text not null,
  region text not null,
  lat double precision,
  lon double precision,
  date text not null,
  summary text not null,
  body_html text,
  cover_image_url text,
  created_at timestamptz not null default now()
);

alter table field_reports enable row level security;

drop policy if exists "Public can read field reports" on field_reports;
create policy "Public can read field reports"
  on field_reports for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin can manage field reports" on field_reports;
create policy "Admin can manage field reports"
  on field_reports for all
  to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'))
  with check (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'));

-- ---------------------------------------------------------------------------
-- Data visualisations: interactive charts and maps built in the admin
-- dashboard (Data visualisations tab). Shown on /data, on /data/<slug>, and
-- inside publications and field reports where they are inserted.
-- data holds the table ({ columns, rows }); mapping says which column feeds
-- which part of the chart; options holds the chart's refinements.
-- ---------------------------------------------------------------------------
create table if not exists visualizations (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text,
  notes text,
  source text,
  chart_type text not null default 'column',
  data jsonb not null default '{"columns": [], "rows": []}'::jsonb,
  mapping jsonb not null default '{}'::jsonb,
  options jsonb not null default '{}'::jsonb,
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table visualizations enable row level security;

drop policy if exists "Public can read published visualizations" on visualizations;
create policy "Public can read published visualizations"
  on visualizations for select
  to anon, authenticated
  using (published or lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'));

drop policy if exists "Admin can manage visualizations" on visualizations;
create policy "Admin can manage visualizations"
  on visualizations for all
  to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'))
  with check (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'));

-- ---------------------------------------------------------------------------
-- Storage bucket for uploaded PDFs/images
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit)
values ('attachments', 'attachments', true, 1073741824)
on conflict (id) do update set file_size_limit = 1073741824;

drop policy if exists "Public can read attachments" on storage.objects;
create policy "Public can read attachments"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'attachments');

drop policy if exists "Authenticated users can upload attachments" on storage.objects;
drop policy if exists "Admin can upload attachments" on storage.objects;
create policy "Admin can upload attachments"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'attachments'
    and lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org')
  );

drop policy if exists "Authenticated users can update their attachments" on storage.objects;
drop policy if exists "Admin can update attachments" on storage.objects;
create policy "Admin can update attachments"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'attachments'
    and lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org')
  );

drop policy if exists "Authenticated users can delete attachments" on storage.objects;
drop policy if exists "Admin can delete attachments" on storage.objects;
create policy "Admin can delete attachments"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'attachments'
    and lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org')
  );

-- ---------------------------------------------------------------------------
-- Analytics: page views, link clicks, and share-button taps
-- Logged client-side on every visit; only the admin can read or clear them.
-- ip_address here is the visitor's own public IP as self-reported by their
-- browser via a third-party IP-echo lookup — not a server-verified value.
-- ---------------------------------------------------------------------------
create table if not exists analytics_events (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  event_type text not null check (event_type in ('page_view', 'link_click', 'share')),
  path text,
  label text,
  referrer text,
  ip_address text,
  user_agent text,
  browser text,
  os text,
  device_type text,
  created_at timestamptz not null default now()
);

create index if not exists analytics_events_created_at_idx on analytics_events (created_at desc);
create index if not exists analytics_events_session_id_idx on analytics_events (session_id);
create index if not exists analytics_events_event_type_idx on analytics_events (event_type);

alter table analytics_events enable row level security;

drop policy if exists "Anyone can log an analytics event" on analytics_events;
create policy "Anyone can log an analytics event"
  on analytics_events for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admin can read analytics" on analytics_events;
create policy "Admin can read analytics"
  on analytics_events for select
  to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'));

drop policy if exists "Admin can delete analytics" on analytics_events;
create policy "Admin can delete analytics"
  on analytics_events for delete
  to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('welborn@thraets.org'));

-- ---------------------------------------------------------------------------
-- Seed data (matches the placeholder content already on the site)
-- ---------------------------------------------------------------------------
insert into publications (slug, title, authors, theme, date, journal, satellite, summary) values
('congo-canopy-loss', 'Canopy Loss Along the Congo Basin Frontier, 2015-2024', 'A. Mbeki-Louw, T. Nzeyimana, R. Okonkwo', 'land-cover', '2024-11', 'Remote Sensing of Environment', 'Sentinel-2, Landsat 8/9', 'A decade of optical time-series shows accelerating canopy loss along logging-road corridors in the eastern Congo Basin, with clearing rates tightly correlated to new road segments detected via SAR.'),
('lake-chad-retreat', 'Four Decades of Surface Water Change in the Lake Chad Basin', 'F. Adeyemi, S. Boubacar, L. Chen', 'water', '2023-06', 'Journal of Hydrology: Regional Studies', 'Landsat MSS and OLI archive', 'Reconstructing the lake surface from 1983 to present reveals a non-linear retreat pattern, with partial recovery since 2018 tied to rainfall anomalies rather than a stable long-term trend.'),
('sahel-greening', 'Re-examining the "Sahel Greening" Signal with Higher-Resolution NDVI', 'K. Diallo, M. van der Berg', 'climate', '2024-02', 'Global Change Biology', 'MODIS, PlanetScope', 'Finer spatial resolution disaggregates the coarse "greening" trend into a mosaic of managed regreening, cropland expansion, and continued degradation hotspots across the Sahel corridor.'),
('lagos-impervious', 'Impervious Surface Expansion and Flood Exposure in Greater Lagos', 'O. Adebayo, N. Ibrahim, P. Souza', 'urban', '2024-08', 'Cities', 'Sentinel-1 SAR, Sentinel-2', 'Impervious cover in the Lagos metropolitan region grew 38% between 2016 and 2024; overlaying elevation models shows expansion concentrated in flood-prone low-lying wetlands.'),
('nile-delta-salinity', 'Soil Salinity Mapping in the Nile Delta Using Multispectral Indices', 'H. El-Sayed, Y. Farouk', 'agriculture', '2023-11', 'Agricultural Water Management', 'Sentinel-2, ASTER DEM', 'Salinity indices derived from multispectral bands identify a slow landward migration of saline soils in the northern Delta, threatening an estimated 210,000 hectares of cropland.'),
('rift-valley-lakes', 'Rapid Lake-Level Rise Across the East African Rift, 2010-2023', 'W. Kiptoo, A. Haile, D. Mwangi', 'water', '2023-09', 'Remote Sensing Letters', 'Sentinel-3 altimetry, Landsat', 'Satellite altimetry confirms sustained lake-level rise across six Rift Valley lakes, displacing shoreline communities and reshaping regional flood-risk maps.'),
('kalahari-drought-index', 'A Composite Drought Index for the Kalahari-Namib Transition Zone', 'T. Nkosi, C. Mbatha', 'climate', '2024-04', 'International Journal of Applied Earth Observation', 'MODIS LST, CHIRPS rainfall', 'Combining land-surface temperature and rainfall anomalies produces an early-warning drought index that outperforms single-variable indices in the arid transition zone.'),
('addis-urban-heat', 'Urban Heat Island Intensification in Addis Ababa''s Expanding Periphery', 'B. Tesfaye, R. Gebremedhin', 'urban', '2024-05', 'Urban Climate', 'Landsat 9 TIRS', 'Thermal band analysis links a 2.3°C rise in peripheral surface temperature to the loss of peri-urban vegetation buffers over the past twelve years.'),
('sahara-dust-cropland', 'Trans-Saharan Dust Deposition and Its Signature in Sahelian Cropland NDVI', 'I. Ba, M. Cissé, G. Almeida', 'agriculture', '2022-12', 'Science of Remote Sensing', 'MODIS Aerosol, Sentinel-2', 'Episodic dust plumes measurably suppress short-term NDVI in downwind cropland, complicating yield forecasts that rely on vegetation indices alone.')
on conflict (slug) do nothing;

insert into findings (slug, title, stat, stat_label, region, lon, lat, body) values
('canopy', 'Congo Basin canopy loss has accelerated near new roads', '2.4x', 'faster clearing within 5km of new logging roads', 'Central Africa', 21.7587, -0.228, 'Cross-referencing SAR-detected road construction with optical canopy-loss maps shows clearing accelerates sharply once a road segment appears. Researchers can use this pattern to flag high-risk frontier zones months in advance.'),
('chad', 'Lake Chad''s retreat is not the straight line the headlines suggest', '90%→~50%', 'surface-area loss since 1963, partially recovering since 2018', 'Sahel', 14.2, 13.15, 'Long-run Landsat reconstructions show the lake shrank dramatically through the 20th century, but the last six years show a partial rebound driven by rainfall. That detail is often missing from the "vanishing lake" story.'),
('lagos', 'Lagos is paving over the wetlands that once absorbed its floods', '+38%', 'impervious surface growth, 2016-2024', 'West Africa', 3.3792, 6.5244, 'Radar-based surface mapping shows new construction concentrated in low-lying wetland zones, directly increasing flood exposure for the communities that move in.'),
('riftlakes', 'East African Rift lakes are rising, not shrinking', '+3m', 'average lake-level rise across six Rift Valley lakes since 2010', 'East Africa', 36.3, 0.5, 'Satellite altimetry shows a sustained rise linked to shifting rainfall patterns, submerging shoreline infrastructure and forcing new flood-risk maps in Kenya and Ethiopia.'),
('delta', 'Salt is creeping into the Nile Delta''s best farmland', '210k ha', 'cropland at risk from advancing soil salinity', 'North Africa', 31.0, 31.2, 'Multispectral salinity indices reveal a slow but steady landward migration of saline soils, linked to sea-level rise and reduced sediment-carrying floods since the Aswan High Dam.'),
('kalahari', 'A new early-warning signal for drought in the Kalahari transition zone', '6 to 8 wks', 'earlier drought detection than rainfall-only indices', 'Southern Africa', 21.8, -23.0, 'Combining thermal and rainfall satellite data produces a composite index that flags emerging drought conditions weeks before traditional indices, giving pastoral communities more time to respond.')
on conflict (slug) do nothing;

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
