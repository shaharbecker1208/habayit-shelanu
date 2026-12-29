/* ---------- a day of its own for weekly chores, whose chores are shown and for how long, the plain list, marking in one tap, and the first days in a new home ---------- */
const DAY_NAMES = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'], dayW = d => d === 6 ? 'שבת' : `יום ${DAY_NAMES[d]}`;
const weekly = n => Number(n) % 7 === 0, dow = k => parse(k).getDay();
/* the same sum as next_due in supabase/9-weekday.sql */
const dueOf = (last, every, day) => { every = Math.max(1, Number(every) || 1); if (day == null || day === '' || !weekly(every)) return shift(last, every); const t = shift(last, every + 3); return shift(t, -((dow(t) - Number(day) + 7) % 7)); };
const nextOn = day => shift(today(), (Number(day) - dow(today()) + 7) % 7);
const choreDue = c => c.lastDone ? dueOf(c.lastDone, c.everyDays, c.onDay) : today();
/* in the sheet: picking a day moves the next time to it */
const naturalStart = d => { const day = weekly(d.every) ? d.day : '', last = d.id && sorted(logs).find(l => l.choreId === d.id)?.date; return last ? dueOf(last, d.every, day) : day !== '' ? nextOn(day) : d.start; };
/* the day needs part 9 of the database; until it has run, the question is not shown */
const nine = () => !!api.demo || chores.some(c => c.onDay !== undefined);
const dayFld = () => nine() && weekly(draft.every) ? `<h3 class="f3">באיזה יום?</h3>${seg('day', [['', 'לא משנה'], ...DAY_NAMES.map((n, i) => [i, n])])}` : '';
const dayStart = () => { const d = draft, n = naturalStart(d), k = Number(d.every) / 7; return fld('הפעם הבאה', (k > 1 ? seg('start', many(Math.min(4, k), i => shift(n, i * 7)).map(x => [x, `${parse(x).getDate()}.${parse(x).getMonth() + 1}`])) : '') + `<p class="note" id="start-n">${startSay(d)}</p>`); };

/* ---------- this device's own way of working ---------- */
const lite = () => LS.get('habayit.lite') === '1', asks = () => LS.get('habayit.ask') === '1';
const paintMode = () => document.documentElement.classList.toggle('lite', lite());
paintMode();
const prefRow = (k, on, l) => `<div class="vw pf" role="group">${l.map(([v, t]) => `<button data-act="pref" data-f="${k}" data-v="${v}" data-k="pf${k}${v}" aria-pressed="${(v === '1') === on}">${t}</button>`).join('')}</div>`;
const prefFld = () => fld('איך נוח לך?', `${prefRow('lite', lite(), [['', 'בית עם ציורים'], ['1', 'רשימה פשוטה']])}<p class="note">${lite() ? 'רק הרשימה, בלי ציורים ובלי אנימציות.' : 'הבית, החדרים והחגיגות.'}</p>${people().length > 1 ? `${prefRow('ask', asks(), [['', 'סימון בלחיצה אחת'], ['1', 'לשאול מי עשה']])}<p class="note">${asks() ? 'אחרי כל לחיצה בוחרים מי עשה.' : 'המטלה נרשמת על מי שהיא שלו, או עליך. אפשר לשנות מיד אחרי.'}</p>` : ''}<p class="note">הבחירה נשמרת רק במכשיר הזה.</p>`);

