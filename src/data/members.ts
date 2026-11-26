export type Member = {
  id: string
  name: string
  initials: string
  points: number
}

export const members: Member[] = [
  { id: 'samuel', name: 'Samuel', initials: 'S', points: 75 },
  { id: 'daniel', name: 'Daniel', initials: 'D', points: 45 },
  { id: 'mariana', name: 'Mariana', initials: 'M', points: 100 },
]
