import { useState, type ChangeEvent, type FormEvent } from 'react'
import { UserRound } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useParticipantAvatarUrl } from '@/hooks/useParticipantAvatarUrl'
import type { ParticipantInput, ParticipantRecord } from '@/lib/participantRepository.ts'
import { participantAvatarAccept, prepareParticipantAvatar } from '@/lib/prepareParticipantAvatar'
import type { ParticipantType } from '@/types/family'

export type ParticipantAvatarChange =
  | { type: 'keep' }
  | { type: 'replace'; image: Blob }
  | { type: 'remove' }

type ParticipantFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  participant: ParticipantRecord | null
  onSave: (input: ParticipantInput, avatarChange: ParticipantAvatarChange) => Promise<void>
}

type FormState = {
  name: string
  role: string
  trait: string
  participantType: ParticipantType
  birthDate: string
  relationship: string
  email: string
}

const participantTypes: ParticipantType[] = ['nuclear', 'familiar', 'amigo']

const emptyForm: FormState = {
  name: '',
  role: '',
  trait: '',
  participantType: 'familiar',
  birthDate: '',
  relationship: '',
  email: '',
}

const fieldClass =
  'w-full rounded-lg border border-line bg-panel-raised px-3 py-2 text-cream placeholder:text-muted focus:border-gold focus:outline-none'

function toForm(participant: ParticipantRecord | null): FormState {
  return participant
    ? {
        name: participant.name,
        role: participant.role,
        trait: participant.trait ?? '',
        participantType: participant.participantType,
        birthDate: participant.birthDate ?? '',
        relationship: participant.relationship ?? '',
        email: participant.email ?? '',
      }
    : emptyForm
}

function parseForm(form: FormState): { input: ParticipantInput } | { error: string } {
  const name = form.name.trim()
  if (!name) return { error: 'Escribe el nombre del participante.' }

  const role = form.role.trim()
  if (!role) return { error: 'Escribe la etiqueta del participante.' }

  if (!participantTypes.includes(form.participantType)) {
    return { error: 'Elige un tipo de participante válido.' }
  }

  const email = form.email.trim().toLowerCase()
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Escribe un correo electrónico válido o déjalo vacío.' }
  }

  return {
    input: {
      name,
      role,
      trait: form.trait || null,
      participantType: form.participantType,
      birthDate: form.birthDate || null,
      relationship: form.relationship || null,
      email: email || null,
    },
  }
}

