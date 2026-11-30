-- Recompensando — resto del esquema canónico (SPEC 10).
-- Diferencias con schema.sql: vistas con security_invoker y sin asignación de ejemplo.

create type invitation_status as enum ('pendiente', 'usada', 'expirada');

-- Catálogo de buenas acciones
create table good_actions (
  id text primary key,
  label text not null,
  points integer not null check (points > 0),
  icon text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Una asignación por clic en «Asignar puntos»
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

-- Recompensas (el canje aún no está implementado)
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
create index assignments_participant_created_idx
  on point_assignments (participant_id, created_at desc);
create index assignment_items_assignment_idx on point_assignment_items (assignment_id);
create index assignment_items_action_idx on point_assignment_items (action_id);
create index invitations_status_idx on invitations (status);

-- Vistas: security_invoker para que RLS se aplique al usuario que consulta.
create view participant_points with (security_invoker = true) as
select p.id as participant_id,
       coalesce(sum(i.points), 0)::integer as total_points,
       count(distinct a.id)::integer as assignment_count
from participants p
left join point_assignments a on a.participant_id = p.id
left join point_assignment_items i on i.assignment_id = a.id
group by p.id;

create view participant_history with (security_invoker = true) as
select a.participant_id,
       a.id as assignment_id,
       g.label as action,
       g.icon,
       i.points,
       i.created_at::date as date
from point_assignment_items i
join point_assignments a on a.id = i.assignment_id
join good_actions g on g.id = i.action_id;

create view participant_monthly_totals with (security_invoker = true) as
select participant_id,
       date_trunc('month', date)::date as month,
       sum(points)::integer as total_points
from participant_history
group by participant_id, date_trunc('month', date);

-- Datos semilla: catálogo y recompensa. Sin participantes ni asignaciones nuevas.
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

-- Seguridad (RLS)
alter table good_actions enable row level security;
alter table point_assignments enable row level security;
alter table point_assignment_items enable row level security;
alter table rewards enable row level security;
alter table invitations enable row level security;

create policy "leer catálogos" on good_actions
  for select to authenticated using (true);

create policy "leer recompensas" on rewards
  for select to authenticated using (true);

create policy "leer asignaciones" on point_assignments
  for select to authenticated using (true);

create policy "leer items" on point_assignment_items
  for select to authenticated using (true);

create policy "solo admin registra asignaciones" on point_assignments
  for insert to authenticated
  with check (
    exists (
      select 1 from user_roles
      where user_roles.auth_user_id = (select auth.uid())
        and user_roles.role = 'admin'
    )
  );

create policy "solo admin registra items" on point_assignment_items
  for insert to authenticated
  with check (
    exists (
      select 1 from user_roles
      where user_roles.auth_user_id = (select auth.uid())
        and user_roles.role = 'admin'
    )
  );

-- Grants para el Data API y para las vistas con security_invoker.
grant select on public.good_actions,
                public.point_assignments,
                public.point_assignment_items,
                public.rewards,
                public.invitations to authenticated;

grant select on public.participant_points,
                public.participant_history,
                public.participant_monthly_totals to authenticated;
