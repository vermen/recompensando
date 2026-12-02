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
