-- Recompensando — aprobación parcial de solicitudes (SPEC 20).
-- Cada acción solicitada conserva su propio estado de revisión.

create type public.point_request_item_status as enum ('pending', 'approved', 'rejected');

alter table public.point_request_items
  add column status public.point_request_item_status not null default 'pending';

-- Las solicitudes ya revisadas heredan su estado en cada acción.
update public.point_request_items as items
set status = case requests.status
               when 'approved' then 'approved'::public.point_request_item_status
               when 'rejected' then 'rejected'::public.point_request_item_status
               else 'pending'::public.point_request_item_status
             end
from public.point_requests as requests
where requests.id = items.request_id;

-- El detalle informa el estado de cada acción y el total realmente aprobado.
create or replace view public.point_request_details with (security_invoker = true) as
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
from public.point_requests as requests
join public.participants as target on target.id = requests.participant_id
left join public.participants as requester on requester.id = requests.requested_by
left join public.participants as reviewer on reviewer.id = requests.reviewed_by
left join public.point_request_items as items on items.request_id = requests.id
left join public.good_actions as actions on actions.id = items.action_id
group by requests.id, target.name, requester.name, reviewer.name;

drop function if exists public.review_point_request(uuid, boolean, text);

create function public.review_point_request(
  p_request_id uuid,
  p_approved_item_ids uuid[],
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
  v_approved_items integer;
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

  if exists (
    select 1
    from unnest(coalesce(p_approved_item_ids, array[]::uuid[])) as approved(item_id)
    group by approved.item_id
    having count(*) > 1
  ) then
    raise exception using
      message = 'Las acciones aprobadas no se pueden repetir',
      errcode = '22023';
  end if;

  select count(*) into v_approved_items
  from public.point_request_items
  where request_id = v_request.id
    and id = any(coalesce(p_approved_item_ids, array[]::uuid[]));

  if v_approved_items <> coalesce(cardinality(p_approved_item_ids), 0) then
    raise exception using
      message = 'Alguna acción no pertenece a la solicitud',
      errcode = '22023';
  end if;

  if v_approved_items > 0 then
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
    where items.request_id = v_request.id
      and items.id = any(p_approved_item_ids);
  end if;

  update public.point_request_items
  set status = case when id = any(coalesce(p_approved_item_ids, array[]::uuid[]))
                    then 'approved'::public.point_request_item_status
                    else 'rejected'::public.point_request_item_status end
  where request_id = v_request.id;

  update public.point_requests
  set status = case when v_approved_items > 0 then 'approved'::public.point_request_status
                    else 'rejected'::public.point_request_status end,
      reviewed_by = v_reviewer,
      reviewed_at = now(),
      review_note = p_review_note
  where id = v_request.id;

  return v_assignment_id;
end;
$$;

revoke all on function public.review_point_request(uuid, uuid[], text) from public, anon;
grant execute on function public.review_point_request(uuid, uuid[], text) to authenticated;

notify pgrst, 'reload schema';
