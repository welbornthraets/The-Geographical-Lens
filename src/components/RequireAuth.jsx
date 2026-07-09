import { Navigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { isSupabaseConfigured } from '../lib/supabase'
import LensMark from './LensMark'

export default function RequireAuth({ children }) {
  const { user, loading } = useAuth()

  if (!isSupabaseConfigured) {
    return <Navigate to="/admin/login" replace />
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LensMark size={40} animated />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />
  }

  return children
}
