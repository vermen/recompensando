import type { Member } from '../data/members.ts'

const GOAL = 100

type ProgressPanelProps = {
  member: Member | null
}

function statusFor(member: Member): string {
  return member.points >= GOAL
    ? 'Recompensa disponible'
    : `Faltan ${GOAL - member.points} puntos`
}

export function ProgressPanel({ member }: ProgressPanelProps) {
  const points = member?.points ?? 0
  const progress = Math.min(points, GOAL)
  const status = member ? statusFor(member) : 'Aún no hay acciones registradas'

  return (
    <section className="progress-panel" aria-labelledby="progress-title">
      <h2 id="progress-title">Mi progreso</h2>
      {member && <p className="progress-panel__points">{points} pts</p>}
      <div
        className="progress-panel__track"
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={GOAL}
        aria-label={member ? `Progreso de ${member.name}` : 'Progreso'}
      >
        <div className="progress-panel__fill" style={{ width: `${progress}%` }} />
      </div>
      <p className="progress-panel__status">{status}</p>
    </section>
  )
}
