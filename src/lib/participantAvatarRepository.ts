import { supabase } from '@/lib/supabase'

const bucket = 'participant-avatars'

export async function uploadParticipantAvatar(image: Blob): Promise<string> {
  const path = `${crypto.randomUUID()}.webp`
  const { error } = await supabase.storage.from(bucket).upload(path, image, {
    contentType: 'image/webp',
    cacheControl: '0',
    upsert: false,
  })

  if (error) throw error

  return path
}

export async function downloadParticipantAvatar(path: string): Promise<Blob> {
  const { data, error } = await supabase.storage.from(bucket).download(path)

  if (error) throw error

  return data
}

export async function deleteParticipantAvatar(path: string): Promise<void> {
  const { error } = await supabase.storage.from(bucket).remove([path])

  if (error) throw error
}
