import { useCallback, useEffect, useState } from 'react'
import { Award, ChevronDown, Loader2, Star, UserPlus } from 'lucide-react'
import { useFamilyView } from '@/hooks/useFamilyView'
import { useAuthSession } from '@/hooks/useAuthSession'
import {
  deactivateParticipant,
  fetchAllParticipants,
  fetchOwnParticipantId,
  fetchParticipants,
  type ParticipantInput,
  type ParticipantRecord,
} from '@/lib/participantRepository'
import { fetchCatalog, fetchPointsByParticipant } from '@/lib/pointsRepository'
import type { PointsCatalog } from '@/lib/pointsRepository'
import { fetchPointRequests, type PointRequest } from '@/lib/pointRequestRepository'
import { saveParticipantWithAvatar } from '@/lib/saveParticipantWithAvatar'
import { fetchCurrentUserRole } from '@/lib/userRoleRepository'
import type { UserRole } from '@/lib/userRoleRepository'
import type { Member, ParticipantAvatarChange, PointsSummary } from '@/types/family'
import { Button } from '@/components/ui/button'
import { FamilyHouseIcon } from '@/components/ui/family-house-icon'
import { ActionsPanel } from '@/components/features/ActionsPanel.tsx'
import { MemberCard } from '@/components/features/MemberCard.tsx'
import { ParticipantFormDialog } from '@/components/features/participants/ParticipantFormDialog.tsx'
import { PointsReport } from '@/components/features/PointsReport.tsx'

const participantStatuses = [
  { value: 'active', label: 'Activos' },
  { value: 'inactive', label: 'Dados de baja' },
] as const

type ParticipantStatus = (typeof participantStatuses)[number]['value']

function toMember(participant: ParticipantRecord, points: number): Member {
  return {
    id: participant.id,
    name: participant.name,
    role: participant.role,
    avatar: participant.avatarUrl ?? '',
    avatarPath: participant.avatarPath ?? undefined,
    points,
    trait: participant.trait ?? '',
    type: participant.participantType,
    birthDate: participant.birthDate ?? undefined,
    relationship: participant.relationship ?? undefined,
    email: participant.email ?? undefined,
  }
}

