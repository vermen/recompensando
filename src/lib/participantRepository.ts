import { members } from '@/data/family'
import { seededParticipants } from '@/data/participants'
import { supabase } from '@/lib/supabase'
import type { Member, ParticipantType } from '@/types/family'

type ParticipantRow = {
  id: string
  name: string
  role: string
  trait: string
  avatar_url: string | null
  participant_type: ParticipantType
  birth_date: string | null
  relationship: string | null
  email: string | null
  invited_by: string | null
}

const demoPointsById = new Map<string, number>(
  [...members, ...seededParticipants].map((member) => [member.id, member.points] as const),
)

export async function fetchParticipants(): Promise<Member[]> {
  const { data, error } = await supabase
    .from('participants')
    .select('id,name,role,trait,avatar_url,participant_type,birth_date,relationship,email,invited_by')
    .order('name', { ascending: true })

  if (error) throw error

  return ((data ?? []) as ParticipantRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    role: row.role,
    avatar: row.avatar_url ?? '',
    points: demoPointsById.get(row.id) ?? 0,
    trait: row.trait,
    type: row.participant_type,
    birthDate: row.birth_date ?? undefined,
    relationship: row.relationship ?? undefined,
    email: row.email ?? undefined,
    invitedBy: row.invited_by ?? undefined,
  }))
}
