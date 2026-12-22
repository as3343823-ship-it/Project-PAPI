create table if not exists public.forum_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.forum_topics (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.forum_categories (id) on delete cascade,
  author_id uuid not null references auth.users (id) on delete cascade,
  bird_id uuid references public.birds (id) on delete set null,
  title text not null,
  is_faq boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.forum_posts (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.forum_topics (id) on delete cascade,
  author_id uuid not null references auth.users (id) on delete cascade,
  content text not null,
  is_official boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_forum_topics_category on public.forum_topics (category_id);

alter table public.forum_categories enable row level security;
alter table public.forum_topics enable row level security;
alter table public.forum_posts enable row level security;

create policy "forum_public_read_categories"
  on public.forum_categories
  for select
  using (true);

create policy "forum_authenticated_read_topics"
  on public.forum_topics
  for select
  to authenticated
  using (true);

create policy "forum_authenticated_read_posts"
  on public.forum_posts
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

create policy "forum_admins_manage_categories"
  on public.forum_categories
  for all
  to authenticated
  using (public.get_user_role() = 'admin')
  with check (public.get_user_role() = 'admin');
