/* ---------- calm forms and one way out of everything: what a sheet asks first, what it keeps folded, and going back ---------- */
/* one line that says what was already chosen; a tap opens just that question, and closes the one before */
const optRow = (k, l, v, body) => { const on = draft.open === k; return `<div class="opt${on ? ' on' : ''}"><button data-act="opt" data-v="${k}" data-k="op${k}" aria-expanded="${on}"><span>${l}</span><b data-ov="${k}">${v}</b>${ic('down')}</button>${on ? `<div class="opb">${body()}</div>` : ''}</div>`; };
const FREQ = [[1, 'כל יום'], [7, 'כל שבוע'], [14, 'כל שבועיים'], [30, 'כל חודש']], usualFreq = n => FREQ.some(f => f[0] === Number(n));
const dayWord = n => Number(n) === 1 ? 'יום' : 'ימים', okDays = n => Math.min(365, Math.max(1, Math.round(Number(n)) || 1));
/* a new number of days, from the buttons or typed. far keeps the number on screen also when it happens to be a week or a month */
const setDays = n => { draft.every = okDays(n); draft.far = true; if (draft.day != null && draft.day !== '') draft.start = naturalStart(draft); };
/* while typing, only what depends on the number is redrawn, so the keyboard stays open */
function typeDays(el) {
  const t = el.value.replace(/\D/g, ''); if (t !== el.value) el.value = t; if (!Number(t)) return;
  setDays(t); $('#every-w').textContent = dayWord(draft.every); const w = $('#dlg [data-ov=when]'); if (w) w.innerHTML = optText.when();
  if (draft.open === 'when') $('#dlg .opt.on .opb').innerHTML = whenFld();
}
document.addEventListener('focusin', e => { if (e.target.id === 'd-every') setTimeout(() => e.target.select()); });
document.addEventListener('focusout', e => { if (e.target.id === 'd-every' && draft?.every) e.target.value = draft.every; });
const whenFld = () => (Number(draft.every) === 1 && six() ? `<h3 class="f3">כמה פעמים ביום?</h3>${seg('times', [[1, 'פעם אחת'], [2, 'פעמיים'], [3, '3'], [4, '4']])}` : '') + dayFld() + startFld();
const freqFld = () => { const cur = draft.type === 'task' ? 'once' : draft.onNeed ? 'need' : draft.far || !usualFreq(draft.every) ? 'x' : String(draft.every);
  return fld('כל כמה זמן?', `<div class="seg fq" role="group">${[...(draft.id ? [] : [['once', 'פעם אחת']]), ...FREQ, ...(eleven() ? [['need', 'כשצריך']] : []), ['x', 'אחר']].map(([v, l]) => `<button data-act="freq" data-v="${v}" data-k="fq${v}" aria-pressed="${cur === String(v)}">${l}</button>`).join('')}</div>`
    + (cur === 'x' ? `<div class="step" style="margin-top:12px"><button data-act="step" data-v="1" data-k="s+" aria-label="עוד יום">+</button><label><span>כל</span><input id="d-every" data-f="every" data-k="every" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" aria-label="כל כמה ימים" value="${draft.every}"><span id="every-w">${dayWord(draft.every)}</span></label><button data-act="step" data-v="-1" data-k="s-" aria-label="פחות יום">−</button></div>` : cur === 'need' ? needNote() : '')); };
