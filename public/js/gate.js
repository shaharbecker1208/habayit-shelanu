/* ---------- everything before the house: sign in, join by invite, open a home ---------- */
const COLORS = ['#0ea5e9','#f43f8e','#ff6a55','#0fb3a2','#4b7bff','#a855f7','#f59e0b','#16a34a','#d62839','#8ac926','#8d5a3b','#5c6b8a','#f7a8c9','#1e3a8a','#5eead4','#fde047','#7e1f86','#365314','#c4b5fd','#fdba74'];
const HOME_KINDS = {couple: ['זוג', ['adult', 'adult']], family: ['משפחה', ['adult', 'adult', 'child']], roommates: ['שותפים', ['adult', 'adult', 'adult']], solo: ['אני לבד', ['adult']]};
const KIND = {adult: 'מבוגר/ת', child: 'ילד/ה', pet: 'חיית מחמד'};
/* everyone new gets a colour nobody in the home has yet */
const newMember = (kind, i, used = []) => ({key: uid(), kind, name: '', color: COLORS.find(c => used.length && !used.some(m => m.color === c)) || COLORS[i % COLORS.length], look: kind === 'pet' ? {pet: 'dog', fur: FUR[0]} : {skin: SKIN[1], hair: ['short', 'long', 'curly', 'pony', 'bun'][i % 5], hairColor: HAIR[i % 4], extra: 'none'}});
/* starters: [name, every, points, room, icon, who it suits] */
const STARTERS = [['שטיפת רצפה', 7, 3, 'living', '🧹'], ['זריקת זבל', 3, 1, 'kitchen', '🗑️'], ['כלים', 1, 1, 'kitchen', '🍽️'], ['כביסה', 4, 1, 'laundry', '🧺'], ['קיפול כביסה', 4, 2, 'laundry', '👕'], ['ניקוי שירותים ומקלחת', 7, 3, 'bath', '🚽'], ['ניקיון מטבח', 7, 2, 'kitchen', '🧽'], ['החלפת מצעים', 14, 2, 'bed', '🛏️'], ['ניקוי אבק', 14, 1, 'living', '🧽'], ['השקיית עציצים', 4, 1, 'balcony', '🪴'], ['קניות בסופר', 7, 2, 'kitchen', '🛒'],
  ['סידור החדר', 2, 1, 'bed', '🛏️', 'child'], ['סידור צעצועים', 1, 1, 'living', '🧺', 'child'], ['עריכת שולחן', 1, 1, 'kitchen', '🍽️', 'child'], ['טיול עם הכלב', 1, 1, 'living', '🐾', 'dog'], ['ניקוי ארגז חול', 2, 2, 'bath', '🐾', 'cat'], ['ניקוי הכלוב', 7, 2, 'living', '🐾', 'cage'], ['האכלת חיית המחמד', 1, 1, 'kitchen', '🐾', 'pet']];
