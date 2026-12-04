import type {
  PointRequestItemStatus,
  PointRequestStatus,
} from '@/lib/pointRequestRepository'

export const requestStatusStyles: Record<
  PointRequestStatus,
  { label: string; className: string }
> = {
  pending: { label: 'Pendiente', className: 'border-gold/60 bg-gold/10 text-gold' },
  approved: {
    label: 'Aprobada',
    className: 'border-emerald-500/50 bg-emerald-900/40 text-emerald-300',
  },
  rejected: {
    label: 'Rechazada',
    className: 'border-red-400/60 bg-red-950/40 text-red-200',
  },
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
