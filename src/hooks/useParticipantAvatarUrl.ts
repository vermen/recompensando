import { useEffect, useState } from 'react'
import { downloadParticipantAvatar } from '@/lib/participantAvatarRepository'

type AvatarSource = string | Blob | null

export function useParticipantAvatarUrl(source: AvatarSource): string | null {
  const [preview, setPreview] = useState<{ source: AvatarSource; url: string } | null>(null)

  useEffect(() => {
    if (!source) return

    let active = true
    let url: string | null = null
    const image =
      typeof source === 'string' ? downloadParticipantAvatar(source) : Promise.resolve(source)

    void image
      .then((blob) => {
        if (!active) return

        url = URL.createObjectURL(blob)
        setPreview({ source, url })
      })
      .catch(() => {
        if (active) setPreview(null)
      })

    return () => {
      active = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [source])

  return preview?.source === source ? preview.url : null
}
