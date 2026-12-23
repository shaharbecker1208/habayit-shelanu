/* ---------- reminders: a morning and an evening summary, reminders people set, and a parent's nudge. Plus the children's team bonus ---------- */
let reminders = null, notes = []; /* null: not loaded, or the database doesn't have this part yet, so nothing about it is shown */
let push = 'none'; /* on, off, denied, ios (needs the home screen first), none, demo */
const DAYS_HE = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Jerusalem';
const hhmm = t => String(t || '').slice(0, 5);
const reachable = () => people().filter(m => m.userId || api?.demo);
async function loadReminders() {
  if (!home) return; const h = home.id;
  const [r, n] = await Promise.all([api.load('reminders', h), api.load('notes', h)]).catch(() => [reminders, notes]);
  if (home?.id !== h) return;
  const fresh = reminders && n.find(x => !x.seenAt && !notes.some(o => o.id === x.id));
  reminders = r; notes = n; render(); if (draft?.type === 'reminders') paintSheet();
  if (fresh && !document.hidden) toast(`${fresh.title}: ${fresh.body}`);
}

/* ---------- notifications on this device ---------- */
const swOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const pushKeyBytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const subNow = async () => swOk() ? (await navigator.serviceWorker.getRegistration('/'))?.pushManager.getSubscription() || null : null;
const saveSub = s => { const j = s.toJSON(); return api.savePush(j.endpoint, j.keys.p256dh, j.keys.auth); };
async function checkPush() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  push = api.demo ? 'demo' : !swOk() ? ios ? 'ios' : 'none' : Notification.permission === 'denied' ? 'denied' : 'off';
  if (push === 'off' && Notification.permission === 'granted') { const s = await subNow().catch(() => null); if (s) { await saveSub(s); push = 'on'; } }
  if (draft?.type === 'reminders') paintSheet();
}
/* the browser only asks when this comes straight from a tap */
async function pushOn() {
  const p = await Notification.requestPermission(); if (p !== 'granted') { push = p === 'denied' ? 'denied' : 'off'; return paintSheet(); }
  await run(async () => {
    const key = await api.pushKey(); if (!key) { draft.err = 'ההתראות עוד לא מחוברות לאתר.'; return paintSheet(); }
    await navigator.serviceWorker.register('/sw.js'); const reg = await navigator.serviceWorker.ready;
    await (await reg.pushManager.getSubscription())?.unsubscribe();
    await saveSub(await reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: pushKeyBytes(key)}));
    push = 'on'; paintSheet();
  });
}
async function pushOff() { const s = await subNow().catch(() => null); if (s) { await api.dropPush(s.endpoint).catch(() => {}); await s.unsubscribe().catch(() => {}); } if (push === 'on') push = 'off'; }
const pushBox = () => ({
  on: `<div class="pbox on">${ic('bell')}<span><b>ההתראות פועלות במכשיר הזה</b></span><button class="link" data-act="push-off" data-k="push-off">כיבוי</button></div>`,
  off: `<div class="pbox"><span><b>שהטלפון יזכיר לכם</b><small>בלי התראות, תזכורות מחכות רק בתוך האפליקציה.</small></span><button class="btn" data-act="push-on" data-k="push-on">הפעלת התראות</button></div>`,
  denied: `<div class="pbox"><span><b>ההתראות חסומות במכשיר הזה</b><small>מאפשרים אותן בהגדרות הדפדפן, תחת הרשאות האתר, וחוזרים לכאן.</small></span></div>`,
  ios: `<div class="pbox"><span><b>באייפון יש שלב אחד קודם</b><small>בספארי לוחצים על כפתור השיתוף, בוחרים ״הוספה למסך הבית״, ופותחים את האפליקציה מהסמל החדש. שם אפשר להפעיל התראות.</small></span></div>`,
  none: `<div class="pbox"><span><b>הדפדפן הזה לא תומך בהתראות</b><small>התזכורות יחכו לכם בתוך האפליקציה.</small></span></div>`,
  demo: `<div class="pbox"><span><b>זאת גרסת הניסיון</b><small>אפשר לשחק עם התזכורות, אבל הן נשלחות לטלפון רק אחרי שנרשמים.</small></span></div>`
})[push];

