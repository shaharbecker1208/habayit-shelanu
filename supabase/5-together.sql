-- הבית שלנו, part 5 (after 4-allowance.sql): prize jar, turns, parents, and a warm word instead of an approval. Safe to run again.

-- ---------- who is a parent ----------
alter table public.members add column if not exists parent boolean;
-- adults of a family start as parents; anyone can be changed in the settings
update public.members m set parent = m.kind = 'adult' and h.kind = 'family' from public.homes h where h.id = m.home_id and m.parent is null;
grant insert (parent), update (parent) on public.members to authenticated;
create or replace function public.guard_parent() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.kind <> 'adult' then new.parent := false; elsif new.parent is null then new.parent := (select kind = 'family' from public.homes where id = new.home_id); end if;
  if tg_op = 'UPDATE' and auth.uid() is not null and new.parent is distinct from old.parent and not public.is_adult(old.home_id) then raise exception 'only adults can do this' using errcode = '42501'; end if;
  return new;
end $$;
drop trigger if exists parent on public.members;
create trigger parent before insert or update of parent, kind on public.members for each row execute function public.guard_parent();
-- a home where nobody is marked as a parent isn't stuck: there, any adult counts
create or replace function public.is_parent(h uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members m where m.home_id = h and m.user_id = auth.uid() and m.archived_at is null and m.kind = 'adult'
    and (m.parent or not exists (select 1 from public.members o where o.home_id = h and o.parent and o.archived_at is null))) $$;

-- ---------- a warm word ----------
-- When a home turns this on, a child's bubbles are "on their way" until a parent says well done, or for one day at most. Nothing is ever refused.
alter table public.homes add column if not exists kudos_first boolean not null default false;
grant update (kudos_first) on public.homes to authenticated;
alter table public.log add column if not exists waiting_since timestamptz;
create or replace function public.guard_waiting() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then if new.who <> old.who then new.waiting_since := null; end if; return new; end if;
  new.waiting_since := case when auth.uid() is not null and (select kudos_first from public.homes where id = new.home_id) and not public.is_adult(new.home_id)
    and not exists (select 1 from public.members where home_id = new.home_id and kind = 'adult' and id = any (new.who)) then now() end;
  return new;
end $$;
drop trigger if exists waiting on public.log;
create trigger waiting before insert or update of who on public.log for each row execute function public.guard_waiting();
create or replace function public.log_points(l public.log, m uuid) returns int language sql stable security definer set search_path = '' as
$$ select case when l.waiting_since > now() - interval '1 day' then 0 else l.points + case when coalesce(l.bonus, 0) > 0 and exists (select 1 from public.members where id = m and kind = 'child') then l.bonus else 0 end end $$;

create table if not exists public.kudos (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  log_id uuid not null references public.log(id) on delete cascade,
  from_member uuid not null references public.members(id) on delete cascade,
  kind text not null check (kind in ('heart','star','flower','cake','coffee','laugh')),
  created_at timestamptz not null default now(), unique (log_id, from_member)
);
create index if not exists kudos_home on public.kudos (home_id);
alter table public.notes add column if not exists pic text;

create or replace function public.tell(p_member uuid, p_from uuid, p_title text, p_body text, p_chore uuid, p_pic text) returns void language plpgsql security definer set search_path = '' as $$
declare m public.members;
begin
  select * into m from public.members where id = p_member and archived_at is null and kind <> 'pet'; if not found or m.id = p_from then return; end if;
  insert into public.notes (home_id, member_id, from_member, chore_id, title, body, pic) values (m.home_id, m.id, p_from, p_chore, p_title, p_body, p_pic);
  if m.user_id is not null then perform public.send_push(m.user_id, p_title, p_body, 'kudos'); end if;
end $$;
-- from anyone at home, to anyone at home: children thank parents too
create or replace function public.give_kudos(p_log uuid, p_kind text) returns void language plpgsql security definer set search_path = '' as $$
declare l public.log; me uuid; x uuid; fresh boolean;
begin
  select * into l from public.log where id = p_log; me := public.my_member(l.home_id);
  if me is null then raise exception 'not your home' using errcode = '42501'; end if;
  if l.who = array[me] then raise exception 'that is your own' using errcode = '42501'; end if;
  fresh := not exists (select 1 from public.kudos where log_id = l.id and from_member = me);
  insert into public.kudos (home_id, log_id, from_member, kind) values (l.home_id, l.id, me, p_kind) on conflict (log_id, from_member) do update set kind = excluded.kind;
  if l.waiting_since is not null and public.is_parent(l.home_id) then update public.log set waiting_since = null where id = l.id; end if;
  if fresh then foreach x in array l.who loop perform public.tell(x, me, 'כל הכבוד מ' || (select name from public.members where id = me), l.title, l.chore_id, p_kind); end loop; end if;
end $$;
-- "almost there": the chore goes back on the list with a kind word
create or replace function public.almost(p_log uuid, p_text text) returns void language plpgsql security definer set search_path = '' as $$
declare l public.log; me uuid; x uuid;
begin
  select * into l from public.log where id = p_log for update;
  if l.id is null or not public.is_parent(l.home_id) then raise exception 'only parents can do this' using errcode = '42501'; end if;
  if l.waiting_since is null or l.waiting_since <= now() - interval '1 day' then raise exception 'already counted'; end if;
  if char_length(coalesce(p_text, '')) > 80 then raise exception 'bad text'; end if;
  me := public.my_member(l.home_id); delete from public.log where id = l.id;
  foreach x in array l.who loop perform public.tell(x, me, 'כמעט! ' || l.title, coalesce(nullif(btrim(p_text), ''), 'עוד נגיעה קטנה וזה מושלם'), l.chore_id, null); end loop;
