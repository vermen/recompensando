import { LogOut, X } from 'lucide-react'
import { NavLink, useLocation } from 'react-router'
import { Button } from '@/components/ui/button'
import { navItems } from '@/components/layout/nav-items.ts'
import { useAuthSession } from '@/hooks/useAuthSession.ts'
import type { UserRole } from '@/lib/userRoleRepository'
import { cn } from '@/lib/utils'

export type SidebarProps = {
  role: UserRole | null
  open: boolean
  onClose: () => void
}

export function Sidebar({ role, open, onClose }: SidebarProps) {
  const { user, signOut } = useAuthSession()
  const { pathname } = useLocation()
  const items = navItems.filter((item) => !item.adminOnly || role === 'admin')

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-line bg-panel transition-transform duration-200 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <span className="text-xl font-extrabold text-white">
            <span className="text-gold">Recompensando</span>
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Cerrar menú"
            onClick={onClose}
            className="lg:hidden"
          >
            <X className="size-5 text-gold" />
          </Button>
        </div>

        <nav aria-label="Navegación principal" className="flex-1 space-y-1 px-3 py-6">
          {items.map(({ to, label, icon: Icon }) => {
            const active = pathname === to
            return (
              <NavLink
                key={to}
                to={to}
                onClick={onClose}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition-colors',
                  active
                    ? 'bg-gold-soft text-gold'
                    : 'text-muted hover:bg-panel-raised hover:text-white',
                )}
              >
                <Icon className="size-5 shrink-0" />
                {label}
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-line px-6 py-5">
          <span className="block truncate text-xs font-semibold text-muted" title={user?.email ?? ''}>
            {user?.email ?? 'Invitado'}
          </span>
          <Button
            variant="ghost"
            onClick={signOut}
            className="mt-2 flex h-auto items-center gap-2 p-0 text-sm font-bold text-gold hover:text-white"
          >
            <LogOut className="size-4" />
            Cerrar sesión
          </Button>
        </div>
      </aside>
    </>
  )
}
