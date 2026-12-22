-- הבית שלנו, part 2: friend homes. Paste the whole file into the SQL editor and press Run. Safe to run again.
-- Friends never read each other's tables. All they get is the short answer of friends_feed, and each home decides how much is in it:
-- none = only the home's name, total = also this week's points, members = also who lives there and how many points each has.

alter table public.homes add column if not exists share text not null default 'none' check (share in ('none','total','members'));
grant update (share) on public.homes to authenticated;

create table if not exists public.friend_codes (
  code text primary key default replace(gen_random_uuid()::text, '-', ''),
  home_id uuid not null references public.homes(id) on delete cascade,
  expires_at timestamptz not null default now() + interval '14 days'
);
create index if not exists friend_codes_home on public.friend_codes (home_id);
create table if not exists public.friends (
  a uuid not null references public.homes(id) on delete cascade,
  b uuid not null references public.homes(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (a, b), check (a < b)
);
create index if not exists friends_b on public.friends (b);
create table if not exists public.cheers (
  from_home uuid not null references public.homes(id) on delete cascade,
  to_home uuid not null references public.homes(id) on delete cascade,
  day date not null, kind text not null check (kind in ('heart','star','flower','cake','coffee','laugh')),
  primary key (from_home, to_home, day)
);
create index if not exists cheers_to on public.cheers (to_home);

-- closed to everyone: only the functions below touch them
alter table public.friend_codes enable row level security; alter table public.friends enable row level security; alter table public.cheers enable row level security;
revoke all on public.friend_codes, public.friends, public.cheers from anon, authenticated;

create or replace function public.are_friends(x uuid, y uuid) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.friends where a = least(x, y) and b = greatest(x, y)) $$;
create or replace function public.beat_friends(h uuid) returns void language sql security definer set search_path = '' as
$$ insert into public.pulse as p (home_id, tbl) values (h, 'friends') on conflict (home_id, tbl) do update set n = p.n + 1 $$;

create or replace function public.friend_link(p_home uuid) returns text language plpgsql security definer set search_path = '' as $$
declare c text;
begin
  if not public.is_adult(p_home) then raise exception 'only adults can do this' using errcode = '42501'; end if;
  delete from public.friend_codes where expires_at < now();
  if (select count(*) from public.friend_codes where home_id = p_home) >= 20 then
    delete from public.friend_codes where code = (select code from public.friend_codes where home_id = p_home order by expires_at limit 1);
  end if;
  insert into public.friend_codes (home_id) values (p_home) returning code into c;
  return c;
end $$;

create or replace function public.peek_friend(p_code text) returns text language sql stable security definer set search_path = '' as
$$ select h.name from public.friend_codes f join public.homes h on h.id = f.home_id where f.code = p_code and f.expires_at > now() $$;

create or replace function public.add_friend(p_code text, p_home uuid) returns text language plpgsql security definer set search_path = '' as $$
declare o uuid;
begin
  if not public.is_adult(p_home) then raise exception 'only adults can do this' using errcode = '42501'; end if;
  select home_id into o from public.friend_codes where code = p_code and expires_at > now() for update;
  if o is null then raise exception 'link not valid'; end if;
  if o = p_home then raise exception 'own home'; end if;
  if exists (select 1 from unnest(array[o, p_home]) h where (select count(*) from public.friends where h in (a, b)) >= 50) then raise exception 'too many friends'; end if;
  delete from public.friend_codes where code = p_code;
  insert into public.friends (a, b) values (least(o, p_home), greatest(o, p_home)) on conflict do nothing;
  perform public.beat_friends(o); perform public.beat_friends(p_home);
  return (select name from public.homes where id = o);
end $$;

create or replace function public.unfriend(p_home uuid, p_other uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_adult(p_home) then raise exception 'only adults can do this' using errcode = '42501'; end if;
  delete from public.friends where a = least(p_home, p_other) and b = greatest(p_home, p_other);
  if not found then return; end if;
  delete from public.cheers where (from_home = p_home and to_home = p_other) or (from_home = p_other and to_home = p_home);
  perform public.beat_friends(p_home); perform public.beat_friends(p_other);
end $$;

-- one small drawing a day for each friend; sending another replaces it
create or replace function public.cheer(p_home uuid, p_other uuid, p_kind text) returns void language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'Asia/Jerusalem')::date;
begin
  if not public.in_home(p_home) or not public.are_friends(p_home, p_other) then raise exception 'not friends' using errcode = '42501'; end if;
  delete from public.cheers where from_home = p_home and day < d - 7;
  insert into public.cheers (from_home, to_home, day, kind) values (p_home, p_other, d, p_kind)
    on conflict (from_home, to_home, day) do update set kind = excluded.kind;
  perform public.beat_friends(p_other);
end $$;

create or replace function public.friends_feed(p_home uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare d date := (now() at time zone 'Asia/Jerusalem')::date; wk date := d - extract(dow from d)::int;
begin
  if not public.in_home(p_home) then raise exception 'not your home' using errcode = '42501'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', h.id, 'name', h.name, 'share', h.share,
      'points', case when h.share <> 'none' then (select coalesce(sum(l.points * cardinality(l.who)), 0) from public.log l where l.home_id = h.id and l.date >= wk) end,
      'members', case when h.share = 'members' then (select jsonb_agg(jsonb_build_object('name', m.name, 'kind', m.kind, 'color', m.color, 'look', m.look,
          'points', (select coalesce(sum(l.points), 0) from public.log l where l.home_id = h.id and l.date >= wk and m.id = any (l.who))) order by m.sort, m.created_at)
        from public.members m where m.home_id = h.id and m.archived_at is null) end,
      'sent', (select c.kind from public.cheers c where c.from_home = p_home and c.to_home = h.id and c.day = d),
      'got', (select c.kind from public.cheers c where c.from_home = h.id and c.to_home = p_home and c.day >= d - 1 order by c.day desc limit 1)
    ) order by f.created_at, h.id), '[]')
    from public.friends f join public.homes h on h.id = case when f.a = p_home then f.b else f.a end where p_home in (f.a, f.b));
end $$;

revoke execute on function public.are_friends(uuid, uuid), public.beat_friends(uuid), public.friend_link(uuid), public.peek_friend(text), public.add_friend(text, uuid),
  public.unfriend(uuid, uuid), public.cheer(uuid, uuid, text), public.friends_feed(uuid) from public, anon, authenticated;
grant execute on function public.friend_link(uuid), public.peek_friend(text), public.add_friend(text, uuid), public.unfriend(uuid, uuid), public.cheer(uuid, uuid, text), public.friends_feed(uuid) to authenticated;
grant execute on function public.peek_friend(text) to anon;
notify pgrst, 'reload schema';
