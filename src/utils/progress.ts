import type { Member } from '../data/members.ts'

export const GOAL = 100

export function progressFor(member: Member | null): number {
  return Math.min(member?.points ?? 0, GOAL)
}

export function statusFor(member: Member | null): string {
  if (!member) return 'Aún no hay acciones registradas'
  return member.points >= GOAL
    ? 'Recompensa disponible'
    : `Faltan ${GOAL - member.points} puntos`
}
