-- Adds the data visualisations table. Run once in the Supabase SQL editor.
-- Safe to run again: it skips anything that already exists.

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
