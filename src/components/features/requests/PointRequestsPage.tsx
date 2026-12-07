import { useCallback, useEffect, useState } from 'react'
import { Check, ChevronDown, ChevronUp, Search, X } from 'lucide-react'
import { ActionIcon } from '@/components/ui/action-icon.tsx'
import { Pagination } from '@/components/ui/pagination.tsx'
import { usePagination } from '@/hooks/usePagination.ts'
import {
  fetchPointRequests,
  reviewPointRequest,
  type PointRequest,
} from '@/lib/pointRequestRepository'
import {
  requestItemStatusStyles,
  requestStatusStyles,
  resolveRequestResult,
} from '@/components/features/requests/requestStatusStyles'
import { cn, formatPoints } from '@/lib/utils'

const PENDING_PAGE_SIZE = 3
const HISTORY_PAGE_SIZE = 5
const ITEM_PREVIEW_LIMIT = 4

const buttonClass =
  'rounded-full border border-gold/60 px-4 py-2 text-sm font-bold text-gold transition hover:bg-gold/10 disabled:opacity-60'

type RequestTab = 'pending' | 'history'

type HistoryStatusFilter = 'all' | 'approved' | 'partial' | 'rejected'

const historyStatusFilters: Array<{ value: HistoryStatusFilter; label: string }> = [
  { value: 'all', label: 'Todas' },
  { value: 'approved', label: 'Aprobadas' },
  { value: 'partial', label: 'Parciales' },
  { value: 'rejected', label: 'Rechazadas' },
]

// Búsqueda insensible a mayúsculas y tildes.
function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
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

function defaultSelection(request: PointRequest): string[] {
  return request.items.map((item) => item.itemId)
}

function tabClass(active: boolean): string {
  return cn(
    'rounded-full border px-4 py-2 text-sm font-bold transition',
    active
      ? 'border-gold bg-gold text-ink'
      : 'border-line text-cream/80 hover:border-gold/60 hover:text-gold',
  )
}

