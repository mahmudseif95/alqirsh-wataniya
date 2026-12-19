-- ALQIRSH AL WATANIYA CO. — Supabase schema
-- Paste this whole file into Supabase Dashboard > SQL Editor > New query > Run.
-- Safe to run more than once (idempotent).

-- ───────────────────────── Tables ─────────────────────────

create table if not exists public.projects (
  id              uuid primary key default gen_random_uuid(),
  title_ar        text not null default '',
  title_en        text not null default '',
  client_ar       text not null default '',
  client_en       text not null default '',
  city_ar         text not null default '',
  city_en         text not null default '',
  district_ar     text not null default '',
  district_en     text not null default '',
  category        text not null default 'lighting'
                  check (category in ('roads', 'lighting', 'excavation', 'sports', 'parks', 'general', 'cables', 'civil', 'maintenance')),
  description_ar  text not null default '',
  description_en  text not null default '',
  completion_date date,
  images          text[] not null default '{}',
  videos          text[] not null default '{}',
  featured        boolean not null default false,
  sort_order      int not null default 0,
  created_at      timestamptz not null default now()
);
-- Existing databases: widen the category check to the six scopes (the old ids stay valid and are mapped in the app).
alter table public.projects drop constraint if exists projects_category_check;
alter table public.projects add constraint projects_category_check
  check (category in ('roads', 'lighting', 'excavation', 'sports', 'parks', 'general', 'cables', 'civil', 'maintenance'));
create index if not exists projects_order_idx on public.projects (sort_order, created_at desc);

create table if not exists public.partners (
  id          uuid primary key default gen_random_uuid(),
  name_ar     text not null default '',
  name_en     text not null default '',
  logo_url    text not null default '',
  sector_ar   text not null default '',
  sector_en   text not null default '',
  placeholder boolean not null default false,  -- true = an open slot, not a named client
  sort_order  int not null default 0
);
create index if not exists partners_order_idx on public.partners (sort_order);

-- Single-row configuration (id is always 1).
create table if not exists public.company_settings (
  id               int primary key default 1 check (id = 1),
  phone            text not null default '',
  whatsapp         text not null default '',   -- international digits, e.g. 9665XXXXXXXX
  email            text not null default '',
  site_url         text not null default '',
  iban             text not null default '',   -- optional; shown on documents when filled
  quote_valid_days text not null default '',
  quote_payment    text not null default '',
  quote_execution  text not null default '',
  quote_extra      text not null default '',   -- default quotation terms, one per line
  cert_checks      text not null default '',   -- completion checklist, one per line
  logo_url         text not null default '',
  stamp_on         boolean not null default true,
  extra            jsonb not null default '{}'::jsonb,  -- other editable company fields (names, registration, address)
  updated_at       timestamptz not null default now()
);

-- ───────────────────────── Row Level Security ─────────────────────────

alter table public.projects         enable row level security;
alter table public.partners         enable row level security;
alter table public.company_settings enable row level security;

do $$
declare t text;
begin
  foreach t in array array['projects', 'partners', 'company_settings'] loop
    execute format('drop policy if exists "public read" on public.%I', t);
    execute format('create policy "public read" on public.%I for select using (true)', t);

    execute format('drop policy if exists "admin insert" on public.%I', t);
    execute format('create policy "admin insert" on public.%I for insert with check ((select auth.role()) = ''authenticated'')', t);

    execute format('drop policy if exists "admin update" on public.%I', t);
    execute format('create policy "admin update" on public.%I for update using ((select auth.role()) = ''authenticated'') with check ((select auth.role()) = ''authenticated'')', t);

    execute format('drop policy if exists "admin delete" on public.%I', t);
    execute format('create policy "admin delete" on public.%I for delete using ((select auth.role()) = ''authenticated'')', t);
  end loop;
end $$;

-- ───────────────────────── Storage: public bucket "project-media" ─────────────────────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'project-media', 'project-media', true, 52428800,  -- 50 MB per file
  array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']
)
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Everyone can read; only signed-in admins can upload / replace / delete.
drop policy if exists "project-media public read" on storage.objects;
create policy "project-media public read" on storage.objects
  for select using (bucket_id = 'project-media');

drop policy if exists "project-media admin insert" on storage.objects;
create policy "project-media admin insert" on storage.objects
  for insert with check (bucket_id = 'project-media' and (select auth.role()) = 'authenticated');

drop policy if exists "project-media admin update" on storage.objects;
create policy "project-media admin update" on storage.objects
  for update using (bucket_id = 'project-media' and (select auth.role()) = 'authenticated')
  with check (bucket_id = 'project-media' and (select auth.role()) = 'authenticated');

drop policy if exists "project-media admin delete" on storage.objects;
create policy "project-media admin delete" on storage.objects
  for delete using (bucket_id = 'project-media' and (select auth.role()) = 'authenticated');
