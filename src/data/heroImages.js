// Fallback only, used before Supabase's hero_images table has loaded (or if
// the backend isn't configured at all). The real, admin-editable rotation
// lives in the database — see supabase/schema.sql for the seeded set.
const SNAPSHOT_BASE = 'https://wvs.earthdata.nasa.gov/api/v1/snapshot'
const AFRICA_BBOX = '-38,-20,40,52'

function snapshotUrl(date) {
  return `${SNAPSHOT_BASE}?REQUEST=GetSnapshot&LAYERS=VIIRS_SNPP_CorrectedReflectance_TrueColor&CRS=EPSG:4326&TIME=${date}&WRAP=day&BBOX=${AFRICA_BBOX}&FORMAT=image/jpeg&WIDTH=1600&HEIGHT=1600`
}

export const HERO_IMAGES = [
  { id: 'nasa-2024-06', imageUrl: snapshotUrl('2024-06-15'), caption: 'NASA VIIRS · June 2024' },
  { id: 'nasa-2024-01', imageUrl: snapshotUrl('2024-01-15'), caption: 'NASA VIIRS · January 2024' },
]
