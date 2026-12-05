-- One-off clean-up: removes long dashes (—) and short range dashes (–) from
-- content already stored in the live database, to match the site's
-- "no dashes" writing style. Safe to run more than once.
--
-- Run it in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
--
-- Long dashes between clauses become a comma; range dashes ("2015–2024")
-- become a hyphen. Read through the results afterwards and reword any
-- sentence that now reads awkwardly, using the admin dashboard.

create or replace function pg_temp.undash(t text) returns text
language sql immutable as $$
  select case when t is null then null else
    replace(replace(replace(t, ' — ', ', '), '—', ', '), '–', '-')
  end
$$;

-- Fix the two sample findings by hand so they read naturally.
update findings set body = replace(body,
  'once a road segment appears — a pattern that lets researchers flag high-risk frontier zones months in advance',
  'once a road segment appears. Researchers can use this pattern to flag high-risk frontier zones months in advance');
update findings set body = replace(body,
  'a rainfall-driven partial rebound — nuance often lost in the "vanishing lake" narrative',
  'a partial rebound driven by rainfall. That detail is often missing from the "vanishing lake" story');
update findings set stat = '6 to 8 wks' where stat = '6–8 wks';
update publications set satellite = 'Landsat MSS and OLI archive' where satellite = 'Landsat MSS–OLI archive';

-- Everything else: generic replacement.
update publications set
  title = pg_temp.undash(title), authors = pg_temp.undash(authors), summary = pg_temp.undash(summary),
  journal = pg_temp.undash(journal), satellite = pg_temp.undash(satellite), body_html = pg_temp.undash(body_html);

update findings set
  title = pg_temp.undash(title), stat = pg_temp.undash(stat), stat_label = pg_temp.undash(stat_label),
  region = pg_temp.undash(region), body = pg_temp.undash(body);

update field_reports set
  title = pg_temp.undash(title), summary = pg_temp.undash(summary), body_html = pg_temp.undash(body_html),
  region = pg_temp.undash(region);

update maps set title = pg_temp.undash(title), description = pg_temp.undash(description);
update resources set title = pg_temp.undash(title), description = pg_temp.undash(description);
update team_members set role = pg_temp.undash(role), bio = pg_temp.undash(bio);

update site_settings set
  footer_copyright_text = pg_temp.undash(footer_copyright_text),
  footer_tagline_text = pg_temp.undash(footer_tagline_text),
  footer_intro_text = pg_temp.undash(footer_intro_text),
  footer_coordinates_text = pg_temp.undash(footer_coordinates_text),
  home_map_heading = pg_temp.undash(home_map_heading),
  satellite_banner_heading = pg_temp.undash(satellite_banner_heading),
  hero_subtitle_text = pg_temp.undash(hero_subtitle_text)
where id = 1;
