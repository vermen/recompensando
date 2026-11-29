import { useState, type FormEvent } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { RegistrationInput } from '@/types/family'

type ParticipantDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onRegister: (input: RegistrationInput) => boolean
}

const emptyForm: RegistrationInput = {
  name: '',
  trait: '',
  birthDate: '',
  type: 'familiar',
  relationship: '',
  email: '',
  code: '',
}

const fieldClass =
  'w-full rounded-lg border border-line bg-panel-raised px-3 py-2 text-cream placeholder:text-muted focus:border-gold focus:outline-none'

export function ParticipantDialog({ open, onOpenChange, onRegister }: ParticipantDialogProps) {
  const [form, setForm] = useState<RegistrationInput>(emptyForm)
  const [error, setError] = useState('')
  const today = new Date().toISOString().slice(0, 10)

  const update = (key: keyof RegistrationInput, value: string) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!onRegister(form)) {
      setError('El código de invitación no es válido.')
      return
    }
    setError('')
    setForm(emptyForm)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[85vh] w-[calc(100vw-2rem)] max-w-xl overflow-y-auto border-gold/60 bg-panel text-cream"
        aria-describedby="participant-dialog-description"
      >
        <DialogHeader>
          <DialogTitle className="text-2xl font-extrabold text-white">
            Unirme como familiar o amigo
          </DialogTitle>
          <DialogDescription id="participant-dialog-description" className="text-gold">
            Completa tus datos con el código que te dieron en Recompensando.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-semibold" htmlFor="participant-name">
            Nombre
            <input
              id="participant-name"
              className={fieldClass}
              required
              value={form.name}
              onChange={(event) => update('name', event.target.value)}
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold" htmlFor="participant-type">
            Tipo
            <select
              id="participant-type"
              className={fieldClass}
              required
              value={form.type}
              onChange={(event) => update('type', event.target.value)}
            >
              <option value="familiar">Familiar</option>
              <option value="amigo">Amigo</option>
            </select>
          </label>

          <label className="grid gap-1 text-sm font-semibold sm:col-span-2" htmlFor="participant-trait">
            Frase o descripción
            <input
              id="participant-trait"
              className={fieldClass}
              required
              placeholder="Ej.: Corazón del hogar"
              value={form.trait}
              onChange={(event) => update('trait', event.target.value)}
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold" htmlFor="participant-birthdate">
            Fecha de nacimiento
            <input
              id="participant-birthdate"
              type="date"
              className={fieldClass}
              required
              max={today}
              value={form.birthDate}
              onChange={(event) => update('birthDate', event.target.value)}
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold" htmlFor="participant-relationship">
            Parentesco
            <input
              id="participant-relationship"
              className={fieldClass}
              required
              placeholder="Ej.: Primo, amiga del cole"
              value={form.relationship}
              onChange={(event) => update('relationship', event.target.value)}
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold sm:col-span-2" htmlFor="participant-email">
            Correo electrónico
            <input
              id="participant-email"
              type="email"
              className={fieldClass}
              required
              autoComplete="email"
              value={form.email}
              onChange={(event) => update('email', event.target.value)}
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold sm:col-span-2" htmlFor="participant-code">
            Código de invitación
            <input
              id="participant-code"
              className={fieldClass}
              required
              autoComplete="off"
              placeholder="7 K 4 P 9"
              value={form.code}
              onChange={(event) => {
                update('code', event.target.value)
                setError('')
              }}
            />
          </label>

          {error && (
            <p role="alert" className="sm:col-span-2 text-sm font-semibold text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="rounded-full bg-gold px-6 py-3 text-base font-extrabold text-ink transition hover:brightness-105 sm:col-span-2"
          >
            Unirme a Recompensando
          </button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
