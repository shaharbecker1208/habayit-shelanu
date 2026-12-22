-- הבית שלנו: database for Supabase. Paste the whole file into the SQL editor and press Run, once.
-- Everything belongs to a home. A person sees a home only if one of its members is linked to their login.

create table public.homes (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 40),
  kind text not null default 'couple' check (kind in ('solo','couple','family','roommates')),
  task_points int not null default 1 check (task_points between 1 and 3),
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.members (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  name text not null check (char_length(name) between 1 and 24),
  kind text not null default 'adult' check (kind in ('adult','child','pet')),
  color text not null default '#0ea5e9' check (color ~ '^#[0-9a-fA-F]{6}$'),
  look jsonb not null default '{}' check (pg_column_size(look) < 2000),
  sort int not null default 0,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  unique (home_id, user_id),
  check (kind <> 'pet' or user_id is null)
);
create index on public.members (user_id);

create table public.chores (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  icon text check (char_length(icon) < 16),
  room text check (char_length(room) < 24),
  every_days int not null default 7 check (every_days between 1 and 365),
  points int not null default 1 check (points between 1 and 3),
  for_who uuid[] not null default '{}',          -- empty: whoever gets to it first
  base_done date,                                -- last time it was done before the app knew about it
  last_done date, last_who uuid[] not null default '{}',   -- kept by a trigger, from the log
  archived_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.chores (home_id);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  date date not null default current_date,
  for_who uuid[] not null default '{}',
  done boolean not null default false, done_date date, who uuid[] not null default '{}',  -- kept by a trigger
  archived_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.tasks (home_id);

create table public.log (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  kind text not null check (kind in ('chore','task','manual')),
  chore_id uuid references public.chores(id) on delete set null,
  task_id uuid references public.tasks(id) on delete set null,
  title text not null check (char_length(title) between 1 and 80),
  who uuid[] not null check (cardinality(who) between 1 and 20),
  date date not null,
  points int not null default 1 check (points between 1 and 3),
  by_user uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create index on public.log (home_id, date desc);
create index on public.log (chore_id);
create index on public.log (task_id);

create table public.groceries (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  qty text not null default '' check (char_length(qty) <= 12),
  note text not null default '' check (char_length(note) <= 80),
  cat text not null default 'other' check (char_length(cat) < 16),
  got boolean not null default false, got_at timestamptz,
  added_by uuid,
  created_at timestamptz not null default now()
);
create index on public.groceries (home_id);

create table public.usuals (
  home_id uuid not null references public.homes(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  count int not null default 1,
  primary key (home_id, name)
);

create table public.invites (
  code text primary key default replace(gen_random_uuid()::text, '-', ''),
  member_id uuid not null references public.members(id) on delete cascade,
  expires_at timestamptz not null default now() + interval '14 days'
);

-- One small row per home and table. Devices listen to it to know what to reload.
create table public.pulse (
  home_id uuid not null references public.homes(id) on delete cascade,
  tbl text not null, n bigint not null default 1,
  primary key (home_id, tbl)
);

-- ---------- who is asking ----------
create function public.in_home(h uuid) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.members where home_id = h and user_id = auth.uid() and archived_at is null) $$;
create function public.is_adult(h uuid) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.members where home_id = h and user_id = auth.uid() and archived_at is null and kind = 'adult') $$;

-- ---------- rules kept by the database ----------
create function public.guard_member() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null and tg_op = 'UPDATE' then
    if not public.is_adult(old.home_id) and (new.kind <> old.kind or new.archived_at is distinct from old.archived_at) then
      raise exception 'only adults can do this' using errcode = '42501';
    end if;
    if old.user_id = (select created_by from public.homes where id = old.home_id) and (new.kind <> 'adult' or new.archived_at is not null) then
      raise exception 'the person who opened the home stays an adult in it' using errcode = '42501';
    end if;
  end if;
  if new.archived_at is not null then new.user_id := null; end if;
  if tg_op = 'INSERT' and (select count(*) from public.members where home_id = new.home_id and archived_at is null) >= 20 then
    raise exception 'home is full';
  end if;
  return new;
end $$;
create trigger guard before insert or update on public.members for each row execute function public.guard_member();

create function public.guard_who() returns trigger language plpgsql security definer set search_path = '' as $$
declare w uuid[] := array(select jsonb_array_elements_text(to_jsonb(new)->case when tg_table_name = 'log' then 'who' else 'for_who' end)::uuid);
begin
  if exists (select 1 from unnest(w) x where not exists (select 1 from public.members m where m.id = x and m.home_id = new.home_id and m.kind <> 'pet')) then
    raise exception 'unknown member';
  end if;
  return new;
end $$;

create function public.guard_log() returns trigger language plpgsql security definer set search_path = '' as $$
declare c public.chores; t public.tasks;
begin
  if new.chore_id is not null then select * into c from public.chores where id = new.chore_id and home_id = new.home_id; if not found then raise exception 'unknown chore'; end if; end if;
  if new.task_id is not null then select * into t from public.tasks where id = new.task_id and home_id = new.home_id; if not found then raise exception 'unknown task'; end if; end if;
  if new.date > current_date + 1 then raise exception 'date is in the future'; end if;
  if auth.uid() is not null then
    if tg_op = 'INSERT' then new.by_user := auth.uid(); else new.by_user := old.by_user; end if;
    -- children tick real chores for themselves, at the points an adult chose
    if not public.is_adult(new.home_id) then
      if new.chore_id is null and new.task_id is null then raise exception 'only adults can do this' using errcode = '42501'; end if;
      if not exists (select 1 from public.members where home_id = new.home_id and user_id = auth.uid() and id = any(new.who)) then raise exception 'only adults can do this' using errcode = '42501'; end if;
      new.points := coalesce(c.points, (select task_points from public.homes where id = new.home_id));
    end if;
  end if;
  return new;
end $$;
create trigger guard before insert or update on public.log for each row execute function public.guard_log();

-- "last done" always follows the log, so undo and corrections cannot drift
create function public.follow_log() returns trigger language plpgsql security definer set search_path = '' as $$
declare r public.log; i uuid; rows public.log[] := '{}';
begin
  if tg_op <> 'INSERT' then rows := rows || old; end if;
  if tg_op <> 'DELETE' then rows := rows || new; end if;
  foreach r in array rows loop
    if r.chore_id is not null then perform public.refresh_chore(r.chore_id); end if;
    if r.task_id is not null then
      update public.tasks t set done = l.id is not null, done_date = l.date, who = coalesce(l.who, '{}')
        from (select 1) one left join lateral (select * from public.log where task_id = r.task_id order by date desc, created_at desc limit 1) l on true
        where t.id = r.task_id;
    end if;
  end loop;
  return null;
end $$;
create function public.refresh_chore(c uuid) returns void language sql security definer set search_path = '' as $$
  update public.chores x set last_done = greatest(x.base_done, l.date),
    last_who = case when l.date is null or x.base_done > l.date then '{}' else l.who end
  from (select 1) one left join lateral (select date, who from public.log where chore_id = c order by date desc, created_at desc limit 1) l on true
  where x.id = c;
$$;
create trigger follow after insert or update or delete on public.log for each row execute function public.follow_log();
create function public.follow_base() returns trigger language plpgsql security definer set search_path = '' as
$$ begin perform public.refresh_chore(new.id); return null; end $$;
create trigger follow after insert or update of base_done on public.chores for each row execute function public.follow_base();

create function public.beat() returns trigger language plpgsql security definer set search_path = '' as $$
declare h uuid;
begin
  h := case when tg_table_name = 'homes' then (to_jsonb(coalesce(new, old))->>'id')::uuid else (to_jsonb(coalesce(new, old))->>'home_id')::uuid end;
  insert into public.pulse as p (home_id, tbl) select h, tg_table_name where exists (select 1 from public.homes where id = h)
    on conflict (home_id, tbl) do update set n = p.n + 1;
  return null;
end $$;

do $$ declare t text; begin
  foreach t in array array['chores','tasks','log'] loop
    execute format('create trigger guard_who before insert or update on public.%I for each row execute function public.guard_who()', t);
  end loop;
  foreach t in array array['homes','members','chores','tasks','log','groceries','usuals'] loop
    execute format('create trigger beat after insert or update or delete on public.%I for each row execute function public.beat()', t);
  end loop;
  foreach t in array array['homes','members','chores','tasks','log','groceries','usuals','invites','pulse'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

-- ---------- who may do what ----------
grant select on public.homes, public.members, public.chores, public.tasks, public.log, public.groceries, public.usuals, public.pulse to authenticated;
grant update (name, kind, task_points) on public.homes to authenticated;
grant insert (home_id, name, kind, color, look, sort), update (name, kind, color, look, sort, archived_at) on public.members to authenticated;
grant insert (id, home_id, name, icon, room, every_days, points, for_who, base_done), update (name, icon, room, every_days, points, for_who, base_done, archived_at) on public.chores to authenticated;
grant insert (id, home_id, title, date, for_who), update (title, date, for_who, archived_at) on public.tasks to authenticated;
grant insert (id, home_id, kind, chore_id, task_id, title, who, date, points, created_at), update (kind, chore_id, task_id, title, who, date, points), delete on public.log to authenticated;
grant insert (id, home_id, name, qty, note, cat, got, got_at, added_by, created_at), update (name, qty, note, cat, got, got_at), delete on public.groceries to authenticated;
grant insert, update, delete on public.usuals to authenticated;

create policy see on public.homes for select to authenticated using (public.in_home(id));
create policy edit on public.homes for update to authenticated using (public.is_adult(id));
create policy see on public.members for select to authenticated using (public.in_home(home_id));
create policy add on public.members for insert to authenticated with check (public.is_adult(home_id));
create policy edit on public.members for update to authenticated using (public.is_adult(home_id) or user_id = auth.uid());
create policy see on public.chores for select to authenticated using (public.in_home(home_id));
create policy add on public.chores for insert to authenticated with check (public.is_adult(home_id));
create policy edit on public.chores for update to authenticated using (public.is_adult(home_id));
create policy see on public.tasks for select to authenticated using (public.in_home(home_id));
create policy add on public.tasks for insert to authenticated with check (public.is_adult(home_id));
create policy edit on public.tasks for update to authenticated using (public.is_adult(home_id));
create policy see on public.log for select to authenticated using (public.in_home(home_id));
create policy add on public.log for insert to authenticated with check (public.in_home(home_id));
create policy edit on public.log for update to authenticated using (public.is_adult(home_id));
create policy del on public.log for delete to authenticated using (public.is_adult(home_id) or (public.in_home(home_id) and by_user = auth.uid()));
create policy everyone on public.groceries for all to authenticated using (public.in_home(home_id)) with check (public.in_home(home_id));
create policy everyone on public.usuals for all to authenticated using (public.in_home(home_id)) with check (public.in_home(home_id));
create policy see on public.pulse for select to authenticated using (public.in_home(home_id));

-- ---------- opening a home, inviting, joining ----------
create function public.create_home(p_name text, p_kind text, p_members jsonb, p_me int) returns uuid language plpgsql security definer set search_path = '' as $$
declare h uuid; m jsonb; i int := 0;
begin
  if auth.uid() is null then raise exception 'sign in first' using errcode = '42501'; end if;
  if (select count(*) from public.homes where created_by = auth.uid()) >= 5 then raise exception 'too many homes'; end if;
  if jsonb_array_length(p_members) not between 1 and 20 or p_members->p_me->>'kind' is distinct from 'adult' then raise exception 'bad members'; end if;
  insert into public.homes (name, kind, created_by) values (p_name, p_kind, auth.uid()) returning id into h;
  for m in select * from jsonb_array_elements(p_members) loop
    insert into public.members (home_id, user_id, name, kind, color, look, sort)
      values (h, case when i = p_me then auth.uid() end, m->>'name', m->>'kind', m->>'color', coalesce(m->'look', '{}'), i);
    i := i + 1;
  end loop;
  return h;
end $$;

create function public.create_invite(p_member uuid) returns text language plpgsql security definer set search_path = '' as $$
declare c text;
begin
  if not exists (select 1 from public.members m where m.id = p_member and m.user_id is null and m.archived_at is null and m.kind <> 'pet' and public.is_adult(m.home_id)) then
    raise exception 'cannot invite' using errcode = '42501';
  end if;
  delete from public.invites where member_id = p_member or expires_at < now();
  insert into public.invites (member_id) values (p_member) returning code into c;
  return c;
end $$;

create function public.peek_invite(p_code text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('home', h.name, 'member', m.name) from public.invites i
    join public.members m on m.id = i.member_id and m.user_id is null and m.archived_at is null join public.homes h on h.id = m.home_id
    where i.code = p_code and i.expires_at > now() $$;

create function public.join_home(p_code text) returns uuid language plpgsql security definer set search_path = '' as $$
declare m uuid; h uuid;
begin
  if auth.uid() is null then raise exception 'sign in first' using errcode = '42501'; end if;
  delete from public.invites where code = p_code and expires_at > now() returning member_id into m;
  update public.members set user_id = auth.uid() where id = m and user_id is null and archived_at is null returning home_id into h;
  if h is null then raise exception 'invite not valid'; end if;
  return h;
end $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.in_home(uuid), public.is_adult(uuid), public.create_home(text, text, jsonb, int), public.create_invite(uuid), public.peek_invite(text), public.join_home(text) to authenticated;
grant execute on function public.peek_invite(text) to anon;

alter publication supabase_realtime add table public.pulse;
