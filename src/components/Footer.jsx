import { Link, NavLink } from 'react-router-dom'
import { EnvelopeSimple, MapPin, ArrowRight } from '@phosphor-icons/react'
import LensMark from './LensMark'
import SocialLinks from './SocialLinks'
import { usePartnersData, useSiteCopy } from '../lib/content'
import { CONTACT_EMAIL, LOCATION } from '../data/site'

const DEFAULT_FOOTER_INTRO =
  'A youth led association of geography and geospatial science students at Makerere University, using maps, satellite data and field research to understand a changing Africa.'
const DEFAULT_FOOTER_COPYRIGHT = 'The Geographical Lens. All rights reserved.'

const COLUMNS = [
  {
    title: 'About us',
    links: [
      { to: '/about', label: 'Who we are' },
      { to: '/about#vision', label: 'Vision and mission' },
      { to: '/about#team', label: 'Our team' },
      { to: '/contact', label: 'Join or partner with us' },
    ],
  },
  {
    title: 'Research',
    links: [
      { to: '/publications', label: 'Publications' },
      { to: '/findings', label: 'Findings' },
      { to: '/field-reports', label: 'Field reports' },
      { to: '/maps', label: 'Map library' },
    ],
  },
  {
    title: 'Learn',
    links: [
      { to: '/training', label: 'Training courses' },
      { to: '/resources', label: 'Resource hub' },
      { to: '/contact?reason=Training%20enquiry', label: 'Training enquiries' },
    ],
  },
]

export default function Footer() {
  const partners = usePartnersData()
  const copy = useSiteCopy()

  return (
    <footer className="theme-dark bg-brand text-white">
      {/* Call to action band */}
      <div className="bg-leaf">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-5 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">Be part of the next generation of geographers</h2>
            <p className="mt-2 max-w-2xl text-white/90">
              Students, researchers and organisations are welcome to collaborate, train or share their work with us.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-leaf-dim hover:bg-brand-deep hover:text-white"
          >
            Get involved
            <ArrowRight size={18} weight="bold" />
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 pb-8 pt-16 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link to="/" className="flex items-center gap-3">
              <LensMark size={52} />
              <span className="text-2xl font-bold leading-tight">
                The Geographical
                <br />
                Lens
              </span>
            </Link>
            <p className="mt-6 max-w-sm leading-relaxed text-white/85">{copy.footerIntro || DEFAULT_FOOTER_INTRO}</p>
            <ul className="mt-6 flex flex-col gap-3 text-white/85">
              <li className="flex items-start gap-3">
                <MapPin size={20} weight="fill" className="mt-0.5 shrink-0 text-leaf" />
                {LOCATION}
              </li>
              <li className="flex items-start gap-3">
                <EnvelopeSimple size={20} weight="fill" className="mt-0.5 shrink-0 text-leaf" />
                <a href={`mailto:${CONTACT_EMAIL}`} className="break-all hover:text-white hover:underline">
                  {CONTACT_EMAIL}
                </a>
              </li>
            </ul>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-lg font-bold">{col.title}</h3>
              <span aria-hidden="true" className="mt-3 block h-[3px] w-10 rounded-full bg-leaf" />
              <ul className="mt-5 flex flex-col gap-3 text-white/85">
                {col.links.map((l) => (
                  <li key={l.to}>
                    <NavLink to={l.to} className="hover:text-white hover:underline">
                      {l.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {partners.length > 0 && (
          <div className="mt-14 border-t border-white/15 pt-8">
            <h3 className="text-lg font-bold">Our partners</h3>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              {partners.map((partner) => (
                <a
                  key={partner.id}
                  href={partner.link}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={partner.name}
                  title={partner.name}
                  className="flex h-16 w-36 items-center justify-center overflow-hidden rounded-md bg-white p-3"
                >
                  <img src={partner.logoUrl} alt="" loading="lazy" className="h-full w-full object-contain" />
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="mt-12 flex justify-center">
          <SocialLinks />
        </div>
      </div>

      <div className="bg-brand-deep">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-sm text-white/75 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>
            © {new Date().getFullYear()} {copy.footerCopyright || DEFAULT_FOOTER_COPYRIGHT}
          </span>
          <span className="flex items-center gap-5">
            <span>Based at Makerere University, Uganda</span>
            <NavLink to="/admin/login" className="hover:text-white">
              Admin
            </NavLink>
          </span>
        </div>
      </div>
    </footer>
  )
}
