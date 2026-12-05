import { useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { getSupabase, isSupabaseConfigured, isAllowedAdminEmail } from '../lib/supabase'
import LensMark from './LensMark'

export default function RequireAuth({ children }) {
  const { user, loading } = useAuth()
  const unauthorized = Boolean(user) && !isAllowedAdminEmail(user.email)

  useEffect(() => {
    if (unauthorized) {
      getSupabase().then((supabase) => supabase.auth.signOut())
    }
  }, [unauthorized])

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

  if (!user || unauthorized) {
    return <Navigate to="/admin/login" replace state={{ unauthorized }} />
  }

  return children
}
