import { ClipboardCheck, Home, Sparkles, UserCog, type LucideIcon } from 'lucide-react'

export type NavItem = {
  label: string
  to: string
  icon: LucideIcon
  adminOnly: boolean
}

export const navItems: NavItem[] = [
  { label: 'Inicio', to: '/', icon: Home, adminOnly: false },
  { label: 'Buenas acciones', to: '/buenas-acciones', icon: Sparkles, adminOnly: true },
  { label: 'Solicitudes', to: '/solicitudes', icon: ClipboardCheck, adminOnly: true },
  { label: 'Usuarios', to: '/usuarios', icon: UserCog, adminOnly: true },
]
