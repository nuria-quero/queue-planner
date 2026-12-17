// The current Supabase session, as a reactive value.
import type { Session } from '@supabase/supabase-js'
import { supabase, supabaseConfigured } from '../lib/supabase'
import { createBox } from '../data/store'
import { clearAll, loadAll } from '../data/tables'

/** undefined = still checking; null = signed out. */
export const session = createBox<Session | null | undefined>(supabaseConfigured ? undefined : null)

let loadedFor: string | null = null

function onSession(next: Session | null) {
  session.set(next)
  const uid = next?.user.id ?? null
  if (uid && uid !== loadedFor) {
    loadedFor = uid
    void loadAll()
  } else if (!uid && loadedFor) {
    loadedFor = null
    clearAll()
  }
}

if (supabaseConfigured) {
  // Fires once on start (restoring a saved session or reading the magic-link redirect),
  // then on every sign-in / sign-out / token refresh.
  supabase.auth.onAuthStateChange((_event, s) => {
    // Supabase advises not to await inside this callback.
    setTimeout(() => onSession(s), 0)
  })
}

export async function sendMagicLink(email: string) {
  return supabase.auth.signInWithOtp({
    email: email.trim(),
    options: {
      // Never create an account from the login form: only an existing user can sign in.
      shouldCreateUser: false,
      emailRedirectTo: window.location.origin,
    },
  })
}

export async function signOut() {
  await supabase.auth.signOut()
}
