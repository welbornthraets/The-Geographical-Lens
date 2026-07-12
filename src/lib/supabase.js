import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && anonKey)

export const supabase = isSupabaseConfigured ? createClient(url, anonKey) : null

export const ATTACHMENTS_BUCKET = 'attachments'

// Only this email is allowed to sign in and manage content. Enforced here for
// UX (no point sending a magic link to anyone else) and again, authoritatively,
// by the Postgres row-level security policies in supabase/schema.sql.
export const ADMIN_EMAIL = 'welborn@thraets.org'

export function isAllowedAdminEmail(email) {
  return typeof email === 'string' && email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase()
}
