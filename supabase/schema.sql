-- Referencia para el futuro spec de Supabase. No se ejecuta en esta app.
-- Equivalencia: los campos camelCase de src/types/family.ts pasan a snake_case.

create type participant_type as enum ('nuclear', 'familiar', 'amigo');

create table participants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  trait text not null,
  avatar text,
  points integer not null default 0,
  type participant_type not null default 'nuclear',
  birth_date date,
  relationship text,
  email text unique,
  invited_by uuid references participants(id),
  created_at timestamptz not null default now()
);
