export type Member = {
  id: string
  name: string
  role: string
  avatar: string
  points: number
  trait: string
}

export type GoodAction = {
  id: string
  label: string
  points: number
  icon: string
}

export type Reward = {
  name: string
  cost: number
  icon: string
}

export type PointsEntry = {
  action: string
  date: string
  points: number
  icon: string
}

export type Panel = 'none' | 'actions' | 'report'

export type FamilyViewState = {
  selectedMemberId: string | null
  selectedActionId: string | null
  activePanel: Panel
}