/* ---------- whose, and for how long ---------- */
let span = 'day';
const dueFor = id => [...active(chores).filter(c => stat(c).due), ...active(tasks).filter(t => !t.eventId && !t.done && t.date <= today())].filter(x => x.forWho.includes(id)).length;
/* one button with a funnel holds both questions; the title says what is shown now */
const filtered = () => span === 'week' || !!onlyMine;
const viewW = () => (span === 'week' ? 'השבוע' : 'היום') + (!onlyMine ? '' : onlyMine === me()?.id ? ' שלי' : ` של ${esc(memberOf(onlyMine)?.name || '')}`);
const filterBtn = () => `<button class="flb${filtered() ? ' on' : ''}" data-act="filter" data-k="filter" aria-label="סינון: ${viewW()}">${ic('funnel')}</button>`;
const addBtn = () => adult() ? `<button class="flb" data-act="kind" data-v="task" data-k="addnew" aria-label="מטלה חדשה">${ic('plus')}</button>` : '';
/* what is far off waits in one closed card */
let laterOn = false, doneOn = false;
/* and so does what is already done today */
const doneBox = l => l.length ? `<section class="ltr dnb${doneOn ? ' on' : ''}"><button data-act="donebox" data-k="donebox" aria-expanded="${doneOn}"><span class="ltp" aria-hidden="true"><i>${ic('check')}</i></span><span class="ltt"><b>נעשה היום</b><small>${l.length === 1 ? 'מטלה אחת' : `${l.length} מטלות`}</small></span>${ic('down')}</button>${doneOn ? `<ul class="did">${l.join('')}</ul>` : ''}</section>` : '';
const laterBox = l => { if (!l.length) return ''; const n = l.length;
  return `<section class="ltr${laterOn ? ' on' : ''}"><button data-act="later" data-k="later" aria-expanded="${laterOn}"><span class="ltp" aria-hidden="true">${l.slice(0, 3).map(r => `<i class="w-${roomOf(r.c)}">${emo(r.c.icon || guessIcon(r.c.name))}</i>`).join('')}</span><span class="ltt"><b>בהמשך</b><small>${n === 1 ? 'מטלה אחת' : `${n} מטלות`}, ${n === 1 ? '' : 'הראשונה '}${l[0].s.label}</small></span>${ic('down')}</button>${laterOn ? `<ul class="nx">${l.map(r => choreRow(r.c, 1)).join('')}</ul>` : ''}</section>`; };
/* chores for when they are needed wait aside. Whoever sees that it is time says so, and it moves up to today's list for everybody */
let needOn = false;
const eleven = () => !!api.demo || !chores.length || chores.some(c => c.onNeed !== undefined);
const needRow = c => { const id = esc(c.id), w = whoseW(c); return `<li class="row"><div class="rl"><button class="rm" data-act="chore" data-id="${id}" data-k="c${id}"><span class="nm">${esc(c.name)}</span><span class="lsub"><span class="sub">${[stat(c).label, w].filter(Boolean).join(', ')}</span></span></button><button class="ndb" data-act="need" data-v="1" data-id="${id}" data-k="nd${id}" aria-label="צריך עכשיו: ${esc(c.name)}">צריך עכשיו</button>${ckBtn(c, false, '', c.name)}</div>${tray(c.id)}</li>`; };
const needBox = l => !l.length ? '' : `<section class="ltr${needOn ? ' on' : ''}"><button data-act="needbox" data-k="needbox" aria-expanded="${needOn}"><span class="ltp" aria-hidden="true">${l.slice(0, 3).map(r => `<i class="w-${roomOf(r.c)}">${emo(r.c.icon || guessIcon(r.c.name))}</i>`).join('')}</span><span class="ltt"><b>כשצריך</b><small>${l.length === 1 ? 'מטלה אחת' : `${l.length} מטלות`}, בלי תאריך</small></span>${ic('down')}</button>${needOn ? `<ul class="nx">${l.map(r => needRow(r.c)).join('')}</ul>` : ''}</section>`;
/* the bell: everything somebody wants to tell me, so the home screen keeps to the chores */
const bellHtml = () => { const c = gotCheers(); return startHtml() + waitingHtml() + bonusHtml() + notesHtml() + (c ? `<div class="gots">${c}</div>` : ''); };
const bellIds = () => [...notes.filter(n => !n.seenAt).map(n => n.id), ...(isParent() ? logs.filter(waiting).map(l => 'w' + l.id) : []), ...(adult() ? logs.filter(l => l.bonus === null && !waiting(l)).map(l => 'b' + l.id) : []), ...(friends || []).filter(f => f.got).map(f => 'f' + f.id + f.got), ...freshMail().map(m => 'm' + m.id), (nextStep().match(/data-v="(\w+)" aria-label="לא עכשיו"/) || [])[1]].filter(Boolean);
const bellRead = () => LS.set('habayit.bell.' + home.id, bellIds().join('|'));
const bellNew = () => { const old = (LS.get('habayit.bell.' + home.id) || '').split('|'); return bellIds().some(i => !old.includes(i)); };
/* a child who signs in sees their own first; whatever was chosen here last is remembered */
function firstView() { const v = LS.get('habayit.view.' + home.id); onlyMine = v === 'all' ? '' : memberOf(v) ? v : me()?.kind === 'child' ? me().id : ''; }

