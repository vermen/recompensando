import { useCallback, useEffect, useState } from 'react'
import { members as defaultMembers } from '../data/members.ts'
import type { Member } from '../data/members.ts'

export type FamilyStore = {
  members: Member[]
  selectedMemberId: string | null
}

const STORAGE_KEY = 'familia-ayala:v1'

let memoryStore: FamilyStore | null = null

function isMember(value: unknown): value is Member {
  if (typeof value !== 'object' || value === null) return false
  const member = value as Record<string, unknown>
  return (
    typeof member.id === 'string' &&
    typeof member.name === 'string' &&
    typeof member.initials === 'string' &&
    typeof member.points === 'number' &&
    Number.isFinite(member.points)
  )
}

function parseStore(value: unknown): FamilyStore | null {
  if (typeof value !== 'object' || value === null) return null
  const store = value as Record<string, unknown>
  if (!Array.isArray(store.members) || !store.members.every(isMember)) return null

  const members = store.members
  const selectedId = store.selectedMemberId
  const selectedMemberId =
    typeof selectedId === 'string' && members.some((member) => member.id === selectedId)
      ? selectedId
      : null

  return { members, selectedMemberId }
}

function defaultStore(): FamilyStore {
  return { members: defaultMembers, selectedMemberId: null }
}

function readStore(): FamilyStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw !== null) {
      const parsed = parseStore(JSON.parse(raw))
      if (parsed) return parsed
    }
  } catch {
    // localStorage no disponible o datos corruptos: se usa el store en memoria
  }
  return memoryStore ?? defaultStore()
}

function writeStore(store: FamilyStore): void {
  memoryStore = store
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
  } catch {
    // Sin persistencia: el store en memoria conserva el estado de la sesión
  }
}

export function useFamilyStore() {
  const [store, setStore] = useState<FamilyStore>(readStore)

  useEffect(() => {
    writeStore(store)
  }, [store])

  const selectMember = useCallback((id: string) => {
    setStore((current) =>
      current.members.some((member) => member.id === id)
        ? { ...current, selectedMemberId: id }
        : current,
    )
  }, [])

  const selectedMember =
    store.members.find((member) => member.id === store.selectedMemberId) ?? null

  return { ...store, selectedMember, selectMember }
}