let g = null;
const gate = {
  show(x) { g = {...g, ...x}; this.paint(); $('#gate').classList.add('on'); document.documentElement.style.overflow = 'hidden'; $('#gate').scrollTop = 0; },
  hide() { $('#gate').classList.remove('on'); document.documentElement.style.overflow = ''; g = null; },
  paint() {
    const n = $('#gate'), y = n.scrollTop, k = document.activeElement?.dataset?.k;
    n.innerHTML = `<div class="box">${VIEWS[g.view]()}${/^(home|edit)/.test(g.view) && !homes.length ? wayOut() : ''}</div>`; const s = n.querySelector('.hero'); if (s) { const h = tidyHouse(); s.prepend(h); }
    n.scrollTop = y; if (k) n.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({preventScroll: true});
  },
  err(m) { g.err = m; g.wait = false; this.paint(); }
};
const gErr = () => g.err ? `<p class="err" role="alert">${esc(g.err)}</p>` : '';
const gBtn = (act, l, cls = '') => `<button class="btn ${cls}" data-g="${act}" data-k="${act}" ${g.wait ? 'disabled' : ''}>${g.wait && !cls ? 'רגע…' : l}</button>`;
const gIn = (k, l, x = '') => `<label class="f"><span>${l}</span><input data-gf="${k}" data-k="gf${k}" value="${esc(g[k] || '')}" ${x}></label>`;
const steps = n => `<div class="bar" role="img" aria-label="שלב ${n} מתוך 3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>`;
/* the look editor, shared by set-up and settings. attr: which data attribute carries the choice */
function lookEditor(m, attr, others = []) {
  const taken = new Map(m.kind === 'pet' ? [] : others.filter(o => o.kind !== 'pet').map(o => [String(o.color).toLowerCase(), o]));
  const l = lookOf(m), b = (f, v, label, on) => `<button type="button" ${attr}="${f}" data-v="${esc(v)}" data-k="lk${f}${esc(v)}" aria-pressed="${on}">${label}</button>`;
  const sw = (f, list, cur, t) => `<div class="sw" role="group" aria-label="${t}">${list.map(c => `<button type="button" ${attr}="${f}" data-v="${c}" data-k="lk${f}${c}" style="background:${c}" aria-label="${t} ${c}" aria-pressed="${cur === c}"></button>`).join('')}</div>`;
  const sg = (f, o, cur) => `<div class="seg">${Object.entries(o).map(([k, t]) => b(f, k, t, k === cur)).join('')}</div>`;
  return portrait(m, 'stage') + (m.kind === 'pet' ? fld('איזו חיה?', sg('pet', PETS, l.pet)) + fld('צבע הפרווה או הנוצות', sw('fur', FUR, l.fur, 'צבע')) + fld('צבע הקולר', sw('color', COLORS, m.color, 'צבע'))
    : fld('צבע הבגדים', `<div class="sw" role="group" aria-label="צבע">${COLORS.map(c => { const o = taken.get(c); return `<button type="button" ${attr}="color" data-v="${c}" data-k="lkcolor${c}" style="background:${c};color:${inkOn(c)}" ${o ? `disabled class="tk" aria-label="הצבע של ${esc(clean(o.name) || 'מישהו אחר')}"` : `aria-label="צבע ${c}"`} aria-pressed="${m.color === c}">${o ? esc([...(clean(o.name) || '?')][0]) : ''}</button>`; }).join('')}</div>${taken.size ? '<p class="note">צבע עם אות כבר שייך למישהו בבית.</p>' : ''}`) + fld('שיער', sg('hair', HAIRS, l.hair) + `<div style="height:12px"></div>` + sw('hairColor', HAIR, l.hairColor, 'צבע שיער')) + fld('גוון עור', sw('skin', SKIN, l.skin, 'גוון')) + fld('ועוד משהו', sg('extra', EXTRAS, l.extra)));
}
const setLook = (m, f, v) => f === 'color' ? {...m, color: v} : {...m, look: {...lookOf(m), [f]: v}};
const suits = s => { const p = g.members.filter(m => m.kind === 'pet').map(m => m.look.pet); return !s[5] || (s[5] === 'child' ? g.members.some(m => m.kind === 'child') : s[5] === 'pet' ? p.length : s[5] === 'cage' ? p.some(x => x === 'rabbit' || x === 'bird') : p.includes(s[5])); };

