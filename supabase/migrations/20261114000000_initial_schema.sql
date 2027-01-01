-- =============================================
-- Olondjila — Schema inicial
-- =============================================

-- Catálogo de aves
create table if not exists public.birds (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  scientific_name text not null,
  habitat text,
  rarity text,
  endemic boolean not null default false,
  description text,
  image_url text,
  image_credit text,
  created_at timestamptz not null default now()
);

comment on table public.birds is 'Catalogo de aves de Angola';

create index if not exists idx_birds_endemic on public.birds (endemic);

-- Favoritos (ave favorita por utilizador)
create table if not exists public.bird_favorites (
  user_id uuid not null references auth.users (id) on delete cascade,
  bird_id uuid not null references public.birds (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, bird_id)
);

create index if not exists idx_bird_favorites_user on public.bird_favorites (user_id);

-- Perfis de utilizador
create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

-- Storage: imagens de aves
insert into storage.buckets (id, name, public)
values ('bird-images', 'bird-images', true)
on conflict (id) do nothing;

-- Row Level Security
alter table public.birds enable row level security;
alter table public.bird_favorites enable row level security;
alter table public.profiles enable row level security;

-- Catálogo público (qualquer pessoa pode ler)
drop policy if exists "public_read_birds" on public.birds;
create policy "public_read_birds"
  on public.birds
  for select
  using (true);

-- Favoritos: cada utilizador só vê/edita os próprios
drop policy if exists "users_manage_own_favorites" on public.bird_favorites;
create policy "users_manage_own_favorites"
  on public.bird_favorites
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Perfis: cada utilizador só acessa o próprio
drop policy if exists "users_manage_own_profile" on public.profiles;
create policy "users_manage_own_profile"
  on public.profiles
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
