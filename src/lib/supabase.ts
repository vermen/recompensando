import { createClient } from '@supabase/supabase-js'

const REMEMBER_KEY = 'recompensando:remember'

const isPersistent = () => localStorage.getItem(REMEMBER_KEY) !== 'false'

const activeStorage = () => (isPersistent() ? localStorage : sessionStorage)

const clearSupabaseKeys = (storage: Storage) => {
  Object.keys(storage)
    .filter((key) => key.startsWith('sb-'))
    .forEach((key) => storage.removeItem(key))
}

// Decide dónde vive la sesión: localStorage si «Recordarme» está marcado, sessionStorage si no
export function setRememberPreference(remember: boolean) {
  localStorage.setItem(REMEMBER_KEY, String(remember))
  clearSupabaseKeys(remember ? sessionStorage : localStorage)
}

const authStorage = {
  getItem: (key: string) => activeStorage().getItem(key),
  setItem: (key: string, value: string) => activeStorage().setItem(key, value),
  removeItem: (key: string) => {
    localStorage.removeItem(key)
    sessionStorage.removeItem(key)
  },
}

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storage: authStorage,
    },
  },
)