/* waiting right now? then here is also where to say it isn't needed after all */
const needNote = () => { const c = draft.id && chores.find(x => x.id === draft.id), on = c && c.onNeed && needed(c); return `<p class="note">${on ? 'מחכה עכשיו ברשימה.' : 'בלי תאריך ובלי איחור. מחכה בצד, ועולה לרשימה כשלוחצים ״צריך עכשיו״.'}</p>${on ? `<button class="link" data-act="need" data-v="" data-id="${esc(c.id)}" data-k="unneed">כבר לא צריך</button>` : ''}`; };
const optText = {
  who: () => { const d = draft, n = l => l.map(id => esc(memberOf(id)?.name || '')).join(', '); return d.own === 'turn' ? d.rotate.length ? `בתורות: ${n(d.rotate)}` : 'בתורות' : d.forWho.length ? n(d.forWho) : d.own === 'some' ? 'בוחרים מי' : 'של כולם'; },
  when: () => { const d = draft, T = today(), n = nextAt(d), many_ = Number(d.every) === 1 && d.times > 1 ? `${timesW(d.times)} ביום, ` : ''; return many_ + (weekly(d.every) && d.day !== '' ? `ב${dayW(Number(d.day))}` : !n || n < T ? 'מחכה עכשיו' : n === T ? 'מהיום' : n === shift(T, 1) ? 'ממחר' : fmt(n)); },
  room: () => draft.split ? 'בכמה אזורים' : esc(ROOMS[draft.room] || ROOMS[roomFor(draft.name || '')]), points: () => ptsW(Number(draft.points)), icon: () => emo(draft.icon || guessIcon(draft.name || ''))
};
const whoRow = () => people().length < 2 ? '' : optRow('who', 'של מי?', optText.who(), () => draft.type === 'chore' && more() ? turnFld() : forFld());
const menuRow = (act, i, l, x = '', sub = '') => `<button class="menu" data-act="${act}" ${x}>${ic(i)}<span>${l}${sub ? `<small>${sub}</small>` : ''}</span></button>`;
/* who and when, after a quick tick: opens on what was written, any order, and nothing changes until it is saved */
const openFix = id => { const l = logs.find(x => x.id === id), T = today(); if (l) open_({type: 'fix', log: id, title: l.title, who: l.who.slice(), date: l.date, w: l.date === T ? '0' : l.date === shift(T, -1) ? '1' : 'd', multi: people().length > 2 && l.who.length > 1}); };
function fixFld() {
  const d = draft, all = people().map(m => m.id), p = adult() ? order() : [me(), ...(teamOn() ? kids().filter(m => m.id !== me()?.id) : [])].filter(Boolean), two = all.length === 2 && p.length === 2, same = l => l.length === d.who.length && l.every(i => d.who.includes(i));
  const b = (ids, l, on) => `<button style="${bg(ids)}" data-act="fwho" data-v="${ids.join()}" data-k="fw${ids.join()}" aria-pressed="${on}">${esc(l)}</button>`;
  return (p.length < 2 ? '' : fld(d.multi ? 'מי היה שותף?' : 'מי עשה את זה?', `<div class="whos many sel" style="grid-template-columns:repeat(auto-fit,minmax(92px,1fr))" role="group">${p.map(m => b([m.id], m.name, d.multi ? d.who.includes(m.id) : same([m.id]))).join('')}${two ? b(all, 'ביחד', same(all)) : ''}</div>${p.length > 2 || p.length === 2 && !two ? `<div class="seg" style="margin-top:14px"><button data-act="fmulti" data-k="fmulti" aria-pressed="${!!d.multi}">כמה ביחד</button></div>` : ''}`))
    + fld('מתי?', `<div class="seg" role="group">${[['0', 'היום'], ['1', 'אתמול'], ...(adult() ? [['d', 'תאריך אחר']] : [])].map(([v, l]) => `<button data-act="fwhen" data-v="${v}" data-k="fd${v}" aria-pressed="${d.w === v}">${l}</button>`).join('')}</div>${d.w === 'd' ? `<input type="date" data-f="date" data-k="fdate" aria-label="תאריך" style="margin-top:12px" max="${today()}" value="${esc(d.date)}">` : ''}`);
}
async function saveFix(d) {
  const bad = m => { d.err = m; paintSheet(); }, l = logs.find(x => x.id === d.log); if (!l) return close_();
  if (!d.who.length) return bad('בוחרים מי עשה את זה.'); if (!d.date || d.date > today()) return bad('צריך תאריך שכבר היה.');
  if (!dirty(d)) return close_();
  /* a child may add and take back their own, not edit: so theirs is written again, and only then the first one goes */
  if (!await run(() => write(DONE, async () => { if (adult()) return api.update('log', l.id, {who: d.who, date: d.date}); await api.insert('log', {...logBack(l), id: uid(), who: d.who, date: d.date}); await api.remove('log', l.id); }))) return;
  close_(); if (openCount()) $('#yay')?.remove(); toast(`עודכן: ${people().length > 1 ? nameOf(d.who) + ', ' : ''}${d.date === today() ? 'היום' : d.date === shift(today(), -1) ? 'אתמול' : fmt(d.date)}`);
}
const FORM_SHEETS = {
  fix: () => [esc(draft.title), fixFld(), 1],
  task: () => [draft.id ? 'עריכת משימה' : 'מה להוסיף?', inp('name', 'מה צריך לעשות?', 'maxlength="80" placeholder="למשל: לאסוף חבילה"') + (draft.id ? '' : freqFld()) + `<div class="fold">${whoRow()}</div>` + pastBtn(), 1],
  chore: () => { const id = draft.id, n = id ? logs.filter(l => l.choreId === id).length : 0, x = `data-id="${esc(id || '')}" data-v="${esc(id || '')}"`;
    return [id ? 'עריכת מטלה' : 'מה להוסיף?', inp('name', 'מה צריך לעשות?', 'maxlength="60" placeholder="למשל: להשקות עציצים"') + freqFld() + `<div class="fold">${whoRow()}`
      + (draft.onNeed ? '' : optRow('when', 'מתי?', optText.when(), whenFld))
      + (draft.all ? optRow('room', 'איפה בבית?', optText.room(), roomFld) + optRow('points', 'כמה זה שווה?', optText.points(), () => seg('points', LEVEL)) + optRow('icon', 'סמל', optText.icon(), () => seg('icon', Object.keys(EMO).map((e, i) => [e, emo(e), `aria-label="${EMO_HE[i]}"`]), 'icons')) : '') + '</div>'
      + `<button class="link moreb" data-act="all" data-k="all" aria-expanded="${!!draft.all}">${draft.all ? 'פחות אפשרויות' : 'עוד אפשרויות'}</button>`
      + (id ? !draft.all ? '' : `<div class="mns">${reminders ? menuRow('remind', 'bell', 'תזכורת למטלה', x) : ''}${reminders && adult() && reachable().length > 1 ? menuRow('nudge', 'mail', 'להזכיר למישהו עכשיו', x) : ''}${n ? menuRow('history', 'cal', 'מתי עשינו את זה', x, n > 1 ? `${n} פעמים עד היום` : '') : ''}${menuRow('add-log', 'check', 'לרשום שכבר נעשה', x)}</div>` : pastBtn()), 1]; },
  /* the settings: who lives here, and five doors instead of one long page */
  settings: () => ['הגדרות', fld('מי גר כאן?', living().map(m => { const can = adult() || m.id === me()?.id; return `<button class="mem" data-act="member" data-id="${m.id}" data-k="mm${m.id}" ${can ? '' : 'disabled style="opacity:1"'}>${portrait(m)}<span>${esc(m.name)}${m.id === me()?.id ? ' (זה אני)' : ''}<small>${m.kind === 'pet' ? PETS[lookOf(m).pet] : roleOf(m) + (m.userId ? '' : ', בלי חשבון')}</small></span>${can ? ic('next') : ''}</button>`; }).join('')
      + (adult() ? `<div class="two"><button class="btn q" data-act="member">+ להוסיף</button>${people().some(m => !m.userId) ? '<button class="btn" data-act="invites">להזמין</button>' : ''}</div>` : ''))
    + `<div class="mns big">${mailMenu()}${menuRow('sub', 'bulb', 'איך נוח לך?', 'data-v="prefs"', lite() ? 'רשימה פשוטה' : 'בית עם ציורים')}${adult() ? menuRow('sub', 'home', 'הבית והמטלות', 'data-v="homeset"', 'שם, חדרים, מטלות נפוצות') : ''}${reminders ? menuRow('reminders', 'bell', 'תזכורות') : ''}${more() ? menuRow('sub', 'gift', 'פרסים והפתעות', 'data-v="joys"') : ''}${menuRow('sub', 'lock', 'חשבון ובתים', 'data-v="account"')}${menuRow('sub', 'heart', 'עזרה וצרו קשר', 'data-v="help"')}</div>`],
  prefs: () => ['איך נוח לך?', prefFld()],
  homeset: () => ['הבית והמטלות', inp('title', 'שם הבית', 'maxlength="30"') + fld('כמה שווה משימה חד־פעמית?', seg('tp', [[1, 'בועה'], [2, '2 בועות'], [3, '3 בועות']])) + `<div class="mns">${canArrange() ? menuRow('rooms', 'home', 'לסדר את החדרים') : ''}${menuRow('starters', 'broom', 'מטלות נפוצות להוספה')}</div>`, 1],
  joys: () => ['פרסים והפתעות', `<div class="mns">${menuRow('prize', 'gift', people().length > 1 ? 'הפרס המשותף' : 'הפרס שלי')}${sockMenu()}${adult() && kids().length ? (home.teamMode ? menuRow('team', 'star', 'בונוס עבודת צוות לילדים') : '') + menuRow('words', 'heart', 'מילה טובה לילדים') : ''}${canAllow() ? menuRow('allowance', 'gift', `דמי כיס ${SOON}`) : ''}</div>`],
  account: () => ['חשבון ובתים', `<div class="mns">${homes.filter(h => h.id !== home.id).map(h => menuRow('switch', 'home', `לעבור אל ${esc(h.name)}`, `data-v="${h.id}"`)).join('')}${menuRow('newhome', 'plus', 'לפתוח עוד בית')}${api.demo ? '' : menuRow('password', 'lock', 'החלפת סיסמה')}${menuRow('signout', 'out', api.demo ? 'יציאה ומחיקת גרסת הניסיון' : 'יציאה מהחשבון')}</div>`],
  help: () => ['עזרה וצרו קשר', `<div class="mns">${menuRow('tour', 'bulb', 'איך זה עובד?')}${menuRow('contact', 'mail', 'לכתוב לנו')}</div>${sign()}`]
};
const pastBtn = () => draft.id ? '' : '<button class="link moreb" data-act="kind" data-v="log" data-k="kindlog">כבר נעשה? לרשום ביצוע מהעבר</button>';

