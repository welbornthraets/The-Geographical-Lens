export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)

// Lazily loads the Supabase client. Public pages render their content first
// and only then pull in the SDK, keeping it off the critical rendering path.
let clientPromise
export function getSupabase() {
  if (!clientPromise) clientPromise = import('./supabaseClient').then((m) => m.supabase)
  return clientPromise
}

export const ATTACHMENTS_BUCKET = 'attachments'

// Only this email is allowed to sign in and manage content. Enforced here for
// UX (no point sending a magic link to anyone else) and again, authoritatively,
// by the Postgres row-level security policies in supabase/schema.sql.
export const ADMIN_EMAIL = 'welborn@thraets.org'

export function isAllowedAdminEmail(email) {
  return typeof email === 'string' && email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase()
}
