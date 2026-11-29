import type { Member } from '@/types/family'

const STORAGE_KEY = 'recompensando:participantes:v1'

let memoryParticipants: Member[] = []

function isParticipant(value: unknown): value is Member {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Partial<Member>
  return typeof candidate.id === 'string' && typeof candidate.name === 'string'
}

export function loadParticipants(): Member[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw === null) return memoryParticipants
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed) || !parsed.every(isParticipant)) return memoryParticipants
    memoryParticipants = parsed
  } catch {
    // Sin almacenamiento disponible: se mantiene el estado en memoria.
  }
  return memoryParticipants
}

export function saveParticipants(participants: Member[]): void {
  memoryParticipants = participants
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(participants))
  } catch {
    // Sin almacenamiento disponible: los datos viven solo en memoria.
  }
}
