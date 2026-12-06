import { Suspense, lazy, useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import NavBar from './components/NavBar'
import Footer from './components/Footer'
import LensMark from './components/LensMark'
import { trackPageView, initLinkTracking } from './lib/analytics'

// Each page is its own download. Once the first page is shown and the
// browser is idle, the main pages are fetched in the background so the next
// click opens instantly (skipped when the reader asks to save data).
const PAGES = {
  home: () => import('./pages/Home'),
  publications: () => import('./pages/Publications'),
  fieldReports: () => import('./pages/FieldReports'),
  about: () => import('./pages/About'),
  training: () => import('./pages/Training'),
  resources: () => import('./pages/ResourceHub'),
  maps: () => import('./pages/Maps'),
  findings: () => import('./pages/Findings'),
  contact: () => import('./pages/Contact'),
  data: () => import('./pages/DataVisualizations'),
  publicationDetail: () => import('./pages/PublicationDetail'),
  fieldReportDetail: () => import('./pages/FieldReportDetail'),
}

function prefetchPages() {
  if (navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType || '')) return
  const queue = Object.values(PAGES)
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 200))
  const next = () => {
    const load = queue.shift()
    if (!load) return
    load().catch(() => {})
    idle(next)
  }
  idle(next)
}

const Home = lazy(() => import('./pages/Home'))
const Publications = lazy(() => import('./pages/Publications'))
const PublicationDetail = lazy(() => import('./pages/PublicationDetail'))
const Findings = lazy(() => import('./pages/Findings'))
const Maps = lazy(() => import('./pages/Maps'))
const FieldReports = lazy(() => import('./pages/FieldReports'))
const FieldReportDetail = lazy(() => import('./pages/FieldReportDetail'))
const ResourceHub = lazy(() => import('./pages/ResourceHub'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const Training = lazy(() => import('./pages/Training'))
const NotFound = lazy(() => import('./pages/NotFound'))
const DataVisualizations = lazy(() => import('./pages/DataVisualizations'))
const DataVisualizationDetail = lazy(() => import('./pages/DataVisualizationDetail'))
// Admin is a separate bundle (auth, editor, charts) that public visitors never download.
const AdminRoutes = lazy(() => import('./pages/admin/AdminRoutes'))

function RouteLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <LensMark size={40} />
    </div>
  )
}

// New page: start at the top, or at the #section named in the link. Pages
// load lazily, so wait briefly for the target element to appear.
function ScrollManager({ pathname, hash }) {
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return
    }
    let tries = 0
    let frame
    const seek = () => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (el) el.scrollIntoView()
      else if (tries++ < 120) frame = requestAnimationFrame(seek)
    }
    seek()
    return () => cancelAnimationFrame(frame)
  }, [pathname, hash])
  return null
}

export default function App() {
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')

  useEffect(() => {
    initLinkTracking()
    if (isAdmin) return undefined
    const start = () => setTimeout(prefetchPages, 1500)
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => window.removeEventListener('load', start)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (isAdmin) return
    trackPageView(location.pathname)
  }, [location.pathname, isAdmin])

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-sm focus:bg-paper focus:px-4 focus:py-2 focus:text-sm focus:text-abyss"
      >
        Skip to content
      </a>
      <ScrollManager pathname={location.pathname} hash={location.hash} />
      <NavBar />
      <div id="main" className="flex-1 pt-16 lg:pt-28">
        <Suspense fallback={<RouteLoader />}>
          <main>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/publications" element={<Publications />} />
              <Route path="/publications/:slug" element={<PublicationDetail />} />
              <Route path="/findings" element={<Findings />} />
              <Route path="/maps" element={<Maps />} />
              <Route path="/field-reports" element={<FieldReports />} />
              <Route path="/field-reports/:slug" element={<FieldReportDetail />} />
              <Route path="/data" element={<DataVisualizations />} />
              <Route path="/data/:slug" element={<DataVisualizationDetail />} />
              <Route path="/resources" element={<ResourceHub />} />
              <Route path="/training" element={<Training />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/admin/*" element={<AdminRoutes />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </Suspense>
      </div>
      <Footer />
    </div>
  )
}
