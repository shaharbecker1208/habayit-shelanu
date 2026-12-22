-- הבית שלנו, part 6 (after 5-together.sql): chores that repeat during the day, getting ready for events, and messages to the developer. Safe to run again.

-- ---------- several times a day ----------
alter table public.chores add column if not exists times int not null default 1 check (times between 1 and 6);
grant insert (times), update (times) on public.chores to authenticated;

-- ---------- events: a date, and the things to do before it. Those are ordinary one-time tasks that belong to the event ----------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 60),
  pic text not null default 'gift' check (char_length(pic) < 12),
  date date not null,
  archived_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists events_home on public.events (home_id);
alter table public.tasks add column if not exists event_id uuid references public.events(id) on delete cascade;
create index if not exists tasks_event on public.tasks (event_id);
create or replace function public.guard_event() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.event_id is not null and not exists (select 1 from public.events where id = new.event_id and home_id = new.home_id) then raise exception 'unknown event'; end if;
  return new;
end $$;
drop trigger if exists event on public.tasks;
create trigger event before insert or update on public.tasks for each row execute function public.guard_event();
alter table public.events enable row level security;
revoke all on public.events from anon, authenticated;
grant select, insert (id, home_id, title, pic, date), update (title, pic, date, archived_at) on public.events to authenticated;
grant insert (event_id) on public.tasks to authenticated;
drop policy if exists see on public.events; create policy see on public.events for select to authenticated using (public.in_home(home_id));
drop policy if exists add on public.events; create policy add on public.events for insert to authenticated with check (public.is_adult(home_id));
drop policy if exists edit on public.events; create policy edit on public.events for update to authenticated using (public.is_adult(home_id));
drop trigger if exists beat on public.events; create trigger beat after insert or update or delete on public.events for each row execute function public.beat();

-- ---------- messages to whoever built this. Nobody can read them through the app: they are in the Table Editor, under "messages" ----------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  body text not null check (char_length(body) between 1 and 1000),
  contact text not null default '' check (char_length(contact) <= 120),
  user_id uuid references auth.users(id) on delete set null
);
alter table public.messages enable row level security;
revoke all on public.messages from anon, authenticated;
create or replace function public.send_message(p_body text, p_contact text default '') returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if char_length(btrim(coalesce(p_body, ''))) not between 1 and 1000 or char_length(coalesce(p_contact, '')) > 120 then raise exception 'bad text'; end if;
  -- people can write before they have an account, so there is a daily ceiling for everyone without one
  if (select count(*) from public.messages where created_at > now() - interval '1 day' and user_id is not distinct from u) >= (case when u is null then 60 else 10 end) then raise exception 'too many today' using errcode = 'P0429'; end if;
  insert into public.messages (body, contact, user_id) values (btrim(p_body), btrim(coalesce(p_contact, '')), u);
end $$;

-- ---------- reminders know about both: a chore for twice a day is still waiting after the first time, and event tasks stay out of the daily summary ----------
create or replace function public.chore_waits(c public.chores, d date) returns boolean language sql stable security definer set search_path = '' as
$$ select c.last_done is null or c.last_done + c.every_days <= d or (c.times > 1 and c.last_done = d and (select count(*) from public.log where chore_id = c.id and date = d) between 1 and c.times - 1) $$;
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
        c := null; if r.chore_id is not null then select * into c from public.chores where id = r.chore_id; continue when c.archived_at is not null or (c.last_done = d and (c.times = 1 or (select count(*) from public.log where chore_id = c.id and date = d) >= c.times)); end if;
        foreach x in array r.for_who loop perform public.deliver(x, r.by_member, coalesce(nullif(r.text, ''), c.name), r.chore_id, r.id::text); n := n + 1; end loop;
      else
        select * into m from public.members where id = r.by_member and archived_at is null and user_id is not null; continue when not found;
        l := array(select name from public.chores c2 where home_id = r.home_id and archived_at is null and public.chore_waits(c2, d) and (for_who = '{}' or m.id = any (for_who))
          union all select title from public.tasks where home_id = r.home_id and archived_at is null and event_id is null and not done and date <= d and (for_who = '{}' or m.id = any (for_who)));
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

revoke execute on function public.guard_event(), public.send_message(text, text), public.chore_waits(public.chores, date), public.reminders_tick(timestamptz) from public, anon, authenticated;
grant execute on function public.send_message(text, text) to anon, authenticated;
notify pgrst, 'reload schema';
