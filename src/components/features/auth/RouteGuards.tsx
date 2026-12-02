import { useEffect, useState, type ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useAuthSession } from '@/hooks/useAuthSession.ts'
import { fetchCurrentUserRole, type UserRole } from '@/lib/userRoleRepository.ts'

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

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { session } = useAuthSession()
  const userId = session?.user.id
  const [resolved, setResolved] = useState<{ userId: string; role: UserRole | null } | null>(null)

  useEffect(() => {
    if (!userId) return

    let active = true
    fetchCurrentUserRole()
      .then((role) => {
        if (active) setResolved({ userId, role })
      })
      .catch(() => {
        if (active) setResolved({ userId, role: null })
      })

    return () => {
      active = false
    }
  }, [userId])

  if (!userId) return <Navigate to="/" replace />
  if (!resolved || resolved.userId !== userId) return null
  if (resolved.role !== 'admin') return <Navigate to="/" replace />

  return <>{children}</>
}
