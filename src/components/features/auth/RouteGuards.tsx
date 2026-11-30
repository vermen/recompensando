import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useAuthSession } from '@/hooks/useAuthSession.tsx'

export function RequireSession({ children }: { children: ReactNode }) {
  const { session, loading } = useAuthSession()

  if (loading) return null
  if (!session) return <Navigate to="/login" replace />

  return <>{children}</>
}

export function RedirectIfAuthenticated({ children }: { children: ReactNode }) {
  const { session, loading } = useAuthSession()

  if (loading) return null
  if (session) return <Navigate to="/" replace />

  return <>{children}</>
}
