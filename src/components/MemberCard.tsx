import type { Member } from '../data/members.ts'
import { progressFor, statusFor } from '../utils/progress.ts'

type MemberCardProps = {
  member: Member
  isActive: boolean
  onSelect: (id: string) => void
}

export function MemberCard({ member, isActive, onSelect }: MemberCardProps) {
  const progress = progressFor(member)

  return (
    <button
      type="button"
      className={`member-card${isActive ? ' member-card--active' : ''}`}
      aria-pressed={isActive}
      onClick={() => onSelect(member.id)}
    >
      <span className="member-card__avatar" aria-hidden="true">
        {member.initials}
      </span>
      <span className="member-card__name">{member.name}</span>
      <span className="member-card__points">{member.points} pts</span>
      <span className="member-card__track" aria-hidden="true">
        <span className="member-card__fill" style={{ width: `${progress}%` }} />
      </span>
      <span className="member-card__status">{statusFor(member)}</span>
    </button>
  )
}
