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

export const goodActionIconNames = Object.keys(icons)

export function ActionIcon({ name, className }: { name: string; className?: string }) {
  const Icon = icons[name] ?? Sparkles
  return <Icon className={className} aria-hidden="true" />
}