end $$;

-- ---------- turns: whoever did it last, the next one in the round is up ----------
alter table public.chores add column if not exists rotate uuid[] not null default '{}';
grant insert (rotate), update (rotate) on public.chores to authenticated;
create or replace function public.guard_turn() returns trigger language plpgsql security definer set search_path = '' as $$
declare r uuid[]; p int;
begin
  if cardinality(new.rotate) = 0 then return new; end if;
  if cardinality(new.rotate) <> (select count(distinct x) from unnest(new.rotate) x) or exists (select 1 from unnest(new.rotate) x where not exists (select 1 from public.members m where m.id = x and m.home_id = new.home_id and m.kind <> 'pet')) then
    raise exception 'unknown member'; end if;
  r := array(select x from unnest(new.rotate) with ordinality u(x, i) join public.members m on m.id = x and m.archived_at is null order by i);
  if cardinality(r) < 2 then new.rotate := '{}'; new.for_who := r; return new; end if;
  p := (select max(array_position(r, x)) from unnest(new.last_who) x);
  new.for_who := array[case when p is not null then r[p % cardinality(r) + 1] when new.for_who[1] = any (r) then new.for_who[1] else r[1] end];
  return new;
end $$;
drop trigger if exists turn on public.chores;
create trigger turn before insert or update on public.chores for each row execute function public.guard_turn();
create or replace function public.leave_rounds() returns trigger language plpgsql security definer set search_path = '' as $$
begin update public.chores set rotate = rotate where home_id = new.home_id and new.id = any (rotate); return null; end $$;
drop trigger if exists rounds on public.members;
create trigger rounds after update of archived_at on public.members for each row when (new.archived_at is not null) execute function public.leave_rounds();

-- ---------- the prize jar ----------
create table if not exists public.prizes (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 40),
  pic text not null default 'gift' check (char_length(pic) < 12),
  goal int not null default 60 check (goal between 5 and 2000),
  by_member uuid references public.members(id) on delete set null,
  created_at timestamptz not null default now(), started_at timestamptz, opened_at timestamptz
);
create unique index if not exists prizes_one on public.prizes (home_id) where started_at is not null and opened_at is null;
create index if not exists prizes_home on public.prizes (home_id);
create or replace function public.jar(p public.prizes) returns int language sql stable security definer set search_path = '' as
$$ select coalesce(sum(public.log_points(l, w)), 0)::int from public.log l cross join unnest(l.who) w where l.home_id = p.home_id and l.created_at >= p.started_at $$;
-- anyone at home can suggest; an adult picks what to save for; anyone can open a full jar
create or replace function public.suggest_prize(p_home uuid, p_title text, p_pic text, p_goal int) returns uuid language plpgsql security definer set search_path = '' as $$
declare r uuid;
begin
  if not public.in_home(p_home) then raise exception 'not your home' using errcode = '42501'; end if;
  if (select count(*) from public.prizes where home_id = p_home and started_at is null) >= 30 then raise exception 'too many ideas'; end if;
  insert into public.prizes (home_id, title, pic, goal, by_member) values (p_home, btrim(p_title), p_pic, p_goal, public.my_member(p_home)) returning id into r; return r;
end $$;
create or replace function public.start_prize(p_id uuid, p_goal int) returns void language plpgsql security definer set search_path = '' as $$
declare h uuid := (select home_id from public.prizes where id = p_id);
begin
  if h is null or not public.is_adult(h) then raise exception 'only adults can do this' using errcode = '42501'; end if;
  update public.prizes set started_at = coalesce(started_at, now()), goal = p_goal where id = p_id and opened_at is null;
end $$;
create or replace function public.open_prize(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare p public.prizes;
begin
  select * into p from public.prizes where id = p_id for update;
  if p.id is null or not public.in_home(p.home_id) then raise exception 'not your home' using errcode = '42501'; end if;
  if p.started_at is null or p.opened_at is not null or public.jar(p) < p.goal then raise exception 'not full yet'; end if;
  update public.prizes set opened_at = now() where id = p_id;
end $$;
create or replace function public.drop_prize(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.prizes p where id = p_id and opened_at is null and (public.is_adult(p.home_id) or (p.started_at is null and p.by_member = public.my_member(p.home_id)));
  if not found then raise exception 'not yours' using errcode = '42501'; end if;
end $$;

do $$ declare t text; begin
  foreach t in array array['kudos','prizes'] loop
    execute format('alter table public.%I enable row level security', t); execute format('revoke all on public.%I from anon, authenticated', t); execute format('grant select on public.%I to authenticated', t);
    execute format('drop policy if exists see on public.%I', t); execute format('create policy see on public.%I for select to authenticated using (public.in_home(home_id))', t);
    execute format('drop trigger if exists beat on public.%I', t); execute format('create trigger beat after insert or update or delete on public.%I for each row execute function public.beat()', t);
  end loop;
end $$;
revoke execute on function public.guard_parent(), public.is_parent(uuid), public.guard_waiting(), public.log_points(public.log, uuid), public.tell(uuid, uuid, text, text, uuid, text), public.give_kudos(uuid, text), public.almost(uuid, text), public.guard_turn(),
  public.leave_rounds(), public.jar(public.prizes), public.suggest_prize(uuid, text, text, int), public.start_prize(uuid, int), public.open_prize(uuid), public.drop_prize(uuid) from public, anon, authenticated;
grant execute on function public.give_kudos(uuid, text), public.almost(uuid, text), public.suggest_prize(uuid, text, text, int), public.start_prize(uuid, int), public.open_prize(uuid), public.drop_prize(uuid) to authenticated;
notify pgrst, 'reload schema';
