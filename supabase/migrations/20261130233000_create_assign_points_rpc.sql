-- Recompensando — asignación transaccional de puntos (SPEC 11).
-- security definer: valida al llamante de forma explícita porque omite RLS.

create or replace function public.assign_points(
  p_participant_id uuid,
  p_action_ids text[],
  p_note text default null
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_assignment_id uuid;
  v_assigned_by uuid;
  v_total integer := coalesce(cardinality(p_action_ids), 0);
  v_valid_actions integer;
begin
  if not exists (
    select 1 from user_roles
    where auth_user_id = (select auth.uid()) and role = 'admin'
  ) then
    raise exception using
      message = 'Solo un administrador puede asignar puntos',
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

  if not exists (select 1 from participants where id = p_participant_id) then
    raise exception using
      message = 'El participante no existe',
      errcode = '22023';
  end if;

  select count(*) into v_valid_actions
  from good_actions
  where id = any(p_action_ids) and active = true;

  if v_valid_actions <> v_total then
    raise exception using
      message = 'Alguna buena acción no existe o está inactiva',
      errcode = '22023';
  end if;

  select id into v_assigned_by
  from participants
  where auth_user_id = (select auth.uid());

  insert into point_assignments (participant_id, assigned_by, note)
  values (p_participant_id, v_assigned_by, p_note)
  returning id into v_assignment_id;

  insert into point_assignment_items (assignment_id, action_id, points)
  select v_assignment_id, g.id, g.points
  from good_actions g
  where g.id = any(p_action_ids);

  return v_assignment_id;
end;
$$;

revoke all on function public.assign_points(uuid, text[], text) from public, anon;
grant execute on function public.assign_points(uuid, text[], text) to authenticated;
