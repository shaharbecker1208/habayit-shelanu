/* ---------- data: one small interface, two backends ----------
   Supabase for real homes. "Demo" keeps everything in this browser, for trying the app without an account and for tests. */
const TABLES = ['homes', 'members', 'chores', 'tasks', 'log', 'groceries', 'usuals'];
const uid = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
const snake = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.replace(/[A-Z]/g, c => '_' + c.toLowerCase()), v]));
const camel = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.replace(/_([a-z])/g, (_, c) => c.toUpperCase()), v]));

function supabaseApi({url, key}) {
  const sb = supabase.createClient(url, key);
  const must = ({data, error}) => { if (error) throw error; return data; };
  return {
    demo: false,
    async user() { return (await sb.auth.getSession()).data.session?.user || null; },
    async signIn(email, password) { must(await sb.auth.signInWithPassword({email, password})); },
    /* false: Supabase is set to confirm addresses first, so there is no session yet */
    async signUp(email, password) { return !!must(await sb.auth.signUp({email, password, options: {emailRedirectTo: location.origin}})).session; },
    async signOut() { await sb.auth.signOut(); },
    async setPassword(password) { must(await sb.auth.updateUser({password})); },
    async homes() { return must(await sb.from('homes').select('*').order('created_at')).map(camel); },
    async load(t, home) {
      const out = [];
      for (let i = 0; ; i += 1000) {
        const r = must(await sb.from(t).select('*').eq(t === 'homes' ? 'id' : 'home_id', home).order(t === 'usuals' ? 'name' : 'created_at').order(t === 'usuals' ? 'home_id' : 'id').range(i, i + 999));
        out.push(...r); if (r.length < 1000) return out.map(camel);
      }
    },
    async insert(t, rows) { rows = [rows].flat(); for (let i = 0; i < rows.length; i += 500) must(await sb.from(t).insert(rows.slice(i, i + 500).map(snake))); },
    async update(t, id, x) { if (!must(await sb.from(t).update(snake(x)).eq('id', id).select('id')).length) throw new Error('not allowed'); },
    async remove(t, ids) { must(await sb.from(t).delete().in('id', [ids].flat())); },
    async setUsuals(home, counts) { const rows = Object.entries(counts).map(([name, count]) => ({home_id: home, name, count})); if (rows.length) must(await sb.from('usuals').upsert(rows)); },
    async createHome(name, kind, members, me) { return must(await sb.rpc('create_home', {p_name: name, p_kind: kind, p_members: members, p_me: me})); },
    async invite(member) { return must(await sb.rpc('create_invite', {p_member: member})); },
    async peek(code) { return must(await sb.rpc('peek_invite', {p_code: code})); },
    async join(code) { return must(await sb.rpc('join_home', {p_code: code})); },
    /* null when the database doesn't have friend homes yet (supabase/2-friends.sql) */
    async friends(home) { const r = await sb.rpc('friends_feed', {p_home: home}); return r.error?.code === 'PGRST202' ? null : must(r); },
    async friendLink(home) { return must(await sb.rpc('friend_link', {p_home: home})); },
    async peekFriend(code) { return must(await sb.rpc('peek_friend', {p_code: code})); },
    async addFriend(code, home) { return must(await sb.rpc('add_friend', {p_code: code, p_home: home})); },
    async unfriend(home, other) { must(await sb.rpc('unfriend', {p_home: home, p_other: other})); },
    async cheer(home, other, kind) { must(await sb.rpc('cheer', {p_home: home, p_other: other, p_kind: kind})); },
    watch(home, changed, state) {
      const ch = sb.channel('home-' + home).on('postgres_changes', {event: '*', schema: 'public', table: 'pulse', filter: `home_id=eq.${home}`}, p => p.new?.tbl && changed(p.new.tbl)).subscribe(s => state?.(s === 'SUBSCRIBED'));
      return () => sb.removeChannel(ch);
    }
  };
}

function demoApi() {
  const K = 'habayit.demo', read = () => JSON.parse(LS.get(K) || 'null') || Object.fromEntries(TABLES.map(t => [t, []]));
  let d = read(); const save = () => LS.set(K, JSON.stringify(d));
  const last = (k, id) => d.log.filter(l => l[k] === id).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))[0];
  /* the same bookkeeping the database triggers do */
  const follow = () => {
    for (const c of d.chores) { const l = last('choreId', c.id), base = c.baseDone && (!l || c.baseDone > l.date); c.lastDone = base ? c.baseDone : l?.date || null; c.lastWho = base || !l ? [] : l.who; }
    for (const t of d.tasks) { const l = last('taskId', t.id); t.done = !!l; t.doneDate = l?.date || null; t.who = l?.who || []; }
    save();
  };
  const base = {homes: {taskPoints: 1, share: 'none'}, members: {look: {}, sort: 0, userId: null}, chores: {forWho: [], baseDone: null}, tasks: {forWho: []}, log: {choreId: null, taskId: null}, groceries: {qty: '', note: '', got: false}, usuals: {}};
  return {
    demo: true,
    async user() { return {id: 'demo'}; }, async signOut() { LS.set(K, null); },
    async homes() { return structuredClone(d.homes); },
    async load(t, home) { return structuredClone(d[t].filter(x => (t === 'homes' ? x.id : x.homeId) === home)); },
    async insert(t, rows) { for (const r of [rows].flat()) d[t].push(structuredClone({id: uid(), createdAt: new Date().toISOString(), archivedAt: null, ...base[t], ...r})); follow(); },
    async update(t, id, x) { Object.assign(d[t].find(r => r.id === id), structuredClone(x)); follow(); },
    async remove(t, ids) { ids = [ids].flat(); d[t] = d[t].filter(r => !ids.includes(r.id)); follow(); },
    async setUsuals(home, counts) { for (const [name, count] of Object.entries(counts)) { const u = d.usuals.find(x => x.homeId === home && x.name === name); u ? u.count = count : d.usuals.push({homeId: home, name, count}); } save(); },
    async createHome(name, kind, members, me) { const id = uid(); await this.insert('homes', {id, name, kind}); await this.insert('members', members.map((m, i) => ({...m, homeId: id, sort: i, userId: i === me ? 'demo' : null}))); return id; },
    async invite() { throw new Error('demo'); }, async peek() { return null; }, async join() { throw new Error('demo'); },
    /* two made-up neighbours, to show how it looks */
    async friends() {
      d.friends ||= [{id: 'demo-a', name: 'הבית של גל ונועם', share: 'members', points: 9, got: 'flower', sent: null, members: [{name: 'גל', kind: 'adult', color: '#a855f7', look: {hair: 'curly', hairColor: '#5a3825'}, points: 5}, {name: 'נועם', kind: 'adult', color: '#f59e0b', look: {hair: 'short'}, points: 4}, {name: 'פיצי', kind: 'pet', color: '#0fb3a2', look: {pet: 'cat'}, points: 0}]}, {id: 'demo-b', name: 'משפחה לדוגמה', share: 'total', points: 14, members: null, got: null, sent: null}];
      return structuredClone(d.friends);
    },
    async friendLink() { throw new Error('demo'); }, async peekFriend() { return null; }, async addFriend() { throw new Error('demo'); },
    async unfriend(home, other) { d.friends = d.friends.filter(f => f.id !== other); save(); },
    async cheer(home, other, kind) { d.friends.find(f => f.id === other).sent = kind; save(); },
    watch() { return () => {}; }
  };
}
