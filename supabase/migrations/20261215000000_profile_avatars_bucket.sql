-- Bucket público para fotografias de perfil (avatares) dos utilizadores.
-- Leitura pública para qualquer pessoa; escrita apenas pelo próprio utilizador
-- autenticado (via RLS com auth.uid() = user_id no caminho do ficheiro).
insert into storage.buckets (id, name, public)
values ('profile-avatars', 'profile-avatars', true)
on conflict (id) do nothing;

-- Política: leitura pública de qualquer ficheiro no bucket de avatares.
drop policy if exists "profile_avatars_public_read" on storage.objects;
create policy "profile_avatars_public_read"
  on storage.objects
  for select
  to public
  using (bucket_id = 'profile-avatars');

-- Política: utilizador autenticado pode inserir o seu próprio avatar
-- (caminho obrigatoriamente começa pelo user_id).
drop policy if exists "profile_avatars_auth_insert" on storage.objects;
create policy "profile_avatars_auth_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'profile-avatars'
    and (name) like (auth.uid()::text || '/%')
  );

-- Política: utilizador autenticado pode atualizar o seu próprio avatar.
drop policy if exists "profile_avatars_auth_update" on storage.objects;
create policy "profile_avatars_auth_update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'profile-avatars'
    and (name) like (auth.uid()::text || '/%')
  )
  with check (
    bucket_id = 'profile-avatars'
    and (name) like (auth.uid()::text || '/%')
  );

-- Política: utilizador autenticado pode eliminar o seu próprio avatar.
drop policy if exists "profile_avatars_auth_delete" on storage.objects;
create policy "profile_avatars_auth_delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'profile-avatars'
    and (name) like (auth.uid()::text || '/%')
  );
