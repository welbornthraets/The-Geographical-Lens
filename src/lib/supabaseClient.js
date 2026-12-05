import { createClient } from '@supabase/supabase-js'
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase'

// Kept in its own module so the ~150 KB Supabase SDK is only downloaded when
// something actually talks to the backend (see getSupabase in ./supabase).
export const supabase = SUPABASE_URL && SUPABASE_ANON_KEY ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null
