import { useState } from 'react'
import { Award, ChevronDown, UserPlus } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { defaultMemberId } from '@/data/family'
import { useFamilyView } from '@/hooks/useFamilyView'
import { Button } from '@/components/ui/button'
import { FamilyHouseIcon } from '@/components/ui/family-house-icon'
import { ActionsPanel } from '@/components/features/ActionsPanel.tsx'
import { MemberCard } from '@/components/features/MemberCard.tsx'
import { ParticipantDialog } from '@/components/features/ParticipantDialog.tsx'
import { PointsReport } from '@/components/features/PointsReport.tsx'

export function Home() {
  const view = useFamilyView()
  const [dialogOpen, setDialogOpen] = useState(false)
  const selectedMember =
    view.participants.find((member) => member.id === view.selectedMemberId) ?? null
  const reportMember =
    selectedMember ?? view.participants.find((member) => member.id === defaultMemberId) ?? null
  const [searchParams] = useSearchParams()
  const loginNotice = searchParams.get('login') === 'ok'

  return (
    <main className="relative min-h-screen overflow-hidden bg-ink text-cream">
      <div className="absolute inset-0 bg-[url('/images/familia-backdrop.png')] bg-cover bg-top" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-ink/50 to-ink" />

      {loginNotice && (
        <p className="relative z-20 mx-auto mt-4 w-fit rounded-full border border-gold/60 bg-black/60 px-5 py-2 text-sm font-semibold text-gold">
          Sesión iniciada (demo)
        </p>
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
        open={view.activePanel === 'actions'}
        selectedActionIds={view.selectedActionIds}
        onToggleAction={view.toggleAction}
        onAssign={view.assignActions}
        onClose={view.closePanel}
      />

      <PointsReport
        member={selectedMember}
        open={view.activePanel === 'report'}
        onClose={view.closePanel}
      />

      <ParticipantDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onRegister={view.addParticipant}
      />
    </main>
  )
}
