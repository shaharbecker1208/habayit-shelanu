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
    /* rows of one batch may differ in what they say: what a row leaves out gets the usual value, not an empty one */
    async insert(t, rows) { rows = [rows].flat(); for (let i = 0; i < rows.length; i += 500) must(await sb.from(t).insert(rows.slice(i, i + 500).map(snake), {defaultToNull: false})); },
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
    /* prize jar, warm words (supabase/5-together.sql) */
    async suggestPrize(home, title, pic, goal) { return must(await sb.rpc('suggest_prize', {p_home: home, p_title: title, p_pic: pic, p_goal: goal})); },
    async startPrize(id, goal) { must(await sb.rpc('start_prize', {p_id: id, p_goal: goal})); }, async openPrize(id) { must(await sb.rpc('open_prize', {p_id: id})); }, async dropPrize(id) { must(await sb.rpc('drop_prize', {p_id: id})); },
    async giveKudos(log, kind) { must(await sb.rpc('give_kudos', {p_log: log, p_kind: kind})); }, async almost(log, text) { must(await sb.rpc('almost', {p_log: log, p_text: text})); },
    async sendMessage(body, contact, kind) { must(await sb.rpc('send_message', {p_body: body, p_contact: contact, p_kind: kind})); },
    /* null for everyone except whoever runs the app; the database checks it again on every read (supabase/7-inbox.sql) */
    async inbox() { const r = await sb.rpc('is_admin'); return r.data === true ? must(await sb.from('messages').select('id,created_at,kind,body,contact,handled_at').order('created_at', {ascending: false}).limit(500)).map(camel) : null; },
    /* groundwork for allowance (supabase/4-allowance.sql) */
    async allowance(home) { const r = must(await sb.from('allowance').select('*').eq('home_id', home).maybeSingle()); return r && camel(r); },
    async saveAllowance(home, agorot) { must(await sb.rpc('save_allowance', {p_home: home, p_agorot: agorot})); },
    /* reminders, notifications, team bonus (supabase/3-reminders-team.sql) */
    async saveReminder(home, p) { return must(await sb.rpc('save_reminder', {p_home: home, p})); },
    async deleteReminder(id) { must(await sb.rpc('delete_reminder', {p_id: id})); },
    /* a chore for when it is needed (supabase/11-when-needed.sql) */
    async needChore(id, on) { must(await sb.rpc('need_chore', {p_id: id, p_on: on})); },
    async nudge(member, text, chore) { must(await sb.rpc('nudge', {p_member: member, p_text: text, p_chore: chore})); },
    async seenNote(id) { must(await sb.rpc('seen_note', {p_id: id})); },
    async setBonus(log, bonus) { must(await sb.rpc('set_bonus', {p_log: log, p_bonus: bonus})); },
    async pushKey() { return must(await sb.rpc('push_key')); },
    async savePush(endpoint, key, auth) { must(await sb.rpc('save_push', {p_endpoint: endpoint, p_key: key, p_auth: auth})); },
    async dropPush(endpoint) { must(await sb.rpc('drop_push', {p_endpoint: endpoint})); },
    watch(home, changed, state) {
      const ch = sb.channel('home-' + home).on('postgres_changes', {event: '*', schema: 'public', table: 'pulse', filter: `home_id=eq.${home}`}, p => p.new?.tbl && changed(p.new.tbl)).subscribe(s => state?.(s === 'SUBSCRIBED'));
      return () => sb.removeChannel(ch);
    }
  };
}

