import { BookOpenText, Compass, MagnifyingGlass, ShieldCheck } from '@phosphor-icons/react'

// How The Geographical Lens works: shown on the home page and the About page.
export const MISSION =
  "The Geographical Lens is an independent public-science digest. We read the geospatial and remote sensing literature on Africa so that journalists, students, policymakers, and the simply curious don't have to start from a paywall."

export const PRINCIPLES = [
  {
    icon: MagnifyingGlass,
    title: 'Source every claim',
    body: 'Every figure on this site traces back to a specific peer-reviewed publication or public satellite archive, linked in full on the Publications page.',
  },
  {
    icon: BookOpenText,
    title: 'Write for a general reader',
    body: 'We strip out jargon without stripping out nuance — if a finding is contested or partial, we say so.',
  },
  {
    icon: Compass,
    title: 'Stay regionally grounded',
    body: 'We prioritise research led by or conducted in partnership with African institutions, and credit local context alongside the remote sensing.',
  },
  {
    icon: ShieldCheck,
    title: 'Separate data from opinion',
    body: 'Findings pages report what the data shows. Interpretation and policy implications are always labelled as such.',
  },
]
