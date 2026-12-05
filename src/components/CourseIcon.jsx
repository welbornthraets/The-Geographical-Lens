import {
  Polygon,
  GlobeHemisphereEast,
  BookOpenText,
  Cpu,
  CloudRain,
  Detective,
  MapTrifold,
  Database,
} from '@phosphor-icons/react'

const ICONS = {
  gis: Polygon,
  satellite: GlobeHemisphereEast,
  research: BookOpenText,
  ai: Cpu,
  climate: CloudRain,
  osint: Detective,
  map: MapTrifold,
  data: Database,
}

export default function CourseIcon({ name, ...props }) {
  const Icon = ICONS[name] ?? MapTrifold
  return <Icon {...props} />
}
