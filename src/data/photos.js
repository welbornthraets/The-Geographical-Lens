// Photography used across the site. Files live in /public/images as WebP at
// several widths. Every photo is public domain or openly licensed; credits
// and licences are listed on the About page, as the licences require.
function photo(name, widths, rest) {
  const largest = widths[widths.length - 1]
  return {
    src: `/images/${name}-${largest}.webp`,
    srcSet: widths.map((w) => `/images/${name}-${w}.webp ${w}w`).join(', '),
    ...rest,
  }
}

export const PHOTOS = {
  globe: photo('africa-globe', [960, 1600], {
    alt: 'Africa seen from orbit, with clouds over the Indian Ocean',
    credit: 'NASA / NOAA, Suomi NPP',
    license: 'Public domain',
    url: 'https://commons.wikimedia.org/wiki/File:Africa_from_low_orbiting_satellite_Suomi_NPP.jpg',
  }),
  makerere: photo('makerere-main-building', [960, 1600], {
    alt: 'The Main Building of Makerere University in Kampala, with its white clock tower',
    credit: 'Fiktube',
    license: 'CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:New_Refurbished_Ivory_Tower_at_Makerere_University.jpg',
  }),
  makerereLawn: photo('makerere-main-block', [960, 1600], {
    alt: 'Makerere University Main Building seen across the lawn',
    credit: 'Eric Lubega and Elias Tuheretze',
    license: 'CC BY-SA 3.0',
    url: 'https://commons.wikimedia.org/wiki/File:Makerere_University,_Main_Administration_Block(main_building).JPG',
  }),
  terraces: photo('kigezi-terraces', [640, 1280, 1920], {
    alt: 'Terraced farmland on the hills of Rubanda in south western Uganda',
    credit: 'Diego Delso',
    license: 'CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Paisaje_en_Ruhija,_Rubanda,_Uganda,_2024-02-01,_DD_82.jpg',
  }),
  tea: photo('uganda-tea', [640, 1280], {
    alt: 'Tea plantations and a eucalyptus woodlot in Bushenyi, Uganda',
    credit: 'BalukuBrian',
    license: 'CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Tea_plantations_of_Kyamuhunga_in_Bushenyi_district_in_Uganda_15.jpg',
  }),
  victoria: photo('lake-victoria-modis', [640, 1280], {
    alt: 'Lake Victoria seen by the MODIS sensor, with clouds over the surrounding land',
    credit: 'NASA GSFC, MODIS Land Rapid Response Team',
    license: 'Public domain',
    url: 'https://commons.wikimedia.org/wiki/File:Lake_Victoria_(MODIS_2024-03-31).jpg',
  }),
  glacier: photo('rwenzori-glacier', [640, 1280], {
    alt: 'Snow and glacier ice on Mount Stanley in the Rwenzori Mountains',
    credit: 'Byekwaso Blasio',
    license: 'CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Mount_Stanley_Glacier.jpg',
  }),
  murchison: photo('murchison-falls', [640, 1280], {
    alt: 'The Victoria Nile flowing through forest in Murchison Falls National Park',
    credit: 'Elisha Muwanguzi',
    license: 'CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Murchison_falls_water_flow_-_Murchison_Falls_National_Park.jpg',
  }),
  kampala: photo('kampala-skyline', [640, 1280], {
    alt: 'Kampala city spreading across its hills at sunset',
    credit: 'Isac Fridlund',
    license: 'CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Kampala_sunset_20221101.jpg',
  }),
  forest: photo('forest-aerial', [640, 960, 1600], {
    alt: 'Aerial view of dense green woodland cut by a single dirt track',
    credit: 'Kelly, Pexels',
    license: 'Pexels licence',
    url: 'https://www.pexels.com/license/',
  }),
}

// Photo for each research area (keys match THEMES ids).
export const THEME_PHOTOS = {
  'land-cover': PHOTOS.forest,
  water: PHOTOS.victoria,
  climate: PHOTOS.glacier,
  urban: PHOTOS.kampala,
  agriculture: PHOTOS.tea,
}
