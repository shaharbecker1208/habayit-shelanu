-- Everyone chooses only their own look. A person who has joined is dressed only by themselves;
-- children, pets and whoever hasn't joined yet are dressed by the adults (the "edit" policy already sees to that).
-- Safe to run more than once.
create or replace function public.guard_look() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null and old.user_id is not null and old.user_id <> auth.uid()
     and (new.look is distinct from old.look or lower(new.color) is distinct from lower(old.color)) then
    raise exception 'only they can change how they look' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists look on public.members;
create trigger look before update of look, color on public.members for each row execute function public.guard_look();