export function ParticipantFormDialog({
  open,
  onOpenChange,
  participant,
  onSave,
}: ParticipantFormDialogProps) {
  const [form, setForm] = useState<FormState>(() => toForm(participant))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [avatarChange, setAvatarChange] = useState<ParticipantAvatarChange>({ type: 'keep' })
  const [photoError, setPhotoError] = useState('')
  const [processingPhoto, setProcessingPhoto] = useState(false)
  const [failedPreview, setFailedPreview] = useState<string | null>(null)
  const hasSavedPhoto = Boolean(participant?.avatarPath || participant?.avatarUrl)
  const savedPath = avatarChange.type === 'keep' ? participant?.avatarPath : null
  const previewUrl = useParticipantAvatarUrl(
    avatarChange.type === 'replace' ? avatarChange.image : savedPath ?? null,
  )
  const legacyUrl =
    avatarChange.type === 'keep' && !savedPath ? participant?.avatarUrl : null
  const photoUrl = previewUrl ?? legacyUrl
  const busy = saving || processingPhoto

  function changePhoto(change: ParticipantAvatarChange) {
    setAvatarChange(change)
    setPhotoError('')
  }

  const handlePhotoSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return

    setPhotoError('')
    setProcessingPhoto(true)
    try {
      const image = await prepareParticipantAvatar(file)
      setAvatarChange({ type: 'replace', image })
    } catch (photoError: unknown) {
      setPhotoError(photoError instanceof Error ? photoError.message : 'No se pudo preparar la foto.')
    } finally {
      setProcessingPhoto(false)
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return

    const parsed = parseForm(form)
    if ('error' in parsed) {
      setError(parsed.error)
      return
    }

    setSaving(true)
    setError('')
    try {
      await onSave(parsed.input, avatarChange)
      onOpenChange(false)
    } catch (saveError: unknown) {
      setError(
        saveError instanceof Error && saveError.message
          ? saveError.message
          : 'No se pudo guardar el participante. Revisa la conexión e inténtalo de nuevo.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !saving && onOpenChange(nextOpen)}>
      <DialogContent
        className="max-h-[85vh] w-[calc(100vw-2rem)] max-w-xl overflow-y-auto border-gold/60 bg-panel text-cream"
        aria-describedby="participant-form-description"
      >
        <DialogHeader>
          <DialogTitle className="text-2xl font-extrabold text-white">
            {participant ? 'Editar participante' : 'Nuevo participante'}
          </DialogTitle>
          <DialogDescription id="participant-form-description" className="text-gold">
            Completa los datos que aparecerán en la grilla y en el reporte de puntos.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-start gap-3 sm:col-span-2">
            <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-panel-raised text-gold">
              {photoUrl && failedPreview !== photoUrl ? (
                <img
                  src={photoUrl}
                  alt="Vista previa de la foto"
                  className="size-full object-cover"
                  onError={() => setFailedPreview(photoUrl)}
                />
              ) : (
                <UserRound className="size-7" aria-hidden="true" />
              )}
            </div>
            <div className="grid min-w-0 flex-1 gap-1">
              <label className="text-sm font-semibold" htmlFor="participant-form-photo">
                Foto (opcional)
              </label>
              <input
                id="participant-form-photo"
                type="file"
                accept={participantAvatarAccept}
                disabled={busy}
                aria-describedby="participant-form-photo-help"
                className={`${fieldClass} text-sm`}
                onChange={(event) => void handlePhotoSelect(event)}
              />
              <p id="participant-form-photo-help" className="text-xs text-muted">
                JPG, PNG o WebP. Máximo 5 MB.
              </p>
              {processingPhoto && (
                <p role="status" className="text-sm text-gold">Preparando foto…</p>
              )}
              {photoError && (
                <p role="alert" className="text-sm text-red-400">{photoError}</p>
              )}
              <div className="flex flex-wrap gap-x-3 text-sm text-gold">
                {hasSavedPhoto && avatarChange.type !== 'remove' && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => changePhoto({ type: 'remove' })}
                  >
                    Quitar foto
                  </button>
                )}
                {avatarChange.type !== 'keep' && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => changePhoto({ type: 'keep' })}
                  >
                    Deshacer cambio
                  </button>
                )}
              </div>
            </div>
          </div>

          <label className="grid gap-1 text-sm font-semibold" htmlFor="participant-form-name">
            Nombre
            <input
              id="participant-form-name"
              className={fieldClass}
              required
              placeholder="Ej.: Luis"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold" htmlFor="participant-form-role">
            Etiqueta
            <input
              id="participant-form-role"
              className={fieldClass}
              required
              placeholder="Ej.: Papá"
              value={form.role}
              onChange={(event) => setForm({ ...form, role: event.target.value })}
            />
          </label>

          <label
            className="grid gap-1 text-sm font-semibold sm:col-span-2"
            htmlFor="participant-form-trait"
          >
            Frase del perfil
            <input
              id="participant-form-trait"
              className={fieldClass}
              placeholder="Ej.: Corazón del hogar"
              value={form.trait}
              onChange={(event) => setForm({ ...form, trait: event.target.value })}
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold" htmlFor="participant-form-type">
            Tipo
            <select
              id="participant-form-type"
              className={fieldClass}
              required
              value={form.participantType}
              onChange={(event) =>
                setForm({ ...form, participantType: event.target.value as ParticipantType })
              }
            >
              {participantTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-1 text-sm font-semibold" htmlFor="participant-form-birthdate">
            Fecha de nacimiento
            <input
              id="participant-form-birthdate"
              type="date"
              className={fieldClass}
              value={form.birthDate}
              onChange={(event) => setForm({ ...form, birthDate: event.target.value })}
            />
          </label>

          <label
            className="grid gap-1 text-sm font-semibold"
            htmlFor="participant-form-relationship"
          >
            Parentesco
            <input
              id="participant-form-relationship"
              className={fieldClass}
              placeholder="Ej.: Primo, amiga del cole"
              value={form.relationship}
              onChange={(event) => setForm({ ...form, relationship: event.target.value })}
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold" htmlFor="participant-form-email">
            Correo electrónico
            <input
              id="participant-form-email"
              type="email"
              className={fieldClass}
              autoComplete="email"
              placeholder="Opcional"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
            />
          </label>

          {error && (
            <p role="alert" className="sm:col-span-2 text-sm font-semibold text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-gold px-6 py-3 text-base font-extrabold text-ink transition hover:brightness-105 disabled:opacity-60 sm:col-span-2"
          >
            {saving ? 'Guardando…' : participant ? 'Guardar cambios' : 'Crear participante'}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
