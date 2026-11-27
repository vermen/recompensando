import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const pointsFormatter = new Intl.NumberFormat('es-ES', { useGrouping: 'always' })

export function formatPoints(points: number) {
  return pointsFormatter.format(points)
}
