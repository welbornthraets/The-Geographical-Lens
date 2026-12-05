import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { EnvelopeSimple, CheckCircle, Warning, ShieldWarning } from '@phosphor-icons/react'
import { isSupabaseConfigured, isAllowedAdminEmail } from '../../lib/supabase'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../lib/AuthContext'
import Section, { Eyebrow } from '../../components/Section'
import Reveal from '../../components/Reveal'
import LensMark from '../../components/LensMark'

export default function AdminLogin() {
  const { user, loading } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  if (!isSupabaseConfigured) {
    return (
      <Section className="flex min-h-[70vh] flex-col items-center justify-center py-28 text-center">
        <Warning size={40} className="text-earth" />
        <h1 className="mt-4 font-display text-2xl text-paper">Backend not configured</h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
          Admin login needs a Supabase project. Run <code className="coordinate text-scan">supabase/schema.sql</code> in
          your Supabase project's SQL editor, then set <code className="coordinate text-scan">VITE_SUPABASE_URL</code>{' '}
          and <code className="coordinate text-scan">VITE_SUPABASE_ANON_KEY</code> in a <code className="coordinate text-scan">.env</code> file.
        </p>
      </Section>
    )
  }

  if (!loading && user && isAllowedAdminEmail(user.email)) {
    return <Navigate to="/admin" replace />
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Enter a valid email address.')
      return
    }
    if (!isAllowedAdminEmail(email)) {
      setError('This email is not authorized for admin access.')
      return
    }
    setStatus('sending')
    const { error: authError } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/admin` },
    })
    if (authError) {
      setError(authError.message)
      setStatus('idle')
      return
    }
    setStatus('sent')
  }

  return (
    <Section className="flex min-h-[70vh] flex-col items-center justify-center py-28">
      <Reveal className="w-full max-w-sm text-center">
        <div className="flex justify-center">
          <LensMark size={40} />
        </div>
        <div className="mt-4">
          <Eyebrow>ADMIN ACCESS</Eyebrow>
        </div>
        <h1 className="mt-2 font-display text-2xl text-paper">Sign in to manage content</h1>

        {location.state?.unauthorized && status !== 'sent' && (
          <div className="mt-6 flex items-start gap-2 rounded-xl border border-earth/40 bg-earth/5 p-4 text-left">
            <ShieldWarning size={18} className="mt-0.5 shrink-0 text-earth" />
            <p className="text-xs leading-relaxed text-muted">
              That account isn't authorized for admin access. You've been signed out.
            </p>
          </div>
        )}

        {status === 'sent' ? (
          <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-scan/40 bg-scan/5 p-6">
            <CheckCircle size={28} weight="fill" className="text-scan" />
            <p className="text-sm text-muted">
              Check <span className="text-paper">{email}</span> for a sign-in link.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3 text-left">
            <label htmlFor="admin-email" className="text-sm text-paper">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-paper outline-none focus:border-scan"
              placeholder="you@example.com"
            />
            {error && <p className="text-xs text-earth">{error}</p>}
            <button
              type="submit"
              disabled={status === 'sending'}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-scan px-6 py-3 text-sm font-medium text-abyss transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status === 'sending' ? 'Sending…' : 'Send magic link'}
              {status !== 'sending' && <EnvelopeSimple size={16} weight="bold" />}
            </button>
          </form>
        )}
      </Reveal>
    </Section>
  )
}
