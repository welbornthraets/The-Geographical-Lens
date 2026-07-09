import { NavLink } from 'react-router-dom'
import LensMark from './LensMark'

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <LensMark size={30} />
              <span className="font-display text-lg text-paper">The Geographical Lens</span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              Translating satellite imagery and remote sensing science into stories the public
              can read — tracking how Africa's land, water, and cities are changing.
            </p>
            <p className="coordinate mt-6 text-xs text-muted-2">
              LAT 8.7832° N · LON 34.5085° E — GEOGRAPHIC CENTRE OF AFRICA
            </p>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-widest text-scan">Explore</h3>
            <ul className="mt-4 flex flex-col gap-3 text-sm text-muted">
              <li><NavLink to="/publications" className="hover:text-paper">Publications</NavLink></li>
              <li><NavLink to="/findings" className="hover:text-paper">Findings</NavLink></li>
              <li><NavLink to="/about" className="hover:text-paper">About the project</NavLink></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-widest text-scan">Contact</h3>
            <ul className="mt-4 flex flex-col gap-3 text-sm text-muted">
              <li><NavLink to="/contact" className="hover:text-paper">Get in touch</NavLink></li>
              <li>
                <a href="mailto:hello@geographicallens.africa" className="hover:text-paper">
                  hello@geographicallens.africa
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-line pt-6 text-xs text-muted-2 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} The Geographical Lens. Independent research digest, not a data provider.</span>
          <span className="flex items-center gap-4">
            <span className="coordinate">BUILT FOR PUBLIC UNDERSTANDING OF AFRICAN EARTH OBSERVATION</span>
            <NavLink to="/admin/login" className="hover:text-paper">Admin</NavLink>
          </span>
        </div>
      </div>
    </footer>
  )
}
