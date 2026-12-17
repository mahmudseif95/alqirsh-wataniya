import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const key = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

function make(): SupabaseClient | null {
  if (!url || !key || !/^https?:\/\//.test(url)) return null
  try {
    return createClient(url, key)
  } catch {
    return null
  }
}

/** null when the env vars are missing: callers fall back to the local seed data. */
export const supabase = make()
export const supabaseEnabled = supabase !== null
export const BUCKET = 'project-media'
