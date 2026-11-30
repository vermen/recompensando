import type { GoodAction, Member, PointsEntry, Reward } from '@/types/family'

export const familyPoints = 750

export const defaultMemberId = '00000000-0000-4000-8000-000000000003'

export const members: Member[] = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    name: 'Vermen',
    role: 'Papá',
    avatar: '/photos/vermen.png',
    points: 1250,
    trait: 'Líder del hogar',
    type: 'nuclear',
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    name: 'Diana',
    role: 'Mamá',
    avatar: '/photos/diana.png',
    points: 1180,
    trait: 'Corazón del hogar',
    type: 'nuclear',
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    name: 'Samuel',
    role: 'Hijo mayor',
    avatar: '/photos/samuel.png',
    points: 820,
    trait: 'Disciplina y esfuerzo',
    type: 'nuclear',
  },
  {
    id: '00000000-0000-4000-8000-000000000004',
    name: 'Daniel',
    role: 'Hijo',
    avatar: '/photos/daniel.png',
    points: 690,
    trait: 'Constancia y ayuda',
    type: 'nuclear',
  },
  {
    id: '00000000-0000-4000-8000-000000000005',
    name: 'Marianita',
    role: 'Hija',
    avatar: '/photos/mariana.png',
    points: 720,
    trait: 'Orden y colaboración',
    type: 'nuclear',
  },
  {
    id: '00000000-0000-4000-8000-000000000006',
    name: 'Capi',
    role: 'Perrito de la familia',
    avatar: '/photos/capi.png',
    points: 340,
    trait: 'Alegría y compañía',
    type: 'nuclear',
  },
]

export const goodActions: GoodAction[] = [
  { id: 'bed', label: 'Tendió su cama', points: 30, icon: 'BedDouble' },
  { id: 'laundry', label: 'Ayudó con la lavadora', points: 40, icon: 'WashingMachine' },
  { id: 'dishes', label: 'Lavó los platos después de la cena', points: 50, icon: 'Utensils' },
  { id: 'sweep', label: 'Barrió o aseó un espacio', points: 40, icon: 'Paintbrush' },
  { id: 'trash', label: 'Sacó la basura', points: 30, icon: 'Trash2' },
  { id: 'homework', label: 'Realizó sus tareas a tiempo', points: 100, icon: 'BookOpen' },
  { id: 'plants', label: 'Cuidó las plantas', points: 30, icon: 'Sprout' },
  { id: 'family', label: 'Ayudó a un familiar', points: 50, icon: 'Users' },
  { id: 'respect', label: 'Mostró respeto y buena actitud', points: 50, icon: 'Heart' },
]

export const reward: Reward = {
  name: 'Tiempo extra de videojuegos',
  cost: 1000,
  icon: 'Gamepad2',
}

export const pointsHistory: PointsEntry[] = [
  {
    action: 'Lavó los platos después de la cena',
    date: '24 nov 2026',
    points: 50,
    icon: 'Utensils',
  },
  { action: 'Tendió su cama', date: '23 nov 2026', points: 30, icon: 'BedDouble' },
  {
    action: 'Ayudó con la lavadora',
    date: '22 nov 2026',
    points: 40,
    icon: 'WashingMachine',
  },
  {
    action: 'Terminó sus tareas a tiempo',
    date: '21 nov 2026',
    points: 100,
    icon: 'BookOpen',
  },
  { action: 'Ordenó su habitación', date: '20 nov 2026', points: 50, icon: 'Brush' },
]