/* the coming seven days. A chore done in turns shows whose turn it will be each time */
function weekHtml(who) {
  const T = today(), end = shift(T, 6), by = new Map(many(7, i => [shift(T, i), []])), daily = [], mineOf = w => !who || w.includes(who); let open = 0;
  const line = (act, x, name, w, sub = '') => { const of = w.length && people().length > 1 && !who ? `של ${esc(nameOf(w) === 'ביחד' ? 'שניכם' : nameOf(w))}` : ''; return `<li class="row"><div class="rl"><button class="rm" data-act="${act}" data-id="${esc(x.id)}"><span class="nm">${esc(name)}</span>${of || sub ? `<span class="sub">${[sub, of].filter(Boolean).join(', ')}</span>` : ''}</button>${w.length && !who && people().length > 1 ? faces(w) : ''}</div></li>`; };
  for (const c of active(chores)) {
    if (c.onNeed) { if (stat(c).due) { if (who && !c.forWho.length) open++; else if (mineOf(c.forWho)) by.get(T).push(choreRow(c)); } continue; }
    const s = stat(c), r = (c.rotate || []).filter(id => memberOf(id) && !memberOf(id).archivedAt), at = Math.max(0, r.indexOf(c.forWho[0]));
    if (who && !c.forWho.length) { if (s.due || choreDue(c) <= end) open++; continue; }
    if (Number(c.everyDays) === 1) { if (mineOf(c.forWho) || r.includes(who)) daily.push(s.due ? choreRow(c) : line('chore', c, c.name, c.forWho, s.left > 1 ? s.label : 'להיום נעשה')); continue; }
    for (let k = 0, d = s.due ? T : choreDue(c); d <= end; k++, d = dueOf(d, c.everyDays, c.onDay)) { const w = r.length > 1 ? [r[(at + k) % r.length]] : c.forWho; if (mineOf(w)) by.get(d).push(d === T && !k && s.due ? choreRow(c) : line('chore', c, c.name, w)); }
  }
  for (const t of active(tasks).filter(t => !t.done)) { const e = t.eventId && evOf(t); if (t.eventId && (!e || e.archivedAt)) continue; const d = e ? e.date : t.date <= T ? T : t.date; if (!by.has(d)) continue; if (who && !t.forWho.length) { open++; continue; } if (mineOf(t.forWho)) by.get(d).push(e ? line('task', t, t.title, t.forWho, `לקראת ${esc(e.title)}`) : taskRow(t)); }
  const h = [...by].filter(([, l]) => l.length).map(([d, l]) => `<section class="sec wkd"><h2>${d === T ? 'היום' : dayW(dow(d))}<small>${d === T ? dayW(dow(d)) : d === shift(T, 1) ? 'מחר' : `${parse(d).getDate()}.${parse(d).getMonth() + 1}`}</small></h2><ul>${l.join('')}</ul></section>`);
  if (daily.length) h.splice(0, 0, `<section class="sec wkd"><h2>כל יום</h2><ul>${daily.join('')}</ul></section>`);
  return (h.join('') || `<div class="calm sec"><b>שבוע פנוי</b><p>${who ? 'כדי לקבוע של מי מטלה, לוחצים על השם שלה ובוחרים.' : 'אין מטלות לשבוע הקרוב.'}</p></div>`) + (open ? `<p class="note">${open === 1 ? 'יש גם מטלה אחת שפתוחה לכולם.' : `יש גם ${open} מטלות שפתוחות לכולם.`} כדי לראות אותן בוחרים בסינון ״היום״ ו״כולם״.</p>` : '');
}

