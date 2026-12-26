/* ---------- everything before the house: sign in, join by invite, open a home ---------- */
const COLORS = ['#0ea5e9','#f43f8e','#ff6a55','#0fb3a2','#4b7bff','#a855f7','#f59e0b','#16a34a','#d62839','#8ac926','#8d5a3b','#5c6b8a','#f7a8c9','#1e3a8a','#5eead4','#fde047','#7e1f86','#365314','#c4b5fd','#fdba74'];
const HOME_KINDS = {couple: ['זוג', ['adult', 'adult']], family: ['משפחה', ['adult', 'adult', 'child']], roommates: ['שותפים', ['adult', 'adult', 'adult']], solo: ['אני לבד', ['adult']]};
const KIND = {adult: 'מבוגר/ת', child: 'ילד/ה', pet: 'חיית מחמד'};
/* everyone new gets a colour nobody in the home has yet */
const newMember = (kind, i, used = []) => ({key: uid(), kind, name: '', color: COLORS.find(c => used.length && !used.some(m => m.color === c)) || COLORS[i % COLORS.length], look: kind === 'pet' ? {pet: 'dog', fur: FUR[0]} : {skin: SKIN[2], hair: ['short', 'long', 'curly', 'pony', 'side', 'bun', 'wavy'][i % 7], hairColor: HAIR[[2, 4, 1, 6, 0, 8, 3][i % 7]]}});
/* starters: [name, every, points, room, icon, who it suits] */
const STARTERS = [['שטיפת רצפה', 7, 3, 'living', '🧹'], ['זריקת זבל', 3, 1, 'kitchen', '🗑️'], ['כלים', 1, 1, 'kitchen', '🍽️'], ['כביסה', 4, 1, 'laundry', '🧺'], ['קיפול כביסה', 4, 2, 'laundry', '👕'], ['ניקוי שירותים ומקלחת', 7, 3, 'bath', '🚽'], ['ניקיון מטבח', 7, 2, 'kitchen', '🧽'], ['החלפת מצעים', 14, 2, 'bed', '🛏️'], ['ניקוי אבק', 14, 1, 'living', '🧽'], ['השקיית עציצים', 4, 1, 'balcony', '🪴'], ['קניות בסופר', 7, 2, 'kitchen', '🛒'],
  ['סידור החדר', 2, 1, 'bed', '🛏️', 'child'], ['סידור צעצועים', 1, 1, 'living', '🧺', 'child'], ['עריכת שולחן', 1, 1, 'kitchen', '🍽️', 'child'], ['טיול עם הכלב', 1, 1, 'living', '🐕', 'dog', 3], ['ניקוי ארגז חול', 2, 2, 'bath', '🐾', 'cat'], ['ניקוי הכלוב', 7, 2, 'living', '🐾', 'cage'], ['האכלת חיית המחמד', 1, 1, 'kitchen', '🥣', 'pet', 2]];
let g = null;
const gate = {
  show(x) { g = {...g, ...x}; this.paint(); $('#gate').classList.add('on'); document.documentElement.style.overflow = 'hidden'; $('#gate').scrollTop = 0; D3.gate?.(true); },
  hide() { putDown($('#gate')); $('#gate').classList.remove('on'); document.documentElement.style.overflow = ''; g = null; D3.gate?.(false); },
  paint() {
    const n = $('#gate'), live = D3.on && !ready, y = n.scrollTop, k = document.activeElement?.dataset?.k;
    n.innerHTML = `<div class="box">${VIEWS[g.view]()}${/^(home|quick)/.test(g.view) && !homes.length ? wayOut() : ''}</div>`; const s = n.querySelector('.hero'); n.classList.toggle('live', !!(live && s)); if (s && !live) s.prepend(tidyHouse());
    n.scrollTop = y; if (k) n.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({preventScroll: true});
  },
  err(m) { g.err = m; g.wait = false; this.paint(); }
};
const gErr = () => g.err ? `<p class="err" role="alert">${esc(g.err)}</p>` : '';
const gBtn = (act, l, cls = '') => `<button class="btn ${cls}" data-g="${act}" data-k="${act}" ${g.wait ? 'disabled' : ''}>${g.wait && !cls ? 'רגע…' : l}</button>`;
const gIn = (k, l, x = '') => `<label class="f"><span>${l}</span><input data-gf="${k}" data-k="gf${k}" value="${esc(g[k] || '')}" ${x}></label>`;
const steps = n => `<div class="bar" role="img" aria-label="שלב ${n} מתוך 2">${[1, 2].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>`;
const setLook = (m, f, v) => f === 'color' ? {...m, color: v, look: lookOf(m)} : {...m, look: {...lookOf(m), [f]: v}};
const suits = (s, all = g.members) => { const p = all.filter(m => m.kind === 'pet').map(m => m.look.pet); return !s[5] || (s[5] === 'child' ? all.some(m => m.kind === 'child') : s[5] === 'pet' ? p.length : s[5] === 'cage' ? p.some(x => x === 'rabbit' || x === 'bird') : p.includes(s[5])); };

