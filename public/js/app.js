/* ---------- state ---------- */
let api = null, user = null, home = null, homes = [], ready = false, unwatch = null;
let members = [], chores = [], tasks = [], logs = [], groc = [], gfreq = {};
let tab = 'home', room = null, period = 'week', pick = null, draft = null, onlyMine = '', prevDue = null, tap = null;
const TABS = {home: 'בית', shop: 'קניות', events: 'אירועים', score: 'בועות'}, tabs = () => Object.keys(TABS).filter(k => k !== 'events' || events);
const SET = {homes: r => { home = r[0]; }, members: r => { members = r; }, chores: r => { chores = r; }, tasks: r => { tasks = r; }, log: r => { logs = r; }, groceries: r => { groc = r; }, events: r => { events = r; }, usuals: r => { gfreq = Object.fromEntries(r.map(u => [u.name, u.count])); }};

const bySort = (a, b) => a.sort - b.sort || a.createdAt.localeCompare(b.createdAt);
const memberOf = id => members.find(m => m.id === id);
const me = () => members.find(m => m.userId && m.userId === user?.id && !m.archivedAt);
const adult = () => me()?.kind === 'adult';
const living = () => members.filter(m => !m.archivedAt).sort(bySort);
const people = () => living().filter(m => m.kind !== 'pet');
const order = () => people().sort((a, b) => (b.id === me()?.id) - (a.id === me()?.id) || bySort(a, b));
const colorOf = id => safe(memberOf(id)?.color, '#8c8296');
const and = l => new Intl.ListFormat('he', {type: 'conjunction'}).format(l);
const nameOf = w => { w = w.filter(memberOf); const p = people(); return !w.length ? '' : w.length === 1 ? memberOf(w[0]).name : w.length === p.length && p.every(m => w.includes(m.id)) ? (w.length === 2 ? 'ביחד' : 'כולם') : and(w.map(i => memberOf(i).name)); };
/* a person's colour, or equal stripes for several people */
const bg = w => { const c = w.map(colorOf); return !c.length ? 'background:var(--line)' : `background:${c.length === 1 ? c[0] : `linear-gradient(90deg,${c.map((x, i) => `${x} ${i / c.length * 100}% ${(i + 1) / c.length * 100}%`).join(',')})`};color:${inkOn(c[0])}`; };
const ini = w => w.length === 1 ? esc(nameOf(w).charAt(0)) : w.length ? '+' : '';
const dot = w => w.length ? `<i class="dot" style="${bg(w)}"></i>` : '';
const taskPts = () => home?.taskPoints || 1;
const sorted = a => a.slice().sort((x, y) => y.date.localeCompare(x.date) || y.createdAt.localeCompare(x.createdAt));
const active = l => l.filter(x => !x.archivedAt), isMine = x => !x.forWho.length || x.forWho.includes(me()?.id);

/* a chore for several times a day waits until all of them were done today */
const nToday = c => logs.reduce((n, l) => n + (l.choreId === c.id && l.date === today()), 0), didToday = c => nToday(c) > 0;
function stat(c) {
  const every = Math.max(1, Number(c.everyDays) || 1);
  if (!c.lastDone) return {cls: 'new', label: 'עוד לא נעשה', f: 0, left: 0, due: true, never: true};
  if (c.times > 1 && c.lastDone === today()) { const n = nToday(c); if (n && n < c.times) return {cls: 'now', label: `${n} מתוך ${c.times} היום`, f: 100, left: 0, due: true, part: n}; }
  const s = since(c.lastDone), left = num(choreDue(c)) - num(today()), f = Math.min(100, Math.max(6, s / every * 100));
  return left < 0 ? {cls: 'late', label: `באיחור של ${days(-left)}`, f, left, due: true}
    : left < 1 ? {cls: 'now', label: 'להיום', f, left, due: true}
    : {cls: left === 1 ? 'now' : 'ok', label: left === 1 ? 'מחר' : `בעוד ${days(left)}`, f, left, due: false};
}

/* ---------- painting: replace a block only when its HTML changed, keep keyboard focus ---------- */
const cache = new Map();
function set(sel, html) {
  const n = $(sel);
  if (cache.get(sel) === html) return;
  cache.set(sel, html);
  const a = document.activeElement, k = n.contains(a) && a.dataset.k;
  n.innerHTML = html;
  if (k) n.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({preventScroll: true});
}

function paintHouse() {
  if (lite()) return;
  const due = {}, late = {};
  for (const k in ROOMS) due[k] = late[k] = 0;
  for (const c of chores) { const s = stat(c); if (s.due) { due[roomOf(c)]++; if (s.cls === 'late') late[roomOf(c)]++; } }
  const h = $('#house');
  if (h.dataset.key !== houseKey) {
    h.dataset.key = houseKey; prevDue = null; for (const k of ['#suds', '#attic', '#yard', '#sock']) cache.delete(k);
    h.innerHTML = `<path d="M-900 266H0q90-14 180-8t180 2h900v2000H-900z" class="ground"/><g class="birds" aria-hidden="true">${many(3, i => `<path d="M${i * 26} ${26 + i % 2 * 9}q5-7 10 0 5-7 10 0"/>`).join('')}</g>${houseShell(GEO, '<g id="suds" aria-hidden="true"></g><g id="puff" aria-hidden="true"></g>', '<g role="button" tabindex="0" data-act="tab" data-v="score" id="attic"></g>')}`
    + Object.entries(POS).map(([k, [x, y]]) => `<g transform="translate(${x} ${y})"><g class="room" id="room-${k}" role="button" tabindex="0" data-act="room" data-v="${k}"><rect width="106" height="86" class="r-${k}"/><rect y="78" width="106" height="8" class="floor"/>${RP[k][0]}<g class="fix">${RP[k][1]}</g><g class="mess">${RP[k][2]}</g><rect width="106" height="86" class="dim"/><g class="bdg"><circle cx="93" cy="13" r="10.500"/><text x="93" y="18" font-size="14" fill="#fff"></text></g><rect x="1" y="1" width="104" height="84" class="hit"/></g></g>`).join('') + '<g id="yard" class="folk"></g><g id="sock" class="folk"></g>';
  }
  for (const k in ROOMS) {
    const g = $('#room-' + k);
    g.classList.toggle('due', due[k] > 0);
    g.setAttribute('aria-pressed', room === k);
    g.setAttribute('aria-label', `${ROOMS[k]}: ${due[k] ? `${due[k]} לעשות` : 'מסודר'}`);
    const b = g.querySelector('.bdg'); b.style.display = due[k] ? '' : 'none';
    b.firstChild.setAttribute('fill', late[k] ? '#c9301a' : '#1f1726'); b.lastChild.textContent = due[k];
    if (prevDue && prevDue[k] && !due[k]) { g.classList.add('just'); setTimeout(() => g.classList.remove('just'), 600); }
  }
  prevDue = ready ? due : null;
  const w = score('week'), all = people(), pw = m => w.by[m.id] || 0, fit = all.length > 6 ? all.slice().sort((a, b) => (b.id === me()?.id) - (a.id === me()?.id) || pw(b) - pw(a)).slice(0, 5).sort(bySort) : all, ps = all.length > 6 ? [...fit, null] : fit, gap = Math.min(54, GEO.people / Math.max(1, ps.length)), rad = Math.min(16, gap / 2 - 2.5);
  set('#attic', `<rect x="100" y="30" width="160" height="44" class="hit" style="stroke:none"/>` + ps.map((m, i) => { const x = 180 + ((ps.length - 1) / 2 - i) * gap; if (!m) return `<circle cx="${x}" cy="53" r="${rad + 2}" fill="#0003"/><text x="${x}" y="${53 + rad * .37}" font-size="${rad}" fill="#fff" direction="ltr">+${all.length - 5}</text>`; return `<circle cx="${x}" cy="53" r="${rad + 3}" class="frame"/><circle cx="${x}" cy="53" r="${rad}" fill="${colorOf(m.id)}"/><text x="${x}" y="${53 + rad * .37}" font-size="${rad * 1.06}" fill="${inkOn(colorOf(m.id))}">${w.by[m.id] || 0}</text>`; }).join(''));
  $('#attic').setAttribute('aria-label', `בועות השבוע: ${all.map(m => `${m.name} ${w.by[m.id] || 0}`).join(', ')}. למסך הבועות`);
  set('#suds', suds(all, pw)); paintSock(); paintYard();
  folk.mount(living());
}
/* soap bubbles from the chimney, in everyone's colours: at least one each, more for whoever did more this week */
const soap = (m, r, st) => `<g class="sud" style="${st}"><circle cx="284" cy="2" r="${r}" fill="${colorOf(m.id)}" fill-opacity=".5" stroke="${colorOf(m.id)}" stroke-width="1.2"/><path d="M${284 - r * .55} ${2 - r * .15}a${r * .6} ${r * .6} 0 0 1 ${r * .5}-${r * .5}" fill="none" stroke="#fff" stroke-width="1.500" stroke-linecap="round"/></g>`;
function suds(all, pw) {
  if (!all.length) return '';
  const top = Math.max(1, ...all.map(pw)), left = all.map(m => 1 + Math.round(2 * pw(m) / top)), q = [], want = Math.max(6, Math.min(20, left.reduce((a, b) => a + b, 0)), all.length);
  for (let i = 0; q.length < want; i++) { const k = i % all.length, round = Math.floor(i / all.length); if (round > 2 || left[k] > round) q.push(all[k]); }
  const T = Math.max(6, q.length * .55);
  return q.map((m, i) => soap(m, [5, 7, 4, 6, 8][i % 5], `--x:${[24, -28, 36, -12, 8, -40, 44][i % 7]}px;--T:${T}s;animation-delay:-${(i * T / q.length).toFixed(2)}s`)).join('');
}
function puff(ids) {
  const g = $('#puff'), ms = ids.map(memberOf).filter(Boolean); if (!g || !ms.length || calmMotion()) return;
  g.innerHTML = many(12, i => soap(ms[i % ms.length], 4 + i * 3 % 6, `--x:${i * 37 % 90 - 45}px;--T:2.6s;animation-delay:${i * .09}s;animation-iteration-count:1`)).join('');
  clearTimeout(puff.t); puff.t = setTimeout(() => g.innerHTML = '', 4000);
}