/* ---------- lists and sheets ---------- */
const daily = k => reminders.find(r => r.kind === k && r.byMember === me()?.id);
const daysW = d => d.length === 7 ? 'כל יום' : d.length === 5 && !d.includes(5) && !d.includes(6) ? 'בימים א׳ עד ה׳' : `${d.length === 1 ? 'ביום' : 'בימים'} ${and([...d].sort().map(i => DAYS_HE[i]))}`;
const whenW = r => `${r.once ? r.once === today() ? 'היום' : r.once === shift(today(), 1) ? 'מחר' : fmt(r.once) : daysW(r.days)} ב-${hhmm(r.at)}`;
const remText = r => r.text || chores.find(c => c.id === r.choreId)?.name || 'מטלה';
const remOld = r => r.once && !r.active;
function remRow(r) {
  const mine = r.byMember === me()?.id, to = r.forWho.filter(x => x !== me()?.id), who = !mine ? `מ${memberOf(r.byMember)?.name || ''}` : to.length ? `ל${nameOf(r.forWho) === 'ביחד' ? 'שניכם' : nameOf(r.forWho)}` : '';
  return `<button class="menu" data-act="remind" data-id="${esc(r.id)}" data-k="r${esc(r.id)}" ${mine || adult() ? '' : 'disabled style="opacity:1"'}>${ic('bell')}<span class="rt"><b>${esc(remText(r))}</b><small>${whenW(r)}${who ? `, ${esc(who)}` : ''}</small></span></button>`;
}
const dailyRow = (k, l, s) => { const on = !!daily(k)?.active; return `<div class="dly"><span class="rt"><b>${l}</b><small>${s}</small></span><input type="time" data-f="${k}" data-k="t${k}" aria-label="שעה: ${l}" value="${esc(draft[k])}"><button class="tg" role="switch" aria-checked="${on}" aria-label="${l}" data-act="daily" data-v="${k}" data-k="d${k}"><i></i></button></div>`; };
const TEAM = [['off', 'בלי בונוס'], ['auto', 'בונוס קבוע, מיד'], ['ask', 'ההורים מחליטים כל פעם']];
const TEAM_HE = {off: 'כל ילד מקבל את הבועות של המטלה, כמו תמיד.', auto: 'כששני ילדים או יותר מסומנים על אותה מטלה, כל אחד מהם מקבל מיד את הבונוס.', ask: 'אחרי כל מטלה משותפת של הילדים תופיע להורים במסך הבית שאלה: כמה בועות בונוס מגיעות להם.'};
const optsFor = (f, list) => `<div class="opts" role="group">${list.map(([v, l]) => `<button data-act="set" data-f="${f}" data-v="${v}" data-k="${f}${v}" aria-pressed="${draft[f] === v}">${l}</button>`).join('')}</div>`;
const whoPick = list => `<div class="whos many sel" role="group">${list.map(m => `<button style="${bg([m.id])}" data-act="toggle" data-f="forWho" data-v="${m.id}" data-k="fw${m.id}" aria-pressed="${draft.forWho.includes(m.id)}">${m.id === me()?.id ? 'לי' : esc(m.name)}</button>`).join('')}</div>`;
const unreached = () => { const l = people().filter(m => !reachable().includes(m)); return l.length ? `<p class="note">${esc(and(l.map(m => m.name)))} עוד בלי חשבון, אז אין לאן לשלוח. אפשר להזמין אותם מההגדרות.</p>` : ''; };
const REMIND_SHEETS = {
  reminders: () => { const l = reminders.filter(r => r.kind === 'custom' && !remOld(r)).sort((a, b) => hhmm(a.at).localeCompare(hhmm(b.at))), mine = l.filter(r => r.forWho.includes(me()?.id)), other = l.filter(r => !mine.includes(r));
    return ['תזכורות', pushBox() + fld('כל יום', dailyRow('morning', 'בוקר', 'מה מחכה היום') + dailyRow('evening', 'ערב', 'מה עוד נשאר. אם הכול נעשה, לא נפריע'))
      + fld('התזכורות שלי', mine.map(remRow).join('') || '<p class="note" style="margin:0">עוד אין. למשל: להוציא בשר מהמקפיא, כל יום שישי ב-10:00.</p>') + (other.length ? fld('תזכורות ששלחתי לאחרים', other.map(remRow).join('')) : '')
      + `<div class="${adult() && reachable().length > 1 ? 'two' : ''}" style="margin-top:20px"><button class="btn" style="width:100%" data-act="remind" data-k="newrem">תזכורת חדשה</button>${adult() && reachable().length > 1 ? '<button class="btn q" data-act="nudge" data-k="nudge">להזכיר עכשיו</button>' : ''}</div>`]; },
  remind: () => { const own = !draft.id || reminders.find(r => r.id === draft.id)?.byMember === me()?.id;
    if (!own) { const r = reminders.find(x => x.id === draft.id); return [esc(remText(r)), `<p class="note">${whenW(r)}. נקבעה על ידי ${esc(memberOf(r.byMember)?.name || '')}.</p><button class="btn del" style="width:100%" data-act="drop-reminder">מחיקה</button>`]; }
    return [draft.id ? 'עריכת תזכורת' : 'תזכורת חדשה', `<label class="f"><span>על מה?</span><select id="d-choreId" data-f="choreId"><option value="">משהו אחר</option>${names().map(c => `<option value="${esc(c.id)}" ${c.id === draft.choreId ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>`
      + (draft.choreId ? '<p class="note">אם המטלה כבר נעשתה באותו יום, התזכורת לא תישלח.</p>' : inp('text', 'מה להזכיר?', 'maxlength="80" placeholder="למשל: להוציא בשר מהמקפיא"'))
      + (adult() && reachable().length > 1 ? fld('למי?', whoPick(reachable()) + unreached()) : '')
      + fld('מתי?', seg('rep', [['once', 'פעם אחת'], ['days', 'בכל שבוע']])) + (draft.rep === 'once' ? inp('once', 'באיזה יום?', `type="date" min="${today()}"`)
        : `<div class="dow" role="group" aria-label="ימים">${DAYS_HE.map((l, i) => `<button data-act="rday" data-v="${i}" data-k="rd${i}" aria-pressed="${draft.days.includes(i)}">${l}</button>`).join('')}</div>`)
      + inp('at', 'באיזו שעה?', 'type="time"'), 1]; },
  nudge: () => ['להזכיר עכשיו', `<p class="note">התזכורת תגיע מיד, עם השם שלך.</p>` + inp('text', 'מה להזכיר?', 'maxlength="80" placeholder="למשל: לסדר את החדר"')
    + (draft.choreId ? '' : `<div class="usual" style="margin-top:10px;margin-inline:-20px;padding-inline:20px">${active(chores).filter(c => stat(c).due).slice(0, 8).map(c => `<button data-act="set" data-f="text" data-v="${esc(c.name)}">${esc(c.name)}</button>`).join('')}</div>`)
    + fld('למי?', whoPick(reachable().filter(m => m.id !== me()?.id)) + unreached()), 1],
  team: () => ['בונוס עבודת צוות', `<div style="text-align:center;margin:6px 0 4px">${familySvg(false, kids(), 60)}</div><p class="note" style="text-align:center">כשילדים עושים מטלה ביחד, אפשר לפנק כל אחד מהם בעוד בועות.</p>` + fld('איך זה יעבוד אצלכם?', optsFor('mode', TEAM) + `<p class="note">${TEAM_HE[draft.mode]}</p>`)
    + (draft.mode === 'auto' ? fld('כמה בונוס לכל ילד?', seg('pts', [[1, 'בועה'], [2, '2 בועות'], [3, '3 בועות']])) : ''), 1]
};
const REMIND_SAVE = {remind: 'שמירה', nudge: 'שליחה', team: 'שמירה'};
async function saveRemind(d) {
  const bad = m => { d.err = m; paintSheet(); }, text = clean(d.text);
  if (d.type === 'team') { if (await run(() => write(['homes'], () => api.update('homes', home.id, {teamMode: d.mode, teamPoints: Number(d.pts)})))) { close_(); toast('נשמר'); } return; }
  if (!text && !d.choreId) return bad('מה להזכיר?');
  if (!d.forWho.length) return bad('בוחרים למי להזכיר.');
  if (d.type === 'nudge') {
    const sent = []; let soon = 0;
    await run(async () => { for (const id of d.forWho) try { await api.nudge(id, text || chores.find(c => c.id === d.choreId).name, d.choreId || null); sent.push(id); } catch (e) { if (e?.code !== 'P0429') throw e; soon++; } });
    if (!sent.length) return soon ? bad('זה כבר נשלח ממש עכשיו. ננסה שוב עוד כמה דקות.') : null;
    close_(); return toast(api.demo ? 'בגרסת הניסיון זה לא באמת נשלח' : `נשלח ל${nameOf(sent)}`);
  }
  if (!d.at) return bad('באיזו שעה?');
  if (d.rep === 'once' ? !d.once || new Date(`${d.once}T${hhmm(d.at)}`) <= new Date() : false) return bad('צריך זמן שעוד לא עבר.');
  if (d.rep === 'days' && !d.days.length) return bad('בוחרים לפחות יום אחד.');
  if (await run(async () => { await api.saveReminder(home.id, {id: d.id || null, forWho: d.forWho, text: d.choreId ? '' : text, choreId: d.choreId || null, days: d.rep === 'days' ? d.days : [], once: d.rep === 'once' ? d.once : null, at: hhmm(d.at), tz: zone()}); await loadReminders(); })) { close_(); toast('התזכורת נשמרה'); }
}
const saveDaily = (k, active) => run(async () => { if (!draft[k]) return; await api.saveReminder(home.id, {kind: k, at: hhmm(draft[k]), active, tz: zone()}); await loadReminders(); });
const nextHour = () => { const d = new Date(Date.now() + 36e5); return [key(d), `${pad(d.getHours())}:00`]; };
const REMIND_ACT = {
  reminders: () => { open_({type: 'reminders', back: draft, morning: hhmm(daily('morning')?.at) || '08:00', evening: hhmm(daily('evening')?.at) || '19:30'}); checkPush().catch(() => {}); },
  'push-on': pushOn, 'push-off': async () => { await pushOff(); paintSheet(); },
  daily: k => saveDaily(k, !daily(k)?.active),
  remind: (v, id) => { const r = reminders.find(x => x.id === id), [day, at] = nextHour();
    open_({type: 'remind', back: draft, ...(r ? {id, text: r.text, choreId: r.choreId || '', forWho: r.forWho.slice(), rep: r.once ? 'once' : 'days', days: r.days.slice(), once: r.once || day, at: hhmm(r.at)} : {text: '', choreId: v || '', forWho: [me()?.id], rep: 'once', days: [], once: day, at})}); },
  rday: v => { v = +v; draft.days = draft.days.includes(v) ? draft.days.filter(x => x !== v) : [...draft.days, v]; paintSheet(); },
  'drop-reminder': () => run(async () => { await api.deleteReminder(draft.id); await loadReminders(); close_(); toast('התזכורת נמחקה'); }),
  nudge: v => { const c = chores.find(x => x.id === v), l = reachable().filter(m => m.id !== me()?.id); open_({type: 'nudge', back: draft, choreId: v || '', text: c?.name || '', forWho: l.length === 1 ? [l[0].id] : l.filter(m => c?.forWho.includes(m.id)).map(m => m.id)}); },
  seen: (v, id) => run(async () => { const n = notes.find(x => x.id === id); n.seenAt = '1'; render(); try { await api.seenNote(id); } catch (e) { n.seenAt = null; render(); throw e; } }),
  team: () => open_({type: 'team', mode: home.teamMode, pts: home.teamPoints, back: draft}),
  bonus: (v, id, n) => run(async () => { const l = logs.find(x => x.id === id), k = l.who.filter(w => memberOf(w)?.kind === 'child'), at0 = n.getBoundingClientRect(); v = Number(v);
    await write(['log'], () => api.setBonus(id, v)); if (draft?.type === 'bell') close_(); if (!v) return toast('בלי בונוס הפעם'); fly(at0, k, v, 0); setTimeout(() => folk.cheer(k), 900); toast(`${nameOf(k)}: עוד ${ptsW(v)} לכל אחד`); })
};
document.addEventListener('change', e => { const f = e.target.dataset?.f; if (draft?.type === 'reminders' && (f === 'morning' || f === 'evening') && daily(f)?.active) saveDaily(f, true); if (draft?.type === 'remind' && f === 'choreId') paintSheet(); });
/* inside a chore: remind about it later, or nudge somebody now */
const remindBtns = id => reminders ? `<div class="${adult() && reachable().length > 1 ? 'two' : ''}" style="margin-top:22px"><button class="btn q" style="width:100%" data-act="remind" data-v="${esc(id)}">תזכורת למטלה</button>${adult() && reachable().length > 1 ? `<button class="btn q" data-act="nudge" data-v="${esc(id)}">להזכיר עכשיו</button>` : ''}</div>` : '';

/* ---------- on the home screen ---------- */
const kids = () => people().filter(m => m.kind === 'child');
const teamOn = () => !!home?.teamMode && home.teamMode !== 'off' && kids().length > 1;
const worthTo = (l, id) => waiting(l) ? 0 : l.points + (l.bonus > 0 && memberOf(id)?.kind === 'child' ? l.bonus : 0);
const notesHtml = () => notes.filter(n => !n.seenAt).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5).map(n => `<div class="nt">${n.fromMember && memberOf(n.fromMember) ? portrait(memberOf(n.fromMember)) : ic('bell')}<span><small>${esc(n.title)}</small><b>${esc(n.body)}</b></span>${PIC[n.pic] ? pic(n.pic) : ''}<button class="btn q" data-act="seen" data-id="${esc(n.id)}" data-k="n${esc(n.id)}">ראיתי</button></div>`).join('');
const bonusHtml = () => !adult() ? '' : sorted(logs).filter(l => l.bonus === null && !waiting(l)).slice(0, 3).map(l => { const k = l.who.filter(w => memberOf(w)?.kind === 'child');
  return `<div class="tm">${familySvg(true, k.map(memberOf), 60)}<h3>${esc(nameOf(k) === 'ביחד' || nameOf(k) === 'כולם' ? and(k.map(i => memberOf(i).name)) : nameOf(k))} עבדו בצוות!</h3><p>${esc(choreName(l))}, ${ago(since(l.date))}. כמה בונוס מגיע לכל אחד?</p><div>${[1, 2, 3].map(v => `<button data-act="bonus" data-id="${esc(l.id)}" data-v="${v}" data-k="b${v}${esc(l.id)}" aria-label="${ptsW(v)}"><bdi dir="ltr">+${v}</bdi></button>`).join('')}</div><button class="link" data-act="bonus" data-v="0" data-id="${esc(l.id)}">לא הפעם</button></div>`; }).join('');
function teamSection() {
  if (!teamOn()) return '';
  const l = logs.filter(x => x.date >= weekStart() && x.who.filter(w => memberOf(w)?.kind === 'child').length > 1), b = l.reduce((s, x) => s + (x.bonus || 0) * x.who.filter(w => memberOf(w)?.kind === 'child').length, 0);
  return `<section class="sec"><div class="sh"><h2>עבודת צוות</h2></div><div class="tm calmtm">${familySvg(false, kids(), 60)}<h3>${l.length ? `${l.length === 1 ? 'מטלה אחת' : `${l.length} מטלות`} ביחד השבוע` : 'עוד לא עבדו ביחד השבוע'}</h3><p>${b ? `הבונוס המשותף: ${ptsW(b)}` : home.teamMode === 'auto' ? `על כל מטלה משותפת, עוד ${ptsW(home.teamPoints)} לכל ילד` : l.length ? 'עוד אין בונוס השבוע' : 'על מטלה משותפת ההורים יכולים להוסיף בונוס'}</p></div></section>`;
}
