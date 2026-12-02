-- Recompensando — alta, edición y baja lógica de participantes para admin (SPEC 14).
-- La baja es lógica: no se crea política de DELETE para conservar el historial de puntos.

alter table public.participants
  add column active boolean not null default true;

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
