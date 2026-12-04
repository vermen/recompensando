-- Recompensando — esquema ejecutable (PostgreSQL / Supabase)
-- Diseño, cardinalidad y 3FN: ver README.md en esta misma carpeta.
-- Los puntos se derivan de los items de asignación; no se guardan en participants.

-- Tipos
create type participant_type as enum ('nuclear', 'familiar', 'amigo');
create type invitation_status as enum ('pendiente', 'usada', 'expirada');
create type app_role as enum ('admin', 'member');

-- Roles de acceso
create table user_roles (
  auth_user_id uuid primary key references auth.users(id) on delete cascade,
  role app_role not null default 'member',
  created_at timestamptz not null default now()
);

-- Participantes
create table participants (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  name text not null check (length(trim(name)) > 0),
  role text not null,
  trait text not null,
  avatar_url text,
  avatar_path text unique constraint participants_avatar_path_format
    check (avatar_path ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}[.]webp$'),
  participant_type participant_type not null default 'nuclear',
  birth_date date,
  relationship text,
  email text unique check (email is null or email = lower(email)),
  invited_by uuid references participants(id) on delete set null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column participants.role is 'Etiqueta visible: Papá, Hija, Familiar, Amigo...';
comment on column participants.trait is 'Frase del perfil: Corazón del hogar, Líder del hogar...';
comment on column participants.relationship is 'Vínculo en texto libre: Primo, Amiga del cole...';
comment on column participants.avatar_path is 'Ruta del objeto en el bucket privado participant-avatars.';

-- Catálogo de buenas acciones
create table good_actions (
  id text primary key,
  label text not null,
  points integer not null check (points > 0),
  icon text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Asignación múltiple de puntos (una fila por clic en «Asignar puntos»)
create table point_assignments (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references participants(id) on delete cascade,
  assigned_by uuid references participants(id) on delete set null,
  note text,
  created_at timestamptz not null default now()
);

create table point_assignment_items (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references point_assignments(id) on delete cascade,
  action_id text not null references good_actions(id) on delete restrict,
  points integer not null check (points > 0),
  created_at timestamptz not null default now(),
  constraint una_accion_por_asignacion unique (assignment_id, action_id)
);

-- Recompensas (el canje aún no está implementado en la app)
create table rewards (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  cost integer not null check (cost > 0),
  icon text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Invitaciones (sustituye al código mock 7K4P9)
create table invitations (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  participant_type participant_type not null
    check (participant_type in ('familiar', 'amigo')),
  invited_by uuid not null references participants(id) on delete cascade,
  email text,
  status invitation_status not null default 'pendiente',
  expires_at timestamptz,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

-- Índices
create index participants_type_idx on participants (participant_type);
create index participants_invited_by_idx on participants (invited_by);
create index assignments_participant_created_idx
  on point_assignments (participant_id, created_at desc);
create index assignment_items_assignment_idx on point_assignment_items (assignment_id);
create index assignment_items_action_idx on point_assignment_items (action_id);
create index invitations_status_idx on invitations (status);

-- Vistas que consume la interfaz
create view participant_points as
select p.id as participant_id,
       coalesce(sum(i.points), 0)::integer as total_points,
       count(distinct a.id)::integer as assignment_count
from participants p
left join point_assignments a on a.participant_id = p.id
left join point_assignment_items i on i.assignment_id = a.id
group by p.id;

create view participant_history as
select a.participant_id,
       a.id as assignment_id,
       g.label as action,
       g.icon,
       i.points,
       i.created_at::date as date
from point_assignment_items i
join point_assignments a on a.id = i.assignment_id
join good_actions g on g.id = i.action_id;

create view participant_monthly_totals as
select participant_id,
       date_trunc('month', date)::date as month,
       sum(points)::integer as total_points
from participant_history
group by participant_id, date_trunc('month', date);

-- Datos semilla
insert into good_actions (id, label, points, icon) values
  ('bed',      'Tendió su cama',                     30, 'BedDouble'),
  ('laundry',  'Ayudó con la lavadora',              40, 'WashingMachine'),
  ('dishes',   'Lavó los platos después de la cena', 50, 'Utensils'),
  ('sweep',    'Barrió o aseó un espacio',           40, 'Paintbrush'),
  ('trash',    'Sacó la basura',                     30, 'Trash2'),
  ('homework', 'Realizó sus tareas a tiempo',       100, 'BookOpen'),
  ('plants',   'Cuidó las plantas',                  30, 'Sprout'),
  ('family',   'Ayudó a un familiar',                50, 'Users'),
  ('respect',  'Mostró respeto y buena actitud',    50, 'Heart');

insert into rewards (name, cost, icon)
values ('Tiempo extra de videojuegos', 1000, 'Gamepad2');

insert into participants (id, name, role, trait, participant_type, avatar_url) values
  ('00000000-0000-4000-8000-000000000001', 'Vermen',    'Papá',                  'Líder del hogar',       'nuclear', '/photos/vermen.png'),
  ('00000000-0000-4000-8000-000000000002', 'Diana',     'Mamá',                  'Corazón del hogar',     'nuclear', '/photos/diana.png'),
  ('00000000-0000-4000-8000-000000000003', 'Samuel',    'Hijo mayor',            'Disciplina y esfuerzo', 'nuclear', '/photos/samuel.png'),
  ('00000000-0000-4000-8000-000000000004', 'Daniel',    'Hijo',                  'Constancia y ayuda',    'nuclear', '/photos/daniel.png'),
  ('00000000-0000-4000-8000-000000000005', 'Marianita', 'Hija',                  'Orden y colaboración',  'nuclear', '/photos/mariana.png'),
  ('00000000-0000-4000-8000-000000000006', 'Capi',      'Perrito de la familia', 'Alegría y compañía',    'nuclear', '/photos/capi.png');

insert into participants (id, name, role, trait, participant_type, birth_date, relationship, email, invited_by) values
  ('00000000-0000-4000-8000-000000000007', 'Luis', 'Familiar', 'Siempre ayuda sin que se lo pidan', 'familiar', '2001-05-14', 'Primo',        'luis@example.com', '00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000008', 'Ana',  'Amigo',   'Alegría compartida',                'amigo',    '1999-09-02', 'Amiga del cole', 'ana@example.com',  '00000000-0000-4000-8000-000000000002');

-- Ejemplo de asignación múltiple (30 + 50 = 80 puntos)
with nueva_asignacion as (
  insert into point_assignments (participant_id)
  values ('00000000-0000-4000-8000-000000000005')
  returning id
)
insert into point_assignment_items (assignment_id, action_id, points)
select id, action_id, points
from nueva_asignacion,
     (values ('bed', 30), ('dishes', 50)) as seleccion(action_id, points);

-- Seguridad (RLS)
alter table user_roles enable row level security;
alter table participants enable row level security;
alter table good_actions enable row level security;
alter table point_assignments enable row level security;
alter table point_assignment_items enable row level security;
alter table rewards enable row level security;
alter table invitations enable row level security;

create policy "leer propio rol" on user_roles
  for select to authenticated
  using ((select auth.uid()) = auth_user_id);

create policy "leer participantes" on participants
  for select to authenticated using (true);

create policy "solo admin crea participantes" on participants
  for insert to authenticated
  with check (
    exists (
      select 1 from public.user_roles
      where auth_user_id = (select auth.uid()) and role = 'admin'
    )
  );

create policy "solo admin edita participantes" on participants
  for update to authenticated
  using (
    exists (
      select 1 from public.user_roles
      where auth_user_id = (select auth.uid()) and role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.user_roles
      where auth_user_id = (select auth.uid()) and role = 'admin'
    )
  );

-- Fotos privadas de participantes (SPEC 16)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('participant-avatars', 'participant-avatars', false, 1048576, array['image/webp']);

create policy "leer fotos de participantes"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'participant-avatars'
    and case (select role from public.user_roles where auth_user_id = (select auth.uid()))
      when 'admin' then true
      when 'member' then exists (
        select 1 from public.participants
        where active and avatar_path = storage.objects.name
      )
      else false
    end
  );

create policy "solo admin sube fotos de participantes"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'participant-avatars'
    and name ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}[.]webp$'
    and (select role from public.user_roles where auth_user_id = (select auth.uid())) = 'admin'
  );

create policy "solo admin borra fotos de participantes"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'participant-avatars'
    and (select role from public.user_roles where auth_user_id = (select auth.uid())) = 'admin'
  );

