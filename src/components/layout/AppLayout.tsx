import { useEffect, useState } from 'react'
import { Menu } from 'lucide-react'
import { Outlet } from 'react-router'
import { Button } from '@/components/ui/button'
import { fetchCurrentUserRole } from '@/lib/userRoleRepository'
import type { UserRole } from '@/lib/userRoleRepository'

export function AppLayout() {
  const [role, setRole] = useState<UserRole | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    // El rol se consulta una sola vez al montar el layout.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchCurrentUserRole().then(setRole)
  }, [])

  return (
    <div className="min-h-screen bg-ink text-cream lg:pl-72">
      <aside aria-hidden="true" data-role={role ?? 'loading'} className="hidden lg:block" />

      <div className="flex items-center gap-3 border-b border-line bg-ink px-4 py-3 lg:hidden">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Abrir menú"
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen(true)}
        >
          <Menu className="size-6 text-gold" />
        </Button>
        <span className="text-lg font-extrabold text-white">Recompensando</span>
      </div>

      <Outlet />
    </div>
  )
}
