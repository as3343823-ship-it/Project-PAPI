create table if not exists public.observations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  bird_id uuid references public.birds (id) on delete set null,
  image_url text,
  description text,
  location jsonb,
  observed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_observations_user on public.observations (user_id);
create index if not exists idx_observations_bird on public.observations (bird_id);

alter table public.observations enable row level security;

create policy "users_manage_own_observations"
  on public.observations
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public)
values ('observation-images', 'observation-images', false)
on conflict (id) do nothing;
