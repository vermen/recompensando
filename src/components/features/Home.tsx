import { useCallback, useEffect, useState } from 'react'
import { Award, ChevronDown, Loader2, UserPlus } from 'lucide-react'
import { defaultMemberId } from '@/data/family'
import { useFamilyView } from '@/hooks/useFamilyView'
import {
  createParticipant,
  fetchParticipants,
  updateParticipant,
  type ParticipantInput,
  type ParticipantRecord,
} from '@/lib/participantRepository'
import { fetchCatalog, fetchPointsByParticipant } from '@/lib/pointsRepository'
import type { PointsCatalog } from '@/lib/pointsRepository'
import { fetchCurrentUserRole } from '@/lib/userRoleRepository'
import type { UserRole } from '@/lib/userRoleRepository'
import type { Member, PointsSummary } from '@/types/family'
import { Button } from '@/components/ui/button'
import { FamilyHouseIcon } from '@/components/ui/family-house-icon'
import { ActionsPanel } from '@/components/features/ActionsPanel.tsx'
import { MemberCard } from '@/components/features/MemberCard.tsx'
import { ParticipantDialog } from '@/components/features/ParticipantDialog.tsx'
import { ParticipantFormDialog } from '@/components/features/participants/ParticipantFormDialog.tsx'
import { PointsReport } from '@/components/features/PointsReport.tsx'

export function Home() {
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
  const view = useFamilyView(remoteParticipants, {
    pointsByParticipant,
    actions: catalog?.actions ?? [],
    role,
    onAssigned: reloadPoints,
  })
  const [dialogOpen, setDialogOpen] = useState(false)
  const [formDialogOpen, setFormDialogOpen] = useState(false)
  const [editingParticipant, setEditingParticipant] = useState<ParticipantRecord | null>(null)
  const selectedMember =
    view.participants.find((member) => member.id === view.selectedMemberId) ?? null
  const reportMember =
    selectedMember ?? view.participants.find((member) => member.id === defaultMemberId) ?? null

  const loadAll = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const [participants, nextCatalog, nextRole] = await Promise.all([
        fetchParticipants(),
        fetchCatalog(),
        fetchCurrentUserRole(),
        reloadPoints(),
      ])
      setRemoteParticipants(participants)
      setCatalog(nextCatalog)
      setRole(nextRole)
    } catch (error: unknown) {
      setLoadError(error instanceof Error ? error.message : 'No se pudieron cargar los datos')
    } finally {
      setLoading(false)
    }
  }, [reloadPoints])

  useEffect(() => {
    // La carga inicial ocurre al montar; loadAll estabiliza sus dependencias y no crea un ciclo.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadAll()
  }, [loadAll])

  const openCreate = () => {
    setEditingParticipant(null)
    setFormDialogOpen(true)
  }

  const handleSaveParticipant = async (input: ParticipantInput) => {
    if (editingParticipant) {
      await updateParticipant(editingParticipant.id, input)
    } else {
      await createParticipant(input)
    }
    await loadAll()
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-ink text-cream">
      <div className="absolute inset-0 bg-[url('/images/familia-backdrop.png')] bg-cover bg-top" />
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
            onClick={view.openReport}
            className="flex h-auto items-center gap-3 rounded-full border-gold/80 bg-black/40 px-5 py-3 shadow-[0_0_25px_rgba(212,175,55,0.25)] hover:bg-black/60"
          >
            <Award className="size-8 text-gold sm:size-10" />
            <span className="text-left">
              <span className="block text-xs font-medium text-white/80">Mis Puntos</span>
              <span className="block text-2xl font-extrabold text-gold sm:text-3xl">
                {reportMember?.points ?? 0} pts
              </span>
            </span>
            <ChevronDown className="size-5 text-gold" />
          </Button>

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

          <Button
            variant="outline"
            onClick={() => setDialogOpen(true)}
            className="flex h-auto items-center gap-2 rounded-full border-gold/80 bg-black/40 px-5 py-3 text-sm font-bold text-gold hover:bg-black/60"
          >
            <UserPlus className="size-5" />
            Unirme con invitación
          </Button>
        </div>
      </header>

      <section
        aria-label="Participantes de Recompensando"
        className="relative z-10 mx-auto grid max-w-[1500px] grid-cols-1 gap-5 px-6 pb-16 sm:px-10 md:grid-cols-2 family-grid"
      >
        {view.participants.map((member) => (
          <MemberCard
            key={member.id}
            member={member}
            active={view.selectedMemberId === member.id}
            onClick={() => view.selectMember(member.id)}
          />
        ))}
      </section>

      <ActionsPanel
        member={selectedMember}
        actions={catalog?.actions ?? []}
        open={view.activePanel === 'actions'}
        selectedActionIds={view.selectedActionIds}
        canAssign={view.canAssign}
        isSaving={view.isSaving}
        assignmentBlockReason={view.assignmentBlockReason}
        error={view.error}
        onToggleAction={view.toggleAction}
        onAssign={view.assignActions}
        onClose={view.closePanel}
      />

      <PointsReport
        member={selectedMember}
        open={view.activePanel === 'report'}
        history={view.history}
        monthlyTotal={view.monthlyTotal}
        reward={catalog?.reward ?? null}
        monthFilter={view.monthFilter}
        loading={view.loading}
        error={view.error}
        onChangeMonthFilter={view.changeMonthFilter}
        onClose={view.closePanel}
      />

      <ParticipantDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onRegister={view.addParticipant}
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
