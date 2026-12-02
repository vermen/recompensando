import { deleteParticipantAvatar, uploadParticipantAvatar } from '@/lib/participantAvatarRepository'
import {
  createParticipant,
  isParticipantAvatarReferenced,
  updateParticipant,
  type ParticipantInput,
  type ParticipantRecord,
} from '@/lib/participantRepository'
import type { ParticipantAvatarChange } from '@/types/family'

async function uploadAvatar(image: Blob): Promise<string> {
  try {
    return await uploadParticipantAvatar(image)
  } catch (error: unknown) {
    throw new Error('No se pudo subir la foto. Inténtalo de nuevo.', { cause: error })
  }
}

async function deleteUnusedAvatar(path: string): Promise<void> {
  try {
    if (!(await isParticipantAvatarReferenced(path))) await deleteParticipantAvatar(path)
  } catch {
    console.warn('No se pudo limpiar una foto de participante.')
  }
}

function isWriteRejection(error: unknown): boolean {
  if (!error || typeof error !== 'object' || !('code' in error)) return false

  const { code } = error
  // Datos inválidos, restricciones o permisos: la base rechazó la escritura.
  return typeof code === 'string' && /^(?:22...|23...|42501|PGRST204)$/.test(code)
}

async function confirmAvatarWrite(path: string, error: unknown): Promise<boolean> {
  if (isWriteRejection(error)) {
    await deleteUnusedAvatar(path)
    return false
  }

  try {
    if (await isParticipantAvatarReferenced(path)) return true
  } catch {
    // Si la escritura sigue sin confirmarse, no es seguro borrar el archivo.
  }
  console.warn('No se pudo confirmar el guardado de una foto de participante; no se borró el archivo.')
  return false
}

export async function saveParticipantWithAvatar(
  input: ParticipantInput,
  avatarChange: ParticipantAvatarChange,
  participant: ParticipantRecord | null,
): Promise<void> {
  const newPath = avatarChange.type === 'replace' ? await uploadAvatar(avatarChange.image) : null
  const changes = avatarChange.type === 'keep' ? input : { ...input, avatarPath: newPath }

  try {
    if (participant) {
      await updateParticipant(participant.id, changes)
    } else {
      await createParticipant(changes)
    }
  } catch (error: unknown) {
    if (!newPath || !(await confirmAvatarWrite(newPath, error))) throw error
  }

  if (avatarChange.type !== 'keep' && participant?.avatarPath) {
    await deleteUnusedAvatar(participant.avatarPath)
  }
}