/* ---------- one tap: the chore's own person, else whoever is being looked at, else me ---------- */
const doerOf = x => { const m = me(); if (!m) return null; if (!adult()) return [m.id]; if (x.forWho.length === 1) return x.forWho.slice(); if (x.forWho.length && !x.forWho.includes(m.id) && !x.forWho.includes(onlyMine)) return null; return [onlyMine && memberOf(onlyMine) && (!x.forWho.length || x.forWho.includes(onlyMine)) ? onlyMine : m.id]; };
const openPick = id => { pick = {id, when: '0', date: today(), who: []}; render(); };

/* ---------- adding straight into the plain list ---------- */
let quickText = '';
const quickAdd = () => adult() ? `<form class="eva qa"><input maxlength="80" data-k="qa" placeholder="עוד משהו להיום?" aria-label="משימה חדשה להיום" autocomplete="off" enterkeyhint="done" value="${esc(quickText)}"><button class="btn" aria-label="הוספה">${ic('plus')}</button></form>` : '';
document.addEventListener('input', e => { if (e.target.dataset?.k === 'qa') quickText = e.target.value; });
document.addEventListener('submit', async e => { if (!e.target.matches?.('.qa')) return; e.preventDefault(); const t = clean(quickText), n = e.target.querySelector('input'); if (!t || busy) return; busy = true; quickText = n.value = ''; try { if (!await run(() => write(['tasks'], () => api.insert('tasks', {homeId: home.id, title: t, date: today(), forWho: onlyMine && memberOf(onlyMine) ? [onlyMine] : []})))) quickText = t; } finally { busy = false; } cache.delete('#list'); render(); $('.qa input')?.focus({preventScroll: true}); });

