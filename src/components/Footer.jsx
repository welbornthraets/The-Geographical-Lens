import { NavLink } from 'react-router-dom'
import LensMark from './LensMark'
import { useSocialLinks, usePartnersData, useSiteCopy } from '../lib/content'

const DEFAULT_FOOTER_INTRO =
  "We translate satellite imagery and remote sensing science into plain language, following how Africa's land, water and cities are changing."
const DEFAULT_FOOTER_COORDINATES = '8.7832° N, 34.5085° E, the geographic centre of Africa'
const DEFAULT_FOOTER_COPYRIGHT = 'The Geographical Lens. Independent research digest, not a data provider.'
const DEFAULT_FOOTER_TAGLINE = 'Earth observation research for public understanding'
import xIcon from '../social-icons/X.png'
import linkedinIcon from '../social-icons/Linkedin.png'
import youtubeIcon from '../social-icons/YouTube.png'
import githubIcon from '../social-icons/Github.png'
import tiktokIcon from '../social-icons/TikTok.png'
import instagramIcon from '../social-icons/Instagram.png'
import facebookIcon from '../social-icons/Facebook.png'

const SOCIAL_PLATFORMS = [
  { key: 'twitter', label: 'X (Twitter)', icon: xIcon },
  { key: 'linkedin', label: 'LinkedIn', icon: linkedinIcon },
  { key: 'youtube', label: 'YouTube', icon: youtubeIcon },
  { key: 'github', label: 'GitHub', icon: githubIcon },
  { key: 'tiktok', label: 'TikTok', icon: tiktokIcon },
  { key: 'instagram', label: 'Instagram', icon: instagramIcon },
  { key: 'facebook', label: 'Facebook', icon: facebookIcon },
]

export default function Footer() {
  const social = useSocialLinks()
  const partners = usePartnersData()
  const copy = useSiteCopy()
  const activeSocials = SOCIAL_PLATFORMS.filter((p) => social[p.key])

  return (
    <footer className="theme-dark topo-bg bg-abyss text-paper">
      <div className="mx-auto max-w-6xl px-5 pb-10 pt-16 sm:px-8 sm:pt-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="flex items-center gap-3">
              <LensMark size={36} />
              <span className="font-display text-2xl font-semibold text-paper">The Geographical Lens</span>
            </div>
            <p className="text-pretty mt-5 max-w-md text-base leading-relaxed text-muted">
              {copy.footerIntro || DEFAULT_FOOTER_INTRO}
            </p>
            <p className="coordinate mt-6 text-xs text-muted-2">
              {copy.footerCoordinates || DEFAULT_FOOTER_COORDINATES}
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="kicker text-muted-2">Explore</h3>
            <ul className="mt-5 flex flex-col gap-3 text-[0.95rem] text-muted">
              <li><NavLink to="/publications" className="hover:text-paper">Publications</NavLink></li>
              <li><NavLink to="/findings" className="hover:text-paper">Findings</NavLink></li>
              <li><NavLink to="/maps" className="hover:text-paper">Map library</NavLink></li>
              <li><NavLink to="/field-reports" className="hover:text-paper">Field reports</NavLink></li>
              <li><NavLink to="/training" className="hover:text-paper">Training</NavLink></li>
              <li><NavLink to="/resources" className="hover:text-paper">Resources</NavLink></li>
              <li><NavLink to="/about" className="hover:text-paper">About the project</NavLink></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="kicker text-muted-2">Contact</h3>
            <ul className="mt-5 flex flex-col gap-3 text-[0.95rem] text-muted">
              <li><NavLink to="/contact" className="hover:text-paper">Get in touch</NavLink></li>
              <li>
                <a href="mailto:hey.geographicalllens@protonmail.com" className="break-all hover:text-paper">
                  hey.geographicalllens@protonmail.com
                </a>
              </li>
            </ul>

            {activeSocials.length > 0 && (
              <>
                <h3 className="kicker mt-8 text-muted-2">Follow us</h3>
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  {activeSocials.map(({ key, label, icon }) => (
                    <a
                      key={key}
                      href={social[key]}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={label}
                      title={label}
                      className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-white p-1.5"
                    >
                      <img src={icon} alt="" width="24" height="24" loading="lazy" className="h-full w-full object-contain" />
                    </a>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {partners.length > 0 && (
          <div className="mt-14 border-t border-line pt-8">
            <h3 className="kicker text-muted-2">Our partners</h3>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              {partners.map((partner) => (
                <a
                  key={partner.id}
                  href={partner.link}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={partner.name}
                  title={partner.name}
                  className="flex h-16 w-36 items-center justify-center overflow-hidden rounded-lg bg-white p-3 opacity-90 hover:opacity-100"
                >
                  <img src={partner.logoUrl} alt="" loading="lazy" className="h-full w-full object-contain" />
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="mt-14 flex flex-col gap-3 border-t border-line pt-6 text-xs text-muted-2 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} {copy.footerCopyright || DEFAULT_FOOTER_COPYRIGHT}</span>
          <span className="flex items-center gap-5">
            <span className="kicker text-[0.65rem]">{copy.footerTagline || DEFAULT_FOOTER_TAGLINE}</span>
            <NavLink to="/admin/login" className="hover:text-paper">Admin</NavLink>
          </span>
        </div>
      </div>
    </footer>
  )
}
