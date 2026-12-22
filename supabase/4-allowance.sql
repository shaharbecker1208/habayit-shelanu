-- הבית שלנו, part 4 (after 3-reminders-team.sql): groundwork for allowance. No money moves here. Safe to run again.
-- What a bubble is worth in this home. A row also means: this home would like to use allowance when it opens.
create table if not exists public.allowance (
  home_id uuid primary key references public.homes(id) on delete cascade,
  agorot int not null check (agorot between 1 and 1000),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
-- One row per payment, for a future partner. Nobody can write here from the app: only the server side of that partner will.
create table if not exists public.payouts (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  points int not null check (points > 0), agorot int not null check (agorot > 0),
  until_at timestamptz not null, -- everything written in the log up to this moment is covered
  status text not null default 'pending' check (status in ('pending','paid','failed','cancelled')),
  provider text not null, external_ref text, created_at timestamptz not null default now(), paid_at timestamptz,
  unique (provider, external_ref)
);
create index if not exists payouts_member on public.payouts (member_id, until_at);
alter table public.allowance enable row level security; alter table public.payouts enable row level security;
revoke all on public.allowance, public.payouts from anon, authenticated;
grant select on public.allowance, public.payouts to authenticated;
drop policy if exists see on public.allowance; create policy see on public.allowance for select to authenticated using (public.is_adult(home_id));
drop policy if exists see on public.payouts; create policy see on public.payouts for select to authenticated using (public.is_adult(home_id));

create or replace function public.save_allowance(p_home uuid, p_agorot int) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_adult(p_home) then raise exception 'only adults can do this' using errcode = '42501'; end if;
  if p_agorot is null then delete from public.allowance where home_id = p_home; return; end if;
  insert into public.allowance (home_id, agorot) values (p_home, p_agorot) on conflict (home_id) do update set agorot = excluded.agorot, updated_at = now();
end $$;
-- what each child has earned since the last payment that went out, worked out on the server and not taken from a phone
create or replace function public.allowance_due(p_home uuid) returns table (member_id uuid, points int, agorot int) language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_adult(p_home) then raise exception 'only adults can do this' using errcode = '42501'; end if;
  return query select m.id, s.p, s.p * a.agorot from public.allowance a join public.members m on m.home_id = a.home_id and m.kind = 'child' and m.archived_at is null
    cross join lateral (select coalesce(sum(public.log_points(l, m.id)), 0)::int p from public.log l where l.home_id = p_home and m.id = any (l.who)
      and l.created_at > greatest(a.created_at, coalesce((select max(y.until_at) from public.payouts y where y.member_id = m.id and y.status in ('pending','paid')), a.created_at))) s
    where a.home_id = p_home;
end $$;
revoke execute on function public.save_allowance(uuid, int), public.allowance_due(uuid) from public, anon, authenticated;
grant execute on function public.save_allowance(uuid, int), public.allowance_due(uuid) to authenticated;
notify pgrst, 'reload schema';
