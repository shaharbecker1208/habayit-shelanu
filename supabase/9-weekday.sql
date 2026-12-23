-- הבית שלנו, part 9 (after 8-rooms.sql): a weekly chore can have a day of its own, like changing the sheets every Friday. Safe to run again.

alter table public.chores add column if not exists on_day int check (on_day between 0 and 6); -- 0 is Sunday; null is any day
grant insert (on_day), update (on_day) on public.chores to authenticated;

-- when a chore is due next. With a day of its own: that day, whichever is closest to the usual time, so doing it a little early or late does not move it
create or replace function public.next_due(last date, every int, on_day int) returns date language sql immutable set search_path = '' as
$$ select case when on_day is null or every % 7 <> 0 then last + every else last + every + 3 - (extract(dow from last + every + 3)::int - on_day + 7) % 7 end $$;
create or replace function public.chore_waits(c public.chores, d date) returns boolean language sql stable security definer set search_path = '' as
$$ select c.last_done is null or public.next_due(c.last_done, c.every_days, c.on_day) <= d or (c.times > 1 and c.last_done = d and (select count(*) from public.log where chore_id = c.id and date = d) between 1 and c.times - 1) $$;
revoke execute on function public.next_due(date, int, int), public.chore_waits(public.chores, date) from public, anon, authenticated;

-- turns: taking back the very first time gives the turn back too (the rest is as in 5-together.sql)
create or replace function public.guard_turn() returns trigger language plpgsql security definer set search_path = '' as $$
declare r uuid[]; p int;
begin
  if cardinality(new.rotate) = 0 then return new; end if;
  if cardinality(new.rotate) <> (select count(distinct x) from unnest(new.rotate) x) or exists (select 1 from unnest(new.rotate) x where not exists (select 1 from public.members m where m.id = x and m.home_id = new.home_id and m.kind <> 'pet')) then
    raise exception 'unknown member'; end if;
  r := array(select x from unnest(new.rotate) with ordinality u(x, i) join public.members m on m.id = x and m.archived_at is null order by i);
  if cardinality(r) < 2 then new.rotate := '{}'; new.for_who := r; return new; end if;
  p := (select max(array_position(r, x)) from unnest(new.last_who) x);
  new.for_who := array[case when p is not null then r[p % cardinality(r) + 1] when new.for_who[1] = any (r) and exists (select 1 from public.log where chore_id = new.id) then new.for_who[1] else r[1] end];
  return new;
end $$;
notify pgrst, 'reload schema';
