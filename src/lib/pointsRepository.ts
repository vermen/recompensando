import { supabase } from '@/lib/supabase'
import type { GoodAction, PointsEntry, Reward } from '@/types/family'

export type PointsSummary = {
  participantId: string
  totalPoints: number
  assignmentCount: number
}

export type PointsCatalog = {
  actions: GoodAction[]
  reward: Reward | null
}

type ActionRow = {
  id: string
  label: string
  points: number
  icon: string
}

type RewardRow = {
  name: string
  cost: number
  icon: string
}

type PointsRow = {
  participant_id: string
  total_points: number
  assignment_count: number
}

type HistoryRow = {
  assignment_id: string
  action: string
  icon: string
  points: number
  date: string
}

type MonthlyTotalRow = {
  total_points: number
}

function monthRange(month: string): { start: string; end: string } {
  const [year, monthNumber] = month.split('-').map(Number)
  const start = `${month}-01`
  const end = new Date(Date.UTC(year, monthNumber, 1)).toISOString().slice(0, 10)
  return { start, end }
}

export async function fetchCatalog(): Promise<PointsCatalog> {
  const [actionsResult, rewardResult] = await Promise.all([
    supabase
      .from('good_actions')
      .select('id,label,points,icon')
      .eq('active', true)
      .order('points', { ascending: true }),
    supabase
      .from('rewards')
      .select('name,cost,icon')
      .eq('active', true)
      .order('cost', { ascending: true })
      .limit(1)
      .maybeSingle(),
  ])

  if (actionsResult.error) throw actionsResult.error
  if (rewardResult.error) throw rewardResult.error

  const reward = rewardResult.data as RewardRow | null
  return {
    actions: (actionsResult.data ?? []) as ActionRow[],
    reward: reward ? { name: reward.name, cost: reward.cost, icon: reward.icon } : null,
  }
}

export async function fetchPointsByParticipant(): Promise<Map<string, PointsSummary>> {
  const { data, error } = await supabase
    .from('participant_points')
    .select('participant_id,total_points,assignment_count')

  if (error) throw error

  const summaries = new Map<string, PointsSummary>()
  for (const row of (data ?? []) as PointsRow[]) {
    summaries.set(row.participant_id, {
      participantId: row.participant_id,
      totalPoints: row.total_points,
      assignmentCount: row.assignment_count,
    })
  }
  return summaries
}

export async function fetchHistory(
  participantId: string,
  month?: string,
): Promise<PointsEntry[]> {
  let query = supabase
    .from('participant_history')
    .select('assignment_id,action,icon,points,date')
    .eq('participant_id', participantId)
    .order('date', { ascending: false })

  if (month) {
    const { start, end } = monthRange(month)
    query = query.gte('date', start).lt('date', end)
  }

  const { data, error } = await query
  if (error) throw error

  return ((data ?? []) as HistoryRow[]).map((row) => ({
    action: row.action,
    date: row.date,
    points: row.points,
    icon: row.icon,
  }))
}

export async function fetchMonthlyTotal(participantId: string, month: string): Promise<number> {
  const { data, error } = await supabase
    .from('participant_monthly_totals')
    .select('total_points')
    .eq('participant_id', participantId)
    .eq('month', monthRange(month).start)
    .maybeSingle()

  if (error) throw error

  return (data as MonthlyTotalRow | null)?.total_points ?? 0
}

export async function assignPoints(
  participantId: string,
  actionIds: string[],
  note?: string,
): Promise<string> {
  const { data, error } = await supabase.rpc('assign_points', {
    p_participant_id: participantId,
    p_action_ids: actionIds,
    p_note: note ?? null,
  })

  if (error) throw error
  if (typeof data !== 'string') throw new Error('La asignación no devolvió un identificador')

  return data
}
