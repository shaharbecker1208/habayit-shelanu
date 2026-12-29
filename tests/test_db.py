"""Runs schema.sql on a real, throwaway Postgres and checks who can do what.
   pip install pgserver "psycopg[binary]" ; python tests/test_db.py <empty folder>"""
import sys, pgserver, psycopg, json, pathlib, datetime
pg = pgserver.get_server(sys.argv[1]); db = psycopg.connect(pg.get_uri(), autocommit=True); q = db.cursor()
q.execute("drop schema if exists public cascade; create schema public; drop schema if exists auth cascade; create schema auth; drop publication if exists supabase_realtime; create publication supabase_realtime")
for r in ('anon', 'authenticated'):
    q.execute(f"do $$ begin create role {r}; exception when duplicate_object then null; end $$; grant usage on schema public, auth to {r}")
q.execute("""create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid', true), '')::uuid $$;
alter default privileges in schema public grant all on tables to anon, authenticated; alter default privileges in schema public grant execute on functions to anon, authenticated""")
q.execute(pathlib.Path(__file__).parent.parent.joinpath('supabase/schema.sql').read_text(encoding='utf8'))
# stand-ins for what Supabase provides: the scheduler and outgoing web calls
q.execute("drop schema if exists cron cascade; create schema cron; create table cron.job_run_details(end_time timestamptz); create function cron.schedule(text,text,text) returns bigint language sql as 'select 1::bigint'")
q.execute("drop schema if exists net cascade; create schema net; create table net.sent(id bigserial, url text, body jsonb); create table net._http_response(id bigint, status_code int, content text)")
q.execute("create function net.http_post(url text, body jsonb default '{}', params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds int default 1) returns bigint language sql as 'insert into net.sent(url, body) values($1, $2) returning id'")
for f in ('2-friends', '3-reminders-team', '4-allowance', '5-together', '6-events-times', '7-inbox', '8-rooms', '9-weekday', '10-own-look', '11-when-needed') * 2:  # twice: they must be safe to run again. pgserver has no time zone files
    q.execute(pathlib.Path(__file__).parent.parent.joinpath(f'supabase/{f}.sql').read_text(encoding='utf8').replace('Asia/Jerusalem', 'UTC').replace('create extension', '-- '))
U = {n: f'00000000-0000-0000-0000-00000000000{i}' for i, n in enumerate(['mom', 'dad', 'kid', 'stranger'], 1)}
for u in U.values(): q.execute('insert into auth.users values(%s)', [u])
def as_(who, sql, a=()):
    with db.transaction():
        q.execute(f"set local role {'authenticated' if who else 'anon'}"); q.execute("select set_config('app.uid', %s, true)", [U.get(who, '')])
        q.execute(sql, a); return q.fetchall() if q.description else q.rowcount
n = bad = 0
def ok(label, c):
    global n, bad; n += 1; bad += not c; print('ok  ' if c else 'FAIL', label)
def no(label, who, sql, a=()):
    try: r = as_(who, sql, a)
    except psycopg.Error as e: return ok(f'{label} [{type(e).__name__}]', isinstance(e, (psycopg.errors.InsufficientPrivilege, psycopg.errors.RaiseException, psycopg.errors.CheckViolation, psycopg.errors.UniqueViolation)) or e.sqlstate == 'P0429')
    ok(label, not r)
