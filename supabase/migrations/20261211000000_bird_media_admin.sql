-- Fase III — Perfil científico completo, media com proveniência e escrita administrativa.
-- Migração aditiva: não remove nem converte dados existentes.

-- 1. Campos científicos adicionais do perfil da espécie.
alter table public.birds
  add column if not exists order_name text,
  add column if not exists family_name text,
  add column if not exists common_names text[],
  add column if not exists diet text,
  add column if not exists behavior text,
  add column if not exists physical_traits text,
  add column if not exists reproduction text,
  add column if not exists vocalization text,
  add column if not exists sexual_dimorphism text,
  add column if not exists curiosities text,
  add column if not exists is_active boolean not null default true,
  add column if not exists updated_at timestamptz not null default now();

comment on column public.birds.order_name is
  'Ordem taxonómica confirmada por fonte científica.';
comment on column public.birds.family_name is
  'Família taxonómica confirmada por fonte científica.';
comment on column public.birds.common_names is
  'Nomes comuns e regionais documentados, além do nome principal.';
comment on column public.birds.diet is
  'Alimentação documentada; não inferir sem fonte.';
comment on column public.birds.behavior is
  'Comportamento documentado (hábitos, gregarismo, atividade).';
comment on column public.birds.physical_traits is
  'Características físicas e de identificação.';
comment on column public.birds.reproduction is
  'Reprodução documentada; indicar quando é desconhecida.';
comment on column public.birds.vocalization is
  'Descrição da vocalização; o áudio vive em public.bird_media.';
comment on column public.birds.sexual_dimorphism is
  'Dimorfismo sexual documentado, quando existir.';
comment on column public.birds.curiosities is
  'Curiosidades científicas com fonte verificável.';
comment on column public.birds.is_active is
  'Falso oculta a espécie do catálogo público sem apagar o registo.';
comment on column public.birds.updated_at is
  'Última alteração administrativa do registo.';

-- 2. Catálogo público apenas mostra espécies ativas.
drop policy if exists "public_read_birds" on public.birds;
create policy "public_read_birds"
  on public.birds
  for select
  using (is_active);

-- 3. Administradores podem criar, editar e desativar espécies.
drop policy if exists "admins_manage_birds" on public.birds;
create policy "admins_manage_birds"
  on public.birds
  for all
  to authenticated
  using (public.get_user_role() = 'admin')
  with check (public.get_user_role() = 'admin');

grant select on public.birds to anon, authenticated;
grant insert, update, delete on public.birds to authenticated;

-- 4. Media por espécie, com licença, autor e página de origem obrigatórios.
create table if not exists public.bird_media (
  id uuid primary key default gen_random_uuid(),
  bird_id uuid not null references public.birds (id) on delete cascade,
  kind text not null check (kind in ('image', 'audio')),
  url text not null check (char_length(url) between 4 and 2000),
  storage_path text,
  title text,
  description text,
  credit text not null check (char_length(credit) between 2 and 300),
  license text not null check (char_length(license) between 2 and 120),
  source_url text not null check (char_length(source_url) between 8 and 2000),
  mime_type text,
  is_primary boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (bird_id, url)
);

create index if not exists idx_bird_media_bird on public.bird_media (bird_id);
create index if not exists idx_bird_media_kind on public.bird_media (bird_id, kind);
create unique index if not exists idx_bird_media_one_primary
  on public.bird_media (bird_id, kind)
  where is_primary;

comment on table public.bird_media is
  'Fotografias, galeria e áudios de cada espécie, com proveniência e licença.';
comment on column public.bird_media.license is
  'Licença individual do recurso; não assumir reutilização por estar público.';
comment on column public.bird_media.source_url is
  'Página original onde o recurso e a licença podem ser verificados.';
comment on column public.bird_media.storage_path is
  'Caminho no Supabase Storage quando o ficheiro é alojado no projeto.';

alter table public.bird_media enable row level security;

drop policy if exists "public_read_bird_media" on public.bird_media;
create policy "public_read_bird_media"
  on public.bird_media
  for select
  using (
    exists (
      select 1
      from public.birds b
      where b.id = bird_media.bird_id
        and b.is_active
    )
  );

drop policy if exists "admins_manage_bird_media" on public.bird_media;
create policy "admins_manage_bird_media"
  on public.bird_media
  for all
  to authenticated
  using (public.get_user_role() = 'admin')
  with check (public.get_user_role() = 'admin');

grant select on public.bird_media to anon, authenticated;
grant insert, update, delete on public.bird_media to authenticated;

-- 5. Bucket público de áudio; escrita apenas por administradores.
insert into storage.buckets (id, name, public)
values ('bird-audio', 'bird-audio', true)
on conflict (id) do nothing;

drop policy if exists "bird_audio_public_read" on storage.objects;
create policy "bird_audio_public_read"
  on storage.objects
  for select
  using (bucket_id = 'bird-audio');

drop policy if exists "bird_audio_admin_insert" on storage.objects;
create policy "bird_audio_admin_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'bird-audio'
    and public.get_user_role() = 'admin'
  );

drop policy if exists "bird_audio_admin_update" on storage.objects;
create policy "bird_audio_admin_update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'bird-audio'
    and public.get_user_role() = 'admin'
  )
  with check (
    bucket_id = 'bird-audio'
    and public.get_user_role() = 'admin'
  );

drop policy if exists "bird_audio_admin_delete" on storage.objects;
create policy "bird_audio_admin_delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'bird-audio'
    and public.get_user_role() = 'admin'
  );

-- 6. Índice de pesquisa por nome e filtros do catálogo ativo.
create index if not exists idx_birds_active_name
  on public.birds (name)
  where is_active;
