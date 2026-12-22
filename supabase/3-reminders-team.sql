-- הבית שלנו, part 3 (after 2-friends.sql): one colour per person, team bonus, reminders and phone notifications. Safe to run again.
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- ---------- no two people in a home share a colour ----------
create or replace function public.free_color(h uuid, me uuid) returns text language sql stable security definer set search_path = '' as $$
  select coalesce((select c from unnest(array['#0ea5e9','#f43f8e','#ff6a55','#0fb3a2','#4b7bff','#a855f7','#f59e0b','#16a34a','#d62839','#8ac926','#8d5a3b','#5c6b8a','#f7a8c9','#1e3a8a','#5eead4','#fde047','#7e1f86','#365314','#c4b5fd','#fdba74']) with ordinality p(c, i)
    where not exists (select 1 from public.members m where m.home_id = h and m.id <> me and m.kind <> 'pet' and m.archived_at is null and lower(m.color) = c) order by i limit 1), '#8c8296') $$;
create or replace function public.guard_color() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.kind <> 'pet' and new.archived_at is null and exists (select 1 from public.members m where m.home_id = new.home_id and m.id <> new.id and m.kind <> 'pet' and m.archived_at is null and lower(m.color) = lower(new.color)) then
    if tg_op = 'UPDATE' and old.archived_at is null and old.kind = new.kind then raise exception 'color taken' using errcode = '23505'; end if;
    new.color := public.free_color(new.home_id, new.id);
  end if;
  return new;
end $$;
do $$ declare r record; begin
  for r in select m.id, m.home_id from public.members m where m.kind <> 'pet' and m.archived_at is null and exists (select 1 from public.members o where o.home_id = m.home_id and o.kind <> 'pet' and o.archived_at is null
      and lower(o.color) = lower(m.color) and (o.sort, o.created_at, o.id) < (m.sort, m.created_at, m.id)) order by m.home_id, m.sort loop
    update public.members set color = public.free_color(r.home_id, r.id) where id = r.id;
  end loop;
end $$;
drop trigger if exists color on public.members;
create trigger color before insert or update of color, kind, archived_at on public.members for each row execute function public.guard_color();

-- ---------- team bonus: extra points for each child when children do something together ----------
alter table public.homes add column if not exists team_mode text not null default 'off' check (team_mode in ('off','auto','ask'));
alter table public.homes add column if not exists team_points int not null default 1 check (team_points between 1 and 3);
grant update (team_mode, team_points) on public.homes to authenticated;
-- null: waiting for a parent to decide
alter table public.log add column if not exists bonus int default 0 check (bonus between 0 and 3);

create or replace function public.guard_bonus() returns trigger language plpgsql security definer set search_path = '' as $$
declare h public.homes;
begin
  if tg_op = 'UPDATE' and new.who = old.who then return new; end if;
  select * into h from public.homes where id = new.home_id;
  new.bonus := case when h.team_mode = 'off' or (select count(*) from public.members where home_id = new.home_id and kind = 'child' and id = any (new.who)) < 2 then 0
    when h.team_mode = 'auto' then h.team_points end;
  return new;
end $$;
drop trigger if exists team on public.log;
create trigger team before insert or update of who on public.log for each row execute function public.guard_bonus();
-- only the children of the team get the bonus
create or replace function public.log_points(l public.log, m uuid) returns int language sql stable security definer set search_path = '' as
$$ select l.points + case when coalesce(l.bonus, 0) > 0 and exists (select 1 from public.members where id = m and kind = 'child') then l.bonus else 0 end $$;
create or replace function public.set_bonus(p_log uuid, p_bonus int) returns void language plpgsql security definer set search_path = '' as $$
declare h uuid := (select home_id from public.log where id = p_log);
begin
  if h is null or not public.is_adult(h) then raise exception 'only adults can do this' using errcode = '42501'; end if;
  update public.log set bonus = p_bonus where id = p_log and (bonus is null or bonus > 0);
end $$;

create or replace function public.friends_feed(p_home uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare d date := (now() at time zone 'Asia/Jerusalem')::date; wk date := d - extract(dow from d)::int;
begin
  if not public.in_home(p_home) then raise exception 'not your home' using errcode = '42501'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', h.id, 'name', h.name, 'share', h.share,
      'points', case when h.share <> 'none' then (select coalesce(sum(public.log_points(l, w)), 0) from public.log l cross join unnest(l.who) w where l.home_id = h.id and l.date >= wk) end,
      'members', case when h.share = 'members' then (select jsonb_agg(jsonb_build_object('name', m.name, 'kind', m.kind, 'color', m.color, 'look', m.look,
          'points', (select coalesce(sum(public.log_points(l, m.id)), 0) from public.log l where l.home_id = h.id and l.date >= wk and m.id = any (l.who))) order by m.sort, m.created_at)
        from public.members m where m.home_id = h.id and m.archived_at is null) end,
      'sent', (select c.kind from public.cheers c where c.from_home = p_home and c.to_home = h.id and c.day = d),
      'got', (select c.kind from public.cheers c where c.from_home = h.id and c.to_home = p_home and c.day >= d - 1 order by c.day desc limit 1)
    ) order by f.created_at, h.id), '[]')
    from public.friends f join public.homes h on h.id = case when f.a = p_home then f.b else f.a end where p_home in (f.a, f.b));
