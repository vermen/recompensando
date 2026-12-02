import { supabase } from '@/lib/supabase'
import type { GoodAction } from '@/types/family'

export type GoodActionInput = Pick<GoodAction, 'label' | 'points' | 'icon'>

export type GoodActionRecord = GoodAction & { active: boolean }

type GoodActionRow = {
  id: string
  label: string
  points: number
  icon: string
  active: boolean
}

export async function fetchGoodActions(): Promise<GoodActionRecord[]> {
  const { data, error } = await supabase
    .from('good_actions')
    .select('id,label,points,icon,active')
    .order('active', { ascending: false })
    .order('points', { ascending: true })
    .order('label', { ascending: true })

  if (error) throw error

  return ((data ?? []) as GoodActionRow[]).map((row) => ({
    id: row.id,
    label: row.label,
    points: row.points,
    icon: row.icon,
    active: row.active,
  }))
}

export async function createGoodAction(input: GoodActionInput): Promise<GoodActionRecord> {
  const { data, error } = await supabase
    .from('good_actions')
    .insert({ id: crypto.randomUUID(), ...input, active: true })
    .select('id,label,points,icon,active')
    .single()

  if (error) throw error

  return data as GoodActionRecord
}

export async function updateGoodAction(
  id: string,
  input: GoodActionInput,
): Promise<GoodActionRecord> {
  const { data, error } = await supabase
    .from('good_actions')
    .update(input)
    .eq('id', id)
    .select('id,label,points,icon,active')
    .single()

  if (error) throw error

  return data as GoodActionRecord
}

export async function deactivateGoodAction(id: string): Promise<void> {
  const { error } = await supabase
    .from('good_actions')
    .update({ active: false })
    .eq('id', id)

  if (error) throw error
}
