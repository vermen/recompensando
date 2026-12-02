-- Fotos privadas de participantes (SPEC 16)
alter table public.participants
  add column avatar_path text unique constraint participants_avatar_path_format
    check (avatar_path ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}[.]webp$');

comment on column public.participants.avatar_path
  is 'Ruta del objeto en el bucket privado participant-avatars.';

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