/* nobody gets stuck in setup: back to the sign-in page from the trial, or out of the wrong account */
const wayOut = () => `<p class="note" style="text-align:center;margin-top:18px">${api.demo ? 'זאת גרסת הניסיון' : `נכנסת עם <bdi>${esc(user?.email)}</bdi>`}</p><button class="link" data-g="leave" data-k="leave" style="margin-top:0">${api.demo ? 'חזרה למסך הכניסה' : 'יציאה מהחשבון'}</button>`;
const leaveDemo = () => { LS.set('habayit.mode', null); LS.set('habayit.home', null); location.href = location.pathname; };
const VIEWS = {
  auth: () => `<div class="hero"><h1>הבית שלנו</h1><p>${g.invite ? `${esc(g.invite.member)}, מחכים לך ב״${esc(g.invite.home)}״` : g.friend ? `״${esc(g.friend)}״ רוצים להיות בית חבר שלכם. נכנסים או נרשמים, ומאשרים` : 'מטלות הבית, אבל בכיף'}</p></div><form class="panel" data-gs="${g.up ? 'up' : 'in'}">
    <h2>${g.up ? 'נעים להכיר' : 'טוב שחזרת'}</h2>${gIn('email', 'אימייל', 'type="email" dir="ltr" autocomplete="email" required')}${gIn('pw', 'סיסמה', `type="${g.show ? 'text' : 'password'}" dir="ltr" autocapitalize="none" autocorrect="off" spellcheck="false" minlength="8" autocomplete="${g.up ? 'new-password' : 'current-password'}" required`)}
    <button type="button" class="link" data-g="show" data-k="show" aria-pressed="${!!g.show}">${g.show ? 'הסתרת הסיסמה' : 'הצגת הסיסמה'}</button>
    ${g.up ? '<p class="note">לפחות 8 תווים.</p>' : ''}${gErr()}<button class="btn" ${g.wait ? 'disabled' : ''}>${g.wait ? 'רגע…' : g.up ? 'הרשמה' : 'כניסה'}</button>
    <button type="button" class="link" data-g="flip">${g.up ? 'כבר יש לי חשבון' : 'עוד אין לי חשבון'}</button></form>${g.invite ? '' : '<button class="link" data-g="demo" style="display:block;margin:18px auto 0">לנסות בלי להירשם</button>'}`,
  setup: () => `<div class="hero"><h1>הבית שלנו</h1><p>האתר כמעט מוכן. נשאר לחבר אותו למאגר הנתונים.</p></div><div class="panel"><h2>בינתיים אפשר לשחק</h2><p class="note">מה שעושים בגרסת הניסיון נשמר רק בדפדפן הזה.</p>${gBtn('demo', 'לנסות את האפליקציה')}</div>`,
  mail: () => `<div class="hero"><h1>בדקו את המייל</h1><p>שלחנו קישור אישור אל <bdi>${esc(g.email)}</bdi></p></div><div class="panel">${gBtn('back', 'אישרתי, אפשר להיכנס')}</div>`,
  join: () => `<div class="hero"><h1>${esc(g.invite.home)}</h1><p>${esc(g.invite.member)}, מחכים לך בפנים</p></div><div class="panel">${gErr()}${gBtn('join', 'כניסה הביתה')}${gBtn('nojoin', 'לא עכשיו', 'q')}</div>`,
  gone: () => `<div class="hero"><h1>הקישור כבר לא פעיל</h1><p>כל הזמנה טובה לפעם אחת ולשבועיים. אפשר לבקש קישור חדש.</p></div><div class="panel">${gBtn('nojoin', 'המשך')}</div>`,
  home1: () => `<div class="panel">${steps(1)}<h2>מי גר בבית?</h2><div class="kinds" role="group">${Object.entries(HOME_KINDS).map(([k, [l, ks]]) => `<button data-g="kind" data-v="${k}" data-k="hk${k}" aria-pressed="${g.kind === k}">${familySvg(false, ks.map((x, i) => newMember(x, i)), 60)}${l}</button>`).join('')}</div>${gIn('title', 'איך קוראים לבית?', 'maxlength="30" placeholder="הבית שלנו"')}${gErr()}${gBtn('to2', 'המשך')}${homes.length ? gBtn('cancel', 'ביטול', 'q') : ''}</div>`,
  home2: () => `<div class="panel">${steps(2)}<h2>הדיירים</h2><p class="note">לוחצים על דמות כדי לתת לה שם ולהלביש אותה. הראשונה היא שלך.</p><div style="margin-top:14px">${g.members.map((m, i) => `<button class="mem" data-g="edit" data-v="${m.key}" data-k="m${m.key}">${portrait(m)}<span>${esc(m.name) || (i ? 'בלי שם' : 'זאת הדמות שלך')}<small>${KIND[m.kind]}${m.kind === 'pet' ? ` · ${PETS[m.look.pet]}` : ''}</small></span>${ic('gear')}</button>`).join('')}</div>
    <div class="adds">${[['adult', 'מבוגר'], ['child', 'ילד'], ['pet', 'חיה']].map(([k, l]) => `<button class="btn" data-g="add" data-v="${k}" data-k="add${k}">+ ${l}</button>`).join('')}</div>${gErr()}${gBtn('to3', 'המשך')}${gBtn('to1', 'חזרה', 'q')}</div>`,
  edit: () => { const m = g.members.find(x => x.key === g.key), i = g.members.indexOf(m); return `<div class="panel"><h2>${i ? KIND[m.kind] : 'הדמות שלך'}</h2><label class="f"><span>שם</span><input data-gm="name" data-k="gmname" maxlength="20" value="${esc(m.name)}" autocomplete="off"></label>${lookEditor(m, 'data-gl', g.members.filter(x => x !== m))}${gErr()}${gBtn('done', 'זהו')}${i ? gBtn('drop', 'הסרה', 'del') : ''}</div>`; },
  home3: () => `<div class="panel">${steps(3)}<h2>עם מה מתחילים?</h2><p class="note">אפשר לשנות הכול אחר כך.</p><div style="margin-top:10px">${STARTERS.map((s, i) => suits(s) ? `<button class="chk" data-g="pick" data-v="${i}" data-k="st${i}" aria-pressed="${g.picks.has(i)}"><i>${ic('check')}</i><span>${s[0]}<small>${freq(s[1])} · ${ptsW(s[2])}</small></span></button>` : '').join('')}</div>
    <label class="menu" style="cursor:pointer">${ic('link')}<span>${g.old ? `יעברו גם ${g.old.collections.log.length} רישומים מהאפליקציה הקודמת` : 'יש לי קובץ מהאפליקציה הקודמת'}</span><input type="file" id="g-file" accept=".json,application/json" hidden></label>${gErr()}${gBtn('create', 'פותחים את הבית')}${gBtn('to2', 'חזרה', 'q')}</div>`
};
const authErr = e => ({invalid_credentials: 'האימייל או הסיסמה לא נכונים.', user_already_exists: 'כבר יש חשבון עם האימייל הזה.', weak_password: 'הסיסמה קלה מדי לניחוש. נסו אחת אחרת.', email_not_confirmed: 'צריך קודם לאשר את המייל ששלחנו.', signup_disabled: 'ההרשמה סגורה כרגע.', email_address_invalid: 'האימייל לא נראה תקין.', over_request_rate_limit: 'יותר מדי ניסיונות. נסו שוב עוד כמה דקות.', over_email_send_rate_limit: 'יותר מדי ניסיונות. נסו שוב עוד כמה דקות.'})[e?.code] || 'לא הצלחנו להתחבר. בדקו את החיבור ונסו שוב.';
const inviteCode = () => new URLSearchParams(location.search).get('join');
const dropInvite = () => history.replaceState(null, '', location.pathname);
/* phones can fill the fields in without telling the page, so read what is really there */
const gRead = () => document.querySelectorAll('#gate [data-gf]').forEach(n => g[n.dataset.gf] = n.value);
const HEB = /[\u0590-\u05ff]/;
const G = {
  show: () => { gRead(); gate.show({show: !g.show}); },
  flip: () => gate.show({up: !g.up, err: ''}), back: () => gate.show({view: 'auth', up: false, err: ''}), cancel: () => gate.hide(),
  leave: () => api.demo ? leaveDemo() : ACT.signout(),
  demo: () => { LS.set('habayit.mode', 'demo'); location.href = location.pathname; },
  kind: v => { g.kind = v; g.members = HOME_KINDS[v][1].map((k, i) => ({...newMember(k, i), name: g.members?.[i]?.kind === k ? g.members[i].name : ''})); gate.paint(); },
  to1: () => gate.show({view: 'home1', err: ''}),
  to2: () => { if (!g.kind) return gate.err('בוחרים מי גר בבית.'); gate.show({view: 'home2', err: ''}); },
  add: v => { if (g.members.length >= 20) return; const m = newMember(v, g.members.length, g.members); g.members.push(m); gate.show({view: 'edit', key: m.key, err: ''}); },
  edit: v => gate.show({view: 'edit', key: v, err: ''}),
  drop: () => { g.members = g.members.filter(m => m.key !== g.key); gate.show({view: 'home2', err: ''}); },
  done: () => { const m = g.members.find(x => x.key === g.key); m.name = clean(m.name); if (!m.name) return gate.err('חסר שם.'); gate.show({view: 'home2', err: ''}); },
  to3: () => { const i = g.members.findIndex(m => !clean(m.name)); if (i >= 0) { gate.show({view: 'edit', key: g.members[i].key}); return gate.err(i ? 'איך קוראים לדמות הזאת?' : 'איך קוראים לך?'); } gate.show({view: 'home3', err: '', picks: g.picks || new Set([0, 1, 3, 5, 6, ...STARTERS.keys()].filter(i => STARTERS[i][5] || i < 7 && i !== 2 && i !== 4))}); },
  pick: v => { v = +v; g.picks.has(v) ? g.picks.delete(v) : g.picks.add(v); gate.paint(); },
  create: async () => {
    g.wait = true; g.err = ''; gate.paint();
    try {
      const id = g.made ||= await api.createHome(clean(g.title) || 'הבית שלנו', g.kind, g.members.map(({name, kind, color, look}) => ({name, kind, color, look})), 0);
      if (g.old) await importOld(id, g.old);
      else { const l = [...g.picks].map(i => STARTERS[i]).filter(suits); if (l.length) await api.insert('chores', l.map(s => ({homeId: id, name: s[0], everyDays: s[1], points: s[2], room: s[3], icon: s[4]}))); }
      LS.set('habayit.home', id); await boot();
    } catch (e) { console.error(e); gate.err('משהו השתבש. נסו שוב.'); }
  },
  join: async () => { g.wait = true; gate.paint(); try { LS.set('habayit.home', await api.join(inviteCode())); dropInvite(); await boot(); } catch { gate.show({view: 'gone', wait: false}); } },
  nojoin: () => { dropInvite(); g = null; boot(); }
};
$('#gate').addEventListener('click', e => {
  const n = e.target.closest('[data-g],[data-gl]'); if (!n || n.disabled) return;
  if (n.dataset.gl) { const i = g.members.findIndex(x => x.key === g.key); g.members[i] = setLook(g.members[i], n.dataset.gl, n.dataset.v); return gate.paint(); }
  e.preventDefault(); G[n.dataset.g](n.dataset.v);
});
$('#gate').addEventListener('input', e => { const d = e.target.dataset; if (d.gf) g[d.gf] = e.target.value; if (d.gm) g.members.find(x => x.key === g.key)[d.gm] = e.target.value; });
$('#gate').addEventListener('change', async e => { if (e.target.id !== 'g-file') return; try { const o = JSON.parse(await e.target.files[0].text()); if (!Array.isArray(o.collections?.log)) throw 0; g.old = o; g.err = ''; gate.paint(); } catch { gate.err('זה לא קובץ של האפליקציה הקודמת.'); } });
$('#gate').addEventListener('submit', async e => {
  e.preventDefault(); if (g.wait) return; gRead(); const up = g.up;
  if (up && HEB.test(g.pw)) { g.show = true; return gate.err('בסיסמה יש אותיות בעברית. כדאי לעבור למקלדת באנגלית.'); } g.wait = true; g.err = ''; gate.paint();
  try { if (up) { if (!await api.signUp(g.email.trim(), g.pw)) return gate.show({view: 'mail', wait: false, pw: ''}); } else await api.signIn(g.email.trim(), g.pw); g.pw = ''; await boot(); }
  catch (x) { gate.err(authErr(x) + (x?.code === 'invalid_credentials' ? HEB.test(g.pw) ? ' בסיסמה יש אותיות בעברית, אולי המקלדת בשפה הלא נכונה.' : ' אפשר ללחוץ על ״הצגת הסיסמה״ ולבדוק.' : '')); }
});

