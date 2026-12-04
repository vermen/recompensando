import { useCallback, useEffect, useState } from 'react'
import { Check, X } from 'lucide-react'
import { ActionIcon } from '@/components/ui/action-icon.tsx'
import {
  fetchPointRequests,
  reviewPointRequest,
  type PointRequest,
  type PointRequestItemStatus,
  type PointRequestStatus,
} from '@/lib/pointRequestRepository'
import { cn, formatPoints } from '@/lib/utils'

const buttonClass =
  'rounded-full border border-gold/60 px-4 py-2 text-sm font-bold text-gold transition hover:bg-gold/10 disabled:opacity-60'

const statusStyles: Record<PointRequestStatus, { label: string; className: string }> = {
  pending: { label: 'Pendiente', className: 'border-gold/60 bg-gold/10 text-gold' },
  approved: {
    label: 'Aprobada',
    className: 'border-emerald-500/50 bg-emerald-900/40 text-emerald-300',
  },
  rejected: { label: 'Rechazada', className: 'border-red-400/60 bg-red-950/40 text-red-200' },
}

const itemStatusStyles: Record<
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

function formatDate(value: string): string {
  return new Date(value).toLocaleString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function PointRequestsPage() {
  const [requests, setRequests] = useState<PointRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setRequests(await fetchPointRequests())
    } catch (reason: unknown) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'No se pudieron cargar las solicitudes. Revisa la conexión e inténtalo de nuevo.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // La carga inicial ocurre al montar; load es estable y no crea un ciclo.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load()
  }, [load])

  const handleReview = async (request: PointRequest, approvedItemIds: string[]) => {
    setBusyId(request.id)
    setError('')
    try {
      await reviewPointRequest(request.id, approvedItemIds)
      await load()
    } catch (reason: unknown) {
      setError(
        reason instanceof Error ? reason.message : 'No se pudo revisar la solicitud',
      )
    } finally {
      setBusyId(null)
    }
  }

  const pending = requests.filter((request) => request.status === 'pending')
  const resolved = requests.filter((request) => request.status !== 'pending')

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 lg:px-8">
      <header className="mb-8">
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl">Solicitudes</h1>
        <p className="mt-1 text-cream/70">
          Valida las solicitudes de puntos enviadas por los miembros. Desmarca las acciones
          indebidas y aprueba solo las válidas.
        </p>
      </header>

      {error && (
        <div
          role="alert"
          className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-400/60 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-200"
        >
          <span>{error}</span>
          <button type="button" onClick={() => void load()} className={buttonClass}>
            Reintentar
          </button>
        </div>
      )}

      {loading ? (
        <p className="text-cream/70">Cargando solicitudes…</p>
      ) : (
        <div className="space-y-10">
          <section>
            <h2 className="mb-4 text-xl font-bold text-white">
              Pendientes <span className="text-gold">({pending.length})</span>
            </h2>
            {pending.length === 0 ? (
              <p className="rounded-2xl border border-line bg-panel-raised px-4 py-5 text-cream/70">
                No hay solicitudes pendientes de revisión.
              </p>
            ) : (
              <ul className="grid gap-3">
                {pending.map((request) => (
                  <li key={request.id}>
                    <RequestCard
                      request={request}
                      busy={busyId === request.id}
                      onApprove={(itemIds) => void handleReview(request, itemIds)}
                      onReject={() => void handleReview(request, [])}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>

          {resolved.length > 0 && (
            <section>
              <h2 className="mb-4 text-xl font-bold text-white">Historial</h2>
              <ul className="grid gap-3">
                {resolved.map((request) => (
                  <li key={request.id}>
                    <RequestCard request={request} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </main>
  )
}

type RequestCardProps = {
  request: PointRequest
  busy?: boolean
  onApprove?: (itemIds: string[]) => void
  onReject?: () => void
}

function RequestCard({ request, busy = false, onApprove, onReject }: RequestCardProps) {
  const status = statusStyles[request.status]
  const isPending = request.status === 'pending'
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>(() =>
    request.items.map((item) => item.itemId),
  )

  const selectedItems = request.items.filter((item) =>
    selectedItemIds.includes(item.itemId),
  )
  const selectedPoints = selectedItems.reduce((sum, item) => sum + item.points, 0)
  const approvedCount = request.items.filter((item) => item.status === 'approved').length

  const toggleItem = (itemId: string) => {
    setSelectedItemIds((current) =>
      current.includes(itemId)
        ? current.filter((id) => id !== itemId)
        : [...current, itemId],
    )
  }

  return (
    <article className="rounded-2xl border border-line bg-panel-raised px-4 py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-lg font-bold text-white">{request.participantName}</p>
          <p className="text-sm text-cream/60">
            Solicitó {request.requestedByName ?? 'un miembro'} · {formatDate(request.createdAt)}
          </p>
        </div>
        <span
          className={cn('rounded-full border px-3 py-1 text-xs font-bold', status.className)}
        >
          {status.label}
        </span>
      </div>

      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {request.items.map((item) => {
          const itemStatus = itemStatusStyles[item.status]

          return (
            <li
              key={item.itemId}
              className="flex items-center gap-2 rounded-xl bg-ink/60 px-3 py-2 text-sm text-cream"
            >
              {isPending && (
                <input
                  type="checkbox"
                  checked={selectedItemIds.includes(item.itemId)}
                  onChange={() => toggleItem(item.itemId)}
                  aria-label={`Aprobar ${item.label}`}
                  className="size-4 shrink-0 accent-gold"
                />
              )}
              <ActionIcon name={item.icon} className="size-5 shrink-0 text-gold" />
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {!isPending && (
                <span
                  className={cn(
                    'whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-bold',
                    itemStatus.className,
                  )}
                >
                  {itemStatus.label}
                </span>
              )}
              <span className="whitespace-nowrap font-bold text-gold">+{item.points} pts</span>
            </li>
          )
        })}
      </ul>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
        <div>
          <p className="text-sm font-semibold text-white">
            {isPending ? (
              <>
                Solicitado:{' '}
                <span className="text-gold">+{formatPoints(request.totalPoints)} pts</span>
              </>
            ) : (
              <>
                Aprobado:{' '}
                <span className="text-gold">+{formatPoints(request.approvedPoints)} pts</span>
                <span className="ml-2 font-normal text-cream/60">
                  {approvedCount} de {request.items.length} acciones
                </span>
              </>
            )}
            {request.reviewedByName && (
              <span className="ml-3 font-normal text-cream/60">
                Revisó {request.reviewedByName}
              </span>
            )}
          </p>
          {isPending && (
            <p className="mt-1 text-xs text-cream/60">
              Se aprobarán {selectedItemIds.length} de {request.items.length} acciones ·{' '}
              +{formatPoints(selectedPoints)} pts
            </p>
          )}
        </div>

        {isPending && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={onReject}
              className="flex items-center gap-1 rounded-full border border-red-400/60 px-4 py-2 text-sm font-bold text-red-200 transition hover:bg-red-500/10 disabled:opacity-60"
            >
              <X className="size-4" />
              Rechazar
            </button>
            <button
              type="button"
              disabled={busy || selectedItemIds.length === 0}
              onClick={() => onApprove?.(selectedItemIds)}
              className="flex items-center gap-1 rounded-full border border-emerald-400/60 px-4 py-2 text-sm font-bold text-emerald-300 transition hover:bg-emerald-500/10 disabled:opacity-60"
            >
              <Check className="size-4" />
              {busy ? 'Revisando…' : `Aprobar (${selectedItemIds.length})`}
            </button>
          </div>
        )}
      </div>

      {request.reviewNote && (
        <p className="mt-3 rounded-xl border border-line bg-ink/40 px-3 py-2 text-sm text-cream/70">
          {request.reviewNote}
        </p>
      )}
    </article>
  )
}
