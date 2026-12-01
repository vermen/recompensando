import { supabase } from '@/lib/supabase'

export type UserRole = 'admin' | 'member'

type RoleRow = {
  role: string
}

export async function fetchCurrentUserRole(): Promise<UserRole | null> {
  const { data: authData, error: authError } = await supabase.auth.getUser()
  if (authError || !authData.user) return null

  const { data, error } = await supabase
    .from('user_roles')
    .select('role')
    .eq('auth_user_id', authData.user.id)
    .maybeSingle()

  if (error) throw error

  const role = (data as RoleRow | null)?.role
  return role === 'admin' || role === 'member' ? role : null
}
