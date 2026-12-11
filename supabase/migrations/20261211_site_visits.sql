-- Website visit counter table & atomic RPC functions
-- Run in Supabase SQL Editor or via Supabase CLI migrations.

create table if not exists public.site_visits (
  id text primary key,
  total_count bigint not null default 0 check (total_count >= 0),
  updated_at timestamptz not null default now()
);

insert into public.site_visits (id, total_count)
values ('home', 0)
on conflict (id) do nothing;

alter table public.site_visits enable row level security;

grant usage on schema public to anon, authenticated, service_role;
grant select on table public.site_visits to anon, authenticated;
grant select, insert, update, delete on table public.site_visits to service_role;

drop policy if exists "Public can read site visits" on public.site_visits;
create policy "Public can read site visits"
  on public.site_visits
  for select
  to anon, authenticated
  using (true);

create or replace function public.get_site_visits(stat_id text default 'home')
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count bigint;
begin
  select total_count into v_count
  from public.site_visits
  where id = coalesce(nullif(trim(stat_id), ''), 'home');

  return coalesce(v_count, 0);
end;
$$;

create or replace function public.increment_site_visits(stat_id text default 'home')
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_key text := coalesce(nullif(trim(stat_id), ''), 'home');
  v_count bigint;
begin
  insert into public.site_visits (id, total_count, updated_at)
  values (v_key, 1, now())
  on conflict (id) do update
    set total_count = public.site_visits.total_count + 1,
        updated_at = now()
  returning total_count into v_count;

  return v_count;
end;
$$;

revoke all on function public.get_site_visits(text) from public;
revoke all on function public.increment_site_visits(text) from public;
grant execute on function public.get_site_visits(text) to anon, authenticated, service_role;
grant execute on function public.increment_site_visits(text) to anon, authenticated, service_role;
