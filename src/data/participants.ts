import type { Member } from '@/types/family'

export const invitationCode = '7K4P9'

export const seededParticipants: Member[] = [
  {
    id: '00000000-0000-4000-8000-000000000007',
    name: 'Luis',
    role: 'Familiar',
    avatar: '',
    points: 0,
    trait: 'Siempre ayuda sin que se lo pidan',
    type: 'familiar',
    birthDate: '2001-05-14',
    relationship: 'Primo',
    email: 'luis@example.com',
    invitedBy: '00000000-0000-4000-8000-000000000001',
  },
  {
    id: '00000000-0000-4000-8000-000000000008',
    name: 'Ana',
    role: 'Amigo',
    avatar: '',
    points: 0,
    trait: 'Alegría compartida',
    type: 'amigo',
    birthDate: '1999-09-02',
    relationship: 'Amiga del cole',
    email: 'ana@example.com',
    invitedBy: '00000000-0000-4000-8000-000000000002',
  },
]
