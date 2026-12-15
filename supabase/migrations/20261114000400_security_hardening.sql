-- Keep user role assignment out of reach of ordinary authenticated accounts.
create or replace function public.get_user_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select role
  from public.user_roles
  where user_id = auth.uid();
$$;

revoke all on function public.get_user_role() from public;
grant execute on function public.get_user_role() to authenticated;

insert into public.user_roles (user_id, role)
select id, 'user'
from auth.users
on conflict (user_id) do nothing;

create or replace function public.assign_default_user_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.user_roles (user_id, role)
  values (new.id, 'user')
  on conflict (user_id) do nothing;
  return new;
end;
$$;

revoke all on function public.assign_default_user_role() from public;

drop trigger if exists on_auth_user_created_assign_role on auth.users;
create trigger on_auth_user_created_assign_role
  after insert on auth.users
  for each row execute function public.assign_default_user_role();

drop policy if exists "users_manage_own_user_role" on public.user_roles;
drop policy if exists "users_read_own_user_role" on public.user_roles;
drop policy if exists "admins_manage_user_roles" on public.user_roles;

create policy "users_read_own_user_role"
  on public.user_roles
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "admins_manage_user_roles"
  on public.user_roles
  for all
  to authenticated
  using (public.get_user_role() = 'admin')
  with check (public.get_user_role() = 'admin');

-- Ordinary forum members cannot publish official topics or replies.
drop policy if exists "forum_authenticated_read_topics" on public.forum_topics;
drop policy if exists "forum_users_manage_own_topics" on public.forum_topics;
drop policy if exists "forum_users_insert_own_topics" on public.forum_topics;
drop policy if exists "forum_users_update_own_topics" on public.forum_topics;
drop policy if exists "forum_users_delete_own_topics" on public.forum_topics;
drop policy if exists "forum_admins_manage_topics" on public.forum_topics;

create policy "forum_authenticated_read_topics"
  on public.forum_topics
  for select
  to authenticated
  using (true);

create policy "forum_users_insert_own_topics"
  on public.forum_topics
  for insert
  to authenticated
  with check (auth.uid() = author_id and is_faq = false);

create policy "forum_users_update_own_topics"
  on public.forum_topics
  for update
  to authenticated
  using (auth.uid() = author_id and is_faq = false)
  with check (auth.uid() = author_id and is_faq = false);

create policy "forum_users_delete_own_topics"
  on public.forum_topics
  for delete
  to authenticated
  using (auth.uid() = author_id and is_faq = false);

create policy "forum_admins_manage_topics"
  on public.forum_topics
  for all
  to authenticated
  using (public.get_user_role() = 'admin')
  with check (public.get_user_role() = 'admin');

drop policy if exists "forum_authenticated_read_posts" on public.forum_posts;
drop policy if exists "forum_users_manage_own_posts" on public.forum_posts;
drop policy if exists "forum_users_insert_own_posts" on public.forum_posts;
drop policy if exists "forum_users_update_own_posts" on public.forum_posts;
drop policy if exists "forum_users_delete_own_posts" on public.forum_posts;
drop policy if exists "forum_admins_manage_posts" on public.forum_posts;

create policy "forum_authenticated_read_posts"
  on public.forum_posts
  for select
  to authenticated
  using (true);

create policy "forum_users_insert_own_posts"
  on public.forum_posts
  for insert
  to authenticated
  with check (auth.uid() = author_id and is_official = false);

create policy "forum_users_update_own_posts"
  on public.forum_posts
  for update
  to authenticated
  using (auth.uid() = author_id and is_official = false)
  with check (auth.uid() = author_id and is_official = false);

create policy "forum_users_delete_own_posts"
  on public.forum_posts
  for delete
  to authenticated
  using (auth.uid() = author_id and is_official = false);

create policy "forum_admins_manage_posts"
  on public.forum_posts
  for all
  to authenticated
  using (public.get_user_role() = 'admin')
  with check (public.get_user_role() = 'admin');

drop policy if exists "forum_admins_manage_categories" on public.forum_categories;
create policy "forum_admins_manage_categories"
  on public.forum_categories
  for all
  to authenticated
  using (public.get_user_role() = 'admin')
  with check (public.get_user_role() = 'admin');

-- Scope private observation uploads to the authenticated user's own folder.
drop policy if exists "observation_images_read_own" on storage.objects;
drop policy if exists "observation_images_upload_own" on storage.objects;
drop policy if exists "observation_images_update_own" on storage.objects;
drop policy if exists "observation_images_delete_own" on storage.objects;

create policy "observation_images_read_own"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'observation-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "observation_images_upload_own"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'observation-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "observation_images_update_own"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'observation-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'observation-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "observation_images_delete_own"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'observation-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- The public image bucket remains publicly readable; only admins may write it.
drop policy if exists "bird_images_admin_manage" on storage.objects;
create policy "bird_images_admin_manage"
  on storage.objects
  for all
  to authenticated
  using (
    bucket_id = 'bird-images'
    and public.get_user_role() = 'admin'
  )
  with check (
    bucket_id = 'bird-images'
    and public.get_user_role() = 'admin'
  );