/* ---------- home ---------- */
const worth = id => chores.find(x => x.id === id)?.points || taskPts();
function tray(id) {
  if (pick?.id !== id) return '';
  const w = pick.when, kid = !adult(), p = kid ? [me(), ...(teamOn() ? kids().filter(m => m.id !== me()?.id) : [])].filter(Boolean) : order(), two = p.length === 2, shown = kid && !pick.multi ? p.slice(0, 1) : p;
  const btn = (ids, l, act, on) => `<button class="${pick.multi && !on ? 'off' : ''}" style="${bg(ids)}" data-act="${act}" data-v="${ids.join()}" data-k="did${ids.join()}" ${pick.multi ? `aria-pressed="${on}"` : ''}>${esc(l)}</button>`;
  return `<div class="tray"><h3>${pick.multi ? 'מי היה שותף?' : 'מי עשה את זה?'}<span class="pb">${worth(id)}${ic('bub')}</span></h3><div class="whos ${two ? '' : 'many'}">${shown.map(m => btn([m.id], m.name, pick.multi ? 'mark' : 'did', pick.who.includes(m.id))).join('')}${two ? btn(p.map(m => m.id), 'ביחד', 'did') : ''}</div>${teamOn() ? `<p class="note">${home.teamMode === 'auto' ? `ילדים שעושים ביחד מקבלים עוד ${ptsW(home.teamPoints)} כל אחד` : 'ילדים עשו ביחד? ההורים יכולים להוסיף בונוס'}</p>` : ''}
  <div class="seg">${p.length > 2 ? pick.multi ? `<button aria-pressed="true" data-act="did" data-v="${pick.who.join()}" data-k="ok" ${pick.who.length ? '' : 'disabled'}>${ic('check')}סימון</button>` : '<button data-act="multi" data-k="multi">כמה ביחד</button>' : ''}${[['0', 'היום'], ['1', 'אתמול'], ...(adult() ? [['d', 'תאריך אחר']] : [])].map(([v, l]) => `<button aria-pressed="${w === v}" data-act="when" data-v="${v}" data-k="w${v}">${l}</button>`).join('')}</div>
  ${w === 'd' ? `<input type="date" id="pick-date" aria-label="תאריך" style="margin-top:10px" max="${today()}" value="${esc(pick.date)}">` : ''}</div>`;
}
const whoseW = x => x.rotate?.length ? `התור של ${esc(nameOf(x.forWho))}` : x.forWho.length > 2 ? `של ${x.forWho.length} מכם` : x.forWho.length && people().length > 1 ? `של ${esc(nameOf(x.forWho) === 'ביחד' ? 'שניכם' : nameOf(x.forWho))}` : '';
const SOAP = '<svg viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="21"/><path d="M10 20a14 14 0 0 1 9-9"/></svg>';
const ckBtn = (x, done, undo, l) => `<button class="ck${done ? ' on' : pick?.id === x.id ? ' open' : ''}" ${done ? `style="${bg((sorted(logs).find(l => l.date === today() && (l.choreId || l.taskId) === x.id)?.who || x.lastWho || x.who || []).slice(0, 1))}"` : ''} data-act="${done ? undo : pick?.id === x.id || asks() ? 'pick' : 'tick'}" data-id="${esc(x.id)}" data-k="p${esc(x.id)}" aria-label="${done ? 'ביטול הסימון' : 'סימון כבוצע'}: ${esc(l)}">${done || pick?.id === x.id ? ic(done ? 'check' : 'x') : SOAP}</button>`;
/* a line says only what helps now: how long it has waited, whose it is, when it is next */
function choreRow(c, next) {
  const s = stat(c), id = esc(c.id), w = whoseW(c), sub = next ? [s.label, oftenW(c), w] : [s.part ? s.label : s.left < -1 ? `מחכה כבר ${days(-s.left)}` : '', s.part ? '' : oftenW(c), w];
  return `<li class="row"><div class="rl"><button class="rm" data-act="chore" data-id="${id}" data-k="c${id}"><span class="nm">${esc(c.name)}</span>${sub.some(Boolean) ? `<span class="sub">${sub.filter(Boolean).join(', ')}</span>` : ''}</button>${c.forWho.length && people().length > 1 ? faces(c.forWho) : ''}${ckBtn(c, false, '', c.name)}</div>${tray(c.id)}</li>`;
}
function taskRow(t) {
  const id = esc(t.id), w = whoseW(t);
  return `<li class="row"><div class="rl"><button class="rm" data-act="task" data-id="${id}" data-k="c${id}"><span class="nm">${esc(t.title)}</span>${w ? `<span class="sub">${w}</span>` : ''}</button>${t.forWho.length && people().length > 1 ? faces(t.forWho) : ''}${ckBtn(t, false, '', t.title)}</div>${tray(t.id)}</li>`;
}
function doneRow(x, chore) {
  const l = sorted(logs).find(y => y.date === today() && (chore ? y.choreId : y.taskId) === x.id), who = l ? l.who : chore ? x.lastWho : x.who, id = esc(x.id);
  return `<li class="row"><div class="rl">${faces(who)}<button class="rm" data-act="${chore ? 'chore' : 'task'}" data-id="${id}" data-k="c${id}"><span class="nm">${esc(x.name || x.title)}</span><span class="sub">${esc(nameOf(who) || 'נעשה')}${l && waiting(l) ? ', הבועות בדרך' : ''}</span></button>${l ? words(l) : ''}${ckBtn(x, true, chore ? 'undo-chore' : 'undo-task', x.name || x.title)}</div></li>`;
}
const roomPic = k => `<svg class="rpic" viewBox="0 0 106 86" aria-hidden="true">${RP[k][0]}${RP[k][2]}</svg>`;
const NOTE = '<svg class="rpic" viewBox="0 0 106 86" aria-hidden="true"><rect x="24" y="20" width="58" height="58" fill="#ffd23f" transform="rotate(-5 53 49)"/><path d="M34 40l36-3M35 50l36-3M36 60l22-2" stroke="#b98a00" stroke-width="3" stroke-linecap="round"/><circle cx="51" cy="23" r="5" fill="#e5432a"/></svg>';
const openCount = () => active(chores).filter(c => stat(c).due).length + active(tasks).filter(t => !t.eventId && !t.done && t.date <= today()).length;
function paintHome() {
  const T = today(), n = openCount();
  const who = me()?.name || '';
  $('#hi').textContent = greet() + (who ? `, ${who}` : '');
  $('#hi2').textContent = !ready ? 'טוען את המטלות…' : !active(chores).length && !active(tasks).length ? 'הבית מוכן למטלה הראשונה' : n === 0 ? 'הבית מבריק. אפשר לנוח.' : n === 1 ? 'דבר אחד מחכה להיום' : `${n} דברים מחכים להיום`;
  const dn = active(chores).some(didToday) || active(tasks).some(t => !t.eventId && t.done && t.doneDate === T);
  if (ready && n && dn) $('#hi2').textContent = n === 1 ? 'עוד דבר אחד והבית מבריק' : `עוד ${n} והבית מבריק`;
  const C = active(chores), K = active(tasks).filter(t => !t.eventId), solo = people().length < 2; if (solo || onlyMine && !people().some(m => m.id === onlyMine)) onlyMine = ''; const isFor = x => !x.forWho.length || x.forWho.includes(onlyMine), named1 = onlyMine && onlyMine !== me()?.id && memberOf(onlyMine).name;
  paintHouse();
  if (!ready) return;
  const all = C.filter(c => (!room || roomOf(c) === room) && (!onlyMine || isFor(c))).map(c => ({c, s: stat(c)}))
    .sort((x, y) => !!x.s.never - !!y.s.never || x.s.left - y.s.left || x.c.name.localeCompare(y.c.name, 'he'));
  const tk = room ? [] : K.filter(t => !onlyMine || isFor(t)).sort((x, y) => x.createdAt.localeCompare(y.createdAt)), open = tk.filter(t => !t.done && t.date <= T);
  /* rooms in order of what has waited longest; inside a room, the same */
  const due = all.filter(r => r.s.due).sort((x, y) => x.s.left - y.s.left), byRoom = new Map(); for (const r of due) { const k = roomOf(r.c); byRoom.set(k, [...(byRoom.get(k) || []), r.c]); }
  const flat = l => l.length ? `<ul class="lt">${l.join('')}</ul>` : '';
  const blocks = byRoom => lite() ? flat([...byRoom.values()].flat().map(c => choreRow(c))) : [...byRoom].map(([k, l]) => `<section class="rb w-${k}" aria-label="${ROOMS[k]}">${roomPic(k)}<ul>${named(k) ? `<li class="rn">${ROOMS[k]}</li>` : ''}${l.map(c => choreRow(c)).join('')}</ul></section>`).join('');
  /* "mine": what has my name on it first, and only then what is open to anyone */
  const mineOnly = x => !!x.forWho.length, part = f => { const m = new Map(); for (const [k, l] of byRoom) { const q = l.filter(f); if (q.length) m.set(k, q); } return m; };
  const notesBox = open => lite() ? flat(open.map(taskRow)) : (open.length ? `<section class="rb w-note" aria-label="חד-פעמיות">${NOTE}<ul>${open.map(taskRow).join('')}</ul></section>` : ''), evMine = onlyMine && events ? evLive().flatMap(evTasks).filter(t => !t.done && t.forWho.includes(onlyMine)) : [];
  const free = onlyMine && !room ? blocks(part(x => !mineOnly(x))) + notesBox(open.filter(x => !mineOnly(x))) : '';
  const now = onlyMine ? blocks(part(room ? () => true : mineOnly)) + notesBox(open.filter(mineOnly)) + (evMine.length && !room ? `<section class="rb w-note" aria-label="לקראת אירועים">${NOTE}<ul>${evMine.map(taskRow).join('')}</ul></section>` : '') : blocks(byRoom) + notesBox(open);
  const did = [...all.filter(r => !r.s.due && didToday(r.c)).map(r => doneRow(r.c, 1)), ...tk.filter(t => t.done && t.doneDate === T).map(t => doneRow(t))].join('');
  const soon = all.filter(r => !r.s.due && !didToday(r.c) && r.s.left <= 3), later = all.filter(r => !didToday(r.c) && r.s.left > 3);
  const sec = (h, l, cls) => l ? `<section class="sec ${cls}"><h2>${h}</h2><ul>${l}</ul></section>` : '';
  const pickers = `${room ? `<button aria-pressed="true" data-act="room" data-v="${room}">רק ${ROOMS[room]} ${ic('x')}</button>` : ''}`;
  let html = !C.length && !K.length ? `<div class="calm"><b>עוד אין מטלות</b><p>לוחצים על הפלוס ומוסיפים את הראשונה, למשל ״להשקות עציצים, כל 3 ימים״.</p></div>`
    : `<div class="lh">${spanSeg()}${pickers && span === 'day' ? `<div class="txt" role="group">${pickers}</div>` : ''}${liteBtn()}</div>${whoBar()}${span === 'day' && !lite() ? funBar() : ''}` + (span === 'week' ? weekHtml(onlyMine) : (now || `<div class="calm sec"><b>${room ? 'החדר הזה מסודר' : onlyMine ? named1 ? `אין כרגע מטלות על השם של ${esc(named1)}` : 'אין כרגע מטלות על שמך' : 'הכול נעשה להיום'}</b><p>${onlyMine && !room ? 'כדי לקבוע של מי מטלה, לוחצים על השם שלה ובוחרים.' : soon.length ? 'הבא בתור מחכה למטה.' : 'אין כאן מה לעשות עכשיו.'}</p></div>`)
    + (free ? `<div class="lh fr0"><h2>פתוח לכולם</h2></div>${free}` : '') + sec('נעשה היום', did, 'did') + sec('בימים הקרובים', soon.map(r => choreRow(r.c, 1)).join(''), 'nx') + sec('בהמשך', later.map(r => choreRow(r.c, 1)).join(''), 'nx'));
  if (lite()) return set('#list', (api?.demo ? `<p class="trial">זאת גרסת ניסיון. <button class="link" data-act="leavedemo" data-k="leavedemo">כניסה או הרשמה</button></p>` : '') + notesHtml() + waitingHtml() + quickAdd() + html);
  const cheers = gotCheers(); if (cheers) html = `<div class="gots">${cheers}</div>` + html;
  html = startHtml() + notesHtml() + waitingHtml() + bonusHtml() + (events ? eventHome() : '') + html;
  if (api?.demo) html = `<p class="trial">זאת גרסת ניסיון. <button class="link" data-act="leavedemo" data-k="leavedemo">כניסה או הרשמה</button></p>` + html;
  set('#list', html);
}

