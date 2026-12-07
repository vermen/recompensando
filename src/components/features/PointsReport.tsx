import {
  Award,
  CalendarDays,
  ChevronDown,
  ClipboardCheck,
  Layers,
  Loader2,
  Star,
  Trophy,
} from 'lucide-react'
import { ParticipantAvatar } from '@/components/features/participants/ParticipantAvatar'
import type { MonthFilter } from '@/hooks/useFamilyView'
import type { PointRequest } from '@/lib/pointRequestRepository'
import {
  requestItemStatusStyles,
  requestStatusStyles,
  resolveRequestResult,
} from '@/components/features/requests/requestStatusStyles'
import { cn, formatPoints } from '@/lib/utils'
import type { Member, PointsEntry, Reward } from '@/types/family'
import { ActionIcon } from '@/components/ui/action-icon.tsx'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'

function formatRequestDate(value: string): string {
  return new Date(value).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })
}

type PointsReportProps = {
  member: Member | null
  hasOwnLink: boolean
  ownParticipantId: string | null
  participants: Member[]
  requests: PointRequest[] | null
  open: boolean
  history: PointsEntry[]
  monthlyTotal: number
  reward: Reward | null
  monthFilter: MonthFilter
  loading: boolean
  error: string | null
  onChangeMonthFilter: (next: MonthFilter) => void
  onSelectMember: (id: string) => void
  onClose: () => void
}

