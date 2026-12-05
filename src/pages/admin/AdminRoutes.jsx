import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from '../../lib/AuthContext'
import RequireAuth from '../../components/RequireAuth'
import AdminLogin from './Login'
import AdminDashboard from './Dashboard'

export default function AdminRoutes() {
  return (
    <AuthProvider>
      {/* Admin keeps the Fraunces + Inter pairing (see .font-classic in index.css) */}
      <div className="font-classic">
        <Routes>
          <Route path="login" element={<AdminLogin />} />
          <Route
            index
            element={
              <RequireAuth>
                <AdminDashboard />
              </RequireAuth>
            }
          />
        </Routes>
      </div>
    </AuthProvider>
  )
}
