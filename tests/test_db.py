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
for _ in 1, 2: q.execute(pathlib.Path(__file__).parent.parent.joinpath('supabase/2-friends.sql').read_text(encoding='utf8').replace('Asia/Jerusalem', 'UTC'))  # twice: it must be safe to run again. pgserver has no time zone files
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
    except psycopg.Error as e: return ok(f'{label} [{type(e).__name__}]', isinstance(e, (psycopg.errors.InsufficientPrivilege, psycopg.errors.RaiseException, psycopg.errors.CheckViolation, psycopg.errors.UniqueViolation)))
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
as_('dad', "update members set archived_at=now() where id=%s", [m['Kid']]); ok('removed member loses access', not as_('kid', 'select * from homes'))
COLS = dict(homes=('', 'name task_points share'), members=('home_id name kind color look sort', 'name color look archived_at'), chores=('id home_id name icon room every_days points for_who base_done', 'name icon room every_days points for_who base_done archived_at'),
  tasks=('id home_id title date for_who', 'title for_who archived_at'), log=('id home_id kind chore_id task_id title who date points created_at', 'kind chore_id task_id title who date points'),
  groceries=('id home_id name qty note cat got got_at added_by created_at', 'name qty note cat got got_at'), usuals=('home_id name count', 'home_id name count'))
for x, (i, u) in COLS.items():
    ok(f'app may write its {x} columns', all(as_('mom', 'select has_column_privilege(%s,%s,%s)', ['public.' + x, c, k])[0][0] for k, l in (('insert', i), ('update', u)) for c in l.split()))
ok('pulse beats', as_('mom', "select n from pulse where tbl='log'")[0][0] > 3)
q.execute('delete from homes'); ok('home can be deleted whole', True)
print(f'{n - bad}/{n} passed'); sys.exit(bad > 0)
