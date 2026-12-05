import { Suspense, lazy, useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import NavBar from './components/NavBar'
import Footer from './components/Footer'
import PageTransition from './components/PageTransition'
import LensMark from './components/LensMark'
import { trackPageView, initLinkTracking } from './lib/analytics'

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
const NotFound = lazy(() => import('./pages/NotFound'))
// Admin is a separate bundle (auth, editor, charts) that public visitors never download.
const AdminRoutes = lazy(() => import('./pages/admin/AdminRoutes'))

function RouteLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <LensMark size={40} animated />
    </div>
  )
}

function ScrollToTop({ pathname }) {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')
  // The home page opens on a full-bleed photo, so the nav sits on top of it.
  const overlayNav = location.pathname === '/'

  useEffect(() => {
    initLinkTracking()
  }, [])

  useEffect(() => {
    if (isAdmin) return
    trackPageView(location.pathname)
  }, [location.pathname, isAdmin])

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-paper focus:px-4 focus:py-2 focus:text-sm focus:text-abyss"
      >
        Skip to content
      </a>
      <ScrollToTop pathname={location.pathname} />
      <NavBar overlay={overlayNav} />
      <div id="main" className={`flex-1 ${overlayNav ? '' : 'pt-16'}`}>
        <Suspense fallback={<RouteLoader />}>
          <PageTransition key={location.pathname}>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/publications" element={<Publications />} />
              <Route path="/publications/:slug" element={<PublicationDetail />} />
              <Route path="/findings" element={<Findings />} />
              <Route path="/maps" element={<Maps />} />
              <Route path="/field-reports" element={<FieldReports />} />
              <Route path="/field-reports/:slug" element={<FieldReportDetail />} />
              <Route path="/resources" element={<ResourceHub />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/admin/*" element={<AdminRoutes />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </PageTransition>
        </Suspense>
      </div>
      <Footer />
    </div>
  )
}