/* ---------- leaving: a word that says where it goes, and a question only when something would be lost ---------- */
const LOOSE = ['back', 'err', 'sure', 'ask', 'open', 'all', 'far', 'snap', 'sel', 'swap', 'fresh', 'w', 'multi'];
const shot = d => JSON.stringify(d, (k, v) => LOOSE.includes(k) ? undefined : v);
const dirty = d => !d.hasSave ? false : !d.id && ['task', 'chore'].includes(d.type) ? !!clean(d.name) : shot(d) !== d.snap;
const sheetHead = title => `<div class="dh">${draft.back ? `<button class="wayb" data-act="close" data-k="hback">${ic('back')}חזרה</button>` : ''}<h2>${title}</h2>${draft.back ? '' : `<button class="wayb x" data-act="close" data-k="hx">סגירה${ic('x')}</button>`}</div>`;
const sheetFoot = (d, save) => save ? `<div class="df"><button class="btn" data-act="save" data-k="fsave">${save}</button></div>` : '';
/* a question that must be noticed: it jumps to the middle and everything behind it goes dark. Any answer closes it, and so does a tap beside it */
function askPop(q, note, buttons) { const p = $('#askd'); p.innerHTML = `<b id="ask-q">${q}</b>${note ? `<p>${note}</p>` : ''}${buttons}<button class="link" data-act="stay">${buttons.includes('data-act="save"') ? 'להמשיך לערוך' : 'ביטול'}</button>`; if (!p.open) p.showModal(); }
const askSure = (q, note, act, word, id = '') => askPop(q, note, `<button class="btn del" data-act="${act}" data-v="yes" data-id="${esc(id)}">${word}</button>`);
$('#askd').addEventListener('click', e => { if (e.target === e.currentTarget || e.target.closest('[data-act]')) e.currentTarget.close(); });
function leave_() { if (draft && dirty(draft)) return askPop('לשמור את השינויים?', '', '<button class="btn" data-act="save">שמירה</button><button class="btn q" data-act="cancel">לא לשמור</button>'); close_(); }

