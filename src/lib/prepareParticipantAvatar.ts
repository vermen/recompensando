const acceptedTypes = ['image/jpeg', 'image/png', 'image/webp']
const maxInputBytes = 5_000_000
const maxOutputBytes = 1_048_576
const maxSide = 512
const outputType = 'image/webp'

export const participantAvatarAccept = acceptedTypes.join(',')

export async function prepareParticipantAvatar(file: File): Promise<Blob> {
  if (!acceptedTypes.includes(file.type)) {
    throw new Error('Elige una foto en formato JPG, PNG o WebP.')
  }
  if (file.size > maxInputBytes) {
    throw new Error('La foto no puede pesar más de 5 MB.')
  }

  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error('No se pudo abrir la foto. Elige otro archivo.')
  })

  try {
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))

    const context = canvas.getContext('2d')
    if (!context) throw new Error('No se pudo preparar la foto en este navegador.')

    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const image = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, outputType, 0.85)
    })

    if (!image || image.type !== outputType || image.size > maxOutputBytes) {
      throw new Error('No se pudo reducir la foto. Elige otra imagen.')
    }

    return image
  } finally {
    bitmap.close()
  }
}