/* nobody gets stuck in setup: back to the sign-in page from the trial, or out of the wrong account */
const wayOut = () => `<p class="note" style="text-align:center;margin-top:18px">${api.demo ? 'זאת גרסת הניסיון' : `נכנסת עם <bdi>${esc(user?.email)}</bdi>`}</p><button class="link" data-g="leave" data-k="leave" style="margin-top:0">${api.demo ? 'חזרה למסך הכניסה' : 'יציאה מהחשבון'}</button>`;
const leaveDemo = () => { LS.set('habayit.sign', null); LS.set('habayit.mode', null); LS.set('habayit.home', null); location.href = location.pathname; };
/* a stand-in name for whoever has none yet, never the same twice */
const spare = m => { const l = m.kind === 'pet' ? [PETS[m.look.pet]] : m.kind === 'child' ? ['ילד/ה'] : g.kind === 'couple' ? ['החצי השני'] : g.kind === 'roommates' ? ['שותף/ה'] : ['עוד מבוגר/ת'], used = g.members.filter(x => x !== m && x.kind === m.kind).map(x => clean(x.name)), before = g.members.slice(0, g.members.indexOf(m)).filter(x => x.kind === m.kind && (m.kind !== 'pet' || x.look.pet === m.look.pet) && g.members.indexOf(x)).length; let n = before + 1, t = l[0] + (n > 1 ? ` ${n}` : ''); while (used.includes(t)) t = `${l[0]} ${++n}`; return t; };
const VIEWS = {
  auth: () => `<div class="hero"><h1><img class="mark" src="/icon.svg" alt="">הבית שלנו</h1><p>${g.invite ? `${esc(g.invite.member)}, מחכים לך ב״${esc(g.invite.home)}״` : g.friend ? `״${esc(g.friend)}״ רוצים להיות בית חבר שלכם. נכנסים או נרשמים, ומאשרים` : 'מטלות הבית, אבל בכיף'}</p></div><form class="panel" data-gs="${g.up ? 'up' : 'in'}">
    <h2>${g.up ? 'נעים להכיר' : 'טוב שחזרת'}</h2>${gIn('email', 'אימייל', 'type="email" dir="ltr" autocomplete="email" required')}<div class="f pwf"><label for="gpw">סיסמה</label><div class="pwb"><input id="gpw" data-gf="pw" data-k="gfpw" value="${esc(g.pw || '')}" type="${g.show ? 'text' : 'password'}" dir="ltr" autocapitalize="none" autocorrect="off" spellcheck="false" minlength="8" autocomplete="${g.up ? 'new-password' : 'current-password'}" required><button type="button" data-g="show" data-k="show" aria-pressed="${!!g.show}" aria-label="הצגת הסיסמה">${ic(g.show ? 'eyeoff' : 'eye')}</button></div></div>
    ${g.up ? '<p class="note">לפחות 8 תווים.</p>' : ''}${gErr()}<button class="btn" ${g.wait ? 'disabled' : ''}>${g.wait ? 'רגע…' : g.up ? 'הרשמה' : 'כניסה'}</button>
    <button type="button" class="link" data-g="flip">${g.up ? 'כבר יש לי חשבון' : 'עוד אין לי חשבון'}</button></form><button class="link" data-g="tour">איך זה עובד?</button>${sign()}`,
  setup: () => `<div class="hero"><h1>הבית שלנו</h1><p>האתר כמעט מוכן. נשאר לחבר אותו למאגר הנתונים.</p></div><div class="panel"><h2>בינתיים אפשר לשחק</h2><p class="note">מה שעושים בגרסת הניסיון נשמר רק בדפדפן הזה.</p>${gBtn('demo', 'לנסות את האפליקציה')}</div>`,
  mail: () => `<div class="hero"><h1>בדקו את המייל</h1><p>שלחנו קישור אישור אל <bdi>${esc(g.email)}</bdi></p></div><div class="panel">${gBtn('back', 'אישרתי, אפשר להיכנס')}</div>`,
  join: () => `<div class="hero"><h1>${esc(g.invite.home)}</h1><p>${esc(g.invite.member)}, מחכים לך בפנים</p></div><div class="panel">${gErr()}${gBtn('join', 'כניסה הביתה')}${gBtn('nojoin', 'לא עכשיו', 'q')}</div>`,
  gone: () => `<div class="hero"><h1>הקישור כבר לא פעיל</h1><p>כל הזמנה טובה לפעם אחת ולשבועיים. אפשר לבקש קישור חדש.</p></div><div class="panel">${gBtn('nojoin', 'המשך')}</div>`,
  /* the short way in: a name, who lives here, and that's it. The rest is offered inside, one thing at a time */
  quick: () => `<div class="panel"><h2>נעים להכיר</h2>${gIn('nm', 'איך קוראים לך?', 'maxlength="20" autocomplete="given-name"')}<h3 class="qk">מי גר בבית?</h3><div class="kinds" role="group">${Object.entries(HOME_KINDS).map(([k, [l, ks]]) => `<button data-g="kind" data-v="${k}" data-k="hk${k}" aria-pressed="${g.kind === k}">${familySvg(false, ks.map((x, i) => newMember(x, i)), 60)}${l}</button>`).join('')}</div>${gErr()}${gBtn('quick', 'מתחילים')}<button class="link" data-g="full" data-k="full">לבחור הכול בעצמי</button>${homes.length ? gBtn('cancel', 'ביטול', 'q') : ''}</div>`,
  home1: () => `<div class="panel">${steps(1)}<h2>מי גר בבית?</h2><div class="kinds" role="group">${Object.entries(HOME_KINDS).map(([k, [l, ks]]) => `<button data-g="kind" data-v="${k}" data-k="hk${k}" aria-pressed="${g.kind === k}">${familySvg(false, ks.map((x, i) => newMember(x, i)), 60)}${l}</button>`).join('')}</div>
    ${!g.kind ? '' : `<div class="nms">${g.members.map((m, i) => `<div class="nmr">${portrait(m)}<input data-gn="${m.key}" data-k="nm${m.key}" maxlength="20" aria-label="${i ? `שם: ${KIND[m.kind]}` : 'השם שלך'}" placeholder="${i ? spare(m) : 'איך קוראים לך?'}" value="${esc(m.name)}" autocomplete="${i ? 'off' : 'given-name'}">${m.kind === 'pet' ? `<select data-gp="${m.key}" data-k="pt${m.key}" aria-label="איזו חיה?">${Object.entries(PETS).map(([k, l]) => `<option value="${k}" ${m.look.pet === k ? 'selected' : ''}>${l}</option>`).join('')}</select>` : ''}${i ? `<button class="ib" data-g="drop" data-v="${m.key}" aria-label="הסרה: ${esc(m.name || spare(m))}">${ic('x')}</button>` : ''}</div>`).join('')}</div>
    <div class="adds">${[['adult', 'מבוגר'], ['child', 'ילד'], ['pet', 'חיה']].map(([k, l]) => `<button class="btn" data-g="add" data-v="${k}" data-k="add${k}">+ ${l}</button>`).join('')}</div><p class="note">מספיק השם שלך. את השאר, וגם את העיצוב של הדמויות, אפשר להשלים אחר כך.</p>`}${gErr()}${g.kind ? gBtn('to3', 'המשך') : ''}${gBtn('toquick', 'חזרה', 'q')}</div>`,
  home3: () => `<div class="panel">${steps(2)}<h2>עם מה מתחילים?</h2><p class="note">אפשר לשנות הכול אחר כך.</p><div style="margin-top:10px">${STARTERS.map((s, i) => suits(s) ? `<button class="chk" data-g="pick" data-v="${i}" data-k="st${i}" aria-pressed="${g.picks.has(i)}"><i>${ic('check')}</i><span>${s[0]}<small>${oftenW({everyDays: s[1], times: s[6]})}, ${ptsW(s[2])}</small></span></button>` : '').join('')}</div>${gErr()}${gBtn('create', 'פותחים את הבית')}${gBtn('to1', 'חזרה', 'q')}</div>`
};
const authErr = e => ({invalid_credentials: 'האימייל או הסיסמה לא נכונים.', user_already_exists: 'כבר יש חשבון עם האימייל הזה.', weak_password: 'הסיסמה קלה מדי לניחוש. נסו אחת אחרת.', email_not_confirmed: 'צריך קודם לאשר את המייל ששלחנו.', signup_disabled: 'ההרשמה סגורה כרגע.', email_address_invalid: 'האימייל לא נראה תקין.', over_request_rate_limit: 'יותר מדי ניסיונות. נסו שוב עוד כמה דקות.', over_email_send_rate_limit: 'יותר מדי ניסיונות. נסו שוב עוד כמה דקות.'})[e?.code] || 'לא הצלחנו להתחבר. בדקו את החיבור ונסו שוב.';
const inviteCode = () => new URLSearchParams(location.search).get('join');
const dropInvite = () => history.replaceState(null, '', location.pathname);
/* phones can fill the fields in without telling the page, so read what is really there */
const gRead = () => document.querySelectorAll('#gate [data-gf]').forEach(n => g[n.dataset.gf] = n.value);
const HEB = /[\u0590-\u05ff]/;
const usualPicks = () => new Set([...STARTERS.keys()].filter(i => STARTERS[i][5] || i < 7 && i !== 2 && i !== 4));
const G = {
  /* in place, so the keyboard and the cursor stay where they are */
  show: () => { const n = $('#gpw'), b = $('[data-g=show]'); g.show = !g.show; n.type = g.show ? 'text' : 'password'; b.setAttribute('aria-pressed', g.show); b.innerHTML = ic(g.show ? 'eyeoff' : 'eye'); },
  flip: () => { gRead(); gate.show({up: !g.up, err: ''}); }, back: () => gate.show({view: 'auth', up: false, err: ''}), cancel: () => gate.hide(),
  tour: () => tour(), leave: () => api.demo ? leaveDemo() : ACT.signout(),
  demo: () => { LS.set('habayit.mode', 'demo'); location.href = location.pathname; },
  kind: v => { gRead(); g.err = ''; g.kind = v; g.members = HOME_KINDS[v][1].map((k, i) => ({...newMember(k, i), name: g.members?.[i]?.kind === k ? g.members[i].name : ''})); gate.paint(); },
  quick: () => { gRead(); const n = clean(g.nm); if (!n) { gate.err('איך קוראים לך?'); return $('[data-gf=nm]')?.focus(); } if (!g.kind) return gate.err('בוחרים מי גר בבית.'); g.members[0].name = n; for (const m of g.members) m.name = clean(m.name) || spare(m); g.picks = usualPicks(); g.fast = 1; return G.create(); },
  full: () => { gRead(); if (g.members) g.members[0].name = clean(g.nm); gate.show({view: 'home1', err: ''}); },
  toquick: () => { gRead(); if (g.members) g.nm = g.members[0].name; gate.show({view: 'quick', err: ''}); },
  to1: () => gate.show({view: 'home1', err: ''}),
  add: v => { if (g.members.length >= 20) return; const m = newMember(v, g.members.length, g.members); g.members.push(m); gate.paint(); $(`[data-gn="${m.key}"]`)?.focus(); },
  drop: v => { g.members = g.members.filter(m => m.key !== v); gate.paint(); },
  to3: () => { const n = g.members[0]; n.name = clean(n.name); if (!n.name) { gate.err('איך קוראים לך?'); return $(`[data-gn="${n.key}"]`)?.focus(); } for (const m of g.members) m.name = clean(m.name) || spare(m); gate.show({view: 'home3', err: '', picks: g.picks || usualPicks()}); },
  pick: v => { v = +v; g.picks.has(v) ? g.picks.delete(v) : g.picks.add(v); gate.paint(); },
  create: async () => {
    g.wait = true; g.err = ''; gate.paint();
    try {
      const id = g.made ||= await api.createHome('הבית שלנו', g.kind, g.members.map(({name, kind, color, look}) => ({name, kind, color, look})), 0);
      const l = [...g.picks].map(i => STARTERS[i]).filter(s => suits(s)); const often = await api.load('events', id).then(() => true, () => false);
      /* the home is already open: if only the first chores fail, go in anyway, they can be added from inside */
      let empty = false; if (l.length) try { await api.insert('chores', firstChores(l, often).map(x => ({...x, homeId: id}))); } catch (e) { console.error(e); empty = true; }
      LS.set('habayit.home', id); tab = 'home'; if (g.fast) LS.set('habayit.quick.' + id, '1'); await boot();
      if (empty) { notice('הבית נפתח, אבל המטלות הראשונות לא נוספו. אפשר לבחור אותן בהגדרות, ב״הבית והמטלות״.'); setTimeout(() => notice(''), 12000); }
    } catch (e) { console.error(e); gate.err('משהו השתבש. נסו שוב.'); }
  },
  join: async () => { g.wait = true; gate.paint(); try { LS.set('habayit.home', await api.join(inviteCode())); dropInvite(); await boot(); } catch { gate.show({view: 'gone', wait: false}); } },
  nojoin: () => { dropInvite(); g = null; boot(); }
};
$('#gate').addEventListener('click', e => {
  const n = e.target.closest('[data-g]'); if (!n || n.disabled) return;
  e.preventDefault(); G[n.dataset.g](n.dataset.v);
});
$('#gate').addEventListener('pointerdown', e => { if (e.target.closest('[data-g=show]')) e.preventDefault(); });
$('#gate').addEventListener('input', e => { const d = e.target.dataset; if (d.gf) g[d.gf] = e.target.value; if (d.gn) g.members.find(x => x.key === d.gn).name = e.target.value; if (d.gp) { const m = g.members.find(x => x.key === d.gp); m.look = {...m.look, pet: e.target.value}; gate.paint(); } });
$('#gate').addEventListener('submit', async e => {
  e.preventDefault(); if (g.wait) return; gRead(); const up = g.up;
  if (up && HEB.test(g.pw)) { g.show = true; return gate.err('בסיסמה יש אותיות בעברית. כדאי לעבור למקלדת באנגלית.'); } g.wait = true; g.err = ''; gate.paint();
  try { if (up) { if (!await api.signUp(g.email.trim(), g.pw)) return gate.show({view: 'mail', wait: false, pw: ''}); } else await api.signIn(g.email.trim(), g.pw); g.pw = ''; await boot(); }
  catch (x) { gate.err(authErr(x) + (x?.code === 'invalid_credentials' ? HEB.test(g.pw) ? ' בסיסמה יש אותיות בעברית, אולי המקלדת בשפה הלא נכונה.' : ' אפשר ללחוץ על העין ולבדוק מה הוקלד.' : '')); }
});
