import { useState } from 'react'
import { defaultMemberId, goodActions, members } from '@/data/family'
import { invitationCode, seededParticipants } from '@/data/participants'
import { loadParticipants, saveParticipants } from '@/lib/participantStorage'
import type { FamilyViewState, Member, RegistrationInput } from '@/types/family'

const initialState: FamilyViewState = {
  selectedMemberId: null,
  selectedActionIds: [],
  activePanel: 'none',
}

export function useFamilyView(initialParticipants: Member[] = []) {
  const [state, setState] = useState<FamilyViewState>(initialState)
  const [addedParticipants, setAddedParticipants] = useState<Member[]>(() => loadParticipants())

  const addedIds = new Set(addedParticipants.map((participant) => participant.id))
  const baseParticipants =
    initialParticipants.length > 0 ? initialParticipants : [...members, ...seededParticipants]
  const participants = [
    ...baseParticipants.filter((member) => !addedIds.has(member.id)),
    ...addedParticipants,
  ]

  const persistAdded = (next: Member[]) => {
    setAddedParticipants(next)
    saveParticipants(next)
  }

  const selectMember = (id: string) => {
    setState({
      selectedMemberId: id,
      selectedActionIds: [],
      activePanel: 'actions',
    })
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
      selectedMemberId: current.selectedMemberId ?? defaultMemberId,
      activePanel: 'report',
    }))
  }

  const closePanel = () => {
    setState((current) => ({
      ...current,
      activePanel: 'none',
      selectedActionIds: [],
    }))
  }

  const assignActions = () => {
    const selected = goodActions.filter((action) => state.selectedActionIds.includes(action.id))
    const total = selected.reduce((sum, action) => sum + action.points, 0)
    const target = participants.find((member) => member.id === state.selectedMemberId)

    if (selected.length > 0 && target) {
      const date = new Date().toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
      const updated: Member = {
        ...target,
        points: target.points + total,
        history: [
          ...(target.history ?? []),
          ...selected.map((action) => ({
            action: action.label,
            date,
            points: action.points,
            icon: action.icon,
          })),
        ],
      }
      persistAdded([...addedParticipants.filter((member) => member.id !== updated.id), updated])
    }

    setState((current) => ({
      ...current,
      activePanel: 'none',
      selectedActionIds: [],
    }))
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
    selectMember,
    toggleAction,
    openReport,
    closePanel,
    assignActions,
    addParticipant,
  }
}
