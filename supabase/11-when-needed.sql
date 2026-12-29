-- הבית שלנו, part 11 (after 10-own-look.sql): a chore that is done only when it is needed, like taking out a full bin. Safe to run again.

alter table public.chores add column if not exists on_need boolean not null default false; -- no dates: it waits aside until somebody says it is needed
alter table public.chores add column if not exists needed_at timestamptz;                  -- when somebody last said so. Done since then: it is not waiting any more
grant insert (on_need), update (on_need) on public.chores to authenticated;

-- anyone who lives there may say it is needed, children too; everything else about a chore stays with the adults
create or replace function public.need_chore(p_id uuid, p_on boolean) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.chores c where c.id = p_id and c.on_need and c.archived_at is null and public.in_home(c.home_id)) then
    raise exception 'unknown chore' using errcode = '42501'; end if;
  update public.chores set needed_at = case when p_on then now() end where id = p_id;
end $$;
revoke execute on function public.need_chore(uuid, boolean) from public, anon;
grant execute on function public.need_chore(uuid, boolean) to authenticated;

-- the daily summary: such a chore counts only while it is needed (the rest is as in 9-weekday.sql)
create or replace function public.chore_waits(c public.chores, d date) returns boolean language sql stable security definer set search_path = '' as
$$ select case when c.on_need then c.needed_at is not null and not exists (select 1 from public.log where chore_id = c.id and created_at > c.needed_at)
  else c.last_done is null or public.next_due(c.last_done, c.every_days, c.on_day) <= d or (c.times > 1 and c.last_done = d and (select count(*) from public.log where chore_id = c.id and date = d) between 1 and c.times - 1) end $$;
revoke execute on function public.chore_waits(public.chores, date) from public, anon, authenticated;
notify pgrst, 'reload schema';