/* the phone's own back button, or a swipe, closes what is open instead of leaving the site */
const topLayer = () => {
  if ($('#askd').open) return () => $('#askd').close();
  if ($('#studio')?.open) return () => studio.leave(); if ($('#recap')) return () => $('#recap [data-r=x]')?.click(); if (draft) return leave_;
  if (g && $('#gate').classList.contains('on')) return {home3: G.to1, home1: G.toquick, mail: G.back, quick: homes.length ? G.cancel : null}[g.view] || null;
  if (pick) return () => { pick = null; render(); }; if (room) return () => ACT.room(room); if (ready && tab !== 'home') return () => ACT.tab('home'); return null;
};
const holdBack = () => { if (!history.state?.in && topLayer()) history.pushState({in: 1}, ''); };
addEventListener('click', () => setTimeout(holdBack, 60));
addEventListener('popstate', () => { const f = topLayer(); if (!f) return history.back(); f(); setTimeout(holdBack, 60); });

const FORM_ACT = {
  fwho: v => { const d = draft, ids = v.split(','); if (!d.multi) d.who = ids; else if (adult() || v !== me()?.id) d.who = d.who.includes(v) ? d.who.filter(x => x !== v) : [...d.who, v]; d.err = ''; paintSheet(); },
  fmulti: () => { const d = draft; d.multi = !d.multi; if (!d.multi && d.who.length > 1) d.who = [d.who.includes(me()?.id) ? me().id : d.who[0]]; paintSheet(); },
  fwhen: v => { const d = draft; d.w = v; if (v !== 'd') d.date = shift(today(), -v); d.err = ''; paintSheet(); },
  opt: v => { draft.open = draft.open === v ? '' : v; paintSheet(); $('#dlg .opt.on')?.scrollIntoView({block: 'nearest', behavior: calmMotion() ? 'auto' : 'smooth'}); },
  all: () => { draft.all = !draft.all; if (!draft.all && ['room', 'points', 'icon'].includes(draft.open)) draft.open = ''; paintSheet(); },
  freq: v => { if (v === 'once') { if (draft.type !== 'task') ACT.kind('task'); return; } if (draft.type === 'task') ACT.kind('chore'); if (draft.type !== 'chore') return;
    draft.onNeed = v === 'need'; if (draft.onNeed) { draft.far = false; if (draft.open === 'when') draft.open = ''; return paintSheet(); }
    draft.far = v === 'x'; if (v !== 'x') draft.every = Number(v); else if (usualFreq(draft.every)) draft.every = 3; if (draft.day != null && draft.day !== '') draft.start = naturalStart(draft); paintSheet(); },
  sub: v => open_({type: v, back: draft, ...(v === 'homeset' ? {title: home.name, tp: taskPts()} : {})}), cancel: () => close_(), stay: () => {}
};
/* the hint inside an empty date field looks at the attribute, so the attribute follows what was picked */
document.addEventListener('input', e => { if (/^(date|time)$/.test(e.target.type)) e.target.setAttribute('value', e.target.value); });