end $$;

-- ---------- reminders ----------
create or replace function public.my_member(h uuid) returns uuid language sql stable security definer set search_path = '' as
$$ select id from public.members where home_id = h and user_id = auth.uid() and archived_at is null $$;

create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  by_member uuid not null references public.members(id) on delete cascade,
  for_who uuid[] not null check (cardinality(for_who) between 1 and 20),
  kind text not null default 'custom' check (kind in ('morning','evening','custom')),
  text text not null default '' check (char_length(text) <= 80),
  chore_id uuid references public.chores(id) on delete cascade,
  days int[] not null default '{}' check (days <@ array[0,1,2,3,4,5,6]),
  once date, at time not null, tz text not null default 'Asia/Jerusalem',
  active boolean not null default true, last_sent date,
  created_at timestamptz not null default now(),
  check (once is not null or cardinality(days) > 0), check (kind <> 'custom' or text <> '' or chore_id is not null)
);
create unique index if not exists reminders_daily on public.reminders (by_member, kind) where kind <> 'custom';
create index if not exists reminders_home on public.reminders (home_id);
-- what was delivered, so it also shows inside the app when a phone has no notifications
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  from_member uuid references public.members(id) on delete set null,
  chore_id uuid references public.chores(id) on delete cascade,
  title text not null, body text not null, seen_at timestamptz, created_at timestamptz not null default now()
);
create index if not exists notes_member on public.notes (member_id, created_at);
create table if not exists public.push_subs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique check (char_length(endpoint) < 1000 and endpoint ~ '^https://(fcm\.googleapis\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)/'),
  p256dh text not null check (char_length(p256dh) < 120), auth text not null check (char_length(auth) < 60),
  created_at timestamptz not null default now()
);
create index if not exists push_subs_user on public.push_subs (user_id);
create table if not exists public.push_calls (req bigint primary key, at timestamptz not null default now());
create table if not exists public.push_config (one boolean primary key default true check (one), url text not null, public_key text not null, private_key text not null);

do $$ declare t text; begin
  foreach t in array array['reminders','notes','push_subs','push_calls','push_config'] loop
    execute format('alter table public.%I enable row level security', t); execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
  foreach t in array array['reminders','notes'] loop
    execute format('drop trigger if exists beat on public.%I', t);
    execute format('create trigger beat after insert or update or delete on public.%I for each row execute function public.beat()', t);
  end loop;
end $$;
grant select on public.reminders, public.notes to authenticated;
drop policy if exists see on public.reminders; create policy see on public.reminders for select to authenticated using (public.my_member(home_id) = by_member or public.my_member(home_id) = any (for_who));
drop policy if exists see on public.notes; create policy see on public.notes for select to authenticated using (public.my_member(home_id) = member_id);

create or replace function public.save_reminder(p_home uuid, p jsonb) returns uuid language plpgsql security definer set search_path = '' as $$
declare me uuid := public.my_member(p_home); k text := coalesce(p->>'kind', 'custom'); w uuid[]; r uuid := (p->>'id')::uuid; z text := coalesce(p->>'tz', 'Asia/Jerusalem'); lt timestamp; t time := (p->>'at')::time;
  dd int[] := array(select distinct x::int from jsonb_array_elements_text(coalesce(p->'days', '[]')) x order by 1); o date := (p->>'once')::date; ch uuid := (p->>'choreId')::uuid; sent date;
