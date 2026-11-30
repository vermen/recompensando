-- Recompensando — usuario staff y rol de administrador (SPEC 08).
-- El usuario de Auth se creó en el Dashboard; aquí solo se referencia su UUID.

create type app_role as enum ('admin', 'member');

create table user_roles (
  auth_user_id uuid primary key references auth.users(id) on delete cascade,
  role app_role not null default 'member',
  created_at timestamptz not null default now()
);

alter table user_roles enable row level security;

create policy "leer propio rol" on user_roles
  for select to authenticated
  using ((select auth.uid()) = auth_user_id);

-- Vermen (participante ...0001) es el usuario staff con rol admin.
insert into user_roles (auth_user_id, role)
values ('cc205fbb-7f5e-4112-93f0-74024c648eaf', 'admin');

update participants
set auth_user_id = 'cc205fbb-7f5e-4112-93f0-74024c648eaf'
where id = '00000000-0000-4000-8000-000000000001';
