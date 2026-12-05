import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { List, X } from '@phosphor-icons/react'
import LensMark from './LensMark'
import NavSearch from './NavSearch'
import { useScrolled } from '../hooks/useScrollProgress'

const LINKS = [
  { to: '/publications', label: 'Publications' },
  { to: '/findings', label: 'Findings' },
  { to: '/maps', label: 'Maps' },
  { to: '/field-reports', label: 'Field Reports' },
  { to: '/resources', label: 'Resources' },
  { to: '/about', label: 'About' },
]

export default function NavBar({ overlay = false }) {
  const [open, setOpen] = useState(false)
  const scrolled = useScrolled()
  const { pathname } = useLocation()
  // Over the home photo the bar is transparent with white text until scrolled.
  const transparent = overlay && !scrolled && !open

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
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,box-shadow] duration-300 ${
        transparent
          ? 'theme-dark border-b border-transparent bg-transparent'
          : 'border-b border-line bg-abyss/90 backdrop-blur-md'
      } ${scrolled && !transparent ? 'shadow-[0_1px_12px_rgba(23,20,15,0.06)]' : ''}`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
        <NavLink to="/" className="flex shrink-0 items-center gap-2.5" aria-label="The Geographical Lens — home">
          <LensMark size={30} />
          <span className="font-display text-lg font-medium leading-none tracking-tight text-paper sm:text-xl">
            The Geographical Lens
          </span>
        </NavLink>

        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `relative py-2 text-[0.94rem] font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-[2px] after:origin-left after:bg-scan after:transition-transform after:duration-300 ${
                  isActive ? 'text-paper after:scale-x-100' : 'text-muted hover:text-paper after:scale-x-0'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <NavSearch />
          <NavLink
            to="/contact"
            className={`ml-2 hidden rounded-full px-4 py-2 text-sm font-semibold transition-colors sm:inline-flex ${
              transparent ? 'bg-white text-[#17140f] hover:bg-[#e9c46a]' : 'bg-paper text-abyss hover:bg-scan'
            }`}
          >
            Contact
          </NavLink>
          <button
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-paper lg:hidden"
          >
            {open ? <X size={22} /> : <List size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="fade-in border-t border-line bg-abyss lg:hidden">
          <div className="mx-auto flex max-w-6xl flex-col px-5 py-3 sm:px-8">
            {[{ to: '/', label: 'Home' }, ...LINKS, { to: '/contact', label: 'Contact' }].map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `border-b border-line py-3.5 font-display text-xl last:border-0 ${isActive ? 'text-scan' : 'text-paper'}`
                }
              >
                {label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}
