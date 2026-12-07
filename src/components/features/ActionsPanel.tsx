import { useEffect, useRef } from 'react'
import { Check, CirclePlus, Star } from 'lucide-react'
import { ParticipantAvatar } from '@/components/features/participants/ParticipantAvatar'
import { cn, formatPoints } from '@/lib/utils'
import type { GoodAction, Member } from '@/types/family'
import { ActionIcon } from '@/components/ui/action-icon.tsx'
import { Button } from '@/components/ui/button'
import { Pagination } from '@/components/ui/pagination.tsx'
import { usePagination } from '@/hooks/usePagination.ts'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'

type ActionsPanelProps = {
  member: Member | null
  actions: GoodAction[]
  open: boolean
  selectedActionIds: string[]
  canAssign: boolean
  canRequest: boolean
  isSaving: boolean
  assignmentBlockReason: string | null
  error: string | null
  onToggleAction: (id: string) => void
  onSubmit: () => void
  onClose: () => void
}

const PAGE_SIZE = 5

export function ActionsPanel({
  member,
  actions,
  open,
  selectedActionIds,
  canAssign,
  canRequest,
  isSaving,
  assignmentBlockReason,
  error,
  onToggleAction,
  onSubmit,
  onClose,
}: ActionsPanelProps) {
  const selectedActions = actions.filter((action) => selectedActionIds.includes(action.id))
  const total = selectedActions.reduce((sum, action) => sum + action.points, 0)
  const requestMode = canRequest && !canAssign
  const { page, pageItems, setPage } = usePagination(actions, PAGE_SIZE)
  const gridRef = useRef<HTMLDivElement>(null)

  // Cada apertura empieza en la primera página, aunque el catálogo sea el mismo.
  useEffect(() => {
    if (open) setPage(1)
  }, [open, member?.id, setPage])

  // Al cambiar de página se vuelve al inicio de la grilla para ver las acciones nuevas.
  const changePage = (nextPage: number) => {
    setPage(nextPage)
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-5xl overflow-y-auto rounded-[28px] border-2 border-gold/70 bg-[radial-gradient(circle_at_75%_20%,#1c3b4f,#0d1726_55%,#0a101b)] p-6 text-cream shadow-[0_0_60px_rgba(212,175,55,0.2)] sm:p-8">
        <div className="flex items-center gap-4 pr-10">
          <CirclePlus className="size-12 shrink-0 text-gold" />
          <div>
            <DialogTitle className="text-3xl font-extrabold text-white sm:text-4xl">
              {requestMode ? 'Solicitar Puntos' : 'Agregar Puntos'}
            </DialogTitle>
            <DialogDescription className="text-base text-white/60 sm:text-lg">
              {requestMode
                ? 'Selecciona las buenas acciones para que un administrador las valide'
                : 'Selecciona las buenas acciones realizadas'}
            </DialogDescription>
          </div>
        </div>

        {member && (
          <div className="mt-4 flex flex-wrap items-center gap-4 border-b border-white/15 pb-5">
            <ParticipantAvatar
              member={member}
              className="size-24 bg-gold text-4xl text-ink ring-4 ring-gold/80 sm:size-32"
            />
            <div className="min-w-0">
              <p className="text-3xl font-extrabold text-white sm:text-5xl">{member.name}</p>
              <p className="text-lg text-white/60 sm:text-2xl">{member.role}</p>
            </div>
            <div className="ml-auto rounded-full border-2 border-gold/80 bg-black/40 px-5 py-3 text-right shadow-[0_0_20px_rgba(212,175,55,0.25)]">
              <span className="block text-xs text-white/70 sm:text-sm">Puntos actuales</span>
              <span className="flex items-center justify-end gap-2 text-2xl font-extrabold text-gold sm:text-3xl">
                <Star className="size-6 fill-gold sm:size-7" />
                {formatPoints(member.points)} pts
              </span>
            </div>
          </div>
        )}

        <div className="mt-2 flex items-center gap-3 text-xl text-white sm:text-2xl">
          <Check className="size-7 text-gold" />
          <span>{requestMode ? '¿Qué buena acción realizaste?' : '¿Qué buena acción realizó?'}</span>
        </div>

        <div
          ref={gridRef}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {pageItems.map((action) => {
            const selected = selectedActionIds.includes(action.id)
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => onToggleAction(action.id)}
                aria-pressed={selected}
                className={cn(
                  'relative flex min-h-24 items-center gap-3 rounded-2xl border-2 border-white/15 bg-[#12243a] p-4 text-left transition-all hover:border-gold/60',
                  selected && 'border-gold bg-[#17304a] shadow-[0_0_28px_rgba(212,175,55,0.35)]'
                )}
              >
                <ActionIcon name={action.icon} className="size-9 shrink-0 text-gold" />
                <span className="min-w-0">
                  <span className="block text-sm leading-tight text-white sm:text-base">
                    {action.label}
                  </span>
                  <span className="mt-1 block text-sm font-bold text-gold">
                    +{action.points} pts
                  </span>
                </span>
                {selected && (
                  <span className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-full bg-gold text-ink">
                    <Check className="size-4" />
                  </span>
                )}
              </button>
            )
          })}
        </div>

        <p className="mt-4 rounded-2xl border-2 border-gold/60 bg-[#17304a] px-5 py-3 text-center text-lg font-bold text-white sm:text-xl">
          {requestMode ? 'Total a solicitar' : 'Total a asignar'}: +{formatPoints(total)} pts
          {selectedActions.length > 0 && (
            <span className="ml-2 text-sm font-semibold text-white/60">
              ({selectedActions.length} {selectedActions.length === 1 ? 'acción' : 'acciones'})
            </span>
          )}
        </p>

        <Pagination
          page={page}
          pageSize={PAGE_SIZE}
          totalItems={actions.length}
          onPageChange={changePage}
          label="Páginas de buenas acciones"
        />

        {error && (
          <p role="alert" className="mt-4 rounded-2xl border border-red-400/60 bg-red-950/40 px-5 py-3 text-center text-sm font-semibold text-red-200">
            {error}
          </p>
        )}

        <div className="mt-4 flex flex-col-reverse gap-3 border-t border-white/15 pt-5 sm:flex-row sm:justify-end">
          <Button
            variant="outline"
            onClick={onClose}
            className="rounded-full border-white/40 bg-transparent px-8 py-3 text-base text-white hover:bg-white/10"
          >
            Cancelar
          </Button>
          {canAssign || canRequest ? (
            <Button
              onClick={onSubmit}
              disabled={total === 0 || isSaving}
              className="rounded-full border border-gold bg-gradient-to-r from-[#f5c542] to-[#d4af37] px-8 py-3 text-base font-extrabold text-ink shadow-[0_0_24px_rgba(212,175,55,0.45)] disabled:opacity-40"
            >
              <Star className="size-5 fill-ink" />
              {isSaving
                ? requestMode
                  ? 'Enviando...'
                  : 'Asignando...'
                : `${requestMode ? 'Solicitar' : 'Asignar'} ${total > 0 ? `+${formatPoints(total)}` : ''} pts`}
            </Button>
          ) : (
            <p className="self-center text-sm font-semibold text-white/70">
              {assignmentBlockReason ?? 'Solo un administrador puede asignar puntos'}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
