import { useState, type CSSProperties } from 'react'
import { useParticipantAvatarUrl } from '@/hooks/useParticipantAvatarUrl'
import { cn } from '@/lib/utils'
import type { Member } from '@/types/family'

type ParticipantAvatarProps = {
  member: Pick<Member, 'name' | 'avatar' | 'avatarPath'>
  className?: string
  style?: CSSProperties
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

export function ParticipantAvatar({ member, className, style }: ParticipantAvatarProps) {
  const privateUrl = useParticipantAvatarUrl(member.avatarPath ?? null)
  const imageUrl = member.avatarPath ? privateUrl : member.avatar
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-full font-extrabold',
        className,
      )}
      style={style}
    >
      {imageUrl && imageUrl !== failedUrl ? (
        <img
          src={imageUrl}
          alt={member.name}
          className="size-full object-cover"
          onError={() => setFailedUrl(imageUrl)}
        />
      ) : (
        <span aria-hidden="true">{getInitials(member.name)}</span>
      )}
    </div>
  )
}