/* ---------- shop ---------- */
const CATS = [['veg','leaf','פירות וירקות',/עגבני|מלפפו|בצל|שום|תפוח|בננ|לימו|גזר|חסה|פלפל|אבוקדו|פטרוזיל|כוסבר|שמיר|ענב|תות|אבטיח|קישוא|חציל|ברוקולי|כרוב|פטרי|תרד|ירק|פירות|תמר|בטטה/],
['snacks','sweet','חטיפים ומתוקים',/שוקול|חטיף|במבה|ביסלי|עוגי|ופל|ממתק|צ'יפס|פופקורן|מתוק/],
['clean','bottle','ניקיון וטואלטיקה',/סבון|נוזל|אקונומ|נייר|מגבו|שמפו|מרכך|משחת|שקיות|ספוג|אבקת|מטהר|דאודור|טישו/],
['dairy','milk','חלב וביצים',/חלב|גבינ|יוגורט|ביצ|חמאה|שמנת|קוטג|לבנה|מעדן|צפתית|בולגרית|מוצרל/],
['bread','bread','לחם ומאפים',/לחם|פית|חלה|חלות|לחמני|באגט|עוג|קרואס|טורטי|פריכ/],
['frozen','snow','קפואים',/קפוא|גלידה|אפונה|בורקס/],
['pantry','can','מזווה',/אורז|פסט|קמח|סוכר|מלח|שמן|קפה|תה|דגני|טחינ|חומוס|שימור|רוטב|רסק|תבלי|פתיתים|קוסקוס|עדש|שעועית|דבש|ריבה|ממרח|קטשופ|מיונז|חומץ|אגוז|שקד|קוקוס|קארי|ניוקי|לבבות דקל/],
['meat','meat','בשר ודגים',/עוף|בשר|חזה|שניצל|טחון|דג|סלמון|טונה|נקניק|כבד|פרגי|המבורג/],
['drinks','cup','שתייה',/מים|סודה|מיץ|קולה|ביר[הו]|יין|משקה/],
['other','bag','אחר',/^$/]];
const CAT_ORDER = ['veg','dairy','bread','meat','pantry','frozen','drinks','snacks','clean','other'].map(k => CATS.find(c => c[0] === k));
const catK = g => CATS.some(c => c[0] === g.cat) ? g.cat : 'other';
const guessCat = n => (CATS.find(c => c[3].test(n)) || ['other'])[0];
const gRow = g => { const id = esc(g.id); return `<li class="g${g.got ? ' got' : ''}"><button class="gt" data-act="got" data-id="${id}" data-k="g${id}"  aria-pressed="${!!g.got}" aria-label="${esc(g.name)} בסל"><i>${ic('check')}</i></button>
<button class="gm" data-act="item" data-id="${id}" data-k="i${id}">${esc(g.name)}${g.note ? `<small>${esc(g.note)}</small>` : ''}</button>${g.qty ? `<span class="qty">${esc(g.qty)}</span>` : ''}${memberOf(g.addedBy) ? `<span class="dot" style="${bg([g.addedBy])}" title="הוסיף/ה: ${esc(nameOf([g.addedBy]))}"></span>` : ''}</li>`; };
function paintShop() {
  const open = groc.filter(g => !g.got), got = groc.filter(g => g.got).sort((a, b) => (b.gotAt || '').localeCompare(a.gotAt || ''));
  $('#shop-n').textContent = open.length ? `${open.length === 1 ? 'נשאר פריט אחד' : `נשארו ${open.length} פריטים`}${got.length ? `, ${got.length} כבר בסל` : ''}` : got.length ? 'הכול בסל' : 'הרשימה ריקה';
  const have = new Set(open.map(g => clean(g.name)));
  const usual = Object.entries(gfreq).filter(([n]) => !have.has(n)).sort((a, b) => b[1] - a[1]).slice(0, 14);
  let h = usual.length ? `<div class="sec"><div class="sh"><h2>קונים בדרך כלל</h2></div><div class="usual">${usual.map(([n]) => `<button data-act="usual" data-v="${esc(n)}" >+ ${esc(n)}</button>`).join('')}</div></div>` : '';
  if (open.length) h += `<section class="sec"><div class="sh"><h2>לקנות</h2></div>${CAT_ORDER.map(c => { const l = open.filter(g => catK(g) === c[0]).sort((a, b) => a.createdAt.localeCompare(b.createdAt)); return l.length ? `<h3 class="cat">${ic(c[1])}${c[2]}</h3><ul>${l.map(gRow).join('')}</ul>` : ''; }).join('')}</section>`;
  else h += `<div class="calm sec"><b>${got.length ? 'קניתם הכול' : 'אין מה לקנות'}</b><p>${got.length ? 'אפשר לרוקן את הסל, והפריטים יישמרו ב״קונים בדרך כלל״.' : 'מה שמוסיפים כאן מופיע מיד אצל כל הבית.'}</p></div>`;
  if (got.length) h += `<section class="sec"><div class="sh"><h2>בסל</h2><button class="link" data-act="empty" >ריקון הסל</button></div><ul>${got.map(gRow).join('')}</ul></section>`;
  set('#shop-list', h);
}

/* ---------- score ---------- */
const weekStart = () => shift(today(), -new Date().getDay());
function tally(list) { const by = {}, solo = {}; let both = 0, sum = 0; for (const l of list) { for (const w of l.who) { by[w] = (by[w] || 0) + worthTo(l, w); sum += worthTo(l, w); } if (l.who.length === 1) solo[l.who[0]] = (solo[l.who[0]] || 0) + 1; else both++; } return {by, solo, both, sum, list}; }
function score(p) { const from = p === 'week' ? weekStart() : p === 'month' ? today().slice(0, 8) + '01' : ''; return tally(logs.filter(l => l.date >= from)); }
const choreName = l => chores.find(c => c.id === l.choreId)?.name || l.title;
const canFix = l => adult();
const logRow = l => `<div class="lgr"><button class="lg" data-act="log" data-id="${esc(l.id)}" data-k="l${esc(l.id)}" ${canFix(l) ? '' : 'disabled style="opacity:1"'}>${faces(l.who)}<span>${esc(choreName(l))}<small>${esc(nameOf(l.who))}, ${ago(since(l.date))}${l.bonus > 0 ? `, ועוד ${l.bonus} על עבודת צוות` : waiting(l) ? ', הבועות בדרך' : ''}</small></span></button>${words(l)}</div>`;
function paintScore() {
  paintJar();
  const s = score(period), P = people();
  const by = new Map();
  for (const l of s.list) { const k = l.kind === 'chore' ? l.choreId || l.title : 'one', o = by.get(k) || {n: l.kind === 'chore' ? choreName(l) : 'משימות חד-פעמיות', t: 0, w: {}}; for (const w of l.who) { o.w[w] = (o.w[w] || 0) + 1; o.t++; } by.set(k, o); }
  const list = [...by.values()].sort((x, y) => y.t - x.t).slice(0, 6), rec = sorted(logs).slice(0, 6);
  const wk = many(8, i => { const f = shift(weekStart(), (i - 7) * 7), t = shift(f, 7); return {f, ...tally(logs.filter(l => l.date >= f && l.date < t))}; }), max = Math.max(1, ...wk.map(w => w.sum));
  const per = `<div class="txt" role="group" aria-label="תקופה">${[['week', 'השבוע'], ['month', 'החודש'], ['all', 'מההתחלה']].map(([k, l]) => `<button data-act="per" data-v="${k}" data-k="${k}" aria-pressed="${period === k}">${l}</button>`).join('')}</div>`;
  set('#score-list', `${P.length < 2 ? '' : `<section class="sec"><div class="lh"><h2>כולנו</h2>${per}</div><div class="who n${Math.min(P.length, 5)}">${P.map(m => `<button data-act="ladder" data-id="${esc(m.id)}" data-k="ld${esc(m.id)}">${face(m)}<b>${s.by[m.id] || 0}</b><span>${esc(m.name)}</span><small>${levelName(earned(m.id))}</small></button>`).join('')}</div></section>`}
  ${logs.length ? `<button class="wkb" data-act="recap"><svg viewBox="0 0 106 60" aria-hidden="true"><path d="M53 4L98 30H8z" fill="#e5432a"/><rect x="16" y="30" width="74" height="30" fill="#fff"/><rect x="24" y="38" width="16" height="14" fill="#ffd23f"/><rect x="66" y="38" width="16" height="14" fill="#ffd23f"/><rect x="46" y="38" width="13" height="22" fill="#d9965b"/></svg><span><b>איך היה השבוע?</b>${P.length > 1 ? 'רגע טוב על כל אחד' : 'כל מה שעשית לבית שלך'}</span></button>` : ''}
  ${teamSection()}${friends?.length ? friendsSection() : ''}
  <section class="sec"><h2>שבוע אחרי שבוע</h2><div class="weeks">${wk.map((w, i) => `<div class="wk"><div><em>${w.sum || ''}</em><i style="height:${w.sum / max * 78}%">${P.map(m => w.by[m.id] ? `<b style="flex:${w.by[m.id]};${bg([m.id])}"></b>` : '').join('')}</i></div>${i === 7 ? 'השבוע' : `${parse(w.f).getDate()}.${parse(w.f).getMonth() + 1}`}</div>`).join('')}</div></section>
  ${list.length && P.length > 1 ? `<section class="sec"><h2>מי עושה מה</h2>${list.map(o => `<div class="wd"><b>${esc(o.n)}</b><span>${members.filter(m => o.w[m.id]).sort(bySort).map(m => `<span title="${esc(m.name)}" aria-label="${esc(m.name)} ${o.w[m.id]}">${face(m)}${o.w[m.id]}</span>`).join('')}</span></div>`).join('')}</section>` : ''}
  <section class="sec"><h2>לאחרונה בבית</h2><div id="recent">${rec.map(logRow).join('') || '<p class="note">כשמסמנים מטלה, היא מופיעה כאן.</p>'}</div><div class="links"><button class="link" data-act="history">כל ההיסטוריה</button>${adult() ? '<button class="link" data-act="add-log">להוסיף משהו מהעבר</button>' : ''}</div></section>${friends?.length ? '' : friendsSection()}${allowSection()}`);
}

/* ---------- shell ---------- */
function render() {
  if (ready && home) { applyRooms(home.rooms); rememberRooms(); }
  paintSky();
  for (const b of document.querySelectorAll('.brand')) b.textContent = home?.name || 'הבית שלנו';
  for (const t in TABS) $('#' + t).hidden = t !== tab;
  for (const b of document.querySelectorAll('.bell')) b.hidden = !reminders;
  for (const b of document.querySelectorAll('.inv')) b.hidden = !ready || !adult() || !people().some(m => !m.userId);
  if (tab === 'events' && !events && ready) tab = 'home'; $('nav').style.setProperty('--n', tabs().length); $('.foot').hidden = !ready;
  const n = openCount(), g = groc.filter(x => !x.got).length;
  set('#nav', tabs().map(k => { const l = TABS[k], c = k === 'home' ? n : k === 'shop' ? g : 0; return `<button data-act="tab" data-v="${k}" data-k="${k}" ${tab === k ? 'aria-current="page"' : ''}>${ic({home: 'home', shop: 'cart', events: 'cal', score: 'bub'}[k])}${l}${c ? `<u>${c}</u>` : ''}</button>`; }).join('') + `<button class="plus" data-act="plus" aria-label="הוספה" ${ready ? '' : 'disabled'}>${ic('plus')}</button>`);
  $('#ind').style.transform = `translateX(calc(${-tabs().indexOf(tab)} * (100% + 6px)))`;
  ({home: paintHome, shop: paintShop, events: paintEvents, score: paintScore})[tab]();
  if (draft?.type === 'history' && $('#hist')) paintHist();
}
function notice(m) { $('#notice').textContent = m || ''; $('#notice').hidden = !m; }
async function run(f) {
  if (!ready) return false;
  try { await f(); return true; }
  catch (e) { console.error(e); notice(/color taken/.test(e?.message) ? 'הצבע הזה כבר תפוס. בוחרים צבע אחר.' : e?.code === '42501' ? 'רק מבוגרים בבית יכולים לשנות את זה.' : 'השינוי לא נשמר. בדקו את החיבור ונסו שוב.'); setTimeout(() => notice(''), 8000); return false; }
}
/* reload tables after a change, here or on another device. Late answers never overwrite newer ones */
const turn = {};
async function pull(...ts) {
  if (!home) return; const h = home.id;
  await Promise.all(ts.map(async t => { const n = turn[t] = (turn[t] || 0) + 1, r = await api.load(t, h); if (n === turn[t] && home?.id === h) SET[t](r); }));
  render();
}
const write = async (ts, f) => { await f(); await pull(...ts); };
const DONE = ['chores', 'tasks', 'log'];

/* ---------- writes ---------- */
async function doneIt(c, t, who, date, quick) {
  const id = uid(), x = c || t, pts = c ? c.points : taskPts();
  await write(DONE, () => api.insert('log', {id, homeId: home.id, kind: c ? 'chore' : 'task', choreId: c?.id || null, taskId: t?.id || null, title: x.name || x.title, who, date, points: pts}));
  const l = logs.find(z => z.id === id), team = l && waiting(l) ? '. הבועות בדרך' : l?.bonus > 0 ? `. עבודת צוות! עוד ${ptsW(l.bonus)} לכל ילד` : l?.bonus === null && !adult() ? '. ההורים יחליטו על בונוס' : '';
  toast(x.name || x.title, () => write(DONE, () => api.remove('log', id)), {over: true, other: quick ? () => openPick(x.id) : null, sub: `${ptsW(pts)} ל${who.length > 1 ? 'כל אחד' : nameOf(who)}${team}`});
}
const logBack = l => ({id: l.id, homeId: l.homeId, kind: l.kind, choreId: l.choreId, taskId: l.taskId, title: l.title, who: l.who, date: l.date, points: l.points, createdAt: l.createdAt});
async function removeLog(l) { await write(DONE, () => api.remove('log', l.id)); toast('הרישום נמחק', () => write(DONE, () => api.insert('log', logBack(l)))); }
const G1 = ['groceries'], gBack = g => ({id: g.id, homeId: g.homeId, name: g.name, qty: g.qty, note: g.note, cat: g.cat, got: g.got, gotAt: g.gotAt, addedBy: g.addedBy, createdAt: g.createdAt});
async function addItem(n, q) {
  n = clean(n); q = String(q || '').trim(); if (!n) return;
  const dup = groc.find(g => !g.got && clean(g.name) === n), old = groc.find(g => g.got && clean(g.name) === n);
  if (dup) { if (q) await write(G1, () => api.update('groceries', dup.id, {qty: q})); return toast(`${n} כבר ברשימה`); }
  if (old) return write(G1, () => api.update('groceries', old.id, {got: false, gotAt: null, ...(q ? {qty: q} : {})}));
  await write(G1, () => api.insert('groceries', {homeId: home.id, name: n, qty: q, cat: guessCat(n), addedBy: me()?.id || null}));
}
async function emptyCart() {
  const got = groc.filter(g => g.got), next = {}, old = {}; for (const g of got) { const k = clean(g.name); old[k] = gfreq[k] || 0; next[k] = (next[k] || old[k]) + 1; }
  const all = ['groceries', 'usuals'];
  await write(all, async () => { await api.setUsuals(home.id, next); await api.remove('groceries', got.map(g => g.id)); });
  toast('הסל רוקן', () => write(all, async () => { await api.setUsuals(home.id, old); await api.insert('groceries', got.map(gBack)); }), {scene: 'cart', sub: got.length === 1 ? 'פריט אחד נקנה' : `${got.length} פריטים נקנו`});
}
async function inviteLink(id) {
  if (api.demo) return toast('בגרסת הניסיון אין את מי להזמין');
  const m = memberOf(id), url = `${location.origin}${location.pathname}?join=${await api.invite(id)}`, text = `${m.name}, מחכים לך ב״${home.name}״`;
  open_({type: 'invite', url, text, name: m.name, back: draft});
}

/* ---------- sheets: everything typed lives in `draft` ---------- */
const seg = (k, opts, cls = 'seg') => `<div class="${cls}" role="group">${opts.map(([v, l, x = '']) => `<button data-act="set" data-f="${k}" data-v="${esc(v)}" data-k="${k}${esc(v)}" aria-pressed="${String(draft[k] ?? '') === String(v)}" ${x}>${l}</button>`).join('')}</div>`;
const inp = (k, l, x = '') => `<label class="f"><span>${l}</span><input id="d-${k}" data-f="${k}" value="${esc(draft[k])}" autocomplete="off" ${x}></label>`;
const fld = (l, h) => `<div class="f"><h3>${l}</h3>${h}</div>`;
const whos = (f, all) => `<div class="whos many sel" role="group">${all ? `<button style="background:var(--card)" data-act="toggle" data-f="${f}" data-v="" data-k="${f}all" aria-pressed="${!draft[f].length}">${all}</button>` : ''}${order().map(m => `<button style="${bg([m.id])}" data-act="toggle" data-f="${f}" data-v="${m.id}" data-k="${f}${m.id}" aria-pressed="${draft[f].includes(m.id)}">${esc(m.name)}</button>`).join('')}</div>`;
const forFld = () => people().length > 1 ? fld('של מי זה?', whos('forWho', 'של כולם')) : '';
/* whose chore: everyone's, somebody's, or taking turns in the order people were picked */
const turnFld = () => people().length < 2 ? '' : fld('של מי המטלה?', seg('own', [['all', 'של כולם'], ['some', 'קבועה'], ['turn', 'בתורות']]) + (draft.own === 'all' ? '' : `<div class="whos many sel" style="margin-top:12px" role="group">${order().map(m => { const f = draft.own === 'turn' ? 'rotate' : 'forWho', i = draft[f].indexOf(m.id); return `<button style="${bg([m.id])}" data-act="toggle" data-f="${f}" data-v="${m.id}" data-k="${f}${m.id}" aria-pressed="${i >= 0}">${draft.own === 'turn' && i >= 0 ? `${i + 1}. ` : ''}${esc(m.name)}</button>`; }).join('')}</div>`) + (draft.own === 'turn' ? '<p class="note">בוחרים לפי הסדר. אחרי שמישהו מסיים, התור עובר לבא אחריו.</p>' : ''));
/* when it comes up first, or next */
const startFld = () => { if (weekly(draft.every) && draft.day !== '') return dayStart(); const d = draft, soonDay = [[today(), 'היום'], [shift(today(), 1), 'מחר']], e = Number(d.every); return fld(d.id && d.hasLog ? 'מתי הפעם הבאה?' : 'מתי מתחילים?', seg('start', soonDay) + `<input type="date" id="d-start" data-f="start" data-k="start" aria-label="תאריך אחר" style="margin-top:10px" min="${today()}" value="${esc(d.start)}"><p class="note" id="start-n">${startSay(d.start, e)}</p>`); };
const startSay = (s, e, day = '') => s ? `${s < today() ? 'מחכה מאז ' : ''}${fmt(s)}, ואחר כך ${oftenW({everyDays: e, onDay: day === '' ? null : Number(day)})}.` : 'כבר מחכה ברשימה. אפשר לבחור יום אחר.';
/* one place, or one chore for each area: washing the floor can be the kitchen today and the bedroom tomorrow */
const AREAS = {living: ['סלון', 'living'], kitchen: ['מטבח', 'kitchen'], bed: ['חדר שינה', 'bed'], kids: ['חדר ילדים', 'bed'], bath: ['מקלחת ושירותים', 'bath'], hall: ['מסדרון', 'living'], balcony: ['מרפסת', 'balcony']};
/* a room that is hidden here is not offered; one with a name of its own goes by it */
const areas = () => Object.fromEntries(Object.entries(AREAS).filter(([k]) => !BASE_ROOMS[k] || ROOMS[k]).map(([k, [l, r]]) => [k, [ROOMS[k] && named(k) ? ROOMS[k] : l, ROOMS[r] ? r : roomFor('')]]));
const roomFld = () => fld('איפה בבית?', (draft.split ? `<div class="seg" role="group">${Object.entries(areas()).map(([k, [l]]) => `<button data-act="toggle" data-f="areas" data-v="${k}" data-k="ar${k}" aria-pressed="${draft.areas.includes(k)}">${l}</button>`).join('')}</div><p class="note">${draft.areas.length > 1 ? `ייווצרו ${draft.areas.length} מטלות נפרדות, למשל ״${esc(clean(draft.name) || 'שטיפת רצפה')}, ${areas()[draft.areas[0]][0]}״. לכל אחת סימון ובועות משלה.` : 'בוחרים את כל האזורים. כל אחד הופך למטלה נפרדת.'}</p>` : seg('room', Object.entries(ROOMS))) + `<button class="link" data-act="split" data-k="split">${draft.split ? 'חזרה למקום אחד' : 'לפצל לכמה אזורים'}</button>`);
const LEVEL = [[1, 'קל, 1'], [2, 'בינוני, 2'], [3, 'קשה, 3']], names = () => active(chores).sort((x, y) => x.name.localeCompare(y.name, 'he'));
const kindSeg = () => draft.id ? '' : fld('מה מוסיפים?', `<div class="seg">${[['task', 'חד-פעמית'], ['chore', 'קבועה'], ['log', 'ביצוע מהעבר']].map(([v, l]) => `<button data-act="kind" data-v="${v}" data-k="kind${v}" aria-pressed="${draft.type === v}">${l}</button>`).join('')}</div>`);
const SHEETS = {
  ...FRIEND_SHEETS, ...REMIND_SHEETS, ...ALLOW_SHEETS, ...TOGETHER_SHEETS, ...EVENT_SHEETS, ...FUN_SHEETS, ...ABOUT_SHEETS, ...ROOM_SHEETS, ...PLAN_SHEETS,
  task: () => [draft.id ? 'עריכת משימה' : 'משימה חדשה', kindSeg() + inp('name', 'מה צריך לעשות?', 'maxlength="80" placeholder="למשל: לאסוף חבילה"') + forFld() + (draft.id ? '' : `<p class="note">מופיעה בהיום עד שמישהו מסמן אותה. שווה ${ptsW(taskPts())}.</p>`), 1],
  chore: () => { const l = draft.id ? sorted(logs.filter(x => x.choreId === draft.id)) : []; return [draft.id ? 'עריכת מטלה' : 'מטלה קבועה חדשה', kindSeg() + inp('name', 'שם המטלה', 'maxlength="60" placeholder="למשל: להשקות עציצים"') + (more() ? turnFld() : forFld())
    + fld('כל כמה זמן?', `<div class="step"><button data-act="step" data-v="1" data-k="s+" aria-label="עוד יום">+</button><b>${freq(draft.every)}</b><button data-act="step" data-v="-1" data-k="s-" aria-label="פחות יום">−</button></div>` + seg('every', [[1, 'יום'], [3, '3 ימים'], [7, 'שבוע'], [14, 'שבועיים'], [30, 'חודש']])
      + (Number(draft.every) === 1 && six() ? `<h3 class="f3">כמה פעמים ביום?</h3>${seg('times', [[1, 'פעם אחת'], [2, 'פעמיים'], [3, '3'], [4, '4']])}` : '') + dayFld())
    + startFld()
    + fld('כמה בועות זה שווה?', seg('points', LEVEL)) + roomFld()
    + fld('סמל', seg('icon', Object.keys(EMO).map((e, i) => [e, emo(e), `aria-label="${EMO_HE[i]}"`]), 'icons'))
    + (draft.id ? remindBtns(draft.id) : '') + ''
    + (draft.id ? '<button class="btn q" style="width:100%;margin-top:22px" data-act="scene">להציג את אנימציית הסיום</button>' + fld(l.length ? `נעשתה ${l.length} פעמים` : 'עוד לא תועדה', l.slice(0, 4).map(logRow).join('') + `<div class="two"><button class="btn q" data-act="history" data-id="${esc(draft.id)}">כל ההיסטוריה</button><button class="btn q" data-act="add-log" data-id="${esc(draft.id)}">ביצוע מהעבר</button></div>`) : ''), 1]; },
  log: () => { const c = chores.find(x => x.id === draft.ref); return [draft.id ? 'תיקון רישום' : 'ביצוע מהעבר', (draft.back ? '' : kindSeg())
    + `<label class="f"><span>מה נעשה?</span><select id="d-ref" data-f="ref"><option value="">משהו אחר, חד-פעמי</option>${names().map(x => `<option value="${esc(x.id)}" ${x.id === draft.ref ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>`
    + (c ? '' : inp('name', 'תיאור', 'maxlength="80" placeholder="למשל: ניקוי המרפסת"')) + fld('מי עשה את זה?', whos('who')) + inp('date', 'מתי?', `type="date" max="${today()}"`) + fld('בועות', seg('points', LEVEL.map(([v]) => [v, v]))), 1]; },
  item: () => ['עריכת פריט', inp('name', 'שם', 'maxlength="60"') + inp('qty', 'כמות', 'maxlength="12" placeholder="למשל: 2, שישייה"') + inp('note', 'הערה', 'maxlength="80" placeholder="למשל: מותג מסוים"') + fld('קטגוריה', seg('cat', CAT_ORDER.map(c => [c[0], ic(c[1]) + c[2]]))), 1],
  member: () => { const m = memberOf(draft.id), pend = m && !m.userId && m.kind !== 'pet' && adult(); return [draft.id ? esc(m.name) : 'דייר חדש בבית', (!adult() || draft.kind === 'pet' && draft.id ? '' : more() ? fld(draft.id ? 'התפקיד בבית' : 'מי מצטרף?', seg('role', [['parent', 'הורה'], ['adult', 'מבוגר/ת'], ...(draft.id && (draft.id === me()?.id || m?.userId === home.createdBy && home.createdBy) ? [] : [['child', 'ילד/ה']]), ...(draft.id ? [] : [['pet', 'חיית מחמד']])])) : draft.id ? '' : fld('מי מצטרף?', seg('kind', Object.entries(KIND)))) + inp('name', 'שם', 'maxlength="20"') + lookEditor(draft, 'data-dl')
    + (pend ? (api.demo ? '' : `<button class="btn q" style="width:100%;margin-top:22px" data-act="invite" data-id="${esc(m.id)}">קישור הזמנה ל${esc(m.name)}</button>`) + `<p class="note">${m.kind === 'child' ? 'אפשר גם בלי חשבון: מבוגר מסמן בשביל הילדים. עם חשבון, הם מסמנים לבד אבל לא משנים מטלות.' : 'עדיין בלי חשבון. אפשר לסמן מטלות בשם הדייר גם כך.'}</p>` : ''), 1]; },
  invite: () => [draft.friend ? 'קישור לבית חבר' : 'הזמנה הביתה', `<p class="note">${draft.friend ? 'הקישור טוב לבית אחד ולשבועיים. הוא מחבר בין הבתים, ולא נותן להיכנס לבית שלכם.' : `הקישור אישי ל${esc(draft.name)}, טוב לפעם אחת ולשבועיים. כל מי שיש לו את הקישור יכול להיכנס, אז שולחים רק לאדם הנכון.`}</p><label class="f"><span>הקישור</span><input readonly dir="ltr" value="${esc(draft.url)}"></label>${canShare() ? '<button class="btn" style="width:100%;margin-top:16px" data-act="share">שליחה</button>' : ''}<div class="two"><button class="btn ${canShare() ? 'q' : ''}" data-act="copy">העתקה</button><a class="btn q" style="text-decoration:none;display:grid;place-items:center" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(draft.text + '\n' + draft.url)}">וואטסאפ</a></div>`],
  settings: () => [ 'הגדרות', (adult() ? inp('title', 'שם הבית', 'maxlength="30"') : '') + prefFld() + fld('הדיירים', living().map(m => { const can = adult() || m.id === me()?.id; return `<button class="mem" data-act="member" data-id="${m.id}" data-k="mm${m.id}" ${can ? '' : 'disabled style="opacity:1"'}>${portrait(m)}<span>${esc(m.name)}${m.id === me()?.id ? ' (זה אני)' : ''}<small>${m.kind === 'pet' ? PETS[lookOf(m).pet] : roleOf(m) + (m.userId ? '' : ', בלי חשבון')}</small></span>${can ? ic('gear') : ''}</button>`; }).join('') + (adult() ? '<button class="btn q" style="width:100%" data-act="member">+ דייר חדש או חיית מחמד</button>' : ''))
    + (adult() ? fld('כמה שווה משימה חד-פעמית?', seg('tp', [[1, 'בועה'], [2, '2 בועות'], [3, '3 בועות']])) : '')
    + (adult() && people().some(m => !m.userId) ? `<button class="btn" style="width:100%;margin-top:18px" data-act="invites">להזמין את הבית</button>` : '')
    + fld('עוד', (canArrange() ? `<button class="menu" data-act="rooms">${ic('home')}לסדר את הבית</button>` : '') + (adult() ? `<button class="menu" data-act="starters">${ic('broom')}מטלות נפוצות להוספה</button>` : '') + `<button class="menu" data-act="tour">${ic('bulb')}איך זה עובד?</button>` + mailMenu() + sockMenu() + (reminders ? `<button class="menu" data-act="reminders">${ic('bell')}תזכורות</button>` : '') + (adult() && home.teamMode && kids().length ? `<button class="menu" data-act="team">${ic('star')}<span>בונוס עבודת צוות לילדים</span></button>` : '') + (more() && adult() && kids().length ? `<button class="menu" data-act="words">${ic('heart')}מילה טובה לילדים</button>` : '') + (more() ? `<button class="menu" data-act="prize">${ic('gift')}${people().length > 1 ? 'הפרס המשותף' : 'הפרס שלי'}</button>` : '') + (canAllow() ? `<button class="menu" data-act="allowance">${ic('gift')}<span>דמי כיס ${SOON}</span></button>` : '') + homes.filter(h => h.id !== home.id).map(h => `<button class="menu" data-act="switch" data-v="${h.id}">${ic('home')}לעבור אל ${esc(h.name)}</button>`).join('') + `<button class="menu" data-act="newhome">${ic('plus')}לפתוח עוד בית</button>${api.demo ? '' : `<button class="menu" data-act="password">${ic('lock')}החלפת סיסמה</button>`}<button class="menu" data-act="signout">${ic('out')}${api.demo ? 'יציאה ומחיקת גרסת הניסיון' : 'יציאה מהחשבון'}</button>`) + sign(), 1],
  password: () => ['החלפת סיסמה', `<p class="note">נכנסים עם <bdi>${esc(draft.email)}</bdi></p>` + inp('pw', 'סיסמה חדשה, לפחות 8 תווים', 'dir="ltr" autocomplete="new-password" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="72"') + '<p class="note">הסיסמה מוצגת כדי שאפשר יהיה לבדוק אותה. היא תעבוד בכל המכשירים.</p>', 1],
  history: () => ['כל ההיסטוריה', (people().length > 1 ? fld('מי', seg('fw', [['', 'כולם'], ...order().map(m => [m.id, esc(m.name)])])) : '') + `<label class="f"><span>מטלה</span><select id="d-fr" data-f="fr"><option value="">כל המטלות</option>${names().map(x => `<option value="${esc(x.id)}" ${x.id === draft.fr ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}<option value="one" ${draft.fr === 'one' ? 'selected' : ''}>חד-פעמיות</option></select></label><div id="hist"></div>`]
};
const MORE_SAVE = {...FRIEND_SAVE, ...REMIND_SAVE, ...ALLOW_SAVE, ...TOGETHER_SAVE, ...EVENT_SAVE, ...ABOUT_SAVE, ...ROOM_SAVE, ...PLAN_SAVE};
function paintHist() {
  const l = sorted(logs).filter(x => (!draft.fw || x.who.includes(draft.fw)) && (!draft.fr || (draft.fr === 'one' ? x.kind !== 'chore' : x.choreId === draft.fr))), t = tally(l);
  let day = '', h = `<p class="note">${l.length} רישומים, ${people().map(m => `${esc(m.name)} ${ptsW(t.by[m.id] || 0)}`).join(', ')}</p>`;
  for (const x of l.slice(0, draft.max)) { if (x.date !== day) { day = x.date; h += `<div class="day">${fmt(day)}</div>`; } h += logRow(x); }
  if (l.length > draft.max) h += `<button class="btn q" style="width:100%;margin-top:14px" data-act="more">להציג עוד</button>`;
  cache.delete('#hist'); set('#hist', h);
}
function paintSheet() {
  const d = $('#dlg');
  if (!draft) { if (d.open) d.close(); return; }
  const top0 = d.querySelector('.db')?.scrollTop || 0, [title, body, save] = SHEETS[draft.type](), key = draft.type + (draft.id || ''), same = d.dataset.t === key;
  d.dataset.t = key;
  const own = draft.type === 'member' && memberOf(draft.id)?.userId, del = draft.id && ['chore', 'task', 'log', 'item', 'member', 'remind', 'event'].includes(draft.type) && !(draft.type === 'member' && (!adult() || draft.id === me()?.id));
  const a = document.activeElement, k = d.contains(a) && a.dataset.k;
  d.setAttribute('aria-label', title.replace(/<[^>]*>/g, ' ').trim());
  d.innerHTML = `<div class="dh"><h2>${title}</h2><button class="ib" data-act="close" aria-label="סגירה">${ic('x')}</button></div><div class="db">${body}${draft.err ? `<p class="err" role="alert">${esc(draft.err)}</p>` : ''}</div>${save ? `<div class="df"><button class="btn" data-act="save">${MORE_SAVE[draft.type] ? MORE_SAVE[draft.type] : draft.id || ['settings', 'password'].includes(draft.type) ? 'שמירה' : 'הוספה'}</button>${del ? `<button class="btn del${draft.sure ? ' sure' : ''}" data-act="del">${draft.sure ? own ? 'בטוח? הגישה תיפסק' : 'בטוח? להסיר' : draft.type === 'member' ? 'הסרה' : 'מחיקה'}</button>` : ''}</div>` : ''}`;
  if (draft.type === 'history') paintHist();
  if (!d.open) {
    d.showModal();
    if (tap && !calmMotion()) { const q = d.getBoundingClientRect(), o = `${tap[0] - q.left}px ${tap[1] - q.top}px`; d.animate([{transformOrigin: o, transform: 'scale(.35)', opacity: 0}, {transformOrigin: o, transform: 'scale(1)', opacity: 1}], {duration: 380, easing: 'cubic-bezier(.2,.9,.25,1.04)'}); }
  }
  d.querySelector('.db').scrollTop = same ? top0 : 0;
  if (k) d.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({preventScroll: true});
  else if (!draft.id && !same && ['task', 'chore'].includes(draft.type)) $('#d-name').focus();
}
const open_ = d => { draft = d; paintSheet(); };
function close_() { draft = draft?.back || null; paintSheet(); }
const startOf = c => { const next = c.lastDone ? choreDue(c) : '', day = c.onDay ?? '', hasLog = logs.some(l => l.choreId === c.id); return {start: next, start0: next, day, day0: day, every0: c.everyDays, planned: !!c.baseDone && c.baseDone === c.lastDone, hasLog, times: c.times || 1, areas: []}; };
const newLog = (id, back) => ({type: 'log', ref: id || '', name: '', who: [me()?.id || people()[0]?.id], date: today(), points: chores.find(x => x.id === id)?.points || 1, back});

async function save() {
  if (draft.type === 'contact') return saveMessage(draft); if (draft.type === 'rooms') return saveRooms(draft); if (PLAN_SAVE[draft.type]) return savePlan(draft); if (draft.type === 'event') return saveEvent(draft);
  const d = draft, bad = m => { d.err = m; paintSheet(); }, nm = clean(d.name), H = home.id;
  if (d.type === 'settings') {
    if (!adult() || await run(() => write(['homes'], () => api.update('homes', H, {name: clean(d.title) || 'הבית שלנו', taskPoints: Number(d.tp)})))) { close_(); toast('נשמר'); }
    return;
  }
  if (FRIEND_SAVE[d.type]) return saveFriend(d); if (REMIND_SAVE[d.type]) return saveRemind(d); if (d.type === 'allowance') return saveAllowance(Number(d.agorot)); if (TOGETHER_SAVE[d.type]) return saveTogether(d);
  if (d.type === 'password') {
    if ((d.pw || '').length < 8) return bad('צריך לפחות 8 תווים.');
    if (HEB.test(d.pw)) return bad('בסיסמה יש אותיות בעברית. כדאי לעבור למקלדת באנגלית.');
    try { await api.setPassword(d.pw); close_(); toast('הסיסמה הוחלפה'); }
    catch (e) { bad({same_password: 'זאת כבר הסיסמה הנוכחית.', weak_password: 'הסיסמה קלה מדי לניחוש. נסו אחת אחרת.', reauthentication_needed: 'צריך לצאת מהחשבון, להיכנס שוב ואז להחליף.'}[e?.code] || 'לא הצלחנו להחליף את הסיסמה. נסו שוב.'); }
    return;
  }
  const c = d.type === 'log' && chores.find(x => x.id === d.ref);
  if (!c && !nm) return bad('חסר שם.');
  if (d.type === 'chore' && more() && d.own === 'turn' && d.rotate.length < 2) return bad('לתורות צריך לפחות שניים.');
  if (d.type === 'chore' && d.split && d.areas.length < 2) return bad('לפיצול בוחרים לפחות שני אזורים.');
  const lastLog = d.type === 'chore' && d.id && sorted(logs).find(l => l.choreId === d.id)?.date, onDay = d.type === 'chore' && weekly(d.every) && d.day !== '' ? Number(d.day) : null, first = lastLog && dueOf(lastLog, d.every, onDay), moved = d.type === 'chore' && (!d.id || String(d.day) !== String(d.day0) || d.start !== d.start0 || (d.planned && Number(d.every) !== d.every0));
  if (moved && d.id && d.start && first && d.start < first) return bad(`המטלה נעשתה ${ago(since(lastLog))}, אז הפעם הבאה היא ${fmt(first)} או אחר כך. אפשר להקדים אם משנים כל כמה זמן.`);
  if (d.type === 'log' && (!d.date || d.date > today())) return bad('צריך תאריך שכבר היה.');
  if (d.type === 'log' && !d.who.length) return bad('בוחרים מי עשה את זה.');
  const ok = await run(async () => {
    if (d.type === 'task') await write(['tasks'], () => d.id ? api.update('tasks', d.id, {title: nm, forWho: d.forWho}) : api.insert('tasks', {homeId: H, title: nm, date: today(), forWho: d.forWho}));
    if (d.type === 'item') await write(G1, () => api.update('groceries', d.id, {name: nm, qty: d.qty.trim(), note: d.note.trim(), cat: d.cat}));
    if (d.type === 'member') { const x = {name: nm, color: d.color, look: d.look, ...(more() && adult() && d.kind !== 'pet' ? {parent: d.role === 'parent', ...(d.id && memberOf(d.id).kind !== d.kind ? {kind: d.kind} : {})} : {})}; await write(['members'], () => d.id ? api.update('members', d.id, x) : api.insert('members', {...x, homeId: H, kind: d.kind, sort: members.length})); }
    if (d.type === 'chore') {
      const x = {name: nm, icon: d.icon || guessIcon(nm), everyDays: Number(d.every), ...(six() ? {times: Number(d.every) === 1 ? Number(d.times) || 1 : 1} : {}), ...(nine() ? {onDay} : {}), points: Number(d.points), room: d.room || roomFor(nm), forWho: more() && d.own !== 'some' ? [] : d.forWho, ...(more() ? {rotate: d.own === 'turn' ? d.rotate : []} : {})};
      if (moved && d.start) x.baseDone = onDay != null && first === d.start ? null : shift(d.start, -x.everyDays);
      const parts = d.split ? d.areas.map(k => ({...x, name: `${nm.slice(0, 40)}, ${areas()[k][0]}`, room: areas()[k][1]})) : [x];
      await write(['chores'], async () => { const rest = d.id ? parts.slice(1) : parts; if (d.id) await api.update('chores', d.id, parts[0]); if (rest.length) await api.insert('chores', rest.map(p => ({...p, homeId: H, ...(d.split && d.id && !p.baseDone && first ? {baseDone: lastLog} : {})}))); });
    }
    if (d.type === 'log') {
      const o = logs.find(x => x.id === d.id), task = o?.kind === 'task';
      const x = {kind: c ? 'chore' : task ? 'task' : 'manual', choreId: c ? c.id : null, taskId: !c && task ? o.taskId : null, title: c ? c.name : nm, who: d.who, date: d.date, points: Number(d.points)};
      await write(DONE, () => o ? api.update('log', o.id, x) : api.insert('log', {...x, homeId: H}));
    }
  });
  if (ok) { close_(); toast(d.id ? 'נשמר' : d.type === 'log' ? 'הביצוע נרשם' : `נוסף: ${nm}`); }
}
async function del() {
  const d = draft; if (d.type === 'remind') return ACT['drop-reminder']();
  if (['chore', 'member', 'event'].includes(d.type) && !d.sure) { d.sure = true; return paintSheet(); }
  if (await run(async () => {
    if (d.type === 'log') return removeLog(logs.find(l => l.id === d.id));
    if (d.type === 'item') { const g = groc.find(x => x.id === d.id); await write(G1, () => api.remove('groceries', g.id)); return toast(`${g.name} ירד מהרשימה`, () => write(G1, () => api.insert('groceries', gBack(g)))); }
    const t = d.type + 's', x = {chores, tasks, members, events}[t].find(y => y.id === d.id);
    await write([t], () => api.update(t, d.id, {archivedAt: new Date().toISOString()}));
    toast(d.type === 'member' ? `${x.name} כבר לא בבית` : x.name || x.title, x.userId ? null : () => write([t], () => api.update(t, d.id, {archivedAt: null})), d.type === 'member' ? {} : {scene: 'trash', sub: 'ירד מהרשימה'});
  })) close_();
}

/* ---------- events ---------- */
const grown = f => (...a) => adult() ? f(...a) : toast('מבוגר בבית יכול לשנות את זה');
const ACT = {
  ...FRIEND_ACT, ...REMIND_ACT, ...ALLOW_ACT, ...TOGETHER_ACT, ...EVENT_ACT, ...FUN_ACT, ...ABOUT_ACT, ...ROOM_ACT, ...PLAN_ACT,
  tab: v => { const ks = tabs(), dir = Math.sign(ks.indexOf(tab) - ks.indexOf(v)); if (dir) setTimeout(() => calmMotion() || $('#' + v).animate([{opacity: 0, transform: `translateX(${dir * 46}px) scale(.985)`}, {opacity: 1, transform: 'none'}], {duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)'})); tab = v; pick = null; LS.set('chores.tab', v); render(); scrollTo(0, 0); if (v === 'score' && ready) loadFriends(); },
  room: v => { room = room === v ? null : v; pick = null; render(); if (room && innerWidth < 900) $('#list').scrollIntoView({behavior: calmMotion() ? 'auto' : 'smooth', block: 'center'}); },
  mine: v => { onlyMine = v || ''; LS.set('habayit.view.' + home.id, v || 'all'); pick = null; render(); }, poke: (v, id) => folk.poke(id), kennel: (v, id) => folk.callHome(id),
  pick: (v, id) => { pick = pick?.id === id ? null : {id, when: '0', date: today(), who: []}; render(); },
  multi: () => { pick.multi = true; pick.who = [me()?.id].filter(Boolean); render(); }, mark: v => { if (!adult() && v === me()?.id) return; pick.who = pick.who.includes(v) ? pick.who.filter(x => x !== v) : [...pick.who, v]; render(); },
  when: v => { pick.when = v; pick.date = v === '1' ? shift(today(), -1) : today(); render(); },
  did: async (v, id, n) => { const who = v.split(',').filter(Boolean), p = pick, c = chores.find(x => x.id === p.id), t = tasks.find(x => x.id === p.id); if (!who.length || !p.date || p.date > today()) return; const was = openCount(), before = who.map(earned), row = n.closest('.row'), at0 = n.getBoundingClientRect();
    const ms = play(c ? sceneOf(c) : 'bubbles', row); fly(at0, who, worth(p.id), ms); pick = null;
    if (!await run(() => doneIt(c, t, who, p.date, p.quick))) return render();
    if (lite()) return; funAfter(who, before, ms);
    setTimeout(() => folk.cheer(who, c && roomOf(c)), Math.max(0, ms - 500)); setTimeout(() => { if (was && !openCount() && !t?.eventId) celebrate(); }, ms + 500); },
  'undo-chore': (v, id) => run(async () => { const l = sorted(logs).find(x => x.choreId === id && x.date === today()); if (l) await removeLog(l); else ACT.chore(v, id); }),
  'undo-task': (v, id) => run(async () => { const l = sorted(logs).find(x => x.taskId === id); if (l) await removeLog(l); }),
  chore: grown((v, id) => { const c = chores.find(x => x.id === id); open_({type: 'chore', id, name: c.name, icon: c.icon || guessIcon(c.name), every: c.everyDays, points: c.points, room: roomOf(c), forWho: c.rotate?.length ? [] : c.forWho.slice(), rotate: (c.rotate || []).slice(), own: c.rotate?.length ? 'turn' : c.forWho.length ? 'some' : 'all', ...startOf(c)}); }),
  task: grown((v, id) => { const t = tasks.find(x => x.id === id); open_({type: 'task', id, name: t.title, forWho: t.forWho.slice()}); }),
  item: (v, id) => { const g = groc.find(x => x.id === id); open_({type: 'item', id, name: g.name, qty: g.qty, note: g.note, cat: catK(g)}); },
  log: grown((v, id) => { const l = logs.find(x => x.id === id); open_({type: 'log', id, ref: active(chores).some(c => c.id === l.choreId) ? l.choreId : '', name: l.title, who: l.who.slice(), date: l.date, points: l.points, back: draft}); }),
  member: (v, id) => { const m = memberOf(id), x = m || newMember('adult', living().length, living()); open_({type: 'member', id, kind: x.kind, role: x.kind === 'adult' && (m ? m.parent : kids().length) ? 'parent' : x.kind, name: x.name, color: x.color, look: x.look, back: draft}); },
  invite: (v, id) => run(() => inviteLink(id)),
  copy: async () => { try { await navigator.clipboard.writeText(draft.url); close_(); toast('הקישור הועתק'); } catch { $('#dlg input[readonly]').select(); } },
  'add-log': (v, id) => open_(newLog(id, draft)), history: (v, id) => open_({type: 'history', fw: '', fr: id || '', max: 60, back: draft}), more: () => { draft.max += 60; paintHist(); },
  plus: () => tab === 'shop' ? $('#g-name').focus() : tab === 'events' ? ACT['new-event']('birthday') : ACT.kind('task'),
  kind: grown(v => { const name = draft?.name || '', forWho = draft?.forWho || []; open_(v === 'log' ? {...newLog('', null), name} : v === 'chore' ? {type: 'chore', name, forWho, rotate: [], own: forWho.length ? 'some' : 'all', every: 7, points: 1, room: name ? roomFor(name) : '', icon: name ? guessIcon(name) : '', times: 1, day: '', start: today(), areas: []} : {type: 'task', name, forWho}); }),
  scene: () => { const d = draft, row = document.querySelector(`#list [data-act=chore][data-id="${CSS.escape(d.id)}"]`)?.closest('.row'); draft = null; paintSheet(); setTimeout(() => play(sceneOf(d), row), 220); },
  toggle: (v, id, n) => { const f = n.dataset.f; draft[f] = !v ? [] : draft[f].includes(v) ? draft[f].filter(x => x !== v) : [...draft[f], v]; paintSheet(); },
  split: () => { draft.split = !draft.split; if (draft.split && !draft.areas.length) draft.areas = [areas()[draft.room] ? draft.room : Object.keys(areas())[0]]; paintSheet(); },
  step: v => { draft.every = Math.min(365, Math.max(1, Number(draft.every) + Number(v))); if (draft.day !== '') draft.start = naturalStart(draft); paintSheet(); },
  settings: () => { if (ready) open_({type: 'settings', title: home.name, tp: taskPts()}); },
  switch: v => { LS.set('habayit.home', v); location.reload(); }, newhome: () => { draft = null; paintSheet(); gate.show({view: 'quick', members: null, kind: '', title: '', made: null, picks: null}); },
  leavedemo: () => leaveDemo(),
  password: async () => { const u = await api.user(); open_({type: 'password', email: u?.email || '', pw: '', back: draft}); },
  signout: async () => { await pushOff(); try { await api.signOut(); } catch {} LS.set('habayit.mode', null); LS.set('habayit.home', null); location.href = location.pathname; },
  got: (v, id) => run(() => { const g = groc.find(x => x.id === id); return write(G1, () => api.update('groceries', id, g.got ? {got: false, gotAt: null} : {got: true, gotAt: new Date().toISOString()})); }),
  usual: v => run(() => addItem(v)), empty: () => run(emptyCart), per: v => { period = v; render(); }, close: close_, save, del
};
let busy = false;
addEventListener('pointerdown', e => { tap = [e.clientX, e.clientY]; }, true);
document.addEventListener('click', async e => {
  if (e.target === $('#dlg')) return close_();
  const n = e.target.closest('[data-act]'); if (!n || n.disabled) return;
  const {act, v, id, f} = n.dataset;
  if (act === 'set') { draft[f] = ['every', 'points', 'times'].includes(f) ? Number(v) : v; if (f === 'room' || f === 'icon') draft['_' + f] = 1; if (f === 'day' || f === 'every' && draft.day != null && draft.day !== '') draft.start = naturalStart(draft); if (f === 'ek') draft.prep = EVENT_KINDS[v][2].map((_, i) => String(i)); if (f === 'role') { const k = v === 'parent' ? 'adult' : v; if (!draft.id && k !== draft.kind) Object.assign(draft, {look: newMember(k, living().length).look, color: newMember(k, living().length, k === 'pet' ? [] : people()).color}); draft.kind = k; } if (f === 'kind') Object.assign(draft, {look: newMember(v, living().length).look, color: newMember(v, living().length, v === 'pet' ? [] : people()).color}); return paintSheet(); }
  if (['save', 'del', 'did', 'tick', 'empty', 'undo-chore', 'undo-task', 'usual', 'got', 'invite', 'cheer', 'unfriend', 'daily', 'seen', 'bonus', 'drop-reminder', 'no-allowance', 'kudos', 'start-prize', 'drop-prize', 'open-prize'].includes(act)) { if (busy) return; busy = true; try { await ACT[act](v, id, n); } finally { busy = false; } }
  else ACT[act](v, id, n);
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('g[data-act]')) { e.preventDefault(); ACT[e.target.dataset.act](e.target.dataset.v, e.target.dataset.id); }
  if (e.key === 'Enter' && e.target.matches?.('#dlg input') && !busy) { e.preventDefault(); $('#dlg [data-act=save]')?.click(); }
});
document.addEventListener('input', e => {
  const f = e.target.dataset.f;
  if (e.target.id === 'pick-date') { pick.date = e.target.value; return; }
  if (!f || !draft) return;
  draft[f] = e.target.value;
  if (f === 'start') { $('#start-n').textContent = startSay(draft.start, Number(draft.every)); for (const b of document.querySelectorAll('#dlg button[data-f=start]')) b.setAttribute('aria-pressed', b.dataset.v === draft.start); }
  if (f === 'fr') paintHist();
  if (f === 'ref') { const c = chores.find(x => x.id === draft.ref); if (c) draft.points = c.points; paintSheet(); }
  if (f === 'name' && draft.type === 'chore' && !draft.id) {
    if (!draft._room) draft.room = roomFor(draft.name); if (!draft._icon) draft.icon = guessIcon(draft.name);
    for (const b of document.querySelectorAll('#dlg [data-f=room],#dlg [data-f=icon]')) b.setAttribute('aria-pressed', draft[b.dataset.f] === b.dataset.v);
  }
});
/* one Esc closes one layer: the studio first, then the sheet under it */
$('#dlg').addEventListener('cancel', e => { e.preventDefault(); if (Date.now() - (studio.shut || 0) > 150) close_(); });
$('#g-form').addEventListener('submit', async e => { e.preventDefault(); const n = $('#g-name'), q = $('#g-qty'), a = n.value, b = q.value; if (!clean(a) || !ready) return; n.value = q.value = ''; n.focus(); if (!await run(() => addItem(a, b)) && !n.value) { n.value = a; q.value = b; } });

/* ---------- start ---------- */
for (const b of document.querySelectorAll('.ib')) b.innerHTML = ic(b.classList.contains('bell') ? 'bell' : b.classList.contains('inv') ? 'invite' : 'gear');
$('#g-form .btn').innerHTML = ic('plus');

let dayWas = today();
setInterval(() => { if (ready && today() !== dayWas) { dayWas = today(); render(); } else { paintSky(); folk.dim(); } }, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && ready) { pull(...TABLES).catch(() => {}); loadFriends(); loadReminders(); loadTogether(); loadInbox(); } });

async function boot() {
  user = await api.user();
  const code = inviteCode();
  if (code) { const invite = await api.peek(code).catch(() => null); if (!invite) return gateNow({view: 'gone'}); return gateNow(user ? {view: 'join', invite, wait: false} : {view: 'auth', up: true, invite}); }
  if (!user) { const friend = friendCode() && await api.peekFriend(friendCode()).catch(() => null); return gateNow({view: 'auth', wait: false, friend, ...(friend ? {up: true} : {})}); }
  homes = await api.homes();
  if (!homes.length) return gateNow({view: 'quick', wait: false, kind: '', members: null});
  home = homes.find(h => h.id === LS.get('habayit.home')) || homes[0];
  ready = false; await pull(...TABLES); ready = true; firstView(); if (g) gate.hide(); render(); loadFriends().then(afterOpening).then(askFriend); loadReminders().then(() => reminders && checkPush()).catch(() => {}); loadAllowance(); loadInbox(); loadTogether().then(afterOpening).then(autoRecap);
  unwatch?.(); let late = new Set(), t = 0, first = true;
  unwatch = api.watch(home.id, tbl => { late.add(tbl); clearTimeout(t); t = setTimeout(() => { const l = [...late]; late = new Set(); if (l.includes('friends')) loadFriends(); if (l.includes('kudos') || l.includes('prizes')) loadTogether(); if (l.includes('reminders') || l.includes('notes')) loadReminders(); pull(...l.filter(x => SET[x])).catch(() => {}); }, 120); }, on => { if (on && !first) pull(...TABLES).catch(() => {}); if (on) first = false; });
}
const gateNow = x => { gated = true; gate.show(x); };
(async () => {
  tab = TABS[LS.get('chores.tab')] ? LS.get('chores.tab') : 'home';
  applyRooms(storedRooms()); render(); opening(lite());
  const cfg = window.HABAYIT || {}, demo = LS.get('habayit.mode') === 'demo' && !inviteCode() && !friendCode();
  if (!demo && !cfg.url) return gateNow({view: 'setup'});
  api = demo ? demoApi() : supabaseApi(cfg);
  if (new URLSearchParams(location.search).has('how')) afterOpening().then(tour);
  try { await boot(); } catch (e) { console.error(e); $('#splash')?.remove(); notice('לא הצלחנו להגיע לנתונים. בדקו את החיבור ורעננו את הדף.'); }
})();
