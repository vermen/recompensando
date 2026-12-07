import type {
  PointRequest,
  PointRequestItemStatus,
  PointRequestStatus,
} from '@/lib/pointRequestRepository'

export type PointRequestResult = PointRequestStatus | 'partial'

export const requestStatusStyles: Record<
  PointRequestResult,
  { label: string; className: string }
> = {
  pending: { label: 'Pendiente', className: 'border-gold/60 bg-gold/10 text-gold' },
  approved: {
    label: 'Aprobada',
    className: 'border-emerald-500/50 bg-emerald-900/40 text-emerald-300',
  },
  partial: {
    label: 'Aprobada parcial',
    className: 'border-amber-400/60 bg-amber-950/40 text-amber-200',
  },
  rejected: {
    label: 'Rechazada',
    className: 'border-red-400/60 bg-red-950/40 text-red-200',
  },
}

// Una solicitud aprobada con alguna acción no aprobada es una aprobación parcial.
export function resolveRequestResult(
  request: Pick<PointRequest, 'status' | 'items'>,
): PointRequestResult {
  if (request.status === 'pending') return 'pending'
  if (request.status === 'rejected') return 'rejected'
  return request.items.some((item) => item.status !== 'approved') ? 'partial' : 'approved'
}

export const requestItemStatusStyles: Record<
  PointRequestItemStatus,
  { label: string; className: string }
> = {
  pending: { label: 'Pendiente', className: 'border-gold/40 bg-gold/10 text-gold' },
  approved: {
    label: 'Aprobada',
    className: 'border-emerald-500/50 bg-emerald-900/40 text-emerald-300',
  },
  rejected: {
    label: 'No aprobada',
    className: 'border-red-400/60 bg-red-950/40 text-red-200',
  },
}
