import { useEffect, useState, type FormEvent } from 'react'
import { ActionIcon, goodActionIconNames } from '@/components/ui/action-icon.tsx'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { GoodActionInput, GoodActionRecord } from '@/lib/goodActionsRepository.ts'

type GoodActionDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  action: GoodActionRecord | null
  onSave: (input: GoodActionInput) => Promise<void>
}

type FormState = {
  label: string
  points: string
  icon: string
}

const emptyForm: FormState = {
  label: '',
  points: '',
  icon: goodActionIconNames[0] ?? 'Heart',
}

const fieldClass =
  'w-full rounded-lg border border-line bg-panel-raised px-3 py-2 text-cream placeholder:text-muted focus:border-gold focus:outline-none'

function parseForm(form: FormState): { input: GoodActionInput } | { error: string } {
  const label = form.label.trim()
  if (!label) return { error: 'Escribe un nombre para la buena acción.' }

  const points = Number(form.points)
  if (!Number.isInteger(points) || points <= 0) {
    return { error: 'Los puntos deben ser un número entero mayor que 0.' }
  }

  if (!goodActionIconNames.includes(form.icon)) {
    return { error: 'Elige un icono de la lista.' }
  }

  return { input: { label, points, icon: form.icon } }
}

export function GoodActionDialog({
  open,
  onOpenChange,
  action,
  onSave,
}: GoodActionDialogProps) {
  const [form, setForm] = useState<FormState>(emptyForm)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setForm(
      action
        ? { label: action.label, points: String(action.points), icon: action.icon }
        : emptyForm,
    )
    setError('')
  }, [open, action])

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
    } catch {
      setError('No se pudo guardar la acción. Revisa la conexión e inténtalo de nuevo.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[85vh] w-[calc(100vw-2rem)] max-w-xl overflow-y-auto border-gold/60 bg-panel text-cream"
        aria-describedby="good-action-dialog-description"
      >
        <DialogHeader>
          <DialogTitle className="text-2xl font-extrabold text-white">
            {action ? 'Editar buena acción' : 'Nueva buena acción'}
          </DialogTitle>
          <DialogDescription id="good-action-dialog-description" className="text-gold">
            Define el nombre, los puntos y el icono que aparecerán en el catálogo.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <label className="grid gap-1 text-sm font-semibold" htmlFor="good-action-label">
            Nombre
            <input
              id="good-action-label"
              className={fieldClass}
              required
              placeholder="Ej.: Ayudó con la cena"
              value={form.label}
              onChange={(event) => setForm({ ...form, label: event.target.value })}
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold" htmlFor="good-action-points">
            Puntos
            <input
              id="good-action-points"
              type="number"
              min="1"
              step="1"
              className={fieldClass}
              required
              value={form.points}
              onChange={(event) => setForm({ ...form, points: event.target.value })}
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold" htmlFor="good-action-icon">
            Icono
            <select
              id="good-action-icon"
              className={fieldClass}
              required
              value={form.icon}
              onChange={(event) => setForm({ ...form, icon: event.target.value })}
            >
              {goodActionIconNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-center gap-2 rounded-lg border border-line bg-panel-raised px-3 py-2 text-sm">
            <ActionIcon name={form.icon} className="h-5 w-5 text-gold" />
            <span className="text-cream/70">Vista previa del icono</span>
          </div>

          {error && (
            <p role="alert" className="text-sm font-semibold text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-gold px-6 py-3 text-base font-extrabold text-ink transition hover:brightness-105 disabled:opacity-60"
          >
            {saving ? 'Guardando…' : action ? 'Guardar cambios' : 'Crear acción'}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
