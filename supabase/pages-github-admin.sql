-- ============================================================================
-- SAMEER KASHMIRI TOUR & TRAVELS — Free Online Admin Panel for GitHub Pages
-- Backend: Supabase Free ($0/month) — Postgres + Supabase Auth + Storage
-- Run ONCE in Supabase Dashboard -> SQL Editor -> New query -> Paste -> Run.
--
-- Security model:
--   * Public (`anon`) CAN read website content in skt_content (only public content lives there).
--   * Public (`anon`) CAN insert enquiries into skt_enquiries (status = 'new'), and CANNOT read them.
--   * Only authenticated users whose auth.users.id is in skt_admins can edit skt_content,
--     read/update/delete enquiries, and upload/delete images in the `skt-media` bucket.
--   * The first Supabase Auth user created becomes an admin automatically (trigger below).
--     Additional users do NOT become admins automatically.
--   * All table names start with `skt_` so they never touch any other project's tables.
-- ============================================================================

-- 1. Admin allowlist table
create table if not exists public.skt_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  created_at timestamptz not null default now()
);

alter table public.skt_admins enable row level security;

-- 2. Helper: is the current JWT user in skt_admins? (security definer avoids RLS recursion)
create or replace function public.skt_is_admin()
returns boolean
language sql
security definer
stable
set search_path = public, auth
as $$
  select exists (
    select 1 from public.skt_admins a where a.user_id = auth.uid()
  );
$$;

revoke all on function public.skt_is_admin() from public;
grant execute on function public.skt_is_admin() to anon, authenticated;