ms = json.dumps([dict(name=a, kind=k, color='#0ea5e9') for a, k in [('Mom', 'adult'), ('Dad', 'adult'), ('Kid', 'child'), ('Rex', 'pet')]])
h = as_('mom', "select create_home('Home','family',%s,0)", [ms])[0][0]
m = {r[0]: r[1] for r in as_('mom', 'select name,id from members')}
ok('opener sees 4 members', len(m) == 4)
h2 = as_('stranger', "select create_home('Other','solo',%s,0)", [json.dumps([dict(name='S', kind='adult', color='#000000')])])[0][0]
T = ['homes', 'members', 'chores', 'tasks', 'log', 'groceries', 'usuals', 'pulse']
code = as_('mom', 'select create_invite(%s)', [m['Dad']])[0][0]
ok('invite preview works before sign in', as_(None, 'select peek_invite(%s)', [code])[0][0] == {'home': 'Home', 'member': 'Dad'})
as_('dad', 'select join_home(%s)', [code]); ok('dad joined', len(as_('dad', 'select * from members')) == 4)
no('invite works once', 'stranger', 'select join_home(%s)', [code])
as_('kid', 'select join_home(%s)', [as_('dad', 'select create_invite(%s)', [m['Kid']])[0][0]])
# everyone chooses only their own look
L = lambda who, x: as_(who, "update members set look='{\"hair\":\"bob\"}', color='#123456' where id=%s", [m[x]])
ok('own look', L('dad', 'Dad') == 1); no("not another adult's look", 'mom', "update members set look='{\"hair\":\"afro\"}' where id=%s", [m['Dad']]); no("not a joined child's color", 'mom', "update members set color='#654321' where id=%s", [m['Kid']])
ok('adults dress the pet', L('mom', 'Rex') == 1); ok("saving someone's name with the same look works", as_('mom', 'update members set name=name, look=look, color=color where id=%s', [m['Dad']]) == 1)
no('stranger cannot invite', 'stranger', 'select create_invite(%s)', [m['Rex']]); no('no invite for a pet', 'mom', 'select create_invite(%s)', [m['Rex']])
no('kid cannot invite', 'kid', 'select create_invite(%s)', [m['Rex']])
c = as_('mom', "insert into chores(home_id,name,points,for_who,base_done) values(%s,'Floor',2,%s,'2026-01-01') returning id", [h, [m['Kid']]])[0][0]
t = as_('mom', "insert into tasks(home_id,title) values(%s,'Parcel') returning id", [h])[0][0]
last = lambda: as_('mom', 'select last_done::text,last_who from chores where id=%s', [c])[0]
ok('base date used', last() == ('2026-01-01', []))
L = "insert into log(home_id,kind,chore_id,title,who,date,points) values(%s,'chore',%s,'Floor',%s,%s,3) returning id,points"
a = as_('kid', L, [h, c, [m['Kid']], '2026-02-01'])[0]; ok('kid ticks, points set by the chore', a[1] == 2); ok('chore follows log', last() == ('2026-02-01', [m['Kid']]))
b = as_('mom', L, [h, c, [m['Mom'], m['Dad']], '2026-02-05'])[0][0]; ok('together', last() == ('2026-02-05', [m['Mom'], m['Dad']]))
no('kid cannot delete an adult entry', 'kid', 'delete from log where id=%s', [b]); no('kid cannot edit log', 'kid', "update log set points=3 where id=%s", [a[0]])
as_('mom', 'delete from log where id=%s', [b]); ok('undo restores', last() == ('2026-02-01', [m['Kid']]))
as_('kid', 'delete from log where id=%s', [a[0]]); ok('kid undoes own', last() == ('2026-01-01', []))
no('kid cannot tick for someone else', 'kid', L, [h, c, [m['Mom']], '2026-02-01']); no('pet cannot earn', 'mom', L, [h, c, [m['Rex']], '2026-02-01'])
no('no future dates', 'mom', L, [h, c, [m['Mom']], str(datetime.date.today() + datetime.timedelta(9))])
no('kid cannot invent points', 'kid', "insert into log(home_id,kind,title,who,date) values(%s,'manual','x',%s,'2026-01-01')", [h, [m['Kid']]])
as_('kid', "insert into log(home_id,kind,task_id,title,who,date) values(%s,'task',%s,'Parcel',%s,'2026-02-01')", [h, t, [m['Kid']]]); ok('task done', as_('mom', 'select done,who from tasks')[0] == (True, [m['Kid']]))
as_('mom', 'delete from log'); ok('task undone', as_('mom', 'select done,done_date,who from tasks')[0] == (False, None, []))
no('kid cannot add chore', 'kid', "insert into chores(home_id,name) values(%s,'x')", [h]); no('kid cannot edit chore', 'kid', "update chores set points=3")
no('kid cannot become adult', 'kid', "update members set kind='adult' where id=%s", [m['Kid']]); ok('kid edits own look', as_('kid', "update members set look='{\"hair\":\"long\"}' where id=%s", [m['Kid']]) == 1)
no('nobody links logins by hand', 'mom', "update members set user_id=%s", [U['mom']]); no('last_done is not writable', 'mom', "update chores set last_done=now()")
no('opener cannot be removed', 'dad', "update members set archived_at=now() where id=%s", [m['Mom']])
as_('kid', "insert into groceries(home_id,name,added_by) values(%s,'Milk',%s)", [h, m['Kid']]); ok('groceries shared', len(as_('dad', 'select * from groceries')) == 1)
for x in T: ok(f'stranger sees none of {x}', not [r for r in as_('stranger', f'select * from {x}') if str(h) in map(str, r)]); no(f'signed out: {x}', None, f'select * from {x}')
no('invites table is closed', 'mom', 'select * from invites')
for x, s in dict(chores="insert into chores(home_id,name) values(%s,'x')", groceries="insert into groceries(home_id,name) values(%s,'x')", log="insert into log(home_id,kind,title,who,date) values(%s,'manual','x','{" + str(m['Mom']) + "}','2026-01-01')", members="insert into members(home_id,name) values(%s,'x')").items(): no(f'stranger cannot add {x}', 'stranger', s, [h])
no('no foreign chore in log', 'stranger', L.replace('%s,3)', '%s,3)'), [h2, c, [m['Mom']], '2026-01-01'])
no('cannot move a row to another home', 'mom', 'update chores set home_id=%s', [h2])
no('helper functions closed', 'mom', 'select refresh_chore(%s)', [c])
# ---------- colours ----------
ok('same colour at birth is swapped', len({r[0] for r in as_('mom', "select color from members where kind<>'pet'")}) == 3); mc = dict(as_('mom', 'select name,color from members'))
no('cannot take a colour in use', 'dad', 'update members set color=%s where id=%s', [mc['Mom'].upper(), m['Dad']]); ok('free colour is fine', as_('dad', "update members set color='#8ac926' where id=%s", [m['Dad']]) == 1)
# ---------- team bonus ----------
m['Kid2'] = as_('mom', "insert into members(home_id,name,kind,color) values(%s,'Kid2','child','#0ea5e9') returning id", [h])[0][0]
team = lambda who, w, d='2026-03-01': as_(who, "insert into log(home_id,kind,chore_id,title,who,date) values(%s,'chore',%s,'Floor',%s,%s) returning id,points,bonus", [h, c, [m[x] for x in w], d])[0]
ok('off: no bonus', team('kid', ['Kid', 'Kid2'])[2] == 0); as_('mom', "update homes set team_mode='auto', team_points=2 where id=%s", [h])
ok('auto: bonus together', team('kid', ['Kid', 'Kid2'])[1:] == (2, 2)); ok('alone: none', team('kid', ['Kid'])[2] == 0); ok('with a parent only: none', team('mom', ['Mom', 'Kid'])[2] == 0)
no('kid cannot set bonus', 'kid', "insert into log(home_id,kind,chore_id,title,who,date,bonus) values(%s,'chore',%s,'Floor',%s,'2026-03-01',3)", [h, c, [m['Kid']]]); no('kid cannot change team rules', 'kid', "update homes set team_points=3")
as_('mom', "update homes set team_mode='ask' where id=%s", [h]); tl = team('kid', ['Kid', 'Kid2', 'Mom'])[0]; bon = lambda: as_('mom', 'select bonus from log where id=%s', [tl])[0][0]
ok('ask: waits', bon() is None); no('kid cannot approve', 'kid', 'select set_bonus(%s,3)', [tl]); as_('dad', 'select set_bonus(%s,3)', [tl]); ok('parent decides', bon() == 3)
ok('bonus is for the children', [q.execute('select log_points(l,%s) from log l where id=%s', [m[x], tl]).fetchone()[0] for x in ('Kid', 'Mom')] == [5, 2])
as_('mom', 'update log set who=%s where id=%s', [[m['Kid']], tl]); ok('correcting who did it drops the bonus', bon() == 0); as_('mom', 'delete from log')
# ---------- reminders ----------
D = datetime.datetime; UTC = datetime.timezone.utc; tick = lambda t: q.execute('select reminders_tick(%s)', [t]).fetchone()[0]; sent = lambda: [r[0] for r in q.execute('select body from net.sent order by id').fetchall()]
save = lambda who, home=None, **p: as_(who, 'select save_reminder(%s,%s)', [home or h, json.dumps({'tz': 'UTC', **p}, default=str)])[0][0]
q.execute("insert into push_config values(true,'https://site','PUB','PRIV') on conflict (one) do nothing")
E = 'https://fcm.googleapis.com/fcm/send/'
as_('mom', 'select save_push(%s,%s,%s)', [E + 'mom', 'k', 'a']); as_('kid', 'select save_push(%s,%s,%s)', [E + 'kid', 'k', 'a']); no('only real push services', 'mom', 'select save_push(%s,%s,%s)', ['https://evil.example/x', 'k', 'a'])
ok('only the public key is readable', as_('mom', 'select push_key()')[0][0] == 'PUB')
for x in ('push_config', 'push_subs', 'push_calls'): no(f'{x} is closed', 'mom', f'select * from {x}')
for x in ("send_push(%s,'a','b','c')", "deliver(%s,null,'a',null,'c')"): no('sending is closed', 'mom', 'select ' + x, [m['Mom']])
no('ticking is closed', 'mom', 'select reminders_tick()'); no('signed out cannot save', None, 'select save_reminder(%s,%s)', [h, '{}'])
tm = datetime.date.today() + datetime.timedelta(1); at = lambda hh, mm=0, dd=tm: D(dd.year, dd.month, dd.day, hh, mm, tzinfo=UTC); dow = (tm.weekday() + 1) % 7
own = save('kid', forWho=[m['Kid']], text='Bag', days=[dow], at='07:30'); no('kid cannot remind others', 'kid', 'select save_reminder(%s,%s)', [h, json.dumps(dict(forWho=[str(m['Mom'])], text='x', days=[1], at='07:00', tz='UTC'))])
no('stranger cannot remind us', 'stranger', 'select save_reminder(%s,%s)', [h, json.dumps(dict(forWho=[str(m['Mom'])], text='x', days=[1], at='07:00', tz='UTC'))]); no('stranger cannot reach us from own home', 'stranger', 'select save_reminder(%s,%s)', [h2, json.dumps(dict(forWho=[str(m['Mom'])], text='x', days=[1], at='07:00', tz='UTC'))])
ok('private to the person', len(as_('kid', 'select * from reminders')) == 1 and not as_('mom', 'select * from reminders') and not as_('stranger', 'select * from reminders'))
ok('too early: nothing', tick(at(7, 29)) == 0); ok('on time', tick(at(7, 30)) == 1 and sent()[-1]['message']['body'] == 'Bag' and sent()[-1]['subs'][0]['endpoint'] == E + 'kid'); ok('once a day', tick(at(7, 31)) == 0)
ok('wrong weekday', tick(at(7, 30, tm + datetime.timedelta(1))) == 0); ok('missed by hours: skipped', tick(at(9, 0, tm + datetime.timedelta(7))) == 0)
once = save('mom', forWho=[m['Kid'], m['Kid2']], choreId=c, once=tm, at='16:00'); ok('kid sees what a parent set', len(as_('kid', 'select * from reminders')) == 2); no('kid cannot delete it', 'kid', 'select delete_reminder(%s)', [once])
ok('to two people', tick(at(16, 5)) == 2); ok('from whom, about what', as_('kid', 'select title,body from notes order by created_at desc limit 1')[0] == ('תזכורת מMom', 'Floor')); ok('one time only', tick(at(16, 6)) == 0 and not as_('mom', 'select active from reminders where id=%s', [once])[0][0])
sk = save('mom', forWho=[m['Mom']], choreId=c, once=tm + datetime.timedelta(1), at='16:00'); q.execute('update chores set base_done=%s where id=%s', [tm + datetime.timedelta(1), c]); ok('already done: skipped', tick(at(16, 0, tm + datetime.timedelta(1))) == 0); q.execute("update chores set base_done='2026-01-01' where id=%s", [c])
no('no reminder in the past', 'mom', 'select save_reminder(%s,%s)', [h, json.dumps(dict(forWho=[str(m['Mom'])], text='x', once='2026-01-01', at='07:00', tz='UTC'))])
k0 = len(sent()); save('mom', kind='morning', at='08:00'); save('mom', kind='morning', at='08:10'); ok('one morning per person', len(as_('mom', "select * from reminders where kind='morning'")) == 1)
q.execute("update chores set for_who='{}'"); ok('morning summary', tick(at(8, 10)) == 1 and 'Floor' in sent()[-1]['message']['body'] and sent()[-1]['message']['title'] == 'בוקר טוב, Mom'); save('mom', kind='morning', at='08:10', active=False)
save('mom', kind='evening', at='20:00'); q.execute('update chores set base_done=%s', [tm]); q.execute('update tasks set archived_at=now()'); ok('nothing left: quiet evening', tick(at(20, 0)) == 0 or len(sent()) == k0 + 1); q.execute("update chores set base_done='2026-01-01'"); q.execute('update tasks set archived_at=null')
as_('mom', "select nudge(%s,'Dishes')", [m['Kid']]); ok('nudge arrives', as_('kid', 'select body from notes where seen_at is null order by created_at desc limit 1')[0][0] == 'Dishes')
no('no nagging', 'mom', "select nudge(%s,'Dishes')", [m['Kid']]); no('kid cannot nudge', 'kid', "select nudge(%s,'x')", [m['Mom']]); no('stranger cannot nudge', 'stranger', "select nudge(%s,'x')", [m['Kid']])
nid = as_('kid', "select id from notes where body='Dishes'")[0][0]; as_('mom', 'select seen_note(%s)', [nid]); ok('others cannot dismiss mine', as_('kid', 'select seen_at from notes where id=%s', [nid])[0][0] is None); as_('kid', 'select seen_note(%s)', [nid]); ok('I can', as_('kid', 'select seen_at from notes where id=%s', [nid])[0][0] is not None)
ok('notes are private', not [r for r in as_('mom', 'select body from notes') if r[0] in ('Bag', 'Dishes')] and not as_('stranger', 'select * from notes'))
gone, req = q.execute("select id from push_subs where endpoint like '%kid'").fetchone()[0], q.execute('select max(req) from push_calls').fetchone()[0]; q.execute('insert into net._http_response values(%s,200,%s)', [req, json.dumps({'gone': [str(gone)]})]); tick(at(3)); ok('dead phone is forgotten', q.execute('select count(*) from push_subs').fetchone()[0] == 1)
as_('stranger', 'select drop_push(%s)', [E + 'mom']); ok('cannot sign out my phone', q.execute('select count(*) from push_subs').fetchone()[0] == 1); as_('mom', 'select drop_push(%s)', [E + 'mom']); ok('I can sign out my phone', q.execute('select count(*) from push_subs').fetchone()[0] == 0)
as_('kid', 'select delete_reminder(%s)', [own]); q.execute('update members set archived_at=now() where id=%s', [m['Kid2']]); as_('mom', "update homes set team_mode='off'"); as_('mom', 'delete from log')
# ---------- allowance (no money moves) ----------
no('kid cannot set allowance', 'kid', 'select save_allowance(%s,50)', [h]); no('stranger cannot either', 'stranger', 'select save_allowance(%s,50)', [h]); no('sane amounts only', 'mom', 'select save_allowance(%s,100000)', [h])
as_('mom', 'select save_allowance(%s,20)', [h]); as_('mom', 'select save_allowance(%s,50)', [h]); ok('adults share one choice', as_('dad', 'select agorot from allowance') == [(50,)]); ok('hidden from children and strangers', not as_('kid', 'select * from allowance') and not as_('stranger', 'select * from allowance'))
as_('mom', "insert into log(home_id,kind,chore_id,title,who,date,points) values(%s,'chore',%s,'Floor',%s,'2026-03-01',3)", [h, c, [m['Kid'], m['Mom']]]); due = lambda: {str(r[0]): r[1:] for r in as_('mom', 'select * from allowance_due(%s)', [h])}
ok('due: only the child, at the chosen rate', due() == {str(m['Kid']): (3, 150)}); no('kid cannot ask what is due', 'kid', 'select * from allowance_due(%s)', [h]); no('nobody writes payments from the app', 'mom', "insert into payouts(home_id,member_id,points,agorot,until_at,provider) values(%s,%s,3,150,now(),'x')", [h, m['Kid']])
q.execute("insert into payouts(home_id,member_id,points,agorot,until_at,provider,external_ref) values(%s,%s,3,150,clock_timestamp(),'x','1')", [h, m['Kid']]); ok('never owed twice', due()[str(m['Kid'])] == (0, 0)); ok('payments hidden from children', not as_('kid', 'select * from payouts') and len(as_('dad', 'select * from payouts')) == 1)
q.execute("update payouts set status='failed'"); ok('a failed payment is owed again', due()[str(m['Kid'])] == (3, 150)); as_('mom', 'select save_allowance(%s,null)', [h]); ok('can be turned off', not as_('mom', 'select * from allowance')); as_('mom', 'delete from log')
# ---------- parents and warm words ----------
par = lambda: dict(as_('mom', "select name,parent from members where kind<>'pet' and archived_at is null")); ok('family adults start as parents', par() == {'Mom': True, 'Dad': True, 'Kid': False})
no('kid cannot become a parent', 'kid', 'update members set parent=true where id=%s and parent', [m['Kid']]); as_('mom', 'update members set parent=false where id=%s', [m['Dad']]); ok('an adult who is not a parent', par()['Dad'] is False)
K = "insert into log(home_id,kind,chore_id,title,who,date) values(%s,'chore',%s,'Floor',%s,'2026-03-02') returning id,waiting_since is not null"
pts = lambda i, x: q.execute('select log_points(l,%s) from log l where id=%s', [m[x], i]).fetchone()[0]
k1 = as_('kid', K, [h, c, [m['Kid']]])[0]; ok('off: nothing waits', k1[1] is False); no('kid cannot switch it', 'kid', 'update homes set kudos_first=true'); as_('mom', 'update homes set kudos_first=true where id=%s', [h])
k2 = as_('kid', K, [h, c, [m['Kid']]])[0]; ok('bubbles on their way', k2[1] and pts(k2[0], 'Kid') == 0); ok('the chore counts as done', last()[0] == '2026-03-02'); ok('parents never wait', as_('mom', K, [h, c, [m['Mom']]])[0][1] is False)
no('kid cannot skip the wait', 'kid', 'update log set waiting_since=null where id=%s', [k2[0]]); no('no cheering yourself', 'kid', "select give_kudos(%s,'heart')", [k2[0]]); no('stranger cannot cheer', 'stranger', "select give_kudos(%s,'heart')", [k2[0]])
as_('dad', "select give_kudos(%s,'heart')", [k2[0]]); ok('a word from a non-parent is just a word', pts(k2[0], 'Kid') == 0); no('nor can they send it back', 'dad', 'select almost(%s,null)', [k2[0]])
as_('mom', "select give_kudos(%s,'star')", [k2[0]]); ok('well done releases the bubbles', pts(k2[0], 'Kid') == 2); ok('and the child hears about it', as_('kid', "select pic from notes where title='כל הכבוד מMom'") == [('star',)]); no('counted stays counted', 'mom', 'select almost(%s,null)', [k2[0]])
as_('mom', "select give_kudos(%s,'cake')", [k2[0]]); ok('one word each, told once', len(as_('kid', 'select * from kudos')) == 2 and len(as_('kid', "select * from notes where title='כל הכבוד מMom'")) == 1)
mm = as_('mom', K, [h, c, [m['Mom']]])[0][0]; as_('kid', "select give_kudos(%s,'heart')", [mm]); ok('children thank parents too', as_('mom', "select body from notes where title='כל הכבוד מKid'") == [('Floor',)])
k3 = as_('kid', K, [h, c, [m['Kid']]])[0][0]; q.execute("update log set waiting_since=now()-interval '25 hours' where id=%s", [k3]); ok('after a day they arrive alone', pts(k3, 'Kid') == 2)
k4 = as_('kid', K, [h, c, [m['Kid']]])[0][0]; no('kid cannot send back', 'kid', 'select almost(%s,null)', [k4]); as_('mom', "select almost(%s,'רק הפינה')", [k4]); ok('almost: back on the list with a kind word', not as_('mom', 'select 1 from log where id=%s', [k4]) and as_('kid', "select body from notes where title='כמעט! Floor'") == [('רק הפינה',)])
no('telling is closed', 'mom', "select tell(%s,null,'a','b',null,null)", [m['Kid']]); as_('mom', 'update homes set kudos_first=false where id=%s', [h]); as_('mom', 'delete from log')
# ---------- turns ----------
R = [m['Mom'], m['Kid'], m['Dad']]; turn = lambda: as_('mom', 'select for_who from chores where id=%s', [rc])[0][0]; do = lambda who, w, d: as_(who, "insert into log(home_id,kind,chore_id,title,who,date) values(%s,'chore',%s,'Bins',%s,%s) returning id", [h, rc, [m[w]], d])[0][0]
rc = as_('mom', "insert into chores(home_id,name,rotate) values(%s,'Bins',%s) returning id", [h, R])[0][0]; ok('first in the round starts', turn() == [m['Mom']])
r0 = do('mom', 'Mom', '2026-03-01'); as_('mom', 'delete from log where id=%s', [r0]); ok('undoing the first ever gives the turn back', turn() == [m['Mom']]); r1 = do('mom', 'Mom', '2026-03-01'); ok('then the next', turn() == [m['Kid']]); r2 = do('kid', 'Kid', '2026-03-02'); ok('and the next', turn() == [m['Dad']]); as_('mom', 'delete from log where id=%s', [r2]); ok('undo gives the turn back', turn() == [m['Kid']])
r3 = do('mom', 'Dad', '2026-03-03'); ok('round closes, out of order too', turn() == [m['Mom']]); as_('mom', 'update chores set points=2 where id=%s', [rc]); ok('editing keeps the turn', turn() == [m['Mom']])
no('no strangers in the round', 'mom', 'update chores set rotate=%s where id=%s', [[m['Mom'], as_('stranger', 'select id from members')[0][0]], rc]); no('no pets in the round', 'mom', 'update chores set rotate=%s where id=%s', [[m['Mom'], m['Rex']], rc])
x3 = as_('mom', "insert into members(home_id,name,kind,color) values(%s,'Temp','adult','#5c6b8a') returning id", [h])[0][0]; as_('mom', 'update chores set rotate=%s where id=%s', [[m['Dad'], x3, m['Mom']], rc]); ok('round changed', turn() == [x3]); as_('mom', 'update members set archived_at=now() where id=%s', [x3]); ok('who left is skipped', turn() == [m['Mom']])
as_('mom', "update chores set rotate='{}', for_who='{}' where id=%s", [rc]); ok('round can end', turn() == []); as_('mom', 'delete from log'); as_('mom', 'update chores set archived_at=now() where id=%s', [rc])
# ---------- prize jar ----------
pz = as_('kid', "select suggest_prize(%s,'Movie','star',5)", [h])[0][0]; ok('a child can suggest', len(as_('dad', 'select * from prizes')) == 1); no('stranger cannot', 'stranger', "select suggest_prize(%s,'x','star',5)", [h]); ok('stranger sees no jar', not as_('stranger', 'select * from prizes'))
no('kid cannot start', 'kid', 'select start_prize(%s,5)', [pz]); as_('mom', K, [h, c, [m['Mom']]]); as_('mom', 'select start_prize(%s,5)', [pz]); jar = lambda: q.execute('select jar(p) from prizes p where id=%s', [pz]).fetchone()[0]; ok('starts empty', jar() == 0)
p2 = as_('kid', "select suggest_prize(%s,'Pizza','pizza',9)", [h])[0][0]; no('one jar at a time', 'mom', 'select start_prize(%s,9)', [p2]); as_('kid', 'select drop_prize(%s)', [p2]); no('kid cannot drop the jar', 'kid', 'select drop_prize(%s)', [pz])
as_('mom', "insert into log(home_id,kind,chore_id,title,who,date,points) values(%s,'chore',%s,'Floor',%s,'2026-03-02',2)", [h, c, [m['Mom'], m['Kid']]]); ok('everyone fills it', jar() == 4); no('not full, not opened', 'mom', 'select open_prize(%s)', [pz])
as_('mom', "insert into log(home_id,kind,chore_id,title,who,date,points) values(%s,'chore',%s,'Floor',%s,'2026-03-02',2)", [h, c, [m['Dad']]]); as_('kid', 'select open_prize(%s)', [pz]); ok('opened together', as_('mom', 'select opened_at is not null from prizes') == [(True,)]); no('prizes are not edited by hand', 'mom', 'update prizes set goal=1'); as_('mom', 'delete from log')
# ---------- friend homes ----------
feed = lambda who, home: as_(who, 'select friends_feed(%s)', [home])[0][0]
ok('share starts closed', as_('mom', 'select share from homes')[0][0] == 'none')
no('kid cannot make a friend link', 'kid', 'select friend_link(%s)', [h]); no('stranger cannot make our link', 'stranger', 'select friend_link(%s)', [h])
fc = as_('mom', 'select friend_link(%s)', [h])[0][0]; fc2 = as_('mom', 'select friend_link(%s)', [h])[0][0]
ok('friend link shows the name', as_(None, 'select peek_friend(%s)', [fc])[0][0] == 'Home' and as_(None, 'select peek_friend(%s)', ['x'])[0][0] is None)
no('cannot accept for a home that is not mine', 'stranger', 'select add_friend(%s,%s)', [fc, h]); no('not friends with ourselves', 'mom', 'select add_friend(%s,%s)', [fc, h])
no('no feed before', 'stranger', 'select friends_feed(%s)', [h]); no('no cheer before', 'stranger', "select cheer(%s,%s,'heart')", [h2, h])
ok('accepted', as_('stranger', 'select add_friend(%s,%s)', [fc, h2])[0][0] == 'Home'); no('link works once', 'stranger', 'select add_friend(%s,%s)', [fc, h2])
as_('stranger', 'select add_friend(%s,%s)', [fc2, h2]); ok('twice is still one friend', len(feed('stranger', h2)) == 1)
day = q.execute("select (now() at time zone 'UTC')::date").fetchone()[0]; old = day - datetime.timedelta(8)
as_('mom', "insert into log(home_id,kind,title,who,date,points) values(%s,'manual','Secret chore',%s,%s,3),(%s,'manual','Secret old',%s,%s,2)", [h, [m['Mom'], m['Kid']], day, h, [m['Mom']], old])
f = feed('stranger', h2)[0]; ok('closed: only the name', f['name'] == 'Home' and f['points'] is None and f['members'] is None)
no('kid cannot change sharing', 'kid', "update homes set share='members'"); no('friend cannot change our sharing', 'stranger', "update homes set share='members' where id=%s", [h])
as_('mom', "update homes set share='total' where id=%s", [h]); f = feed('stranger', h2)[0]; ok('total: this week only, everyone counted', f['points'] == 6 and f['members'] is None)
as_('mom', "update homes set share='members' where id=%s", [h]); f = feed('stranger', h2)[0]; ok('members: points each', {x['name']: x['points'] for x in f['members']} == {'Mom': 3, 'Dad': 0, 'Kid': 3, 'Rex': 0})
ok('chores are never in the feed', 'Secret' not in json.dumps(f) and 'Floor' not in json.dumps(f) and set(f) == {'id', 'name', 'share', 'points', 'members', 'sent', 'got'} and set(f['members'][0]) == {'name', 'kind', 'color', 'look', 'points'})
for x in T: ok(f'a friend still sees none of {x}', not [r for r in as_('stranger', f'select * from {x}') if str(h) in map(str, r)])
for x in ('friends', 'friend_codes', 'cheers'): no(f'{x} is closed', 'mom', f'select * from {x}'); no(f'{x} cannot be written', 'mom', f'delete from {x}')
for x in ('beat_friends(%s)',): no('helper is closed', 'mom', f'select {x}', [h])
as_('kid', "select cheer(%s,%s,'heart')", [h, h2]); as_('kid', "select cheer(%s,%s,'cake')", [h, h2]); ok('one cheer a day, last wins', feed('stranger', h2)[0]['got'] == 'cake' and feed('mom', h)[0]['sent'] == 'cake')
no('only known drawings', 'mom', "select cheer(%s,%s,'rude')", [h, h2]); no('cheer only from my home', 'stranger', "select cheer(%s,%s,'heart')", [h, h2])
no('kid cannot unfriend', 'kid', 'select unfriend(%s,%s)', [h, h2]); as_('stranger', 'select unfriend(%s,%s)', [h2, h]); ok('unfriended both ways', feed('mom', h) == [] and feed('stranger', h2) == [])
# part 6: several times a day, events, messages
w = as_('mom', "insert into chores(home_id,name,every_days,times) values(%s,'Walk',1,3) returning id", [h])[0][0]
waits = lambda: q.execute('select chore_waits(c, current_date) from chores c where id=%s', [w]).fetchone()[0]
WL = "insert into log(home_id,kind,chore_id,title,who,date) values(%s,'chore',%s,'Walk',%s,current_date)"
s = [waits()]
for _ in range(3): as_('mom', WL, [h, w, [m['Mom']]]); s.append(waits())
ok('three times a day: waits until the third', s == [True, True, True, False]); no('not zero times', 'mom', 'update chores set times=0 where id=%s', [w])
e = as_('mom', "insert into events(home_id,title,date) values(%s,'Party',current_date+5) returning id", [h])[0][0]
as_('mom', "insert into tasks(home_id,title,event_id,for_who) values(%s,'Cake',%s,%s)", [h, e, [m['Kid']]])
ok('home sees the event', len(as_('kid', 'select * from events')) == 1); ok('stranger does not', not as_('stranger', 'select * from events')); no('kid cannot add an event', 'kid', "insert into events(home_id,title,date) values(%s,'X',current_date)", [h])
no('kid cannot edit an event', 'kid', "update events set title='X' where id=%s", [e]); no('stranger cannot add to my home', 'stranger', "insert into events(home_id,title,date) values(%s,'X',current_date)", [h])
no('no task on another home\'s event', 'stranger', "insert into tasks(home_id,title,event_id) values(%s,'X',%s)", [h2, e]); no('events are closed without signing in', None, 'select * from events')
as_('kid', "insert into log(home_id,kind,task_id,title,who,date) select home_id,'task',id,title,%s,current_date from tasks where event_id=%s", [[m['Kid']], e]); ok('kid ticks an event task', as_('mom', 'select done from tasks where event_id=%s', [e])[0][0])
as_(None, "select send_message('hello','me')"); as_('kid', "select send_message('hi')"); ok('messages arrive', q.execute('select count(*) from messages').fetchone()[0] == 2)
for x in ('mom', None): no('nobody reads messages', x, 'select * from messages'); no('no empty message', x, "select send_message('  ')")
for _ in range(9): as_('kid', "select send_message('hi')")
no('ten messages a day', 'kid', "select send_message('hi')")
no('helpers are closed', 'mom', 'select chore_waits(c, current_date) from chores c')
# first chores of a home with a dog: one batch, where only some rows say how many times a day (an empty value is refused, the usual one is not)
batch = "insert into chores(home_id,name,every_days,times) select %s, x.name, x.every_days, x.times from json_to_recordset(%s) x(name text, every_days int, times int) returning times"
try: as_('mom', batch, [h, json.dumps([{'name': 'Floor', 'every_days': 7}, {'name': 'Dog walk', 'every_days': 1, 'times': 3}])]); ok('a batch with an empty "times" is refused', False)
except psycopg.errors.NotNullViolation: ok('a batch with an empty "times" is refused', True)
ok('first chores with a dog', as_('mom', batch, [h, json.dumps([{'name': 'Floor', 'every_days': 7, 'times': 1}, {'name': 'Dog walk', 'every_days': 1, 'times': 3}])]) == [(1,), (3,)]); q.execute("delete from chores where home_id=%s and name in ('Floor','Dog walk')", [h])
# part 9: a day of its own
nd = lambda last, every, day: str(q.execute('select next_due(%s,%s,%s)', [last, every, day]).fetchone()[0])
ok('no day: as before', nd('2026-12-20', 7, None) == '2026-12-27' and nd('2026-12-20', 3, 5) == '2026-12-23')
ok('done on Friday: next Friday', nd('2026-12-18', 7, 5) == '2026-12-25'); ok('a day early or late stays on Friday', nd('2026-12-17', 7, 5) == '2026-12-25' and nd('2026-12-20', 7, 5) == '2026-12-25')
ok('every two weeks, on Friday', nd('2026-12-18', 14, 5) == '2027-01-01'); ok('always lands on the day, 3 days off at most', all(datetime.date.fromisoformat(nd(a, 7, b)).isoweekday() % 7 == b and abs((datetime.date.fromisoformat(nd(a, 7, b)) - datetime.date.fromisoformat(a)).days - 7) <= 3 for a in [f'2026-12-{i}' for i in range(10, 20)] for b in range(7)))
sh = as_('mom', "insert into chores(home_id,name,every_days,on_day,base_done) values(%s,'Sheets',7,5,'2026-12-18') returning id", [h])[0][0]
sw = lambda d: q.execute('select chore_waits(c, %s) from chores c where id=%s', [d, sh]).fetchone()[0]
ok('sheets wait on Friday, not before', not sw('2026-12-24') and sw('2026-12-25') and sw('2026-12-27')); no('no eighth day', 'mom', 'update chores set on_day=7 where id=%s', [sh]); no('kid cannot set a day', 'kid', 'update chores set on_day=1 where id=%s returning id', [sh]); no('next_due is closed', 'mom', "select next_due('2026-12-18',7,5)")
q.execute('delete from chores where id=%s', [sh])
# part 11: a chore for when it is needed
nc = as_('mom', "insert into chores(home_id,name,on_need) values(%s,'Bins',true) returning id", [h])[0][0]; rg = as_('mom', "insert into chores(home_id,name) values(%s,'Regular') returning id", [h])[0][0]
nw = lambda i=None: q.execute('select chore_waits(c, current_date) from chores c where id=%s', [i or nc]).fetchone()[0]
need = 'select need_chore(%s,%s)'
ok('it waits aside, a regular one waits as before', not nw() and nw(rg)); as_('kid', need, [nc, True]); ok('a child says it is needed', nw())
as_('kid', need, [nc, False]); ok('and takes it back', not nw()); as_('dad', need, [nc, True])
lg = as_('dad', "insert into log(home_id,kind,chore_id,title,who,date) values(%s,'chore',%s,'Bins',%s,current_date) returning id", [h, nc, [m['Dad']]])[0][0]
ok('done: aside again', not nw()); as_('dad', 'delete from log where id=%s', [lg]); ok('undone: waiting again', nw())
as_('dad', "insert into log(home_id,kind,chore_id,title,who,date) values(%s,'chore',%s,'Bins',%s,current_date)", [h, nc, [m['Dad']]]); as_('mom', need, [nc, True]); ok('needed twice in one day', nw())
no('a stranger cannot', 'stranger', need, [nc, True]); no('nor someone signed out', None, need, [nc, True]); no('not on a regular chore', 'mom', need, [rg, True]); no('the time is not written directly', 'mom', 'update chores set needed_at=now() where id=%s', [nc]); no('a child does not change the kind', 'kid', 'update chores set on_need=false where id=%s returning id', [nc])
q.execute('delete from chores where id = any(%s)', [[nc, rg]]); q.execute("delete from log where title='Bins'")
# part 8: the shape of the house
up = 'update homes set rooms=%s where id=%s'; J = json.dumps
ok('an adult arranges the house', as_('mom', up, [J([{'k': 'bed', 'n': 'של נועה'}, {'k': 'living', 'n': ''}]), h]) == 1 and as_('kid', 'select rooms from homes')[0][0][0]['n'] == 'של נועה')
for x in ('kid', 'stranger', None): no(f'{x} cannot', x, up + ' returning id', [J([{'k': 'bed'}, {'k': 'bath'}]), h])
for w in ([{'k': 'bed'}], [{'k': 'bed'}, {'k': 'bed'}], [{'k': 'bed'}, {'k': '<b>'}], [{'k': 'bed'}, {'k': 'bath', 'n': 'x' * 21}], [{'k': 'bed'}, {'k': 'bath', 'z': 1}], {'k': 'bed'}, 'x', [1, 2], [{'k': f'r{i}'} for i in range(10)]): no(f'bad rooms {str(w)[:40]}', 'mom', up, [J(w), h])
ok('back to the usual house', as_('mom', up, [None, h]) == 1)
as_('dad', "update members set archived_at=now() where id=%s", [m['Kid']]); ok('removed member loses access', not as_('kid', 'select * from homes'))
COLS = dict(homes=('', 'name task_points share team_mode team_points kudos_first rooms'), members=('home_id name kind color look sort parent', 'name kind color look archived_at parent'), chores=('id home_id name icon room every_days points rotate for_who base_done times on_day on_need', 'name icon room every_days points for_who base_done archived_at times on_day on_need'),
  events=('id home_id title pic date', 'title pic date archived_at'), tasks=('id home_id title date for_who event_id', 'title for_who archived_at'), log=('id home_id kind chore_id task_id title who date points created_at', 'kind chore_id task_id title who date points'),
  groceries=('id home_id name qty note cat got got_at added_by created_at', 'name qty note cat got got_at'), usuals=('home_id name count', 'home_id name count'))
