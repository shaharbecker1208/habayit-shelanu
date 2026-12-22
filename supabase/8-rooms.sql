-- הבית שלנו, part 8 (after 7-inbox.sql): every home arranges its own house: which rooms, in what order, and what they are called. Safe to run again.

-- null is the usual house. Otherwise a list from left to right, top floor first: [{"k": "bed", "n": "a name of its own, or empty"}, ...]
create or replace function public.good_rooms(r jsonb) returns boolean language plpgsql immutable set search_path = '' as $$
declare x jsonb; seen text[] := '{}';
begin
  if r is null then return true; end if;
  if jsonb_typeof(r) <> 'array' then return false; end if;
  if jsonb_array_length(r) not between 2 and 9 then return false; end if;
  for x in select value from jsonb_array_elements(r) loop
    if jsonb_typeof(x) <> 'object' or coalesce(x->>'k', '') !~ '^[a-z0-9]{1,16}$' or char_length(coalesce(x->>'n', '')) > 20 or (x - 'k' - 'n') <> '{}'::jsonb or x->>'k' = any (seen) then return false; end if;
    seen := seen || (x->>'k');
  end loop;
  return true;
end $$;
alter table public.homes add column if not exists rooms jsonb;
alter table public.homes drop constraint if exists homes_rooms_check;
alter table public.homes add constraint homes_rooms_check check (public.good_rooms(rooms));
-- who may change it is already decided by the rule on homes: adults of that home
grant update (rooms) on public.homes to authenticated;
grant execute on function public.good_rooms(jsonb) to authenticated;
notify pgrst, 'reload schema';