-- Listado administrativo de cuentas (SPEC 17)
create schema private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create function private.list_app_users()
returns table (
  auth_user_id uuid,
  email text,
  role public.app_role,
  participant_id uuid,
  participant_name text,
  participant_active boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.user_roles as roles
    where roles.auth_user_id = (select auth.uid()) and roles.role = 'admin'
  ) then
    raise insufficient_privilege using message = 'Solo un administrador puede consultar los usuarios.';
  end if;

  return query
  select roles.auth_user_id, users.email::text, roles.role,
         participants.id, participants.name, participants.active
  from public.user_roles as roles
  join auth.users as users on users.id = roles.auth_user_id
  left join public.participants as participants on participants.auth_user_id = roles.auth_user_id
  where roles.role in ('admin', 'member');
end;
$$;

create function public.list_app_users()
returns table (
  auth_user_id uuid,
  email text,
  role public.app_role,
  participant_id uuid,
  participant_name text,
  participant_active boolean
)
language sql
stable
security invoker
set search_path = ''
as $$
  select *
  from private.list_app_users() as accounts
  order by lower(accounts.email) nulls last, accounts.auth_user_id;
$$;

revoke all on function private.list_app_users() from public, anon, authenticated;
revoke all on function public.list_app_users() from public, anon, authenticated;
grant execute on function private.list_app_users() to authenticated;
grant execute on function public.list_app_users() to authenticated;

