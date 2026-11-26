import type { Member } from '../data/members.ts'
import { GOAL, progressFor, statusFor } from '../utils/progress.ts'

type ProgressPanelProps = {
  member: Member | null
}

export function ProgressPanel({ member }: ProgressPanelProps) {
  const progress = progressFor(member)
  const status = statusFor(member)

  return (
    <section className="progress-panel" aria-labelledby="progress-title">
      <h2 id="progress-title">Mi progreso</h2>
      {member && <p className="progress-panel__points">{member.points} pts</p>}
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
