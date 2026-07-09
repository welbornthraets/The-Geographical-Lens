import { Suspense, lazy } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import NavBar from './components/NavBar'
import Footer from './components/Footer'
import PageTransition from './components/PageTransition'
import LensMark from './components/LensMark'
import RequireAuth from './components/RequireAuth'

const Home = lazy(() => import('./pages/Home'))
const Publications = lazy(() => import('./pages/Publications'))
const Findings = lazy(() => import('./pages/Findings'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const NotFound = lazy(() => import('./pages/NotFound'))
const AdminLogin = lazy(() => import('./pages/admin/Login'))
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'))

function RouteLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <LensMark size={40} animated />
    </div>
  )
}

export default function App() {
  const location = useLocation()

  return (
    <div className="flex min-h-dvh flex-col bg-abyss">
      <NavBar />
      <div className="flex-1 pt-[64px]">
        <Suspense fallback={<RouteLoader />}>
          <AnimatePresence mode="sync" initial={false}>
            <PageTransition key={location.pathname}>
              <Routes location={location}>
                <Route path="/" element={<Home />} />
                <Route path="/publications" element={<Publications />} />
                <Route path="/findings" element={<Findings />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route
                  path="/admin"
                  element={
                    <RequireAuth>
                      <AdminDashboard />
                    </RequireAuth>
                  }
                />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </PageTransition>
          </AnimatePresence>
        </Suspense>
      </div>
      <Footer />
    </div>
  )
}
