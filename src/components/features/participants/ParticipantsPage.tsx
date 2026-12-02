import { useCallback, useEffect, useState } from 'react'
import { MemberCard } from '@/components/features/MemberCard.tsx'
import { ParticipantFormDialog } from '@/components/features/participants/ParticipantFormDialog.tsx'
import {
  createParticipant,
  deactivateParticipant,
  fetchAllParticipants,
  updateParticipant,
  type ParticipantInput,
  type ParticipantRecord,
} from '@/lib/participantRepository.ts'
import type { Member } from '@/types/family'

const buttonClass =
  'rounded-full border border-gold/60 px-4 py-2 text-sm font-bold text-gold transition hover:bg-gold/10 disabled:opacity-60'

function toMember(record: ParticipantRecord): Member {
  return {
    id: record.id,
    name: record.name,
    role: record.role,
    avatar: '',
    points: 0,
    trait: record.trait ?? '',
    type: record.participantType,
    birthDate: record.birthDate ?? undefined,
    relationship: record.relationship ?? undefined,
    email: record.email ?? undefined,
  }
}

export function ParticipantsPage() {
  const [participants, setParticipants] = useState<ParticipantRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<ParticipantRecord | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setParticipants(await fetchAllParticipants())
    } catch {
      setError('No se pudo cargar la lista de participantes. Revisa la conexión e inténtalo de nuevo.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // La carga inicial ocurre al montar; load es estable y no crea un ciclo.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load()
  }, [load])

  const openCreate = () => {
    setEditing(null)
    setDialogOpen(true)
  }

  const openEdit = (participant: ParticipantRecord) => {
    setEditing(participant)
    setDialogOpen(true)
  }

  const handleSave = async (input: ParticipantInput) => {
    if (editing) {
      await updateParticipant(editing.id, input)
    } else {
      await createParticipant(input)
    }
    await load()
  }

  const handleDeactivate = async (participant: ParticipantRecord) => {
    setBusyId(participant.id)
    try {
      await deactivateParticipant(participant.id)
      await load()
    } catch {
      setError(`No se pudo dar de baja a ${participant.name}. Inténtalo de nuevo.`)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 lg:px-8">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white sm:text-4xl">Participantes</h1>
          <p className="mt-1 text-cream/70">Alta, edición y baja de los participantes del hogar.</p>
        </div>
        <button type="button" onClick={openCreate} className={buttonClass}>
          Nuevo participante
        </button>
      </header>

      {error && (
        <div
          role="alert"
          className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-400/60 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-200"
        >
          <span>{error}</span>
          <button type="button" onClick={() => void load()} className={buttonClass}>
            Reintentar
          </button>
        </div>
      )}

      {loading ? (
        <p className="text-cream/70">Cargando participantes…</p>
      ) : participants.length === 0 ? (
        <p className="text-cream/70">Todavía no hay participantes registrados.</p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2">
          {participants.map((participant) => (
            <li key={participant.id} className="grid gap-3">
              {!participant.active && (
                <span className="w-fit rounded-full border border-line px-3 py-1 text-xs font-bold text-cream/60">
                  Dada de baja
                </span>
              )}

              <MemberCard
                member={toMember(participant)}
                active={false}
                onClick={() => openEdit(participant)}
              />

              {participant.active && (
                <button
                  type="button"
                  aria-label={`Dar de baja a ${participant.name}`}
                  disabled={busyId === participant.id}
                  onClick={() => void handleDeactivate(participant)}
                  className={buttonClass}
                >
                  {busyId === participant.id ? 'Dando de baja…' : 'Dar de baja'}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <ParticipantFormDialog
        key={`${dialogOpen}-${editing?.id ?? 'new'}`}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        participant={editing}
        onSave={handleSave}
      />
    </main>
  )
}
