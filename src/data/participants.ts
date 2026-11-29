import type { Member } from '@/types/family'

export const invitationCode = '7K4P9'

export const seededParticipants: Member[] = [
  {
    id: 'primo-luis',
    name: 'Luis',
    role: 'Familiar',
    avatar: '',
    points: 0,
    trait: 'Siempre ayuda sin que se lo pidan',
    type: 'familiar',
    birthDate: '2001-05-14',
    relationship: 'Primo',
    email: 'luis@example.com',
    invitedBy: 'vermen',
  },
  {
    id: 'amiga-ana',
    name: 'Ana',
    role: 'Amigo',
    avatar: '',
    points: 0,
    trait: 'Alegría compartida',
    type: 'amigo',
    birthDate: '1999-09-02',
    relationship: 'Amiga del cole',
    email: 'ana@example.com',
    invitedBy: 'diana',
  },
]