/* ---------- bring everything over from the first version (its JSON export) ---------- */
async function importOld(home, file) {
  const C = file.collections, get = k => (C[k] || []).map(x => ({...x.data, id: x.id})), hh = (C.settings || []).find(x => x.id === 'household')?.data?.members || {};
  const ms = await api.load('members', home), ppl = ms.filter(m => m.kind !== 'pet').sort((a, b) => a.sort - b.sort), who = {};
  const used = new Set(); for (const k of ['a', 'b']) { const m = ppl.find(x => clean(x.name) === clean(hh[k]?.name)); if (m) { who[k] = m.id; used.add(m.id); } }
  for (const k of ['a', 'b']) who[k] ||= (m => { if (!m) throw new Error('need two people'); used.add(m.id); return m.id; })(ppl.find(x => !used.has(x.id)));
  const w = v => v === 'both' ? [who.a, who.b] : [who[v]], ids = new Map(), nid = o => { const n = uid(); ids.set(o, n); return n; }, iso = t => new Date(t || Date.now()).toISOString(), p3 = v => Math.min(3, Math.max(1, Number(v) || 1));
  const logs0 = get('log').filter(l => l.date && ['a', 'b', 'both'].includes(l.who)), has = new Set(logs0.map(l => l.ref));
  await api.insert('chores', get('chores').map(c => ({id: nid(c.id), homeId: home, name: c.name, icon: c.icon || guessIcon(c.name), room: c.room || guessRoom(c.name), everyDays: Number(c.everyDays) || 7, points: p3(c.points), baseDone: has.has(c.id) ? null : c.lastDone || null})));
  await api.insert('tasks', get('tasks').map(t => ({id: nid(t.id), homeId: home, title: t.title, date: t.date})));
  const ch = new Set(get('chores').map(c => c.id)), tk = new Set(get('tasks').map(t => t.id));
  await api.insert('log', logs0.map(l => { const c = l.kind === 'chore' && ch.has(l.ref), t = l.kind === 'task' && tk.has(l.ref); return {id: uid(), homeId: home, kind: l.kind, choreId: c ? ids.get(l.ref) : null, taskId: t ? ids.get(l.ref) : null, title: l.title || 'מטלה', who: w(l.who), date: l.date, points: p3(l.points), createdAt: iso(l.ts)}; }));
  await api.insert('groceries', get('groceries').map(x => ({id: uid(), homeId: home, name: x.name, qty: x.qty || '', note: x.note || '', cat: x.cat || 'other', got: !!x.got, gotAt: x.gotTs ? iso(x.gotTs) : null, addedBy: who[x.addedWho] || null, createdAt: iso(x.ts)})));
  await api.setUsuals(home, (C.settings || []).find(x => x.id === 'groceryFreq')?.data?.counts || {});
}
