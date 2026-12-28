/* ---------- events: something is coming up, and who does what before it. The things to do are one-time tasks with an eventId ---------- */
let events = null; /* null: the database doesn't have this part yet (supabase/6-events-times.sql) */
const six = () => events !== null;
async function loadEvents() { if (!home) return; const h = home.id, e = await api.load('events', h).catch(() => events); if (home?.id === h) { events = e; render(); } }
const EVENT_KINDS = {
  birthday: ['יום הולדת', 'cake', ['להזמין את האורחים', 'לסדר עוגה', 'לקנות מתנה', 'בלונים וקישוטים', 'כיבוד ושתייה', 'משחקים ופלייליסט', 'שקיות הפתעה', 'לארגן אחרי']],
  host: ['אירוח', 'pizza', ['להחליט על תפריט', 'לקנות מצרכים', 'לבשל', 'לסדר את הסלון', 'לנקות שירותים', 'לקרר שתייה', 'לערוך שולחן']],
  holiday: ['חג', 'star', ['לתאם עם המשפחה', 'להחליט מי מביא מה', 'קניות לחג', 'לבשל', 'מתנות', 'לערוך שולחן']],
  trip: ['טיול או חופשה', 'sun', ['לסגור לינה', 'לבדוק מסמכים', 'לארוז', 'מטענים ותרופות', 'למצוא מי ישקה עציצים', 'לזרוק זבל לפני שיוצאים']],
  other: ['משהו אחר', 'gift', []]
};
const evKind = e => Object.keys(EVENT_KINDS).find(k => EVENT_KINDS[k][1] === e.pic) || 'other';
const evOf = t => (events || []).find(e => e.id === t.eventId);
const evTasks = e => active(tasks).filter(t => t.eventId === e.id).sort((a, b) => a.done - b.done || a.createdAt.localeCompare(b.createdAt));
const evLive = () => active(events || []).filter(e => e.date >= shift(today(), -2)).sort((a, b) => a.date.localeCompare(b.date));
const evWhen = e => { const n = -since(e.date); return n === 0 ? 'היום!' : n === 1 ? 'מחר' : n < 0 ? ago(-n) : `בעוד ${days(n)}`; };
const evLeft = e => { const l = evTasks(e), n = l.filter(t => !t.done).length; return !l.length ? 'עוד אין מה להכין' : !n ? 'הכול מוכן' : n === 1 ? 'נשאר דבר אחד' : `נשארו ${n} דברים`; };
const evText = {};
function eventBlock(e) {
  const l = evTasks(e), done = l.filter(t => t.done).length, id = esc(e.id);
  return `<section class="ev" aria-label="${esc(e.title)}"><button class="evh" data-act="event" data-id="${id}" data-k="ev${id}">${pic(PIC[e.pic] ? e.pic : 'gift')}<span><b>${esc(e.title)}</b><small>${fmt(e.date)}, ${evWhen(e)}</small></span></button>
  ${l.length ? `<div class="evb" role="img" aria-label="${done} מתוך ${l.length} מוכנים">${l.map((t, i) => `<i class="${i < done ? 'on' : ''}"></i>`).join('')}</div>` : ''}
  <ul>${l.map(t => t.done ? `<li class="row"><div class="rl">${faces(t.who)}<span class="rm"><span class="nm dn">${esc(t.title)}</span></span>${ckBtn(t, true, 'undo-task', t.title)}</div></li>` : taskRow(t)).join('')}</ul>
  ${adult() ? `<form class="eva" data-id="${id}"><input maxlength="80" data-ev="${id}" data-k="eva${id}" placeholder="מה עוד צריך להכין?" aria-label="דבר נוסף להכין ל${esc(e.title)}" autocomplete="off" enterkeyhint="done" value="${esc(evText[e.id] || '')}"><button class="btn" aria-label="הוספה">${ic('plus')}</button></form>` : ''}</section>`;
}
function paintEvents() {
  const l = evLive(), old = active(events || []).filter(e => !l.includes(e)).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  $('#events-n').textContent = l.length ? `${l[0].title}, ${evWhen(l[0])}` : 'מה מתקרב אצלכם?';
  if (clayOn()) D3.event(l[0] ? evKind(l[0]) : 'none', l[0], l[0] ? evTasks(l[0]) : []);
  set('#events-list', l.map(eventBlock).join('')
    + (adult() ? `<div class="evk">${Object.entries(EVENT_KINDS).map(([k, [n, p]]) => `<button data-act="new-event" data-v="${k}" data-k="ek${k}">${pic(p)}${n}</button>`).join('')}</div>` : '')
    + (old.length ? `<section class="sec evold"><h2>כבר היו</h2>${old.map(e => `<button class="menu" data-act="event" data-id="${esc(e.id)}">${pic(PIC[e.pic] ? e.pic : 'gift')}<span class="rt"><b>${esc(e.title)}</b><small>${fmt(e.date)}</small></span></button>`).join('')}</section>` : ''));
}
/* the nearest one also waits on the home screen */
const eventHome = () => { const e = evLive().find(x => -since(x.date) <= 14 && since(x.date) <= 0); return e ? `<button class="evc" data-act="tab" data-v="events" data-k="evc">${pic(PIC[e.pic] ? e.pic : 'gift')}<span><b>${esc(e.title)}, ${evWhen(e)}</b><small>${evLeft(e)}</small></span></button>` : ''; };
const EVENT_SHEETS = {
  event: () => [draft.id ? 'עריכת אירוע' : 'אירוע חדש', (draft.id ? '' : fld('מה מתקרב?', seg('ek', Object.entries(EVENT_KINDS).map(([k, [n]]) => [k, n]))))
    + inp('title', 'איך נקרא לזה?', 'maxlength="60" placeholder="למשל: יום ההולדת של נועה"') + inp('date', 'מתי?', `type="date" ${draft.id ? '' : `min="${today()}"`}`)
    + (draft.id || !EVENT_KINDS[draft.ek][2].length ? '' : fld('מה צריך להכין?', `<div class="seg" role="group">${EVENT_KINDS[draft.ek][2].map((t, i) => `<button data-act="toggle" data-f="prep" data-v="${i}" data-k="pr${i}" aria-pressed="${draft.prep.includes(String(i))}">${t}</button>`).join('')}</div><p class="note">אפשר להוסיף, למחוק ולחלק בין כולם אחר כך.</p>`)), 1]
};
const EVENT_SAVE = {event: 'שמירה'};
async function saveEvent(d) {
  const bad = m => { d.err = m; paintSheet(); }, title = clean(d.title); if (!title) return bad('איך נקרא לאירוע?'); if (!d.date) return bad('מתי זה קורה?');
  const id = d.id || uid(), H = home.id, l = d.id ? [] : EVENT_KINDS[d.ek][2].filter((_, i) => d.prep.includes(String(i))), t0 = Date.now();
  if (await run(() => write(['events', 'tasks'], async () => { if (d.id) return api.update('events', id, {title, date: d.date}); await api.insert('events', {id, homeId: H, title, pic: EVENT_KINDS[d.ek][1], date: d.date}); if (l.length) await api.insert('tasks', l.map(x => ({homeId: H, title: x, date: today(), forWho: [], eventId: id}))); }))) {
    close_(); if (!d.id && tab !== 'events') ACT.tab('events'); toast(d.id ? 'נשמר' : title, null, d.id ? {} : {scene: 'bubbles', sub: evWhen({date: d.date})}); }
}
const EVENT_ACT = {
  'new-event': v => { if (!adult()) return toast('מבוגר בבית יכול לשנות את זה'); const k = EVENT_KINDS[v] ? v : 'birthday'; open_({type: 'event', ek: k, ek0: k, title: '', date: '', prep: EVENT_KINDS[k][2].map((_, i) => String(i))}); },
  event: (v, id) => { if (!adult()) return; const e = events.find(x => x.id === id); open_({type: 'event', id, title: e.title, date: e.date}); }
};
document.addEventListener('input', e => { if (e.target.dataset?.ev) evText[e.target.dataset.ev] = e.target.value; });
document.addEventListener('submit', async e => {
  const f = e.target.closest('.eva'); if (!f) return; e.preventDefault(); const id = f.dataset.id, t = clean(evText[id]); if (!t || busy) return;
  busy = true; evText[id] = ''; try { if (!await run(() => write(['tasks'], () => api.insert('tasks', {homeId: home.id, title: t, date: today(), forWho: [], eventId: id})))) { evText[id] = t; render(); } } finally { busy = false; }
  $(`[data-ev="${CSS.escape(id)}"]`)?.focus({preventScroll: true});
});
