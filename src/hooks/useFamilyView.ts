import { useRef, useState } from 'react'
import { members } from '@/data/family'
import { invitationCode, seededParticipants } from '@/data/participants'
import {
  assignPoints,
  fetchHistory,
  fetchMonthlyTotal,
} from '@/lib/pointsRepository'
import { requestPoints } from '@/lib/pointRequestRepository'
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
  reportMemberId: null,
  selectedActionIds: [],
  activePanel: 'none',
}

export type FamilyViewExtras = {
  pointsByParticipant: Map<string, PointsSummary>
  actions: GoodAction[]
  role: UserRole | null
  ownParticipantId: string | null
  onDataChanged: () => void | Promise<void>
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
    ownParticipantId = null,
    onDataChanged = () => {},
  } = extras

  const [state, setState] = useState<FamilyViewState>(initialState)
  const [addedParticipants, setAddedParticipants] = useState<Member[]>(() => loadParticipants())
  const [history, setHistory] = useState<PointsEntry[]>([])
  const [monthlyTotal, setMonthlyTotal] = useState(0)
  const [monthFilter, setMonthFilter] = useState<MonthFilter>('month')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  // Descarta respuestas de un participante o período que ya no está en el reporte.
  const historyRequest = useRef(0)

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
  const canRequest =
    role === 'member' &&
    selectedIsRemote &&
    ownParticipantId !== null &&
    state.selectedMemberId === ownParticipantId
  const assignmentBlockReason = !selectedIsRemote
    ? 'Este participante no está registrado en la base de datos'
    : role === 'admin'
      ? null
      : role === 'member'
        ? canRequest
          ? null
          : 'Solo puedes solicitar puntos para tu propio perfil'
        : 'Solo un administrador puede asignar puntos'

  const persistAdded = (next: Member[]) => {
    setAddedParticipants(next)
    saveParticipants(next)
  }

  const loadHistory = async (participantId: string | null, filter: MonthFilter) => {
    const requestId = ++historyRequest.current
    setHistory([])
    setMonthlyTotal(0)
    setError(null)

    if (!participantId || !initialParticipants.some((member) => member.id === participantId)) {
      setLoading(false)
      return
    }

    const month = filter === 'month' ? currentMonth() : undefined
    setLoading(true)
    try {
      const [entries, total] = await Promise.all([
        fetchHistory(participantId, month),
        month ? fetchMonthlyTotal(participantId, month) : Promise.resolve(0),
      ])
      if (requestId !== historyRequest.current) return
      setHistory(entries)
      setMonthlyTotal(total)
    } catch (reason: unknown) {
      if (requestId !== historyRequest.current) return
      setError(messageFrom(reason, 'No se pudo cargar el historial'))
    } finally {
      if (requestId === historyRequest.current) setLoading(false)
    }
  }

  const selectMember = (id: string) => {
    setState((current) => ({
      ...current,
      selectedMemberId: id,
      selectedActionIds: [],
      activePanel: 'actions',
    }))
  }

  const selectReportMember = (id: string) => {
    setState((current) => ({ ...current, reportMemberId: id }))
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
    setState((current) => ({
      ...current,
      reportMemberId: ownParticipantId,
      activePanel: 'report',
    }))
    void loadHistory(ownParticipantId, monthFilter)
  }

  const closePanel = () => {
    historyRequest.current += 1
    setHistory([])
    setMonthlyTotal(0)
    setLoading(false)
    setState((current) => ({
      ...current,
      activePanel: 'none',
      selectedActionIds: [],
      reportMemberId: null,
    }))
  }

  const clearMember = () => {
    historyRequest.current += 1
    setHistory([])
    setMonthlyTotal(0)
    setLoading(false)
    setState((current) => ({
      ...current,
      selectedMemberId: null,
      selectedActionIds: [],
      reportMemberId: null,
      activePanel: current.activePanel === 'report' ? 'none' : current.activePanel,
    }))
  }

  const changeMonthFilter = (next: MonthFilter) => {
    setMonthFilter(next)
    if (state.reportMemberId) void loadHistory(state.reportMemberId, next)
  }

  const submitActions = async () => {
    const selected = actions.filter((action) => state.selectedActionIds.includes(action.id))
    const target = participants.find((member) => member.id === state.selectedMemberId)

    if (selected.length === 0 || !target) return

    if (!canAssign && !canRequest) {
      setError(assignmentBlockReason)
      return
    }

    const isRequest = canRequest
    setIsSaving(true)
    setError(null)
    setNotice(null)

    try {
      if (isRequest) {
        await requestPoints(selected.map((action) => action.id))
      } else {
        await assignPoints(
          target.id,
          selected.map((action) => action.id),
        )
      }
      await onDataChanged()
      if (state.reportMemberId === target.id) await loadHistory(target.id, monthFilter)
      setState((current) => ({ ...current, activePanel: 'none', selectedActionIds: [] }))
      if (isRequest) setNotice('Solicitud enviada. Un administrador la revisará.')
    } catch (reason: unknown) {
      setError(
        messageFrom(
          reason,
          isRequest ? 'No se pudo enviar la solicitud' : 'No se pudieron asignar los puntos',
        ),
      )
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
    canRequest,
    assignmentBlockReason,
    loading,
    error,
    notice,
    isSaving,
    selectMember,
    selectReportMember,
    clearMember,
    toggleAction,
    openReport,
    closePanel,
    clearNotice: () => setNotice(null),
    submitActions,
    addParticipant,
  }
}