for x, (i, u) in COLS.items():
    ok(f'app may write its {x} columns', all(as_('mom', 'select has_column_privilege(%s,%s,%s)', ['public.' + x, c, k])[0][0] for k, l in (('insert', i), ('update', u)) for c in l.split()))
ok('pulse beats', as_('mom', "select n from pulse where tbl='log'")[0][0] > 3)
q.execute('delete from homes'); ok('home can be deleted whole', True)
# part 7: the inbox
as_('stranger', "select send_message('before anyone runs it')")
cols = 'id,created_at,kind,body,contact,may_quote,handled_at'
for x in ('mom', 'kid', None): no('inbox is closed', x, f'select {cols} from messages')
for x in ('mom', None): no('nobody makes themselves admin', x, 'insert into admins values(%s)', [U['mom']]); no('admins are not listed', x, 'select * from admins')
q.execute('insert into admins values(%s)', [U['mom']]); q.execute("insert into push_subs(user_id,endpoint,p256dh,auth) values(%s,'https://fcm.googleapis.com/admin','k','a')", [U['mom']]); before = len(sent())
ok('is_admin says who', as_('mom', 'select is_admin()')[0][0] is True and as_('dad', 'select is_admin()')[0][0] is False); no('strangers cannot ask', None, 'select is_admin()')
as_(None, "select send_message('love it', '', 'love', true)"); as_('stranger', "select send_message('broken', 'x', 'bug', true)")
got = {r[3]: r for r in as_('mom', f'select {cols} from messages')}
ok('admin reads all', as_('mom', 'select count(id) from messages')[0][0] == q.execute('select count(*) from messages').fetchone()[0]); ok('kind and quote', got['love it'][2] == 'love' and got['love it'][5] and got['broken'][2] == 'bug' and not got['broken'][5])
ok('admin gets a notification each', [s['message']['body'] for s in sent()[before:]] == ['love it', 'broken'])
ok('admin marks handled', as_('mom', 'update messages set handled_at=now() where id=%s', [got['broken'][0]]) == 1); no('text cannot be changed', 'mom', "update messages set body='x'"); no('others cannot mark', 'dad', 'update messages set handled_at=null returning id'); no('sender id stays hidden', 'mom', 'select user_id from messages'); no('no deleting', 'mom', 'delete from messages')
no('unknown kind', 'stranger', "select send_message('x','','spam')"); no('other homes stay closed to an admin', 'mom', 'select id from homes where id=%s', [h2])
q.execute("update push_config set url='x'; alter function net.http_post rename to gone"); as_('stranger', "select send_message('push is down')"); ok('kept when push fails', q.execute("select count(*) from messages where body='push is down'").fetchone()[0] == 1); q.execute('alter function net.gone rename to http_post')
print(f'{n - bad}/{n} passed'); sys.exit(bad > 0)
