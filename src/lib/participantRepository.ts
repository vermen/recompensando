import { supabase } from '@/lib/supabase'
import type { Member, ParticipantType } from '@/types/family'

export type ParticipantInput = {
  name: string
  role: string
  trait: string | null
  participantType: ParticipantType
  birthDate: string | null
  relationship: string | null
  email: string | null
  avatarPath?: string | null
}

export type ParticipantRecord = ParticipantInput & {
  id: string
  active: boolean
  avatarPath: string | null
  avatarUrl: string | null
}

type ParticipantRow = {
  id: string
  name: string
  role: string
  trait: string
  avatar_url: string | null
  avatar_path: string | null
  participant_type: ParticipantType
  birth_date: string | null
  relationship: string | null
  email: string | null
  invited_by: string | null
  active: boolean
}

const columns =
  'id,name,role,trait,avatar_url,avatar_path,participant_type,birth_date,relationship,email,invited_by,active'

function toRowInput(input: ParticipantInput) {
  return {
    name: input.name.trim(),
    role: input.role.trim(),
    trait: input.trait?.trim() ?? '',
    participant_type: input.participantType,
    birth_date: input.birthDate || null,
    relationship: input.relationship?.trim() || null,
    email: input.email?.trim().toLowerCase() || null,
    ...(input.avatarPath !== undefined && { avatar_path: input.avatarPath }),
    ...(input.avatarPath === null && { avatar_url: null }),
  }
}

function toRecord(row: ParticipantRow): ParticipantRecord {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    trait: row.trait || null,
    participantType: row.participant_type,
    birthDate: row.birth_date,
    relationship: row.relationship,
    email: row.email,
    active: row.active,
    avatarPath: row.avatar_path,
    avatarUrl: row.avatar_url,
  }
}

export async function fetchOwnParticipantId(authUserId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('participants')
    .select('id')
    .eq('auth_user_id', authUserId)
    .eq('active', true)
    .maybeSingle()

  if (error) throw error

  return (data as { id: string } | null)?.id ?? null
}

export async function fetchParticipants(): Promise<Member[]> {
  const { data, error } = await supabase
    .from('participants')
    .select(columns)
    .eq('active', true)
    .order('name', { ascending: true })

  if (error) throw error

  return ((data ?? []) as ParticipantRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    role: row.role,
    avatar: row.avatar_url ?? '',
    avatarPath: row.avatar_path ?? undefined,
    points: 0,
    trait: row.trait,
    type: row.participant_type,
    birthDate: row.birth_date ?? undefined,
    relationship: row.relationship ?? undefined,
    email: row.email ?? undefined,
    invitedBy: row.invited_by ?? undefined,
  }))
}

export async function fetchAllParticipants(): Promise<ParticipantRecord[]> {
  const { data, error } = await supabase
    .from('participants')
    .select(columns)
    .order('active', { ascending: false })
    .order('name', { ascending: true })

  if (error) throw error

  return ((data ?? []) as ParticipantRow[]).map(toRecord)
}

export async function isParticipantAvatarReferenced(path: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('participants')
    .select('id')
    .eq('avatar_path', path)
    .maybeSingle()

  if (error) throw error

  return data !== null
}

export async function createParticipant(input: ParticipantInput): Promise<ParticipantRecord> {
  const { data, error } = await supabase
    .from('participants')
    .insert(toRowInput(input))
    .select(columns)
    .single()

  if (error) throw error

  return toRecord(data as ParticipantRow)
}

export async function updateParticipant(
  id: string,
  input: ParticipantInput,
): Promise<ParticipantRecord> {
  const { data, error } = await supabase
    .from('participants')
    .update(toRowInput(input))
    .eq('id', id)
    .select(columns)
    .single()

  if (error) throw error

  return toRecord(data as ParticipantRow)
}

export async function deactivateParticipant(id: string): Promise<void> {
  const { error } = await supabase
    .from('participants')
    .update({ active: false })
    .eq('id', id)

  if (error) throw error
}
