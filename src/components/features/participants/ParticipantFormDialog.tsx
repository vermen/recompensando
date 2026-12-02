import { useState, type FormEvent } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { ParticipantInput, ParticipantRecord } from '@/lib/participantRepository.ts'
import type { ParticipantType } from '@/types/family'

type ParticipantFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  participant: ParticipantRecord | null
  onSave: (input: ParticipantInput) => Promise<void>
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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const parsed = parseForm(form)
    if ('error' in parsed) {
      setError(parsed.error)
      return
    }

    setSaving(true)
    setError('')
    try {
      await onSave(parsed.input)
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
    <Dialog open={open} onOpenChange={onOpenChange}>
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
            disabled={saving}
            className="rounded-full bg-gold px-6 py-3 text-base font-extrabold text-ink transition hover:brightness-105 disabled:opacity-60 sm:col-span-2"
          >
            {saving ? 'Guardando…' : participant ? 'Guardar cambios' : 'Crear participante'}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
