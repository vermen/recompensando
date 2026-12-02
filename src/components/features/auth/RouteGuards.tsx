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
  const [role, setRole] = useState<UserRole | null | undefined>(undefined)

  useEffect(() => {
    if (!userId) {
      setRole(null)
      return
    }

    let active = true
    fetchCurrentUserRole()
      .then((next) => {
        if (active) setRole(next)
      })
      .catch(() => {
        if (active) setRole(null)
      })

    return () => {
      active = false
    }
  }, [userId])

  if (role === undefined) return null
  if (role !== 'admin') return <Navigate to="/" replace />

  return <>{children}</>
}
