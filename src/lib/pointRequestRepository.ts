import { supabase } from '@/lib/supabase'

export type PointRequestStatus = 'pending' | 'approved' | 'rejected'

export type PointRequestItemStatus = 'pending' | 'approved' | 'rejected'

export type PointRequestItem = {
  itemId: string
  actionId: string
  label: string
  icon: string
  points: number
  status: PointRequestItemStatus
}

export type PointRequest = {
  id: string
  participantId: string
  participantName: string
  requestedBy: string | null
  requestedByName: string | null
  status: PointRequestStatus
  note: string | null
  reviewedBy: string | null
  reviewedByName: string | null
  reviewedAt: string | null
  reviewNote: string | null
  createdAt: string
  totalPoints: number
  approvedPoints: number
  items: PointRequestItem[]
}

type PointRequestRow = {
  id: string
  participant_id: string
  participant_name: string
  requested_by: string | null
  requested_by_name: string | null
  status: PointRequestStatus
  note: string | null
  reviewed_by: string | null
  reviewed_by_name: string | null
  reviewed_at: string | null
  review_note: string | null
  created_at: string
  total_points: number
  approved_points: number
  items: PointRequestItem[] | null
}

function toPointRequest(row: PointRequestRow): PointRequest {
  return {
    id: row.id,
    participantId: row.participant_id,
    participantName: row.participant_name,
    requestedBy: row.requested_by,
    requestedByName: row.requested_by_name,
    status: row.status,
    note: row.note,
    reviewedBy: row.reviewed_by,
    reviewedByName: row.reviewed_by_name,
    reviewedAt: row.reviewed_at,
    reviewNote: row.review_note,
    createdAt: row.created_at,
    totalPoints: row.total_points,
    approvedPoints: row.approved_points,
    items: row.items ?? [],
  }
}

export async function fetchPointRequests(participantId?: string): Promise<PointRequest[]> {
  let query = supabase
    .from('point_request_details')
    .select('*')
    .order('created_at', { ascending: false })

  if (participantId) query = query.eq('requested_by', participantId)

  const { data, error } = await query
  if (error) throw error

  return ((data ?? []) as PointRequestRow[]).map(toPointRequest)
}

export async function requestPoints(actionIds: string[], note?: string): Promise<string> {
  const { data, error } = await supabase.rpc('request_points', {
    p_action_ids: actionIds,
    p_note: note ?? null,
  })

  if (error) throw error
  if (typeof data !== 'string') throw new Error('La solicitud no devolvió un identificador')

  return data
}

export async function reviewPointRequest(
  requestId: string,
  approvedItemIds: string[],
  reviewNote?: string,
): Promise<string | null> {
  const { data, error } = await supabase.rpc('review_point_request', {
    p_request_id: requestId,
    p_approved_item_ids: approvedItemIds,
    p_review_note: reviewNote ?? null,
  })

  if (error) throw error

  return (data as string | null) ?? null
}