create policy "leer catálogos" on good_actions
  for select to authenticated using (true);

create policy "solo admin crea acciones" on good_actions
  for insert to authenticated
  with check (
    exists (
      select 1 from public.user_roles
      where auth_user_id = (select auth.uid()) and role = 'admin'
    )
  );

create policy "solo admin edita acciones" on good_actions
  for update to authenticated
  using (
    exists (
      select 1 from public.user_roles
      where auth_user_id = (select auth.uid()) and role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.user_roles
      where auth_user_id = (select auth.uid()) and role = 'admin'
    )
  );

create policy "solo admin da de baja acciones" on good_actions
  for delete to authenticated
  using (
    exists (
      select 1 from public.user_roles
      where auth_user_id = (select auth.uid()) and role = 'admin'
    )
  );

create policy "leer recompensas" on rewards
  for select to authenticated using (true);

create policy "registrar asignaciones" on point_assignments
  for insert to authenticated with check (true);

create policy "registrar items" on point_assignment_items
  for insert to authenticated with check (true);

-- Solicitudes de puntos (SPEC 19, aprobación parcial en SPEC 20)
create type point_request_status as enum ('pending', 'approved', 'rejected');
create type point_request_item_status as enum ('pending', 'approved', 'rejected');

create table point_requests (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references participants(id) on delete cascade,
  requested_by uuid references participants(id) on delete set null,
  status point_request_status not null default 'pending',
  note text,
  reviewed_by uuid references participants(id) on delete set null,
  reviewed_at timestamptz,
  review_note text,
  created_at timestamptz not null default now()
);

create table point_request_items (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references point_requests(id) on delete cascade,
  action_id text not null references good_actions(id) on delete restrict,
  points integer not null check (points > 0),
  status point_request_item_status not null default 'pending',
  created_at timestamptz not null default now(),
  constraint una_accion_por_solicitud unique (request_id, action_id)
);

create index point_requests_participant_created_idx
  on point_requests (participant_id, created_at desc);
create index point_requests_status_created_idx
  on point_requests (status, created_at desc);
create index point_requests_requested_by_idx on point_requests (requested_by);
create index point_requests_reviewed_by_idx on point_requests (reviewed_by);
create index point_request_items_request_idx on point_request_items (request_id);
create index point_request_items_action_idx on point_request_items (action_id);

create view point_request_details with (security_invoker = true) as
select requests.id,
       requests.participant_id,
       target.name as participant_name,
       requests.requested_by,
       requester.name as requested_by_name,
       requests.status,
       requests.note,
       requests.reviewed_by,
       reviewer.name as reviewed_by_name,
       requests.reviewed_at,
       requests.review_note,
       requests.created_at,
       coalesce(sum(items.points), 0)::integer as total_points,
       coalesce(
         jsonb_agg(
           jsonb_build_object(
             'itemId', items.id,
             'actionId', actions.id,
             'label', actions.label,
             'icon', actions.icon,
             'points', items.points,
             'status', items.status
           )
           order by actions.label
         ) filter (where items.id is not null),
         '[]'::jsonb
       ) as items,
       coalesce(sum(items.points) filter (where items.status = 'approved'), 0)::integer as approved_points
from point_requests as requests
join participants as target on target.id = requests.participant_id
left join participants as requester on requester.id = requests.requested_by
left join participants as reviewer on reviewer.id = requests.reviewed_by
left join point_request_items as items on items.request_id = requests.id
left join good_actions as actions on actions.id = items.action_id
group by requests.id, target.name, requester.name, reviewer.name;

alter table point_requests enable row level security;
alter table point_request_items enable row level security;

create policy "leer solicitudes propias o todas si admin" on point_requests
  for select to authenticated
  using (
    requested_by = (
      select participants.id
      from participants
      where participants.auth_user_id = (select auth.uid())
    )
    or exists (
      select 1
      from user_roles
      where user_roles.auth_user_id = (select auth.uid())
        and user_roles.role = 'admin'
    )
  );

create policy "leer items de solicitudes visibles" on point_request_items
  for select to authenticated
  using (
    exists (
      select 1
      from point_requests
      where point_requests.id = point_request_items.request_id
    )
  );

grant select on point_requests, point_request_items, point_request_details to authenticated;
