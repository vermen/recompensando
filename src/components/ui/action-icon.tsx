import {
  BedDouble,
  BookOpen,
  Brush,
  CalendarDays,
  Gamepad2,
  Heart,
  Paintbrush,
  Sparkles,
  Sprout,
  Trash2,
  Utensils,
  Users,
  WashingMachine,
  type LucideIcon,
} from 'lucide-react'

const icons: Record<string, LucideIcon> = {
  BedDouble,
  BookOpen,
  Brush,
  CalendarDays,
  Gamepad2,
  Heart,
  Paintbrush,
  Sprout,
  Trash2,
  Utensils,
  Users,
  WashingMachine,
}

// El spec exige exponer aquí el catálogo de iconos permitidos.
// eslint-disable-next-line react-refresh/only-export-components
export const goodActionIconNames = Object.keys(icons)

export function ActionIcon({ name, className }: { name: string; className?: string }) {
  const Icon = icons[name] ?? Sparkles
  return <Icon className={className} aria-hidden="true" />
}
