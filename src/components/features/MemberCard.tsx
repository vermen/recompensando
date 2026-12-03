import {
  Dumbbell,
  Heart,
  Mountain,
  PawPrint,
  Pencil,
  Rocket,
  Sparkles,
  Sprout,
  Star,
  UserMinus,
  type LucideIcon,
} from 'lucide-react'
import { ParticipantAvatar } from '@/components/features/participants/ParticipantAvatar'
import { Card, CardContent } from '@/components/ui/card'
import { cn, formatPoints } from '@/lib/utils'
import type { Member } from '@/types/family'

type MemberCardProps = {
  member: Member
  active: boolean
  badge?: string
  onClick?: () => void
  onEdit?: () => void
  onDeactivate?: () => void
}

type CardTheme = {
  border: string
  from: string
  to: string
  glow: string
}

const themes: Record<string, CardTheme> = {
  vermen: { border: '#d4af37', from: '#123354', to: '#0a1727', glow: '#3569a8' },
  diana: { border: '#c96b76', from: '#4a1f2e', to: '#200f18', glow: '#a13a50' },
  samuel: { border: '#49a88f', from: '#0e443d', to: '#0a2020', glow: '#2b8e73' },
  daniel: { border: '#8171bd', from: '#302750', to: '#15122b', glow: '#6a56ad' },
  mariana: { border: '#ca679a', from: '#4b1f3d', to: '#220f26', glow: '#a83e72' },
  capi: { border: '#c69248', from: '#4b3519', to: '#241809', glow: '#b07a2c' },
}

const traitIcons: Record<string, LucideIcon> = {
  vermen: Mountain,
  diana: Heart,
  samuel: Rocket,
  daniel: Dumbbell,
  mariana: Sprout,
  capi: PawPrint,
}

const actionClass =
  'flex items-center gap-1 rounded-full border border-gold/40 bg-black/40 px-2.5 py-1 text-[11px] font-bold text-gold/80 backdrop-blur-sm transition hover:border-gold hover:bg-gold/15 hover:text-gold'

export function MemberCard({
  member,
  active,
  badge,
  onClick,
  onEdit,
  onDeactivate,
}: MemberCardProps) {
  const theme = themes[member.id] ?? themes.vermen
  const TraitIcon = traitIcons[member.id] ?? Sparkles
  const hasActions = Boolean(onEdit || onDeactivate)

  return (
    <div className="group relative w-full rounded-[22px]">
      {onClick && (
        <button
          type="button"
          onClick={onClick}
          aria-pressed={active}
          aria-label={`Seleccionar a ${member.name}`}
          className="absolute inset-0 z-10 rounded-[22px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
        />
      )}

      {(onEdit || onDeactivate) && (
        <div className="absolute bottom-3 right-3 z-20 flex gap-1">
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              aria-label={`Editar a ${member.name}`}
              title="Editar"
              className={actionClass}
            >
              <Pencil className="size-3.5" />
              Editar
            </button>
          )}
          {onDeactivate && (
            <button
              type="button"
              onClick={onDeactivate}
              aria-label={`Dar de baja a ${member.name}`}
              title="Dar de baja"
              className={actionClass}
            >
              <UserMinus className="size-3.5" />
              Dar de baja
            </button>
          )}
        </div>
      )}

      <Card
        className="relative min-h-[260px] overflow-hidden rounded-[22px] border-2 p-0 shadow-[0_18px_40px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:-translate-y-1"
        style={{ borderColor: theme.border, background: `linear-gradient(135deg, ${theme.from}, ${theme.to})` }}
      >
        <svg
          viewBox="0 0 460 260"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`wave-${member.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={theme.glow} stopOpacity="0.18" />
              <stop offset="1" stopColor={theme.glow} stopOpacity="0.62" />
            </linearGradient>
          </defs>
          <path
            d="M0 170 Q230 134 460 170 L460 260 L0 260 Z"
            fill={`url(#wave-${member.id})`}
          />
          <path
            d="M0 170 Q230 134 460 170"
            fill="none"
            stroke={theme.border}
            strokeOpacity="0.55"
            strokeWidth="1.5"
          />
        </svg>
        <CardContent className="relative flex min-h-[260px] flex-col justify-between p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <ParticipantAvatar
              member={member}
              className="size-28 text-3xl text-[#0a1a2b] sm:size-32"
              style={{
                backgroundColor: theme.border,
                boxShadow: `0 0 0 4px ${theme.border}, 0 10px 24px rgba(0,0,0,0.5)`,
              }}
            />
            <div className="min-w-0">
              <h3 className="text-3xl font-extrabold leading-none tracking-tight text-white">
                {member.name}
              </h3>
              <p className="mt-1 text-lg text-white/60 sm:text-xl">{member.role}</p>
              <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-gold/60 bg-black/35 px-3 py-1 sm:px-4 sm:py-2">
                <Star className="size-5 fill-gold text-gold sm:size-6" />
                <span className="whitespace-nowrap text-lg font-bold text-gold sm:text-2xl">
                  {formatPoints(member.points)} pts
                </span>
              </div>
            </div>
          </div>
          <div
            className={cn(
              'relative z-10 mt-auto flex flex-wrap items-center gap-3 pt-6',
              hasActions ? 'pb-8 pr-24 sm:pr-32' : 'pb-1',
            )}
          >
            <TraitIcon className="size-6 shrink-0 text-white/80" />
            <span className="text-base text-white/90 sm:text-lg">{member.trait}</span>
            {badge && (
              <span
                onClick={onClick}
                aria-hidden="true"
                className="ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold bg-gradient-to-r from-[#f5c542] to-[#d4af37] px-4 py-2 text-xs font-extrabold text-ink shadow-[0_0_22px_rgba(212,175,55,0.55)] sm:text-sm"
              >
                <Star className="size-4 fill-ink" />
                {badge}
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
