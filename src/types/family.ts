export type ParticipantType = 'nuclear' | 'familiar' | 'amigo'

export type ParticipantAvatarChange =
  | { type: 'keep' }
  | { type: 'replace'; image: Blob }
  | { type: 'remove' }

export type Member = {
  id: string
  name: string
  role: string
  avatar: string
  avatarPath?: string
  points: number
  trait: string
  type: ParticipantType
  birthDate?: string
  relationship?: string
  email?: string
  invitedBy?: string
  history?: PointsEntry[]
}

export type RegistrationInput = {
  name: string
  trait: string
  birthDate: string
  type: 'familiar' | 'amigo'
  relationship: string
  email: string
  code: string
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
  assignmentId?: string
}

export type PointsSummary = {
  participantId: string
  totalPoints: number
  assignmentCount: number
}

export type Panel = 'none' | 'actions' | 'report'

export type FamilyViewState = {
  selectedMemberId: string | null
  reportMemberId: string | null
  selectedActionIds: string[]
  activePanel: Panel
}
