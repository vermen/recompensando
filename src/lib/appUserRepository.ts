import { supabase } from '@/lib/supabase'
import type { UserRole } from '@/lib/userRoleRepository'

type AppUserRow = {
  auth_user_id: string
  email: string | null
  role: UserRole
  participant_id: string | null
  participant_name: string | null
  participant_active: boolean | null
}

export type AppUser = {
  id: string
  email: string | null
  role: UserRole
  participantId: string | null
  participantName: string | null
  participantActive: boolean | null
}

export async function fetchAppUsers(signal?: AbortSignal): Promise<AppUser[]> {
  const request = supabase.rpc('list_app_users')
  const { data, error } = await (signal ? request.abortSignal(signal) : request)

  if (error) throw error

  return ((data ?? []) as AppUserRow[]).map((account) => ({
    id: account.auth_user_id,
    email: account.email,
    role: account.role,
    participantId: account.participant_id,
    participantName: account.participant_name,
    participantActive: account.participant_active,
  }))
}
