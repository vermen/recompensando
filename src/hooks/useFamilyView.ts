import { useState } from 'react'
import { defaultMemberId, goodActions, members } from '@/data/family'
import { invitationCode, seededParticipants } from '@/data/participants'
import { loadParticipants, saveParticipants } from '@/lib/participantStorage'
import type { FamilyViewState, Member, RegistrationInput } from '@/types/family'

const initialState: FamilyViewState = {
  selectedMemberId: null,
  selectedActionId: null,
  activePanel: 'none',
}

export function useFamilyView() {
  const [state, setState] = useState<FamilyViewState>(initialState)
  const [addedParticipants, setAddedParticipants] = useState<Member[]>(() => loadParticipants())

  const addedIds = new Set(addedParticipants.map((participant) => participant.id))
  const participants = [
    ...members.filter((member) => !addedIds.has(member.id)),
    ...seededParticipants.filter((member) => !addedIds.has(member.id)),
    ...addedParticipants,
  ]

  const persistAdded = (next: Member[]) => {
    setAddedParticipants(next)
    saveParticipants(next)
  }

  const selectMember = (id: string) => {
    setState({ selectedMemberId: id, selectedActionId: null, activePanel: 'actions' })
  }

  const selectAction = (id: string) => {
    setState((current) => ({ ...current, selectedActionId: id }))
  }

  const openReport = () => {
    setState((current) => ({
      ...current,
      selectedMemberId: current.selectedMemberId ?? defaultMemberId,
      activePanel: 'report',
    }))
  }

  const closePanel = () => {
    setState((current) => ({ ...current, activePanel: 'none' }))
  }

  const assignAction = () => {
    const action = goodActions.find((item) => item.id === state.selectedActionId)
    const target = participants.find((member) => member.id === state.selectedMemberId)

    if (action && target) {
      const updated: Member = { ...target, points: target.points + action.points }
      persistAdded([...addedParticipants.filter((member) => member.id !== updated.id), updated])
    }

    setState((current) => ({
      ...current,
      activePanel: 'none',
      selectedActionId: null,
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
      invitedBy: 'vermen',
    }

    persistAdded([...addedParticipants, participant])
    return true
  }

  return {
    ...state,
    participants,
    selectMember,
    selectAction,
    openReport,
    closePanel,
    assignAction,
    addParticipant,
  }
}
