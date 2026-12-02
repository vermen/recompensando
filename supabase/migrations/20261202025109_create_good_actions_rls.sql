-- Recompensando — escritura del catálogo de buenas acciones solo para admin (SPEC 13).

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
