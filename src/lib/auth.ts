import type { Session } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { supabase } from './supabase'

/**
 * Real admin authentication through Supabase Auth (email + password).
 * The session is persisted and refreshed automatically by the Supabase client.
 * Authorisation is enforced server-side by the Row Level Security policies in supabase/schema.sql.
 */
export function useAdminSession(): { loading: boolean; session: Session | null } {
  const [state, setState] = useState<{ loading: boolean; session: Session | null }>({ loading: supabase !== null, session: null })
  useEffect(() => {
    if (!supabase) return
    let live = true
    supabase.auth.getSession().then(({ data }) => live && setState({ loading: false, session: data.session }))
    const { data } = supabase.auth.onAuthStateChange((_event, session) => live && setState({ loading: false, session }))
    return () => {
      live = false
      data.subscription.unsubscribe()
    }
  }, [])
  return state
}

export type SignInResult = { ok: true } | { ok: false; invalid: boolean; message: string }

export async function signIn(email: string, password: string): Promise<SignInResult> {
  if (!supabase) return { ok: false, invalid: false, message: 'Supabase is not configured' }
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
  if (!error) return { ok: true }
  return { ok: false, invalid: error.status === 400 || /invalid login/i.test(error.message), message: error.message }
}

export async function signOut(): Promise<void> {
  await supabase?.auth.signOut()
}

export type PasswordChange = 'ok' | 'short' | 'mismatch' | { error: string }

export async function changePassword(next: string, confirm: string): Promise<PasswordChange> {
  if (!supabase) return { error: 'Supabase is not configured' }
  if (next.length < 8) return 'short'
  if (next !== confirm) return 'mismatch'
  const { error } = await supabase.auth.updateUser({ password: next })
  return error ? { error: error.message } : 'ok'
}