-- 3. Trigger: automatically register the FIRST Auth user as an admin
create or replace function public.skt_bootstrap_first_admin()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not exists (select 1 from public.skt_admins) then
    insert into public.skt_admins (user_id, email)
    values (new.id, coalesce(new.email, ''))
    on conflict (user_id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists skt_bootstrap_first_admin_trg on auth.users;
create trigger skt_bootstrap_first_admin_trg
  after insert on auth.users
  for each row execute function public.skt_bootstrap_first_admin();

-- Also covers the case where you created your user BEFORE running this SQL
-- (only if skt_admins is currently empty — never auto-adds later users):
insert into public.skt_admins (user_id, email)
select u.id, coalesce(u.email, '')
from auth.users u
where (select count(*) from public.skt_admins) = 0
order by u.created_at asc
limit 1
on conflict (user_id) do nothing;

-- 4. Website content table (single row id = 1, holds public site content JSON)
create table if not exists public.skt_content (
  id integer primary key default 1 constraint skt_content_single_row check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.skt_content enable row level security;

-- 5. Enquiries table (private: visitors insert, only admin reads)
create table if not exists public.skt_enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null default 'booking' check (kind in ('booking', 'contact')),
  name text not null,
  phone text not null,
  email text not null default '',
  package_name text not null default '',
  destination text not null default '',
  arrival_date text not null default '',
  departure_date text not null default '',
  adults integer not null default 2 check (adults between 1 and 100),
  children integer not null default 0 check (children between 0 and 50),
  hotel_category text not null default '',
  message text not null default '',
  status text not null default 'new' constraint skt_enquiries_status_check check (status in ('new', 'contacted', 'confirmed', 'completed', 'cancelled')),
  notes text not null default ''
);

alter table public.skt_enquiries enable row level security;

-- Idempotent upgrade from earlier 4 statuses (booked -> confirmed, closed -> completed) without losing rows:
do $$
declare r record;
begin
  for r in
    select conname from pg_constraint
    where conrelid = 'public.skt_enquiries'::regclass
      and contype = 'c'
      and (conname = 'skt_enquiries_status_check' or pg_get_constraintdef(oid) ilike '%booked%')
  loop
    execute format('alter table public.skt_enquiries drop constraint %I', r.conname);
  end loop;
end $$;

update public.skt_enquiries set status = 'confirmed' where status = 'booked';
update public.skt_enquiries set status = 'completed' where status = 'closed';

alter table public.skt_enquiries drop constraint if exists skt_enquiries_status_check;
alter table public.skt_enquiries add constraint skt_enquiries_status_check
  check (status in ('new', 'contacted', 'confirmed', 'completed', 'cancelled'));

-- 6. Explicit table grants (revoke Supabase's default wide grants on new public tables first!)
revoke all on public.skt_admins from anon, authenticated;
revoke all on public.skt_content from anon, authenticated;
revoke all on public.skt_enquiries from anon, authenticated;

grant select on public.skt_admins to authenticated;
grant select on public.skt_content to anon, authenticated;
grant insert, update, delete on public.skt_content to authenticated;

grant insert on public.skt_enquiries to anon, authenticated;
grant select, insert, update, delete on public.skt_enquiries to authenticated;

-- 7. Row Level Security policies
drop policy if exists "skt_admins_select_own" on public.skt_admins;
create policy "skt_admins_select_own"
  on public.skt_admins for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "skt_content_public_read" on public.skt_content;
create policy "skt_content_public_read"
  on public.skt_content for select to anon, authenticated
  using (true);

drop policy if exists "skt_content_admin_insert" on public.skt_content;
create policy "skt_content_admin_insert"
  on public.skt_content for insert to authenticated
  with check (public.skt_is_admin());

drop policy if exists "skt_content_admin_update" on public.skt_content;
create policy "skt_content_admin_update"
  on public.skt_content for update to authenticated
  using (public.skt_is_admin())
  with check (public.skt_is_admin());

drop policy if exists "skt_content_admin_delete" on public.skt_content;
create policy "skt_content_admin_delete"
  on public.skt_content for delete to authenticated
  using (public.skt_is_admin());

drop policy if exists "skt_enquiries_public_insert" on public.skt_enquiries;
create policy "skt_enquiries_public_insert"
  on public.skt_enquiries for insert to anon, authenticated
  with check (
    status = 'new'
    and char_length(trim(name)) between 1 and 200
    and char_length(trim(phone)) between 5 and 40
  );

drop policy if exists "skt_enquiries_admin_insert" on public.skt_enquiries;
create policy "skt_enquiries_admin_insert"
  on public.skt_enquiries for insert to authenticated
  with check (public.skt_is_admin());

drop policy if exists "skt_enquiries_admin_select" on public.skt_enquiries;
create policy "skt_enquiries_admin_select"
  on public.skt_enquiries for select to authenticated
  using (public.skt_is_admin());

drop policy if exists "skt_enquiries_admin_update" on public.skt_enquiries;
create policy "skt_enquiries_admin_update"
  on public.skt_enquiries for update to authenticated
  using (public.skt_is_admin())
  with check (public.skt_is_admin());

drop policy if exists "skt_enquiries_admin_delete" on public.skt_enquiries;
create policy "skt_enquiries_admin_delete"
  on public.skt_enquiries for delete to authenticated
  using (public.skt_is_admin());

-- 8. Storage bucket `skt-media` (public photos, admin-only uploads/deletes; 5 MB image limit)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'skt-media', 'skt-media', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set public = true;

-- Allows Supabase Storage API to look up bucket metadata for `skt-media` under a signed-in user's session.
drop policy if exists "skt_buckets_read" on storage.buckets;
create policy "skt_buckets_read"
  on storage.buckets for select to anon, authenticated
  using (id = 'skt-media');

drop policy if exists "skt_media_public_read" on storage.objects;
create policy "skt_media_public_read"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'skt-media');

drop policy if exists "skt_media_admin_insert" on storage.objects;
create policy "skt_media_admin_insert"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'skt-media' and public.skt_is_admin());

drop policy if exists "skt_media_admin_update" on storage.objects;
create policy "skt_media_admin_update"
  on storage.objects for update to authenticated
  using (bucket_id = 'skt-media' and public.skt_is_admin())
  with check (bucket_id = 'skt-media' and public.skt_is_admin());

drop policy if exists "skt_media_admin_delete" on storage.objects;
create policy "skt_media_admin_delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'skt-media' and public.skt_is_admin());