begin
  if me is null then raise exception 'not your home' using errcode = '42501'; end if;
  w := case when k = 'custom' then array(select distinct x::uuid from jsonb_array_elements_text(p->'forWho') x) else array[me] end;
  if not public.is_adult(p_home) and w <> array[me] then raise exception 'only adults can do this' using errcode = '42501'; end if;
  if exists (select 1 from unnest(w) x where not exists (select 1 from public.members m where m.id = x and m.home_id = p_home and m.kind <> 'pet' and m.archived_at is null)) then raise exception 'unknown member'; end if;
  if ch is not null and not exists (select 1 from public.chores where id = ch and home_id = p_home) then raise exception 'unknown chore'; end if;
  lt := now() at time zone z;
  if o is not null and o + t <= lt then raise exception 'time has passed'; end if;
  sent := case when t <= lt::time then lt::date end; -- saved after today's hour: start tomorrow
  if k <> 'custom' then
    insert into public.reminders as q (home_id, by_member, for_who, kind, days, at, tz, active, last_sent) values (p_home, me, w, k, '{0,1,2,3,4,5,6}', t, z, coalesce((p->>'active')::boolean, true), sent)
      on conflict (by_member, kind) where kind <> 'custom' do update set at = excluded.at, tz = excluded.tz, active = excluded.active, last_sent = excluded.last_sent returning id into r;
  elsif r is not null then
    update public.reminders set for_who = w, text = coalesce(p->>'text', ''), chore_id = ch, days = case when o is null then dd else '{}' end, once = o, at = t, tz = z, active = coalesce((p->>'active')::boolean, true), last_sent = sent
      where id = r and by_member = me and kind = 'custom';
    if not found then raise exception 'not yours' using errcode = '42501'; end if;
  else
    if (select count(*) from public.reminders where by_member = me) >= 60 then raise exception 'too many reminders'; end if;
    insert into public.reminders (home_id, by_member, for_who, text, chore_id, days, once, at, tz, last_sent)
      values (p_home, me, w, coalesce(p->>'text', ''), ch, case when o is null then dd else '{}' end, o, t, z, sent) returning id into r;
  end if;
  return r;
