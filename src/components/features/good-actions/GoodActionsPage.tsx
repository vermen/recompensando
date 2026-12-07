import { useCallback, useEffect, useState } from 'react'
import { ActionIcon } from '@/components/ui/action-icon.tsx'
import { GoodActionDialog } from '@/components/features/good-actions/GoodActionDialog.tsx'
import { Pagination } from '@/components/ui/pagination.tsx'
import { usePagination } from '@/hooks/usePagination.ts'
import {
  createGoodAction,
  deactivateGoodAction,
  fetchGoodActions,
  updateGoodAction,
  type GoodActionInput,
  type GoodActionRecord,
} from '@/lib/goodActionsRepository.ts'

const PAGE_SIZE = 5

const buttonClass =
  'rounded-full border border-gold/60 px-4 py-2 text-sm font-bold text-gold transition hover:bg-gold/10 disabled:opacity-60'

export function GoodActionsPage() {
  const [actions, setActions] = useState<GoodActionRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<GoodActionRecord | null>(null)
  const pagination = usePagination(actions, PAGE_SIZE)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setActions(await fetchGoodActions())
    } catch {
      setError('No se pudo cargar el catálogo. Revisa la conexión e inténtalo de nuevo.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // La carga inicial ocurre al montar; load es estable y no crea un ciclo.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load()
  }, [load])

  const openCreate = () => {
    setEditing(null)
    setDialogOpen(true)
  }

  const openEdit = (action: GoodActionRecord) => {
    setEditing(action)
    setDialogOpen(true)
  }

  const handleSave = async (input: GoodActionInput) => {
    const isCreate = !editing
    if (editing) {
      await updateGoodAction(editing.id, input)
    } else {
      await createGoodAction(input)
    }
    await load()
    if (isCreate) pagination.setPage(1)
  }

  const handleDeactivate = async (action: GoodActionRecord) => {
    setBusyId(action.id)
    try {
      await deactivateGoodAction(action.id)
      await load()
    } catch {
      setError(`No se pudo dar de baja «${action.label}». Inténtalo de nuevo.`)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 lg:px-8">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white sm:text-4xl">Buenas acciones</h1>
          <p className="mt-1 text-cream/70">
            Administra el catálogo de acciones y los puntos que otorgan.
          </p>
        </div>
        <button type="button" onClick={openCreate} className={buttonClass}>
          Nueva acción
        </button>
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
        <p className="text-cream/70">Cargando buenas acciones…</p>
      ) : actions.length === 0 ? (
        <p className="text-cream/70">Todavía no hay buenas acciones en el catálogo.</p>
      ) : (
        <>
          <ul className="grid gap-3">
            {pagination.pageItems.map((action) => (
              <li
                key={action.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-panel-raised px-4 py-3"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-ink/60 text-gold">
                  <ActionIcon name={action.icon} className="h-5 w-5" />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-white">{action.label}</p>
                  <p className="text-sm text-cream/60">{action.points} puntos</p>
                </div>

                {!action.active && (
                  <span className="rounded-full border border-line px-3 py-1 text-xs font-bold text-cream/60">
                    Dada de baja
                  </span>
                )}

                <button type="button" onClick={() => openEdit(action)} className={buttonClass}>
                  Editar
                </button>

                {action.active && (
                  <button
                    type="button"
                    aria-label={`Dar de baja ${action.label}`}
                    disabled={busyId === action.id}
                    onClick={() => void handleDeactivate(action)}
                    className={buttonClass}
                  >
                    {busyId === action.id ? 'Dando de baja…' : 'Dar de baja'}
                  </button>
                )}
              </li>
            ))}
          </ul>

          <Pagination
            page={pagination.page}
            pageSize={PAGE_SIZE}
            totalItems={actions.length}
            onPageChange={pagination.setPage}
            label="Paginación de buenas acciones"
          />
        </>
      )}

      <GoodActionDialog
        key={`${dialogOpen}-${editing?.id ?? 'new'}`}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        action={editing}
        onSave={handleSave}
      />
    </main>
  )
}
