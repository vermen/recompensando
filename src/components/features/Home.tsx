import { Award, ChevronDown } from 'lucide-react'
import { familyPoints, members } from '@/data/family'
import { useFamilyView } from '@/hooks/useFamilyView'
import { Button } from '@/components/ui/button'
import { ActionsPanel } from '@/components/features/ActionsPanel.tsx'
import { MemberCard } from '@/components/features/MemberCard.tsx'
import { PointsReport } from '@/components/features/PointsReport.tsx'

function FamilyHouseIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 45 50 12 92 45" />
      <path d="M18 42v48h64V42" />
      <circle cx="50" cy="52" r="7" />
      <circle cx="32" cy="64" r="6" />
      <circle cx="68" cy="64" r="6" />
      <path d="M32 70v20M68 70v20M50 59v31" />
    </svg>
  )
}

export function Home() {
  const view = useFamilyView()
  const selectedMember = members.find((member) => member.id === view.selectedMemberId) ?? null

  return (
    <main className="relative min-h-screen overflow-hidden bg-ink text-cream">
      <div className="absolute inset-0 bg-[url('/images/familia-backdrop.png')] bg-cover bg-top" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-ink/50 to-ink" />

      <header className="relative z-10 mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-6 px-6 py-8 sm:px-10">
        <div className="flex items-center gap-4 sm:gap-6">
          <FamilyHouseIcon className="size-16 shrink-0 text-gold drop-shadow-[0_0_12px_rgba(212,175,55,0.4)] sm:size-24" />
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">
              <span className="text-white">Familia</span> <span className="text-gold">Ayala</span>
            </h1>
            <p className="mt-2 text-sm text-white/70 sm:text-xl">
              Puntos • Recompensas • Hábitos • Convivencia
            </p>
            <div className="mt-3 h-[3px] w-48 rounded-full bg-gradient-to-r from-gold to-transparent sm:w-80" />
          </div>
        </div>

        <Button
          variant="outline"
          onClick={view.openReport}
          className="flex h-auto items-center gap-3 rounded-full border-gold/80 bg-black/40 px-5 py-3 shadow-[0_0_25px_rgba(212,175,55,0.25)] hover:bg-black/60"
        >
          <Award className="size-8 text-gold sm:size-10" />
          <span className="text-left">
            <span className="block text-xs font-medium text-white/80">Mis Puntos</span>
            <span className="block text-2xl font-extrabold text-gold sm:text-3xl">
              {familyPoints} pts
            </span>
          </span>
          <ChevronDown className="size-5 text-gold" />
        </Button>
      </header>

      <section
        aria-label="Miembros de la familia"
        className="relative z-10 mx-auto grid max-w-[1500px] grid-cols-1 gap-5 px-6 pb-16 sm:px-10 md:grid-cols-2 family-grid"
      >
        {members.map((member) => (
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
        selectedActionId={view.selectedActionId}
        onSelectAction={view.selectAction}
        onAssign={view.assignAction}
        onClose={view.closePanel}
      />

      <PointsReport
        member={selectedMember}
        open={view.activePanel === 'report'}
        onClose={view.closePanel}
      />
    </main>
  )
}