/* ---------- starting small: the usual chores, the weekly ones spread over the coming days ---------- */
function firstChores(l, often) { let j = 0; return l.map(s => ({name: s[0], everyDays: s[1], points: s[2], room: s[3], icon: s[4], ...(s[1] >= 7 ? {baseDone: shift(today(), 1 + j++ * 2 % 6 - s[1])} : {}), ...(often ? {times: s[6] || 1} : {})})); }
/* one suggestion at a time, each when it starts to matter */
const nextStep = () => {
  const off = k => LS.get(`habayit.${k}.${home.id}`), fresh = off('quick'), n = logs.length, m = me(), w = people().filter(x => !x.userId && x.kind === 'adult');
  const card = (k, art, h, p, act, l, id = '') => `<div class="nt">${art}<span><b>${h}</b><small>${p}</small></span><button class="btn" data-act="${act}" data-id="${esc(id)}" data-k="${k}">${l}</button><button class="ib" data-act="not-now" data-v="${k}" aria-label="לא עכשיו">${ic('x')}</button></div>`;
  if (!m) return '';
  if (adult() && fresh && !off('crew') && people().length > 1) return card('crew', ic('invite'), 'מי עוד גר בבית?', 'שמות, ילדים וחיות', 'crew', 'להשלים');
  if (adult() && fresh && !off('starters')) return card('starters', ic('broom'), 'התחלנו עם כמה מטלות', 'לבחור מה מתאים לבית שלך', 'starters', 'לבחור');
  if (adult() && w.length && n && !api.demo && !off('ask')) return card('ask', ic('invite'), w.length === 1 ? `${esc(w[0].name)} עוד לא כאן` : 'יש מי שעוד לא כאן', 'שולחים קישור, והבית משותף', w.length === 1 ? 'invite' : 'invites', 'להזמין', w[0].id);
  if (!m.look?.top && earned(m.id) >= LEVELS[0][0] && !off('look')) return card('look', portrait(m), 'נפתחו לך עיצובים לדמות', `${ptsW(earned(m.id))} כבר נאספו`, 'my-look', 'יאללה');
  if (canArrange() && !home.rooms && n >= 15 && !off('rooms')) return card('rooms', ic('home'), 'הבית שלך נראה אחרת?', 'אפשר להזיז חדרים ולתת להם שמות', 'rooms', 'לסדר');
  return '';
};
const lvHead = (i, at) => `<h3>${LEVELS[i][1]}<small>${i < at ? ic('check') : `${LEVELS[i][0]} ${ic('bub')}`}</small></h3>`;
const lvItems = (m, i) => `<div>${LEVELS[i][2].map(([f, k]) => `<span><svg viewBox="-24 -64 48 68" aria-hidden="true"><g class="${f === 'dance' ? `pn jump d-${k}` : ''}">${figure(wearing(m, f, k))}</g></svg>${prizedName([f, k])}</span>`).join('')}</div>`;
const lvRow = (m, i, at) => lvHead(i, at) + lvItems(m, i);
const PLAN_SHEETS = {
  filter: () => ['מה להציג?', fld('לכמה זמן?', `<div class="vw fl2w" role="group">${[['day', 'היום'], ['week', 'השבוע']].map(([v, l]) => `<button data-act="span" data-v="${v}" data-k="sp${v}" aria-pressed="${span === v}">${l}</button>`).join('')}</div>`)
    + (people().length < 2 ? '' : fld('של מי?', `<div class="fw2" role="group">${[null, ...order()].map(m => { const id = m ? m.id : '', n = m ? dueFor(id) : 0; return `<button data-act="mine" data-v="${esc(id)}" data-k="mine${esc(id)}" aria-pressed="${onlyMine === id}">${m ? face(m) : ic('home')}<span>${!m ? 'כולם' : m.id === me()?.id ? 'שלי' : esc(m.name)}${n ? `<small>${n === 1 ? 'מטלה אחת להיום' : `${n} להיום`}</small>` : ''}</span>${onlyMine === id ? ic('check') : ''}</button>`; }).join('')}</div>`))
    + (filtered() ? '<button class="link moreb" data-act="unfilter" data-k="unfilter">לנקות את הסינון</button>' : '')],
  bell: () => { const h = bellHtml(); return ['הודעות', `<div class="bl">${h || `<div class="calm"><b>אין הודעות חדשות</b><p>${people().length > 1 ? 'כאן יופיעו תזכורות, ציורים מחברים והודעות מהבית.' : 'כאן יופיעו תזכורות וציורים מחברים.'}</p></div>`}</div>${reminders ? `<div class="mns">${menuRow('reminders', 'bell', 'לקבוע תזכורות')}</div>` : ''}`]; },
  crew: () => ['מי גר בבית?', `<p class="note">אפשר להשאיר ריק ולהשלים אחר כך.</p>${living().map(m => `<div class="nmr">${portrait(m)}<input data-f="cr_${esc(m.id)}" data-k="cr${esc(m.id)}" maxlength="20" aria-label="שם: ${esc(m.name)}" placeholder="${esc(m.name)}" value="${esc(draft['cr_' + m.id] ?? '')}" autocomplete="off"></div>`).join('')}<button class="btn q" style="width:100%;margin-top:14px" data-act="member" data-k="crew-add">+ עוד מישהו, או חיית מחמד</button>`, 1],
  starters: () => ['אילו מטלות יש אצלכם?', `<p class="note">מה שמסומן נמצא ברשימה. אפשר גם להוסיף מטלות משלכם, עם הפלוס שליד הרשימה.</p><div class="chks">${STARTERS.map((s, i) => suits(s, living()) ? `<button class="chk" data-act="st-pick" data-v="${i}" data-k="st${i}" aria-pressed="${draft.picks.includes(i)}"><i>${ic('check')}</i><span>${s[0]}<small>${oftenW({everyDays: s[1], times: s[6]})}, ${ptsW(s[2])}</small></span></button>` : '').join('')}</div>`, 1],
  /* off the site for now: nothing opens it. It comes back in another version (TODO 6) */
  ladder: () => { const m = memberOf(draft.id), n = earned(m.id), at = levelAt(n), nx = LEVELS[at]; return [`הדרגות של ${esc(m.name)}`, `<div class="ldh">${portrait(m)}<div><b>${levelName(n)}</b><p>${ptsW(n)} עד היום</p>${nx ? `<div class="ldb" role="img" aria-label="עוד ${ptsW(nx[0] - n)} לדרגה הבאה"><i style="width:${Math.round((n - (LEVELS[at - 1]?.[0] || 0)) / (nx[0] - (LEVELS[at - 1]?.[0] || 0)) * 100)}%"></i></div><p>עוד ${ptsW(nx[0] - n)} ל״${nx[1]}״</p>` : '<p>כל העיצובים פתוחים!</p>'}</div></div>
    ${nx ? `<h3 class="f3">הבא בתור</h3><div class="lds"><div class="li">${lvRow(m, at, at)}</div></div>` : ''}<h3 class="f3">כל הדרגות</h3><ol class="lds">${LEVELS.map((x, i) => i === at ? '' : `<li class="${i < at ? 'on' : ''}"><details><summary>${lvHead(i, at)}</summary>${lvItems(m, i)}</details></li>`).join('')}</ol>${mayDress(m) ? `<button class="btn" style="width:100%;margin-top:18px" data-act="dress" data-id="${esc(m.id)}">לעיצוב הדמות</button>` : ''}`]; }
};
const PLAN_SAVE = {crew: 'שמירה', starters: 'שמירה'};
async function savePlan(d) {
  const done = k => LS.set(`habayit.${k}.${home.id}`, '1');
  if (d.type === 'crew') { const l = living().map(m => [m, clean(d['cr_' + m.id])]).filter(([m, n]) => n && n !== m.name); if (await run(() => write(['members'], () => Promise.all(l.map(([m, n]) => api.update('members', m.id, {name: n})))))) { done('crew'); close_(); render(); } return; }
  const has = i => active(chores).find(c => c.name === STARTERS[i][0]), add = d.picks.filter(i => !has(i)).map(i => STARTERS[i]), out = d.was.filter(i => !d.picks.includes(i)).map(has).filter(Boolean);
  if (await run(() => write(['chores'], async () => { if (add.length) await api.insert('chores', firstChores(add, six()).map(x => ({...x, homeId: home.id}))); await Promise.all(out.map(c => api.update('chores', c.id, {archivedAt: new Date().toISOString()}))); }))) { done('starters'); close_(); render(); }
}
const PLAN_ACT = {
  filter: () => open_({type: 'filter'}), unfilter: () => { span = 'day'; ACT.mine(''); }, needbox: () => { needOn = !needOn; render(); },
  need: (v, id) => run(async () => { const c = chores.find(x => x.id === id), on = v === '1', set = x => write(['chores'], () => api.needChore(id, x)); await set(on); if (draft) close_(); toast(on ? `״${c.name}״ מחכה עכשיו ברשימה` : `״${c.name}״ חזר לכשצריך`, () => set(!on)); }), later: () => { laterOn = !laterOn; render(); }, donebox: () => { doneOn = !doneOn; render(); },
  bell: () => { open_({type: 'bell'}); render(); },
  span: v => { span = v; pick = null; render(); },
  pref: (v, id, n) => { const k = n.dataset.f; LS.set('habayit.' + k, v || null); paintMode(); if (k === 'lite') { pick = null; cache.delete('#list'); if (lite()) { room = null; clearTimeout(folk.timer); } else { folk.key = ''; wake3(); } } if (draft) paintSheet(); render(); },
  tick: async (v, id, n) => { const x = chores.find(c => c.id === id) || tasks.find(t => t.id === id), who = x && doerOf(x); if (!who) return openPick(id); pick = {id, when: '0', date: today(), who: [], quick: 1}; await ACT.did(who.join(), id, n); },
  crew: () => open_({type: 'crew', back: draft}), starters: () => { const was = [...STARTERS.keys()].filter(i => active(chores).some(c => c.name === STARTERS[i][0])); open_({type: 'starters', was, picks: was.slice(), back: draft}); },
  'st-pick': v => { v = +v; draft.picks = draft.picks.includes(v) ? draft.picks.filter(x => x !== v) : [...draft.picks, v]; paintSheet(); },
  ladder: (v, id) => open_({type: 'ladder', id, back: draft}), dress: (v, id) => { ACT.member('', id); $('#dlg [data-studio]')?.click(); }
};
