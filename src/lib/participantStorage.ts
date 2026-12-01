import type { Member } from '@/types/family'

const STORAGE_KEY = 'recompensando:participantes:v1'

type StoredParticipant = Omit<Member, 'points' | 'history'>

const legacyIds: Record<string, string> = {
  vermen: '00000000-0000-4000-8000-000000000001',
  diana: '00000000-0000-4000-8000-000000000002',
  samuel: '00000000-0000-4000-8000-000000000003',
  daniel: '00000000-0000-4000-8000-000000000004',
  marianita: '00000000-0000-4000-8000-000000000005',
  capi: '00000000-0000-4000-8000-000000000006',
  'primo-luis': '00000000-0000-4000-8000-000000000007',
  'amiga-ana': '00000000-0000-4000-8000-000000000008',
}

let memoryParticipants: Member[] = []

function isParticipant(value: unknown): value is StoredParticipant {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Partial<StoredParticipant>
  return typeof candidate.id === 'string' && typeof candidate.name === 'string'
}

function toStored(participant: Member): StoredParticipant {
  const {
    id,
    name,
    role,
    avatar,
    trait,
    type,
    birthDate,
    relationship,
    email,
    invitedBy,
  } = participant
  return { id, name, role, avatar, trait, type, birthDate, relationship, email, invitedBy }
}

function toMember(participant: StoredParticipant): Member {
  const { id, name, role, avatar, trait, type, birthDate, relationship, email, invitedBy } =
    participant
  return { id, name, role, avatar, trait, type, birthDate, relationship, email, invitedBy, points: 0 }
}

function normalize(participants: StoredParticipant[]): Member[] {
  const byId = new Map<string, Member>()
  for (const participant of participants) {
    const id = legacyIds[participant.id] ?? participant.id
    byId.set(id, { ...toMember(participant), id })
  }
  return [...byId.values()]
}

export function loadParticipants(): Member[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw === null) return memoryParticipants
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed) || !parsed.every(isParticipant)) return memoryParticipants
    memoryParticipants = normalize(parsed)
  } catch {
    // Sin almacenamiento disponible: se mantiene el estado en memoria.
  }
  return memoryParticipants
}

export function saveParticipants(participants: Member[]): void {
  memoryParticipants = normalize(participants)
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(memoryParticipants.map(toStored)),
    )
  } catch {
    // Sin almacenamiento disponible: los datos viven solo en memoria.
  }
}
