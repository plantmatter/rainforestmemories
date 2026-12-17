-- Rainforest Memories — 첫 구조 (2026-12-18 · Supabase 마이그레이션 rm01_core 로 적용함)
-- 글 칸(title · summary · body …)은 jsonb {ko, en, ja} — 비어 있는 언어는 화면이 한국어 → 영어 순으로 대신 보여 줌
-- 위치 공개는 지역까지만: 정확한 좌표는 sighting_locations (관리자만)

-- 관리자
create table public.site_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.site_admins enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.site_admins a where a.user_id = (select auth.uid()));
$$;

create policy site_admins_read on public.site_admins for select to authenticated using (public.is_admin());

create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;

-- 탐사
create table public.expeditions (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title jsonb not null default '{}'::jsonb,
  summary jsonb not null default '{}'::jsonb,
  region jsonb not null default '{}'::jsonb,          -- 지역 이름 (예: 인도네시아 보르네오섬, 중부칼리만탄)
  region_shape text,                                   -- assets/maps/<shape>.json
  start_date date,
  end_date date,
  cover text,                                          -- 사진 주소 (저장소 안 경로 또는 https://…)
  visible boolean not null default false,
  sort integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger expeditions_updated before update on public.expeditions for each row execute function public.set_updated_at();

create or replace function public.expedition_visible(eid text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.expeditions e where e.id = eid and e.visible);
$$;

-- 날짜별 일지
create table public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  expedition_id text not null references public.expeditions(id) on delete cascade on update cascade,
  day date,
  title jsonb not null default '{}'::jsonb,
  body jsonb not null default '{}'::jsonb,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);
create index journal_entries_exp on public.journal_entries (expedition_id, day, sort);

-- 식물 (종)
create table public.plants (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  taxon jsonb not null default '{}'::jsonb,            -- {genus, qualifier, epithet, rank, infra, author, ident} (plantmatter 와 같은 꼴)
  name jsonb not null default '{}'::jsonb,             -- 우리말 · 영어 · 일본어 이름
  family text,
  notes jsonb not null default '{}'::jsonb,
  cover text,
  visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger plants_updated before update on public.plants for each row execute function public.set_updated_at();

-- 탐사에서 만난 식물
create table public.sightings (
  id uuid primary key default gen_random_uuid(),
  expedition_id text not null references public.expeditions(id) on delete cascade on update cascade,
  plant_id text not null references public.plants(id) on delete cascade on update cascade,
  entry_id uuid references public.journal_entries(id) on delete set null,
  seen_on date,
  habitat jsonb not null default '{}'::jsonb,          -- 서식 메모
  elevation_m integer,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);
create index sightings_exp on public.sightings (expedition_id, sort);
create index sightings_plant on public.sightings (plant_id);
create index sightings_entry on public.sightings (entry_id);

-- 정확한 위치 (관리자만 — 사이트에는 지역까지만)
create table public.sighting_locations (
  sighting_id uuid primary key references public.sightings(id) on delete cascade,
  lat double precision,
  lng double precision,
  accuracy_m integer,
  locality text,
  note text,
  created_at timestamptz not null default now()
);

-- 사진
create table public.photos (
  id uuid primary key default gen_random_uuid(),
  expedition_id text not null references public.expeditions(id) on delete cascade on update cascade,
  entry_id uuid references public.journal_entries(id) on delete set null,
  sighting_id uuid references public.sightings(id) on delete set null,
  src text not null,
  caption jsonb not null default '{}'::jsonb,
  width integer,
  height integer,
  taken_on date,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);
create index photos_exp on public.photos (expedition_id, sort);
create index photos_entry on public.photos (entry_id);
create index photos_sighting on public.photos (sighting_id);

-- 현장 환경 데이터
create table public.env_readings (
  id uuid primary key default gen_random_uuid(),
  expedition_id text not null references public.expeditions(id) on delete cascade on update cascade,
  entry_id uuid references public.journal_entries(id) on delete set null,
  sighting_id uuid references public.sightings(id) on delete set null,
  recorded_at timestamptz,
  elevation_m integer,
  temp_c numeric(4,1),
  humidity_pct numeric(4,1),
  light_lux integer,
  ph numeric(3,1),
  substrate jsonb not null default '{}'::jsonb,
  note jsonb not null default '{}'::jsonb,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);
create index env_readings_exp on public.env_readings (expedition_id, recorded_at, sort);
create index env_readings_entry on public.env_readings (entry_id);
create index env_readings_sighting on public.env_readings (sighting_id);

-- 읽기 · 쓰기 권한 — 누구나 공개 탐사의 기록을 읽음 · 쓰기는 관리자만 · 정확한 위치는 관리자만 읽음
alter table public.expeditions enable row level security;
alter table public.journal_entries enable row level security;
alter table public.plants enable row level security;
alter table public.sightings enable row level security;
alter table public.sighting_locations enable row level security;
alter table public.photos enable row level security;
alter table public.env_readings enable row level security;

create policy expeditions_read on public.expeditions for select to anon, authenticated using (visible or (select public.is_admin()));
create policy journal_read on public.journal_entries for select to anon, authenticated using (public.expedition_visible(expedition_id) or (select public.is_admin()));
create policy plants_read on public.plants for select to anon, authenticated using (visible or (select public.is_admin()));
create policy sightings_read on public.sightings for select to anon, authenticated using (public.expedition_visible(expedition_id) or (select public.is_admin()));
create policy photos_read on public.photos for select to anon, authenticated using (public.expedition_visible(expedition_id) or (select public.is_admin()));
create policy env_read on public.env_readings for select to anon, authenticated using (public.expedition_visible(expedition_id) or (select public.is_admin()));
create policy locations_admin_read on public.sighting_locations for select to authenticated using ((select public.is_admin()));

create policy expeditions_ins on public.expeditions for insert to authenticated with check ((select public.is_admin()));
create policy expeditions_upd on public.expeditions for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy expeditions_del on public.expeditions for delete to authenticated using ((select public.is_admin()));
create policy journal_ins on public.journal_entries for insert to authenticated with check ((select public.is_admin()));
create policy journal_upd on public.journal_entries for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy journal_del on public.journal_entries for delete to authenticated using ((select public.is_admin()));
create policy plants_ins on public.plants for insert to authenticated with check ((select public.is_admin()));
create policy plants_upd on public.plants for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy plants_del on public.plants for delete to authenticated using ((select public.is_admin()));
create policy sightings_ins on public.sightings for insert to authenticated with check ((select public.is_admin()));
create policy sightings_upd on public.sightings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy sightings_del on public.sightings for delete to authenticated using ((select public.is_admin()));
create policy locations_ins on public.sighting_locations for insert to authenticated with check ((select public.is_admin()));
create policy locations_upd on public.sighting_locations for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy locations_del on public.sighting_locations for delete to authenticated using ((select public.is_admin()));
create policy photos_ins on public.photos for insert to authenticated with check ((select public.is_admin()));
create policy photos_upd on public.photos for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy photos_del on public.photos for delete to authenticated using ((select public.is_admin()));
create policy env_ins on public.env_readings for insert to authenticated with check ((select public.is_admin()));
create policy env_upd on public.env_readings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy env_del on public.env_readings for delete to authenticated using ((select public.is_admin()));

-- 정확한 위치 표 · 관리자 표는 바깥(anon)에서 아예 못 건드리게
revoke all on public.sighting_locations from anon;
revoke all on public.site_admins from anon;

-- 사진 보관함 (관리자 페이지에서 올릴 때) — 누구나 보기 · 관리자만 올리기 (한 장 20MB · jpg · png · webp)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 20971520, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy photos_bucket_ins on storage.objects for insert to authenticated with check (bucket_id = 'photos' and (select public.is_admin()));
create policy photos_bucket_upd on storage.objects for update to authenticated using (bucket_id = 'photos' and (select public.is_admin())) with check (bucket_id = 'photos' and (select public.is_admin()));
create policy photos_bucket_del on storage.objects for delete to authenticated using (bucket_id = 'photos' and (select public.is_admin()));
