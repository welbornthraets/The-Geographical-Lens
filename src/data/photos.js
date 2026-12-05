// Local, pre-optimised photography (WebP at 960px and 1600px wide).
// Used for the home hero rotation and as editorial imagery across the site.
import wetland960 from '../assets/photos/wetland-buffalo-960.webp'
import wetland1600 from '../assets/photos/wetland-buffalo-1600.webp'
import savanna960 from '../assets/photos/savanna-road-960.webp'
import savanna1600 from '../assets/photos/savanna-road-1600.webp'
import dryRoad960 from '../assets/photos/dry-season-road-960.webp'
import dryRoad1600 from '../assets/photos/dry-season-road-1600.webp'
import night960 from '../assets/photos/night-sky-960.webp'
import night1600 from '../assets/photos/night-sky-1600.webp'
import zebra960 from '../assets/photos/zebra-acacia-960.webp'
import zebra1600 from '../assets/photos/zebra-acacia-1600.webp'
import canyon960 from '../assets/photos/canyon-sunset-960.webp'
import canyon1600 from '../assets/photos/canyon-sunset-1600.webp'
import giraffes960 from '../assets/photos/giraffes-hills-960.webp'
import giraffes1600 from '../assets/photos/giraffes-hills-1600.webp'

// The first hero photo lives in /public with a fixed URL so index.html can
// preload it before any JavaScript runs (see the inline script there).
const forest640 = '/hero/forest-aerial-640.webp'
const forest960 = '/hero/forest-aerial-960.webp'
const forest1600 = '/hero/forest-aerial-1600.webp'

function photo(id, small, large, alt, credit) {
  return { id, src: large, srcSet: `${small} 960w, ${large} 1600w`, alt, credit }
}

export const PHOTOS = {
  forest: { ...photo('forest', forest960, forest1600, 'Aerial view of dense green woodland cut by a single dirt track', 'Kelly / Pexels'),
    srcSet: `${forest640} 640w, ${forest960} 960w, ${forest1600} 1600w`,
  },
  canyon: photo('canyon', canyon960, canyon1600, 'Sunset over a deep river canyon', 'Leon Pauleikhoff / Unsplash'),
  wetland: photo('wetland', wetland960, wetland1600, 'Buffalo herd wading through a green wetland', 'Ante Hamersmit / Unsplash'),
  savanna: photo('savanna', savanna960, savanna1600, 'Dirt road crossing open savanna under a cloud-filled sky', 'Ben Michel / Unsplash'),
  giraffes: photo('giraffes', giraffes960, giraffes1600, 'Two giraffes walking along a road toward green hills', 'Ludovico Di Giorgi / Unsplash'),
  zebra: photo('zebra', zebra960, zebra1600, 'Zebras resting beneath a lone acacia tree', 'Juanma Clemente-Alloza / Unsplash'),
  dryRoad: photo('dryRoad', dryRoad960, dryRoad1600, 'A safari vehicle on a paved road through dry-season bush', 'David Tomaseti / Unsplash'),
  night: photo('night', night960, night1600, 'Silhouetted tree under a star-filled night sky', 'Jochen van Wylick / Unsplash'),
}

// Order for the home hero rotation: the first image is preloaded.
export const HERO_ROTATION = [PHOTOS.forest, PHOTOS.canyon, PHOTOS.wetland, PHOTOS.savanna, PHOTOS.giraffes]
