import { useState } from 'react'
import { defaultMemberId, members } from '@/data/family'
import { invitationCode, seededParticipants } from '@/data/participants'
import {
  assignPoints,
  fetchHistory,
  fetchMonthlyTotal,
} from '@/lib/pointsRepository'
import { loadParticipants, saveParticipants } from '@/lib/participantStorage'
import type { UserRole } from '@/lib/userRoleRepository'
import type {
  FamilyViewState,
  GoodAction,
  Member,
  PointsEntry,
  PointsSummary,
  RegistrationInput,
} from '@/types/family'

const initialState: FamilyViewState = {
  selectedMemberId: null,
  selectedActionIds: [],
  activePanel: 'none',
}

export type FamilyViewExtras = {
  pointsByParticipant: Map<string, PointsSummary>
  actions: GoodAction[]
  role: UserRole | null
  onAssigned: () => void | Promise<void>
}

export type MonthFilter = 'month' | 'all'

function currentMonth(): string {
  return new Date().toISOString().slice(0, 7)
}

function messageFrom(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback
}

export function useFamilyView(
  initialParticipants: Member[] = [],
  extras: Partial<FamilyViewExtras> = {},
) {
  const {
    pointsByParticipant = new Map(),
    actions = [],
    role = null,
    onAssigned = () => {},
  } = extras

  const [state, setState] = useState<FamilyViewState>(initialState)
  const [addedParticipants, setAddedParticipants] = useState<Member[]>(() => loadParticipants())
  const [history, setHistory] = useState<PointsEntry[]>([])
  const [monthlyTotal, setMonthlyTotal] = useState(0)
  const [monthFilter, setMonthFilter] = useState<MonthFilter>('month')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const addedIds = new Set(addedParticipants.map((participant) => participant.id))
  const baseParticipants =
    initialParticipants.length > 0 ? initialParticipants : [...members, ...seededParticipants]
  const participants = [
    ...baseParticipants.filter((member) => !addedIds.has(member.id)),
    ...addedParticipants,
  ].map((member) => {
    const summary = pointsByParticipant.get(member.id)
    return summary ? { ...member, points: summary.totalPoints } : member
  })

  const selectedIsRemote = initialParticipants.some(
    (member) => member.id === state.selectedMemberId,
  )
  const canAssign = role === 'admin' && selectedIsRemote
  const assignmentBlockReason = !selectedIsRemote
    ? 'Este participante no está registrado en la base de datos'
    : role !== 'admin'
      ? 'Solo un administrador puede asignar puntos'
      : null

  const persistAdded = (next: Member[]) => {
    setAddedParticipants(next)
    saveParticipants(next)
  }

  const loadHistory = async (participantId: string, filter: MonthFilter) => {
    const isRemote = initialParticipants.some((member) => member.id === participantId)
    if (!isRemote) return

    const month = filter === 'month' ? currentMonth() : undefined
    setLoading(true)
    try {
      const [entries, total] = await Promise.all([
        fetchHistory(participantId, month),
        month ? fetchMonthlyTotal(participantId, month) : Promise.resolve(0),
      ])
      setHistory(entries)
      setMonthlyTotal(total)
    } catch (reason: unknown) {
      setError(messageFrom(reason, 'No se pudo cargar el historial'))
    } finally {
      setLoading(false)
    }
  }

  const selectMember = (id: string) => {
    setHistory([])
    setMonthlyTotal(0)
    setState({
      selectedMemberId: id,
      selectedActionIds: [],
      activePanel: 'actions',
    })
    void loadHistory(id, monthFilter)
  }

  const toggleAction = (id: string) => {
    setState((current) => {
      const next = current.selectedActionIds.includes(id)
        ? current.selectedActionIds.filter((item) => item !== id)
        : [...current.selectedActionIds, id]
      return { ...current, selectedActionIds: next }
    })
  }

  const openReport = () => {
    const participantId = state.selectedMemberId ?? defaultMemberId
    setHistory([])
    setMonthlyTotal(0)
    setState((current) => ({
      ...current,
      selectedMemberId: participantId,
      activePanel: 'report',
    }))
    void loadHistory(participantId, monthFilter)
  }

  const closePanel = () => {
    setState((current) => ({
      ...current,
      activePanel: 'none',
      selectedActionIds: [],
    }))
  }

  const clearMember = () => {
    setHistory([])
    setMonthlyTotal(0)
    setState({
      selectedMemberId: null,
      selectedActionIds: [],
      activePanel: 'none',
    })
  }

  const changeMonthFilter = (next: MonthFilter) => {
    setMonthFilter(next)
    if (state.selectedMemberId) void loadHistory(state.selectedMemberId, next)
  }

  const assignActions = async () => {
    const selected = actions.filter((action) => state.selectedActionIds.includes(action.id))
    const target = participants.find((member) => member.id === state.selectedMemberId)

    if (selected.length === 0 || !target) return

    if (!canAssign) {
      setError(assignmentBlockReason)
      return
    }

    setIsSaving(true)
    setError(null)

    try {
      await assignPoints(
        target.id,
        selected.map((action) => action.id),
      )
      await onAssigned()
      await loadHistory(target.id, monthFilter)
      setState((current) => ({ ...current, activePanel: 'none', selectedActionIds: [] }))
    } catch (reason: unknown) {
      setError(messageFrom(reason, 'No se pudieron asignar los puntos'))
    } finally {
      setIsSaving(false)
    }
  }

  const addParticipant = (input: RegistrationInput): boolean => {
    const code = input.code.replace(/\s/g, '').toUpperCase()
    if (code !== invitationCode) return false

    const participant: Member = {
      id: crypto.randomUUID(),
      name: input.name.trim(),
      role: input.type === 'familiar' ? 'Familiar' : 'Amigo',
      avatar: '',
      points: 0,
      trait: input.trait.trim(),
      type: input.type,
      birthDate: input.birthDate,
      relationship: input.relationship.trim(),
      email: input.email.trim(),
      // El código mock pertenece al núcleo familiar.
      invitedBy: '00000000-0000-4000-8000-000000000001',
    }

    persistAdded([...addedParticipants, participant])
    return true
  }

  return {
    ...state,
    participants,
    history,
    monthlyTotal,
    monthFilter,
    changeMonthFilter,
    canAssign,
    assignmentBlockReason,
    loading,
    error,
    isSaving,
    selectMember,
    clearMember,
    toggleAction,
    openReport,
    closePanel,
    assignActions,
    addParticipant,
  }
}