function demoApi() {
  const K = 'habayit.demo', read = () => JSON.parse(LS.get(K) || 'null') || Object.fromEntries(TABLES.map(t => [t, []]));
  let d = read(); d.reminders ||= []; d.notes ||= []; d.prizes ||= []; d.kudos ||= []; for (const m of d.members) m.parent ??= m.kind === 'adult' && d.homes.find(h => h.id === m.homeId)?.kind === 'family'; for (const c of d.chores) { c.rotate ||= []; c.times ||= 1; c.onDay ??= null; c.onNeed ??= false; c.neededAt ??= null; } d.events ||= []; for (const t of d.tasks) t.eventId ??= null; for (const h of d.homes) { h.kudosFirst ||= false; h.rooms ??= null; h.teamMode ||= 'off'; h.teamPoints ||= 1; } const save = () => LS.set(K, JSON.stringify(d));
  const last = (k, id) => d.log.filter(l => l[k] === id).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))[0];
  /* the same bookkeeping the database triggers do */
  const follow = () => {
    for (const c of d.chores) { const l = last('choreId', c.id), base = c.baseDone && (!l || c.baseDone > l.date); c.lastDone = base ? c.baseDone : l?.date || null; c.lastWho = base || !l ? [] : l.who;
      const r = c.rotate.filter(id => d.members.some(m => m.id === id && !m.archivedAt)); if (r.length > 1) { const p = Math.max(-1, ...c.lastWho.map(w => r.indexOf(w))); c.forWho = [p >= 0 ? r[(p + 1) % r.length] : l && r.includes(c.forWho[0]) ? c.forWho[0] : r[0]]; } }
    for (const t of d.tasks) { const l = last('taskId', t.id); t.done = !!l; t.doneDate = l?.date || null; t.who = l?.who || []; }
    save();
  };
  const bonus = l => { const h = d.homes.find(x => x.id === l.homeId); return h.teamMode === 'off' || d.members.filter(m => m.kind === 'child' && l.who.includes(m.id)).length < 2 ? 0 : h.teamMode === 'auto' ? h.teamPoints : null; };
  const base = {homes: {taskPoints: 1, share: 'none', teamMode: 'off', teamPoints: 1, rooms: null}, members: {look: {}, sort: 0, userId: null}, chores: {forWho: [], rotate: [], times: 1, baseDone: null, onDay: null, onNeed: false, neededAt: null}, tasks: {forWho: [], eventId: null}, log: {choreId: null, taskId: null}, groceries: {qty: '', note: '', got: false}, usuals: {}};
  return {
    demo: true,
    async user() { return {id: 'demo'}; }, async signOut() { LS.set(K, null); },
    async homes() { return structuredClone(d.homes); },
    async load(t, home) { return structuredClone(d[t].filter(x => (t === 'homes' ? x.id : x.homeId) === home)); },
    async insert(t, rows) { for (const r of [rows].flat()) d[t].push(structuredClone({id: uid(), createdAt: new Date().toISOString(), archivedAt: null, ...base[t], ...r, ...(t === 'log' ? {bonus: bonus(r)} : {})})); follow(); },
    async update(t, id, x) { const r = d[t].find(r => r.id === id), who = String(r.who); Object.assign(r, structuredClone(x)); if (t === 'log' && String(r.who) !== who) r.bonus = bonus(r); follow(); },
    async remove(t, ids) { ids = [ids].flat(); d[t] = d[t].filter(r => !ids.includes(r.id)); follow(); },
    async setUsuals(home, counts) { for (const [name, count] of Object.entries(counts)) { const u = d.usuals.find(x => x.homeId === home && x.name === name); u ? u.count = count : d.usuals.push({homeId: home, name, count}); } save(); },
    async createHome(name, kind, members, me) { const id = uid(); await this.insert('homes', {id, name, kind}); await this.insert('members', members.map((m, i) => ({...m, parent: m.kind === 'adult' && kind === 'family', homeId: id, sort: i, userId: i === me ? 'demo' : null}))); return id; },
    async needChore(id, on) { d.chores.find(c => c.id === id).neededAt = on ? new Date().toISOString() : null; save(); },
    async invite() { throw new Error('demo'); }, async peek() { return null; }, async join() { throw new Error('demo'); },
    /* two made-up neighbours, to show how it looks */
    async friends() {
      d.friends ||= [{id: 'demo-a', name: 'הבית של גל ונועם', share: 'members', points: 9, got: 'flower', sent: null, members: [{name: 'גל', kind: 'adult', color: '#a855f7', look: {hair: 'curly', hairColor: '#5a3825'}, points: 5}, {name: 'נועם', kind: 'adult', color: '#f59e0b', look: {hair: 'short'}, points: 4}, {name: 'פיצי', kind: 'pet', color: '#0fb3a2', look: {pet: 'cat'}, points: 0}]}, {id: 'demo-b', name: 'משפחה לדוגמה', share: 'total', points: 14, members: null, got: null, sent: null}];
      return structuredClone(d.friends);
    },
    async friendLink() { throw new Error('demo'); }, async peekFriend() { return null; }, async addFriend() { throw new Error('demo'); },
    async unfriend(home, other) { d.friends = d.friends.filter(f => f.id !== other); save(); },
    async cheer(home, other, kind) { d.friends.find(f => f.id === other).sent = kind; save(); },
    async suggestPrize(home, title, pic, goal) { const id = uid(); d.prizes.push({id, homeId: home, title, pic, goal, byMember: d.members.find(m => m.userId === 'demo')?.id, createdAt: new Date().toISOString(), startedAt: null, openedAt: null}); save(); return id; },
    async startPrize(id, goal) { Object.assign(d.prizes.find(p => p.id === id), {startedAt: new Date().toISOString(), goal}); save(); }, async openPrize(id) { d.prizes.find(p => p.id === id).openedAt = new Date().toISOString(); save(); }, async dropPrize(id) { d.prizes = d.prizes.filter(p => p.id !== id); save(); },
    async giveKudos(log, kind) { const me = d.members.find(m => m.userId === 'demo'), l = d.log.find(x => x.id === log), k = d.kudos.find(x => x.logId === log && x.fromMember === me.id); if (k) k.kind = kind; else d.kudos.push({id: uid(), homeId: l.homeId, logId: log, fromMember: me.id, kind, createdAt: new Date().toISOString()}); if (me.kind === 'adult') l.waitingSince = null; save(); },
    async almost(log) { await this.remove('log', log); },
    /* a message to the developer is real even from the trial */
    async inbox() { return null; },
    async sendMessage(body, contact, kind) { const {url, key} = window.HABAYIT || {}, r = await fetch(`${url}/rest/v1/rpc/send_message`, {method: 'POST', headers: {apikey: key, 'Content-Type': 'application/json'}, body: JSON.stringify({p_body: body, p_contact: contact, p_kind: kind})}); if (!r.ok) throw await r.json().catch(() => new Error('failed')); },
    async allowance() { return d.allowance || null; }, async saveAllowance(home, agorot) { d.allowance = agorot ? {agorot} : null; save(); },
    async saveReminder(home, p) {
      const m = d.members.find(x => x.userId === 'demo' && x.homeId === home).id, kind = p.kind || 'custom', x = {forWho: [m], days: [0, 1, 2, 3, 4, 5, 6], once: null, text: '', choreId: null, active: true, ...p, kind};
      const old = d.reminders.find(r => kind === 'custom' ? r.id === p.id : r.kind === kind && r.byMember === m);
      if (old) Object.assign(old, x, {id: old.id}); else d.reminders.push({createdAt: new Date().toISOString(), ...x, id: uid(), homeId: home, byMember: m}); save();
    },
    async deleteReminder(id) { d.reminders = d.reminders.filter(r => r.id !== id); save(); }, async nudge() {}, async seenNote(id) { d.notes.find(n => n.id === id).seenAt = 'x'; save(); },
    async setBonus(id, bonus) { d.log.find(l => l.id === id).bonus = bonus; save(); }, async pushKey() { return null; }, async savePush() {}, async dropPush() {},
    watch() { return () => {}; }
  };
}
