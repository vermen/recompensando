-- Recompensando — solicitudes de puntos propuestas por cuentas member (SPEC 19).
-- Una solicitud pendiente no suma puntos: al aprobarla se crea la asignación real.

create type point_request_status as enum ('pending', 'approved', 'rejected');

create table public.point_requests (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references public.participants(id) on delete cascade,
  requested_by uuid references public.participants(id) on delete set null,
  status public.point_request_status not null default 'pending',
  note text,
  reviewed_by uuid references public.participants(id) on delete set null,
  reviewed_at timestamptz,
  review_note text,
  created_at timestamptz not null default now()
);

create table public.point_request_items (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.point_requests(id) on delete cascade,
  action_id text not null references public.good_actions(id) on delete restrict,
  points integer not null check (points > 0),
  created_at timestamptz not null default now(),
  constraint una_accion_por_solicitud unique (request_id, action_id)
);

create index point_requests_participant_created_idx
  on public.point_requests (participant_id, created_at desc);
create index point_requests_status_created_idx
  on public.point_requests (status, created_at desc);
create index point_requests_requested_by_idx
  on public.point_requests (requested_by);
create index point_requests_reviewed_by_idx
  on public.point_requests (reviewed_by);
create index point_request_items_request_idx
  on public.point_request_items (request_id);
create index point_request_items_action_idx
  on public.point_request_items (action_id);

create view public.point_request_details with (security_invoker = true) as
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
             'actionId', actions.id,
             'label', actions.label,
             'icon', actions.icon,
             'points', items.points
           )
           order by actions.label
         ) filter (where items.id is not null),
         '[]'::jsonb
       ) as items
from public.point_requests as requests
join public.participants as target on target.id = requests.participant_id
left join public.participants as requester on requester.id = requests.requested_by
left join public.participants as reviewer on reviewer.id = requests.reviewed_by
left join public.point_request_items as items on items.request_id = requests.id
left join public.good_actions as actions on actions.id = items.action_id
group by requests.id, target.name, requester.name, reviewer.name;

alter table public.point_requests enable row level security;
alter table public.point_request_items enable row level security;

create policy "leer solicitudes propias o todas si admin" on public.point_requests
  for select to authenticated
  using (
    requested_by = (
      select participants.id
      from public.participants
      where participants.auth_user_id = (select auth.uid())
    )
    or exists (
      select 1
      from public.user_roles
      where user_roles.auth_user_id = (select auth.uid())
        and user_roles.role = 'admin'
    )
  );

create policy "leer items de solicitudes visibles" on public.point_request_items
  for select to authenticated
  using (
    exists (
      select 1
      from public.point_requests
      where point_requests.id = point_request_items.request_id
    )
  );

create function public.request_points(
  p_action_ids text[],
  p_note text default null
) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_request_id uuid;
  v_requested_by uuid;
  v_total integer := coalesce(cardinality(p_action_ids), 0);
  v_valid_actions integer;
begin
  select participants.id into v_requested_by
  from public.participants
  where participants.auth_user_id = (select auth.uid())
    and participants.active = true;

  if v_requested_by is null then
    raise exception using
      message = 'Tu cuenta no está vinculada a un participante activo',
      errcode = '42501';
  end if;

  if v_total = 0 then
    raise exception using
      message = 'Debe seleccionar al menos una buena acción',
      errcode = '22023';
  end if;

  if (select count(distinct action_id) from unnest(p_action_ids) as t(action_id)) <> v_total then
    raise exception using
      message = 'Las buenas acciones no se pueden repetir',
      errcode = '22023';
  end if;

  select count(*) into v_valid_actions
  from public.good_actions
  where good_actions.id = any(p_action_ids) and good_actions.active = true;

  if v_valid_actions <> v_total then
    raise exception using
      message = 'Alguna buena acción no existe o está inactiva',
      errcode = '22023';
  end if;

  insert into public.point_requests (participant_id, requested_by, note)
  values (v_requested_by, v_requested_by, p_note)
  returning id into v_request_id;

  insert into public.point_request_items (request_id, action_id, points)
  select v_request_id, good_actions.id, good_actions.points
  from public.good_actions
  where good_actions.id = any(p_action_ids);

  return v_request_id;
end;
$$;

create function public.review_point_request(
  p_request_id uuid,
  p_approve boolean,
  p_review_note text default null
) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_request public.point_requests%rowtype;
  v_reviewer uuid;
  v_assignment_id uuid;
begin
  if not exists (
    select 1
    from public.user_roles
    where user_roles.auth_user_id = (select auth.uid())
      and user_roles.role = 'admin'
  ) then
    raise exception using
      message = 'Solo un administrador puede revisar solicitudes',
      errcode = '42501';
  end if;

  select * into v_request
  from public.point_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception using
      message = 'La solicitud no existe',
      errcode = '22023';
  end if;

  if v_request.status <> 'pending' then
    raise exception using
      message = 'La solicitud ya fue revisada',
      errcode = '22023';
  end if;

  select participants.id into v_reviewer
  from public.participants
  where participants.auth_user_id = (select auth.uid());

  if p_approve then
    if not exists (
      select 1
      from public.participants
      where participants.id = v_request.participant_id
        and participants.active = true
    ) then
      raise exception using
        message = 'El participante ya no está activo',
        errcode = '22023';
    end if;

    insert into public.point_assignments (participant_id, assigned_by, note)
    values (v_request.participant_id, v_reviewer, coalesce(p_review_note, v_request.note))
    returning id into v_assignment_id;

    insert into public.point_assignment_items (assignment_id, action_id, points)
    select v_assignment_id, items.action_id, items.points
    from public.point_request_items as items
    where items.request_id = v_request.id;
  end if;

  update public.point_requests
  set status = case when p_approve then 'approved'::public.point_request_status
                    else 'rejected'::public.point_request_status end,
      reviewed_by = v_reviewer,
      reviewed_at = now(),
      review_note = p_review_note
  where id = v_request.id;

  return v_assignment_id;
end;
$$;

grant select on public.point_requests,
                public.point_request_items,
                public.point_request_details to authenticated;

revoke all on function public.request_points(text[], text) from public, anon;
revoke all on function public.review_point_request(uuid, boolean, text) from public, anon;
grant execute on function public.request_points(text[], text) to authenticated;
grant execute on function public.review_point_request(uuid, boolean, text) to authenticated;

notify pgrst, 'reload schema';
