import { useState } from 'react'
import { defaultMemberId } from '@/data/family'
import type { FamilyViewState } from '@/types/family'

const initialState: FamilyViewState = {
  selectedMemberId: null,
  selectedActionId: null,
  activePanel: 'none',
}

export function useFamilyView() {
  const [state, setState] = useState<FamilyViewState>(initialState)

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
    setState((current) => ({
      ...current,
      activePanel: 'none',
      selectedActionId: null,
    }))
  }

  return { ...state, selectMember, selectAction, openReport, closePanel, assignAction }
}
