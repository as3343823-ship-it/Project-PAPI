-- =============================================
-- Gestão de utilizadores: perfis, roles e personalidade
-- =============================================

-- Extensões de perfil do registo convencional
alter table public.profiles
  add column if not exists username text,
  add column if not exists age int,
  add column if not exists birth_date date,
  add column if not exists avatar_url text;

comment on column public.profiles.username is 'Nome de utilizador escolhido';

-- Niveis de acesso: admin | intermediary | user
create table if not exists public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'user'
    constraint user_roles_role_check check (role in ('admin', 'intermediary', 'user')),
  created_at timestamptz not null default now(),
  primary key (user_id)
);

create index if not exists idx_user_roles_role on public.user_roles (role);

-- Perfis de personalidade (respostas ao questionario aviario)
create table if not exists public.personality_profiles (
  user_id uuid not null references auth.users (id) on delete cascade,
  personality_type text not null,
  traits jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  primary key (user_id)
);

-- Helper: role do utilizador autenticado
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

-- RLS
alter table public.user_roles enable row level security;
alter table public.personality_profiles enable row level security;

create policy "users_read_own_user_role"
  on public.user_roles
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "users_manage_own_personality"
  on public.personality_profiles
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
