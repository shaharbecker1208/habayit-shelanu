-- הבית שלנו, part 7 (after 6-events-times.sql): kinds of messages, and an inbox in the app for whoever runs it. Safe to run again.

-- ---------- who runs the app. Nobody can add themselves: rows are added only here, in the SQL editor ----------
create table if not exists public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

-- ---------- messages: what it is about, whether the kind words may be quoted, and whether it was taken care of ----------
alter table public.messages add column if not exists kind text not null default 'other' check (kind in ('love', 'idea', 'bug', 'other'));
alter table public.messages add column if not exists may_quote boolean not null default false;
alter table public.messages add column if not exists handled_at timestamptz;
revoke all on public.messages from anon, authenticated;
grant select (id, created_at, kind, body, contact, may_quote, handled_at), update (handled_at) on public.messages to authenticated;
drop policy if exists read on public.messages; create policy read on public.messages for select to authenticated using ((select public.is_admin()));
drop policy if exists handle on public.messages; create policy handle on public.messages for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop function if exists public.send_message(text, text);
create or replace function public.send_message(p_body text, p_contact text default '', p_kind text default 'other', p_quote boolean default false) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); a uuid;
begin
  if char_length(btrim(coalesce(p_body, ''))) not between 1 and 1000 or char_length(coalesce(p_contact, '')) > 120 or coalesce(p_kind, '') not in ('love', 'idea', 'bug', 'other') then raise exception 'bad text'; end if;
  -- people can write before they have an account, so there is a daily ceiling for everyone without one
  if (select count(*) from public.messages where created_at > now() - interval '1 day' and user_id is not distinct from u) >= (case when u is null then 60 else 10 end) then raise exception 'too many today' using errcode = 'P0429'; end if;
  insert into public.messages (body, contact, user_id, kind, may_quote) values (btrim(p_body), btrim(coalesce(p_contact, '')), u, p_kind, p_kind = 'love' and coalesce(p_quote, false));
  -- a message is never lost because a notification failed
  begin
    for a in select user_id from public.admins loop
      perform public.send_push(a, case p_kind when 'love' then 'מילה טובה הגיעה' when 'idea' then 'רעיון חדש הגיע' when 'bug' then 'משהו לא עובד למישהו' else 'פנייה חדשה' end, left(btrim(p_body), 120), 'message');
    end loop;
  exception when others then raise warning 'message push: %', sqlerrm; end;
end $$;

revoke execute on function public.is_admin(), public.send_message(text, text, text, boolean) from public, anon, authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.send_message(text, text, text, boolean) to anon, authenticated;
notify pgrst, 'reload schema';