export function PointRequestsPage() {
  const [requests, setRequests] = useState<PointRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<RequestTab>('pending')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<HistoryStatusFilter>('all')
  // La selección vive aquí para sobrevivir al cambio de página.
  const [selectedByRequest, setSelectedByRequest] = useState<Record<string, string[]>>({})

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

  const pending = requests.filter((request) => request.status === 'pending')
  const resolved = requests.filter((request) => request.status !== 'pending')

  const normalizedQuery = normalize(query.trim())
  const filteredHistory = resolved.filter((request) => {
    if (statusFilter !== 'all' && resolveRequestResult(request) !== statusFilter) return false
    if (!normalizedQuery) return true
    return [request.participantName, request.requestedByName, request.reviewedByName].some(
      (name) => name !== null && normalize(name).includes(normalizedQuery),
    )
  })

  const historyCounts: Record<HistoryStatusFilter, number> = {
    all: resolved.length,
    approved: 0,
    partial: 0,
    rejected: 0,
  }
  for (const request of resolved) {
    const result = resolveRequestResult(request)
    if (result !== 'pending') historyCounts[result] += 1
  }

  const pendingPage = usePagination(pending, PENDING_PAGE_SIZE)
  const historyPage = usePagination(filteredHistory, HISTORY_PAGE_SIZE)

  const changeQuery = (value: string) => {
    setQuery(value)
    historyPage.setPage(1)
  }

  const changeStatusFilter = (value: HistoryStatusFilter) => {
    setStatusFilter(value)
    historyPage.setPage(1)
  }

  const clearHistoryFilters = () => {
    setQuery('')
    setStatusFilter('all')
    historyPage.setPage(1)
  }

  const handleReview = async (request: PointRequest, approvedItemIds: string[]) => {
    setBusyId(request.id)
    setError('')
    try {
      await reviewPointRequest(request.id, approvedItemIds)
      setSelectedByRequest((current) => {
        const next = { ...current }
        delete next[request.id]
        return next
      })
      await load()
    } catch (reason: unknown) {
      setError(
        reason instanceof Error ? reason.message : 'No se pudo revisar la solicitud',
      )
    } finally {
      setBusyId(null)
    }
  }

  const toggleItem = (request: PointRequest, itemId: string) => {
    const fallback = defaultSelection(request)
    setSelectedByRequest((current) => {
      const selected = current[request.id] ?? fallback
      const next = selected.includes(itemId)
        ? selected.filter((id) => id !== itemId)
        : [...selected, itemId]
      return { ...current, [request.id]: next }
    })
  }

  const tabs: Array<{ id: RequestTab; label: string; count: number }> = [
    { id: 'pending', label: 'Pendientes', count: pending.length },
    { id: 'history', label: 'Historial', count: resolved.length },
  ]

  const isPendingTab = activeTab === 'pending'
  const pagination = isPendingTab ? pendingPage : historyPage
  const visibleRequests = pagination.pageItems
  const pageSize = isPendingTab ? PENDING_PAGE_SIZE : HISTORY_PAGE_SIZE
  const totalItems = isPendingTab ? pending.length : filteredHistory.length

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
        <>
          <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Vistas de solicitudes">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={tabClass(activeTab === tab.id)}
              >
                {tab.label} <span className="opacity-80">({tab.count})</span>
              </button>
            ))}
          </div>

          {!isPendingTab && resolved.length > 0 && (
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="relative sm:max-w-sm sm:flex-1">
                <span className="sr-only">Buscar solicitudes por persona</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-cream/50" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => changeQuery(event.target.value)}
                  placeholder="Buscar por participante, solicitante o revisor"
                  className="w-full rounded-full border border-line bg-ink/60 py-2 pl-9 pr-3 text-sm text-cream placeholder:text-cream/40 focus:border-gold/60 focus:outline-none"
                />
              </label>

              <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por estado">
                {historyStatusFilters.map((filter) => (
                  <button
                    key={filter.value}
                    type="button"
                    aria-pressed={statusFilter === filter.value}
                    onClick={() => changeStatusFilter(filter.value)}
                    className={tabClass(statusFilter === filter.value)}
                  >
                    {filter.label}{' '}
                    <span className="opacity-80">({historyCounts[filter.value]})</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {totalItems === 0 ? (
            <div className="rounded-2xl border border-line bg-panel-raised px-4 py-5">
              <p className="text-cream/70">
                {isPendingTab
                  ? 'No hay solicitudes pendientes de revisión.'
                  : resolved.length === 0
                    ? 'Todavía no hay solicitudes revisadas.'
                    : 'No hay solicitudes que coincidan con los filtros.'}
              </p>
              {!isPendingTab && resolved.length > 0 && (
                <button
                  type="button"
                  onClick={clearHistoryFilters}
                  className={cn('mt-3', buttonClass)}
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          ) : (
            <>
              <ul className="grid gap-3">
                {visibleRequests.map((request) => (
                  <li key={request.id}>
                    <RequestCard
                      request={request}
                      busy={busyId === request.id}
                      selectedItemIds={
                        isPendingTab
                          ? (selectedByRequest[request.id] ?? defaultSelection(request))
                          : undefined
                      }
                      onToggleItem={
                        isPendingTab ? (itemId) => toggleItem(request, itemId) : undefined
                      }
                      onApprove={
                        isPendingTab
                          ? (itemIds) => void handleReview(request, itemIds)
                          : undefined
                      }
                      onReject={isPendingTab ? () => void handleReview(request, []) : undefined}
                    />
                  </li>
                ))}
              </ul>

              <Pagination
                page={pagination.page}
                pageSize={pageSize}
                totalItems={totalItems}
                onPageChange={pagination.setPage}
                label={
                  isPendingTab
                    ? 'Paginación de solicitudes pendientes'
                    : 'Paginación del historial de solicitudes'
                }
              />
            </>
          )}
        </>
      )}
    </main>
  )
}

type RequestCardProps = {
  request: PointRequest
  busy?: boolean
  selectedItemIds?: string[]
  onToggleItem?: (itemId: string) => void
  onApprove?: (itemIds: string[]) => void
  onReject?: () => void
}

function RequestCard({
  request,
  busy = false,
  selectedItemIds = [],
  onToggleItem,
  onApprove,
  onReject,
}: RequestCardProps) {
  const status = requestStatusStyles[resolveRequestResult(request)]
  const isPending = request.status === 'pending'
  const [expanded, setExpanded] = useState(false)

  const visibleItems = expanded ? request.items : request.items.slice(0, ITEM_PREVIEW_LIMIT)
  const hiddenCount = request.items.length - visibleItems.length

  const selectedItems = request.items.filter((item) =>
    selectedItemIds.includes(item.itemId),
  )
  const selectedPoints = selectedItems.reduce((sum, item) => sum + item.points, 0)
  const approvedCount = request.items.filter((item) => item.status === 'approved').length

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
        {visibleItems.map((item) => {
          const itemStatus = requestItemStatusStyles[item.status]

          return (
            <li
              key={item.itemId}
              className="flex items-center gap-2 rounded-xl bg-ink/60 px-3 py-2 text-sm text-cream"
            >
              {isPending && (
                <input
                  type="checkbox"
                  checked={selectedItemIds.includes(item.itemId)}
                  onChange={() => onToggleItem?.(item.itemId)}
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

      {request.items.length > ITEM_PREVIEW_LIMIT && (
        <button
          type="button"
          onClick={() => setExpanded((current) => !current)}
          className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-gold transition hover:underline"
        >
          {expanded ? (
            <>
              <ChevronUp className="size-4" /> Ver menos
            </>
          ) : (
            <>
              <ChevronDown className="size-4" /> Ver {hiddenCount} acciones más
            </>
          )}
        </button>
      )}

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
