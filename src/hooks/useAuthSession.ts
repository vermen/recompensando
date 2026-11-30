import { createContext, useContext } from 'react'
import type { Session, User } from '@supabase/supabase-js'

export type AuthSessionState = {
  session: Session | null
  user: User | null
  loading: boolean
  signOut: () => Promise<void>
}

export const AuthSessionContext = createContext<AuthSessionState | null>(null)

export function useAuthSession() {
  const context = useContext(AuthSessionContext)
  if (context === null) {
    throw new Error('useAuthSession debe usarse dentro de AuthSessionProvider')
  }
  return context
}
