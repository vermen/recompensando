import { Home, Sparkles, UserCog, Users, type LucideIcon } from 'lucide-react'

export type NavItem = {
  label: string
  to: string
  icon: LucideIcon
  adminOnly: boolean
}

export const navItems: NavItem[] = [
  { label: 'Inicio', to: '/', icon: Home, adminOnly: false },
  { label: 'Buenas acciones', to: '/buenas-acciones', icon: Sparkles, adminOnly: true },
  { label: 'Participantes', to: '/participantes', icon: Users, adminOnly: true },
  { label: 'Usuarios', to: '/usuarios', icon: UserCog, adminOnly: true },
]