export function Home() {
  const { user } = useAuthSession()
  const [ownParticipantId, setOwnParticipantId] = useState<string | null>(null)
  const [myRequests, setMyRequests] = useState<PointRequest[]>([])
  const [remoteParticipants, setRemoteParticipants] = useState<Member[]>([])
  const [catalog, setCatalog] = useState<PointsCatalog | null>(null)
  const [pointsByParticipant, setPointsByParticipant] = useState<Map<string, PointsSummary>>(
    new Map(),
  )
  const [role, setRole] = useState<UserRole | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const reloadPoints = useCallback(
    () => fetchPointsByParticipant().then(setPointsByParticipant),
    [],
  )
  const [formDialogOpen, setFormDialogOpen] = useState(false)
  const [editingParticipant, setEditingParticipant] = useState<ParticipantRecord | null>(null)
  const [participantStatus, setParticipantStatus] = useState<ParticipantStatus>('active')
  const [allParticipants, setAllParticipants] = useState<ParticipantRecord[]>([])
  const reloadMemberRequests = useCallback(async () => {
    if (role !== 'member' || !ownParticipantId) {
      setMyRequests([])
      return
    }
    try {
      setMyRequests(await fetchPointRequests(ownParticipantId))
    } catch {
      // La sección de solicitudes es secundaria; no bloquea la carga principal.
      setMyRequests([])
    }
  }, [role, ownParticipantId])
  const handleDataChanged = useCallback(async () => {
    await Promise.allSettled([reloadPoints(), reloadMemberRequests()])
  }, [reloadPoints, reloadMemberRequests])
  const view = useFamilyView(remoteParticipants, {
    pointsByParticipant,
    actions: catalog?.actions ?? [],
    role,
    ownParticipantId,
    onDataChanged: handleDataChanged,
  })
  const selectedMember =
    view.participants.find((member) => member.id === view.selectedMemberId) ?? null
  const ownMember = view.participants.find((member) => member.id === ownParticipantId) ?? null
  const canRequestOwn = role === 'member' && ownParticipantId !== null
  const reportMember =
    view.participants.find((member) => member.id === view.reportMemberId) ?? null
  const viewingInactive = role === 'admin' && participantStatus === 'inactive'
  const activeMembers = remoteParticipants.length > 0 ? view.participants : []
  const remoteIds = new Set(remoteParticipants.map((participant) => participant.id))
  const selectableMembers = activeMembers.filter((member) => remoteIds.has(member.id))
  const visibleMembers = (
    viewingInactive
      ? allParticipants
          .filter((participant) => !participant.active)
          .map((participant) =>
            toMember(participant, pointsByParticipant.get(participant.id)?.totalPoints ?? 0),
          )
      : activeMembers
  ).toSorted((a, b) => b.points - a.points)

  const loadAll = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const [participants, nextCatalog, nextRole, all, , nextOwnId] = await Promise.all([
        fetchParticipants(),
        fetchCatalog(),
        fetchCurrentUserRole(),
        fetchAllParticipants(),
        reloadPoints(),
        user ? fetchOwnParticipantId(user.id) : Promise.resolve(null),
      ])
      setRemoteParticipants(participants)
      setAllParticipants(all)
      setCatalog(nextCatalog)
      setRole(nextRole)
      setOwnParticipantId(nextOwnId)
      if (nextRole === 'member' && nextOwnId) {
        try {
          setMyRequests(await fetchPointRequests(nextOwnId))
        } catch {
          setMyRequests([])
        }
      } else {
        setMyRequests([])
      }
    } catch (error: unknown) {
      setLoadError(error instanceof Error ? error.message : 'No se pudieron cargar los datos')
    } finally {
      setLoading(false)
    }
  }, [reloadPoints, user])

  useEffect(() => {
    // La carga inicial ocurre al montar; loadAll estabiliza sus dependencias y no crea un ciclo.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadAll()
  }, [loadAll])

  const openCreate = () => {
    setEditingParticipant(null)
    setFormDialogOpen(true)
  }

  const handleOpenReport = () => {
    view.openReport()
    void reloadMemberRequests()
  }

  const handleSaveParticipant = async (
    input: ParticipantInput,
    avatarChange: ParticipantAvatarChange,
  ) => {
    await saveParticipantWithAvatar(input, avatarChange, editingParticipant)
    await loadAll()
  }

  const openEdit = (participant: ParticipantRecord) => {
    setEditingParticipant(participant)
    setFormDialogOpen(true)
  }

  const handleDeactivate = async (participant: ParticipantRecord) => {
    try {
      await deactivateParticipant(participant.id)
      if (view.selectedMemberId === participant.id) view.clearMember()
      await loadAll()
    } catch (error: unknown) {
      setLoadError(
        error instanceof Error
          ? error.message
          : `No se pudo dar de baja a ${participant.name}`,
      )
    }
  }

  const recordsById = new Map(allParticipants.map((participant) => [participant.id, participant]))

  return (
    <main className="relative min-h-screen overflow-hidden bg-ink text-cream">
      <div className="pointer-events-none fixed inset-0 bg-[url('/images/familia-backdrop.png')] bg-cover bg-top bg-no-repeat" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-ink/50 to-ink" />

      {loading && (
        <div className="relative z-20 mx-auto mt-4 flex w-fit items-center gap-3 rounded-full border border-gold/60 bg-black/60 px-5 py-2 text-sm font-semibold text-gold">
          <Loader2 className="size-4 animate-spin" />
          Cargando datos...
        </div>
      )}

      {loadError && (
        <div role="alert" className="relative z-20 mx-auto mt-4 flex w-fit flex-wrap items-center gap-3 rounded-full border border-gold/60 bg-black/60 px-5 py-2 text-sm font-semibold text-gold">
          <span>{loadError}</span>
          <Button
            variant="ghost"
            onClick={() => void loadAll()}
            className="h-auto p-0 text-xs font-bold text-white underline"
          >
            Reintentar
          </Button>
        </div>
      )}

      {view.notice && (
        <div role="status" className="relative z-20 mx-auto mt-4 flex w-fit flex-wrap items-center gap-3 rounded-full border border-emerald-400/60 bg-emerald-950/70 px-5 py-2 text-sm font-semibold text-emerald-200">
          <span>{view.notice}</span>
          <Button
            variant="ghost"
            onClick={view.clearNotice}
            className="h-auto p-0 text-xs font-bold text-white underline"
          >
            Cerrar
          </Button>
        </div>
      )}

      {role === 'member' && !ownParticipantId && !loading && (
        <div
          role="status"
          className="relative z-20 mx-auto mt-4 flex w-fit max-w-[92vw] flex-wrap items-center gap-3 rounded-2xl border border-gold/60 bg-black/60 px-5 py-3 text-sm font-semibold text-gold"
        >
          Tu cuenta no está vinculada a un participante activo. Pide a un administrador que la
          vincule para poder solicitar puntos.
        </div>
      )}

      <header className="relative z-10 mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-6 px-6 py-8 sm:px-10">
        <div className="flex items-center gap-4 sm:gap-6">
          <FamilyHouseIcon className="size-16 shrink-0 text-gold drop-shadow-[0_0_12px_rgba(212,175,55,0.4)] sm:size-24" />
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
              <span className="text-gold">Recompensando</span>
            </h1>
            <p className="mt-1 text-sm text-gold sm:text-xl">
              Puntos • Recompensas • Hábitos • Convivencia
            </p>
            <div className="mt-3 h-[3px] w-48 rounded-full bg-gradient-to-r from-gold to-transparent sm:w-80" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            onClick={handleOpenReport}
            disabled={loading}
            className="flex h-auto items-center gap-3 rounded-full border-gold/80 bg-black/40 px-5 py-3 shadow-[0_0_25px_rgba(212,175,55,0.25)] hover:bg-black/60"
          >
            <Award className="size-8 text-gold sm:size-10" />
            <span className="text-left">
              <span className="block text-xs font-medium text-white/80">Mis Puntos</span>
              <span className="block text-2xl font-extrabold text-gold sm:text-3xl">
                {ownMember?.points ?? 0} pts
              </span>
            </span>
            <ChevronDown className="size-5 text-gold" />
          </Button>

          {canRequestOwn && (
            <Button
              variant="outline"
              onClick={() => ownParticipantId && view.selectMember(ownParticipantId)}
              className="flex h-auto items-center gap-2 rounded-full border-gold/80 bg-black/40 px-5 py-3 text-sm font-bold text-gold hover:bg-black/60"
            >
              <Star className="size-5 fill-gold" />
              Solicitar puntos
            </Button>
          )}

          {role === 'admin' && (
            <Button
              variant="outline"
              onClick={openCreate}
              className="flex h-auto items-center gap-2 rounded-full border-gold/80 bg-black/40 px-5 py-3 text-sm font-bold text-gold hover:bg-black/60"
            >
              <UserPlus className="size-5" />
              Nuevo participante
            </Button>
          )}

        </div>
      </header>

      <section
        aria-label="Participantes de Recompensando"
        className="relative z-10 mx-auto max-w-[1500px] px-6 pb-16 sm:px-10"
      >
        {role === 'admin' && (
          <div className="mb-5 flex justify-end gap-2" role="group" aria-label="Estado de participantes">
            {participantStatuses.map(({ value, label }) => (
              <Button
                key={value}
                type="button"
                size="sm"
                variant={participantStatus === value ? 'default' : 'outline'}
                aria-pressed={participantStatus === value}
                onClick={() => setParticipantStatus(value)}
              >
                {label}
              </Button>
            ))}
          </div>
        )}

        {!loading && !loadError && visibleMembers.length === 0 && (
          <p role="status" className="rounded-lg border border-line bg-black/40 p-5 text-center text-cream">
            {viewingInactive ? 'No hay participantes dados de baja.' : 'No hay participantes activos.'}
          </p>
        )}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 family-grid">
          {visibleMembers.map((member) => {
            const record = recordsById.get(member.id)
            const inactive = record ? !record.active : false
            const canChoose =
              role === 'admin' || (role === 'member' && member.id === ownParticipantId)

            return (
              <div key={member.id} className="relative">
                {inactive && (
                  <span className="absolute left-3 top-3 z-20 rounded-full border border-line bg-black/60 px-2 py-1 text-[11px] font-bold text-cream/70">
                    Dada de baja
                  </span>
                )}
                <MemberCard
                  member={member}
                  active={view.selectedMemberId === member.id}
                  badge={
                    role === 'member' && member.id === ownParticipantId
                      ? 'Solicita tus puntos'
                      : undefined
                  }
                  onClick={
                    inactive || !canChoose ? undefined : () => view.selectMember(member.id)
                  }
                  onEdit={
                    role === 'admin' && record ? () => openEdit(record) : undefined
                  }
                  onDeactivate={
                    role === 'admin' && record?.active
                      ? () => void handleDeactivate(record)
                      : undefined
                  }
                />
              </div>
            )
          })}
        </div>
      </section>

      <ActionsPanel
        member={selectedMember}
        actions={catalog?.actions ?? []}
        open={view.activePanel === 'actions'}
        selectedActionIds={view.selectedActionIds}
        canAssign={view.canAssign}
        canRequest={view.canRequest}
        isSaving={view.isSaving}
        assignmentBlockReason={view.assignmentBlockReason}
        error={view.error}
        onToggleAction={view.toggleAction}
        onSubmit={view.submitActions}
        onClose={view.closePanel}
      />

      <PointsReport
        member={reportMember}
        hasOwnLink={ownParticipantId !== null}
        ownParticipantId={ownParticipantId}
        participants={selectableMembers}
        requests={role === 'member' ? myRequests : null}
        open={view.activePanel === 'report'}
        history={view.history}
        monthlyTotal={view.monthlyTotal}
        reward={catalog?.reward ?? null}
        monthFilter={view.monthFilter}
        loading={view.loading}
        error={view.error}
        onChangeMonthFilter={view.changeMonthFilter}
        onSelectMember={view.selectReportMember}
        onClose={view.closePanel}
      />

      <ParticipantFormDialog
        key={`${formDialogOpen}-${editingParticipant?.id ?? 'new'}`}
        open={formDialogOpen}
        onOpenChange={setFormDialogOpen}
        participant={editingParticipant}
        onSave={handleSaveParticipant}
      />
    </main>
  )
}