end $$;
create or replace function public.delete_reminder(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.reminders r where id = p_id and (public.my_member(r.home_id) = r.by_member or (public.is_adult(r.home_id) and public.my_member(r.home_id) = any (r.for_who)));
  if not found then raise exception 'not yours' using errcode = '42501'; end if;
end $$;
create or replace function public.seen_note(p_id uuid) returns void language sql security definer set search_path = '' as
$$ update public.notes set seen_at = now() where id = p_id and member_id = public.my_member(home_id) $$;

-- ---------- phone notifications ----------
create or replace function public.push_key() returns text language sql stable security definer set search_path = '' as $$ select public_key from public.push_config $$;
create or replace function public.save_push(p_endpoint text, p_key text, p_auth text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sign in first' using errcode = '42501'; end if;
  insert into public.push_subs (user_id, endpoint, p256dh, auth) values (auth.uid(), p_endpoint, p_key, p_auth)
    on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, created_at = now();
  delete from public.push_subs where user_id = auth.uid() and id not in (select id from public.push_subs where user_id = auth.uid() order by created_at desc limit 8);
end $$;
create or replace function public.drop_push(p_endpoint text) returns void language sql security definer set search_path = '' as
$$ delete from public.push_subs where endpoint = p_endpoint and user_id = auth.uid() $$;

create or replace function public.send_push(u uuid, p_title text, p_body text, p_tag text) returns void language plpgsql security definer set search_path = '' as $$
declare s jsonb := (select jsonb_agg(jsonb_build_object('id', id, 'endpoint', endpoint, 'p256dh', p256dh, 'auth', auth)) from public.push_subs where user_id = u); c public.push_config; q bigint;
begin
  select * into c from public.push_config; if s is null or c.url is null then return; end if;
  q := net.http_post(url := c.url || '/api/push', body := jsonb_build_object('publicKey', c.public_key, 'privateKey', c.private_key, 'subject', c.url, 'subs', s,
    'message', jsonb_build_object('title', p_title, 'body', p_body, 'tag', p_tag)), headers := '{"Content-Type":"application/json"}'::jsonb, timeout_milliseconds := 15000);
  insert into public.push_calls (req) values (q);
end $$;
create or replace function public.deliver(p_member uuid, p_from uuid, p_text text, p_chore uuid, p_tag text) returns void language plpgsql security definer set search_path = '' as $$
declare m public.members; t text;
begin
  select * into m from public.members where id = p_member and archived_at is null; if not found then return; end if;
  t := case when p_from is null or p_from = p_member then 'תזכורת' else 'תזכורת מ' || (select name from public.members where id = p_from) end;
  insert into public.notes (home_id, member_id, from_member, chore_id, title, body) values (m.home_id, m.id, nullif(p_from, p_member), p_chore, t, p_text);
  if m.user_id is not null then perform public.send_push(m.user_id, t, p_text, p_tag); end if;
end $$;

-- right now, from an adult to anyone in the home
create or replace function public.nudge(p_member uuid, p_text text, p_chore uuid default null) returns void language plpgsql security definer set search_path = '' as $$
declare h uuid := (select home_id from public.members where id = p_member and archived_at is null and kind <> 'pet'); me uuid := public.my_member(h);
begin
  if h is null or not public.is_adult(h) then raise exception 'only adults can do this' using errcode = '42501'; end if;
  if char_length(btrim(p_text)) not between 1 and 80 then raise exception 'bad text'; end if;
  if p_chore is not null and not exists (select 1 from public.chores where id = p_chore and home_id = h) then raise exception 'unknown chore'; end if;
  if (select count(*) from public.notes where from_member = me and created_at > now() - interval '1 hour') >= 20
    or exists (select 1 from public.notes where from_member = me and member_id = p_member and body = p_text and created_at > now() - interval '5 minutes') then raise exception 'too soon' using errcode = 'P0429'; end if;
  perform public.deliver(p_member, me, p_text, p_chore, 'nudge');
end $$;

-- every minute: send what is due. A reminder more than an hour late is skipped, not sent at a strange time
create or replace function public.reminders_tick(p_now timestamptz default now()) returns int language plpgsql security definer set search_path = '' as $$
declare r record; lt timestamp; d date; x uuid; m public.members; l text[]; n int := 0; c public.chores;
begin
  for r in select p.req, h.content from public.push_calls p join net._http_response h on h.id = p.req loop
    begin delete from public.push_subs where id in (select g::uuid from jsonb_array_elements_text(r.content::jsonb->'gone') g); exception when others then null; end;
    delete from public.push_calls where req = r.req;
  end loop;
  delete from public.push_calls where at < now() - interval '6 hours'; delete from public.notes where created_at < now() - interval '14 days';
  for r in select * from public.reminders where active loop
    begin
      lt := p_now at time zone r.tz; d := lt::date;
      continue when r.last_sent is not distinct from d or lt < d + r.at or lt >= d + r.at + interval '1 hour';
      continue when case when r.once is not null then r.once <> d else not extract(dow from d)::int = any (r.days) end;
      update public.reminders set last_sent = d, active = r.once is null where id = r.id;
      if r.kind = 'custom' then
        c := null; if r.chore_id is not null then select * into c from public.chores where id = r.chore_id; continue when c.archived_at is not null or c.last_done = d; end if;
        foreach x in array r.for_who loop perform public.deliver(x, r.by_member, coalesce(nullif(r.text, ''), c.name), r.chore_id, r.id::text); n := n + 1; end loop;
      else
        select * into m from public.members where id = r.by_member and archived_at is null and user_id is not null; continue when not found;
        l := array(select name from public.chores where home_id = r.home_id and archived_at is null and (last_done is null or last_done + every_days <= d) and (for_who = '{}' or m.id = any (for_who))
          union all select title from public.tasks where home_id = r.home_id and archived_at is null and not done and date <= d and (for_who = '{}' or m.id = any (for_who)));
        continue when cardinality(l) = 0;
        perform public.send_push(m.user_id, case r.kind when 'morning' then 'בוקר טוב, ' else 'ערב טוב, ' end || m.name,
          case when cardinality(l) = 1 then 'דבר אחד ' || case r.kind when 'morning' then 'מחכה היום: ' else 'עוד נשאר: ' end || l[1]
            else cardinality(l) || case r.kind when 'morning' then ' דברים מחכים היום: ' else ' דברים עוד נשארו: ' end || array_to_string(l[1:3], ', ') || case when cardinality(l) > 3 then ' ועוד ' || cardinality(l) - 3 else '' end end, r.kind);
        n := n + 1;
      end if;
    exception when others then raise warning 'reminder %: %', r.id, sqlerrm; end;
  end loop;
  return n;
end $$;

revoke execute on function public.free_color(uuid, uuid), public.guard_color(), public.guard_bonus(), public.log_points(public.log, uuid), public.set_bonus(uuid, int), public.friends_feed(uuid), public.my_member(uuid),
  public.save_reminder(uuid, jsonb), public.delete_reminder(uuid), public.seen_note(uuid), public.push_key(), public.save_push(text, text, text), public.drop_push(text), public.send_push(uuid, text, text, text),
  public.deliver(uuid, uuid, text, uuid, text), public.nudge(uuid, text, uuid), public.reminders_tick(timestamptz) from public, anon, authenticated;
grant execute on function public.set_bonus(uuid, int), public.friends_feed(uuid), public.my_member(uuid), public.save_reminder(uuid, jsonb), public.delete_reminder(uuid), public.seen_note(uuid),
  public.push_key(), public.save_push(text, text, text), public.drop_push(text), public.nudge(uuid, text, uuid) to authenticated;

select cron.schedule('habayit-reminders', '* * * * *', 'select public.reminders_tick()');
select cron.schedule('habayit-tidy', '17 3 * * *', $$delete from cron.job_run_details where end_time < now() - interval '2 days'$$);
notify pgrst, 'reload schema';