export function PointsReport({
  member,
  hasOwnLink,
  ownParticipantId,
  participants,
  requests,
  open,
  history,
  monthlyTotal,
  reward,
  monthFilter,
  loading,
  error,
  onChangeMonthFilter,
  onSelectMember,
  onClose,
}: PointsReportProps) {
  const points = member?.points ?? 0
  const progress = reward ? Math.min(Math.round((points / reward.cost) * 100), 100) : 0
  const remaining = reward ? Math.max(reward.cost - points, 0) : 0
  const isOwnProfile = member !== null && member.id === ownParticipantId
  const reportTitle = member && !isOwnProfile ? `Puntos de ${member.name}` : 'Mis Puntos'

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[94vh] max-w-5xl overflow-y-auto rounded-[28px] border-2 border-gold/70 bg-[radial-gradient(circle_at_80%_10%,#1c3b4f,#0d1726_50%,#0a101b)] p-5 text-cream shadow-[0_0_60px_rgba(212,175,55,0.2)] sm:p-6">
        <div className="flex items-center gap-4 pr-10">
          <Award className="size-12 shrink-0 text-gold" />
          <div>
            <DialogTitle className="text-3xl font-extrabold text-white sm:text-4xl">
              {reportTitle}
            </DialogTitle>
            <DialogDescription className="sr-only">Resumen de puntos y recompensas</DialogDescription>
          </div>
          <Trophy className="ml-auto hidden size-16 text-gold drop-shadow-[0_0_18px_rgba(212,175,55,0.5)] sm:block" />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-white/15 bg-black/25 px-4 py-3">
          <label htmlFor="report-participant" className="text-sm font-semibold text-white/70">
            Ver puntos de
          </label>
          <select
            id="report-participant"
            value={member?.id ?? ''}
            onChange={(event) => onSelectMember(event.target.value)}
            disabled={participants.length === 0}
            className="min-w-56 flex-1 rounded-full border border-gold/60 bg-[#12243a] px-5 py-2 pr-10 text-base font-semibold text-white outline-none focus:border-gold disabled:opacity-50 sm:w-80 sm:flex-none"
          >
            {!member && <option value="">Selecciona un participante</option>}
            {participants.map((participant) => (
              <option key={participant.id} value={participant.id}>
                {participant.name}
              </option>
            ))}
          </select>
        </div>

        {!hasOwnLink && (
          <p role="status" className="mt-3 rounded-2xl border border-gold/50 bg-black/40 px-4 py-3 text-sm font-semibold text-gold">
            Tu cuenta no está vinculada a un participante activo
          </p>
        )}

        {member && (
          <div className="mt-3 flex flex-wrap items-center gap-4 border-b border-white/15 pb-4">
            <ParticipantAvatar
              member={member}
              className="size-24 bg-gold text-4xl text-ink ring-4 ring-gold/80 sm:size-28"
            />
            <div className="min-w-0">
              <p className="text-3xl font-extrabold text-white sm:text-5xl">{member.name}</p>
              <p className="text-lg text-white/60 sm:text-2xl">{member.role}</p>
              {member.birthDate && (
                <p className="mt-1 flex items-center gap-2 text-gold">
                  <CalendarDays className="size-4" />
                  {member.birthDate.split('-').reverse().join('/')}
                </p>
              )}
            </div>
            <div className="ml-auto text-right sm:border-l sm:border-white/20 sm:pl-6">
              <span className="block text-sm text-white/70 sm:text-base">Puntos actuales</span>
              <span className="mt-1 inline-flex items-center gap-2 rounded-full border-2 border-gold bg-black/40 px-5 py-2 text-2xl font-extrabold text-gold sm:text-3xl">
                <Star className="size-6 fill-gold sm:size-7" />
                {formatPoints(points)} pts
              </span>
            </div>
          </div>
        )}

        <section className="mt-4 rounded-2xl border-2 border-gold/50 bg-[#122a3d]/70 p-4">
          <h3 className="text-lg font-semibold text-white sm:text-xl">Próxima recompensa</h3>
          {reward ? (
            <>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-xl border-2 border-gold/70 bg-black/40 shadow-[0_0_20px_rgba(212,175,55,0.3)]">
                  <ActionIcon name={reward.icon} className="size-8 text-gold" />
                </span>
                <div className="min-w-0">
                  <p className="text-xl font-bold text-white sm:text-2xl">{reward.name}</p>
                  <p className="mt-1 flex items-center gap-1 text-gold sm:text-lg">
                    <Star className="size-5 fill-gold" />
                    {formatPoints(reward.cost)} pts
                  </p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <Progress
                  value={progress}
                  className="h-4 flex-1 !bg-[#2a2f38] [&>div]:bg-gradient-to-r [&>div]:from-[#f5c542] [&>div]:to-gold"
                />
                <span className="whitespace-nowrap text-sm text-white sm:text-base">
                  {formatPoints(points)} / {formatPoints(reward.cost)} pts
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold text-gold">
                {remaining > 0
                  ? `Faltan ${formatPoints(remaining)} pts para la recompensa`
                  : '¡Recompensa alcanzada!'}
              </p>
            </>
          ) : (
            <p className="mt-3 text-sm text-white/60">No hay recompensas activas.</p>
          )}
        </section>

        <section className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 text-xl font-semibold text-white sm:text-2xl">
              <Layers className="size-6 text-gold" />
              Historial de puntos
              {loading && <Loader2 className="size-5 animate-spin text-gold" />}
            </h3>
            <Button
              variant="outline"
              onClick={() => onChangeMonthFilter(monthFilter === 'month' ? 'all' : 'month')}
              className="rounded-full border-white/40 bg-transparent text-sm text-white hover:bg-white/10"
            >
              {monthFilter === 'month' ? 'Este mes' : 'Ver todo'}
              <ChevronDown
                className={cn('size-4 transition-transform', monthFilter === 'all' && 'rotate-180')}
              />
            </Button>
          </div>

          {error && (
            <p role="alert" className="mt-2 rounded-2xl border border-red-400/60 bg-red-950/40 px-4 py-2 text-sm font-semibold text-red-200">
              {error}
            </p>
          )}

          <div className="mt-2 divide-y divide-white/10 rounded-2xl border border-white/15 bg-black/25">
            {history.length === 0 && !loading ? (
              <p className="p-4 text-center text-sm text-white/60">Sin movimientos en este periodo.</p>
            ) : (
              history.map((entry) => (
                <div
                  key={`${entry.assignmentId ?? entry.action}-${entry.date}-${entry.action}`}
                  className="flex items-center gap-3 p-2 sm:gap-4 sm:p-3"
                >
                  <ActionIcon name={entry.icon} className="size-6 shrink-0 text-gold sm:size-7" />
                  <span className="min-w-0 flex-1 truncate text-sm text-white sm:text-base">
                    {entry.action}
                  </span>
                  <span className="hidden items-center gap-1 whitespace-nowrap text-xs text-white/60 sm:flex sm:text-sm">
                    <CalendarDays className="size-4" />
                    {entry.date}
                  </span>
                  <span className="whitespace-nowrap rounded-full border border-emerald-500/50 bg-emerald-900/40 px-3 py-1 text-sm font-bold text-emerald-300">
                    +{entry.points} pts
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-4 rounded-2xl border border-gold/40 bg-[#16283a] p-4">
            <Star className="size-10 fill-gold text-gold" />
            <div>
              <p className="text-sm text-white/70 sm:text-base">Total del mes</p>
              <p className="text-xl font-extrabold text-gold sm:text-2xl">
                +{formatPoints(monthlyTotal)} pts
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-2xl border border-gold/40 bg-[#16283a] p-4">
            <CalendarDays className="size-10 text-gold" />
            <div>
              <p className="text-sm text-white/70 sm:text-base">Total acumulado</p>
              <p className="text-xl font-extrabold text-gold sm:text-2xl">
                {formatPoints(points)} pts
              </p>
            </div>
          </div>
        </div>

        {requests !== null && (
          <section className="mt-5 border-t border-white/15 pt-4">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold/80">
              Tu actividad
            </p>
            <h3 className="mt-1 flex items-center gap-2 text-xl font-semibold text-white sm:text-2xl">
              <ClipboardCheck className="size-6 text-gold" />
              Tus solicitudes
            </h3>
            <p className="mt-1 text-xs text-white/60">
              Solo tuyas; no cambian al consultar otro perfil.
            </p>
            <div className="mt-2 divide-y divide-white/10 rounded-2xl border border-white/15 bg-black/25">
              {requests.length === 0 ? (
                <p className="p-4 text-center text-sm text-white/60">
                  Aún no has enviado solicitudes de puntos.
                </p>
              ) : (
                requests.map((request) => {
                  const status = requestStatusStyles[resolveRequestResult(request)]
                  const isPending = request.status === 'pending'
                  const approvedCount = request.items.filter(
                    (item) => item.status === 'approved',
                  ).length

                  return (
                    <div key={request.id} className="p-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm text-white sm:text-base">
                            {isPending
                              ? `${request.items.length} acciones solicitadas`
                              : `${approvedCount} de ${request.items.length} acciones aprobadas`}
                          </p>
                          <p className="mt-1 text-xs text-white/60">
                            {formatRequestDate(request.createdAt)} ·{' '}
                            {isPending
                              ? `${formatPoints(request.totalPoints)} pts solicitados`
                              : `+${formatPoints(request.approvedPoints)} pts aprobados`}
                            {request.reviewNote ? ` · ${request.reviewNote}` : ''}
                          </p>
                        </div>
                        <span
                          className={cn(
                            'rounded-full border px-3 py-1 text-xs font-bold',
                            status.className,
                          )}
                        >
                          {status.label}
                        </span>
                      </div>

                      <ul className="mt-2 grid gap-1">
                        {request.items.map((item) => {
                          const itemStatus = requestItemStatusStyles[item.status]

                          return (
                            <li
                              key={item.itemId}
                              className="flex items-center gap-2 text-xs text-white/70"
                            >
                              {!isPending && (
                                <span
                                  className={cn(
                                    'whitespace-nowrap rounded-full border px-2 py-0.5 font-bold',
                                    itemStatus.className,
                                  )}
                                >
                                  {itemStatus.label}
                                </span>
                              )}
                              <span className="min-w-0 flex-1 truncate">{item.label}</span>
                              <span className="whitespace-nowrap font-bold text-gold">
                                +{item.points} pts
                              </span>
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                  )
                })
              )}
            </div>
          </section>
        )}
      </DialogContent>
    </Dialog>
  )
}
