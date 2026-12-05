import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { CaretDown, EnvelopeSimple, List, MapPin, X } from '@phosphor-icons/react'
import LensMark from './LensMark'
import NavSearch from './NavSearch'
import SocialLinks from './SocialLinks'
import { useScrolled } from '../hooks/useScrollProgress'
import { CONTACT_EMAIL, LOCATION } from '../data/site'

const RESEARCH_LINKS = [
  { to: '/publications', label: 'Publications', note: 'Summaries of peer-reviewed studies' },
  { to: '/findings', label: 'Findings', note: 'Key results, mapped across Africa' },
  { to: '/field-reports', label: 'Field reports', note: 'Notes and stories from the ground' },
  { to: '/maps', label: 'Map library', note: 'Web maps, map sheets and imagery' },
  { to: '/data', label: 'Data visualisations', note: 'Interactive charts and maps to explore' },
]

const LINKS = [
  { to: '/about', label: 'About us' },
  { to: '/research', label: 'Research', children: RESEARCH_LINKS },
  { to: '/training', label: 'Training' },
  { to: '/resources', label: 'Resources' },
]

function linkClass({ isActive }) {
  return `flex h-full items-center gap-1 border-b-[3px] px-1 text-[0.97rem] font-medium ${
    isActive ? 'border-leaf text-white' : 'border-transparent text-white/85 hover:text-white'
  }`
}

function Dropdown({ item, pathname }) {
  const active = item.children.some((c) => pathname.startsWith(c.to))
  return (
    <div className="group relative flex h-full items-center">
      <button
        type="button"
        aria-haspopup="true"
        className={`flex h-full items-center gap-1 border-b-[3px] px-1 text-[0.97rem] font-medium ${
          active ? 'border-leaf text-white' : 'border-transparent text-white/85 hover:text-white'
        }`}
      >
        {item.label}
        <CaretDown size={14} weight="bold" />
      </button>
      <div className="invisible absolute left-1/2 top-full z-50 w-80 -translate-x-1/2 pt-0 opacity-0 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
        <ul className="theme-light overflow-hidden rounded-b-md border-t-[3px] border-leaf bg-white py-2 shadow-[0_18px_40px_rgba(6,39,95,0.22)]">
          {item.children.map((c) => (
            <li key={c.to}>
              <NavLink to={c.to} className="block px-5 py-3 hover:bg-surface-2">
                <span className="block font-semibold text-paper">{c.label}</span>
                <span className="block text-sm text-muted-2">{c.note}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default function NavBar() {
  const [open, setOpen] = useState(false)
  const scrolled = useScrolled()
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className={`theme-dark fixed inset-x-0 top-0 z-50 ${scrolled ? 'shadow-[0_6px_24px_rgba(6,39,95,0.28)]' : ''}`}>
      {/* Utility bar */}
      <div className="hidden h-10 border-b border-white/15 bg-brand-deep lg:block">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-8 text-sm text-white/85">
          <div className="flex items-center gap-7">
            <span className="inline-flex items-center gap-2">
              <MapPin size={16} weight="fill" className="text-leaf" />
              {LOCATION}
            </span>
            <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex items-center gap-2 hover:text-white">
              <EnvelopeSimple size={16} weight="fill" className="text-leaf" />
              {CONTACT_EMAIL}
            </a>
          </div>
          <div className="flex items-center gap-5">
            <span className="font-medium text-white/85">A youth led geospatial association</span>
            <SocialLinks size="sm" />
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div className="h-16 bg-brand lg:h-[72px]">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
          <NavLink to="/" className="flex shrink-0 items-center gap-3" aria-label="The Geographical Lens, home page">
            <LensMark size={42} />
            <span className="leading-tight">
              <span className="block font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                The Geographical Lens
              </span>
              <span className="hidden text-xs font-medium tracking-wide text-white/75 sm:block">
                Youth led geospatial association
              </span>
            </span>
          </NavLink>

          <nav aria-label="Main" className="hidden h-full items-stretch gap-7 lg:flex">
            <NavLink to="/" end className={linkClass}>
              Home
            </NavLink>
            {LINKS.map((item) =>
              item.children ? (
                <Dropdown key={item.label} item={item} pathname={pathname} />
              ) : (
                <NavLink key={item.to} to={item.to} className={linkClass}>
                  {item.label}
                </NavLink>
              ),
            )}
          </nav>

          <div className="flex items-center gap-1">
            <NavSearch />
            <NavLink
              to="/contact"
              className="ml-2 hidden rounded-full bg-leaf px-5 py-2.5 text-sm font-semibold text-white hover:bg-leaf-dim sm:inline-flex"
            >
              Contact us
            </NavLink>
            <button
              type="button"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((v) => !v)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-white lg:hidden"
            >
              {open ? <X size={24} /> : <List size={24} />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Main"
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-white/15 bg-brand lg:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col px-5 py-3 sm:px-8">
            {[
              { to: '/', label: 'Home' },
              { to: '/about', label: 'About us' },
              ...RESEARCH_LINKS,
              { to: '/training', label: 'Training' },
              { to: '/resources', label: 'Resources' },
              { to: '/contact', label: 'Contact us' },
            ].map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `border-b border-white/15 py-3.5 text-lg font-medium last:border-0 ${isActive ? 'text-leaf' : 'text-white'}`
                }
              >
                {label}
              </NavLink>
            ))}
            <div className="py-4">
              <SocialLinks />
            </div>
          </div>
        </nav>
      )}
    </header>
  )
}
