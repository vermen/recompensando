-- Recompensando — migración ya aplicada en remoto (SPEC 07).
-- Esta versión espeja el historial del proyecto: no editar ni eliminar.
-- Para revertir, crear una migración nueva con una compensación.

create type participant_type as enum ('nuclear', 'familiar', 'amigo');

create table participants (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  name text not null check (length(trim(name)) > 0),
  role text not null,
  trait text not null,
  avatar_url text,
  participant_type participant_type not null default 'nuclear',
  birth_date date,
  relationship text,
  email text unique check (email is null or email = lower(email)),
  invited_by uuid references participants(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column participants.role is 'Etiqueta visible: Papá, Hija, Familiar, Amigo...';
comment on column participants.trait is 'Frase del perfil: Corazón del hogar, Líder del hogar...';
comment on column participants.relationship is 'Vínculo en texto libre: Primo, Amiga del cole...';

create index participants_type_idx on participants (participant_type);
create index participants_invited_by_idx on participants (invited_by);

alter table participants enable row level security;

create policy "leer participantes" on participants
  for select to authenticated using (true);

-- Ocho participantes semilla con UUID fijos.
insert into participants (id, name, role, trait, participant_type, avatar_url) values
  ('00000000-0000-4000-8000-000000000001', 'Vermen Rainer', 'Papá',                  'Líder del hogar',       'nuclear', '/photos/vermen.png'),
  ('00000000-0000-4000-8000-000000000002', 'Diana',          'Mamá',                  'Corazón del hogar',     'nuclear', '/photos/diana.png'),
  ('00000000-0000-4000-8000-000000000003', 'Samuel',         'Hijo mayor',            'Disciplina y esfuerzo', 'nuclear', '/photos/samuel.png'),
  ('00000000-0000-4000-8000-000000000004', 'Daniel',         'Hijo',                  'Constancia y ayuda',    'nuclear', '/photos/daniel.png'),
  ('00000000-0000-4000-8000-000000000005', 'Marianita',      'Hija',                  'Orden y colaboración',  'nuclear', '/photos/mariana.png'),
  ('00000000-0000-4000-8000-000000000006', 'Capi',           'Perrito de la familia', 'Alegría y compañía',    'nuclear', '/photos/capi.png');

insert into participants (id, name, role, trait, participant_type, birth_date, relationship, email, invited_by) values
  ('00000000-0000-4000-8000-000000000007', 'Luis', 'Familiar', 'Siempre ayuda sin que se lo pidan', 'familiar', '2001-05-14', 'Primo',          'luis@example.com', '00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000008', 'Ana',  'Amigo',   'Alegría compartida',                'amigo',    '1999-09-02', 'Amiga del cole', 'ana@example.com',  '00000000-0000-4000-8000-000000000002');
