/* ---------- how it works, who built it, and bringing the others in ---------- */
/* full-screen pages, like stories: tap for the next one. With auto they turn by themselves, and can be paused */
function stories(pages, label, {auto = 0, last = 'סיימנו', done} = {}) {
  if ($('#recap')) return; const r = document.createElement('div'), back = document.activeElement; r.id = 'recap'; r.setAttribute('role', 'dialog'); r.setAttribute('aria-modal', 'true'); r.setAttribute('aria-label', label); r.tabIndex = -1; ($('#dlg').open ? $('#dlg') : document.body).append(r); let i = 0, clock, still = !auto || calmMotion();
  const end = () => { clock?.cancel(); removeEventListener('keydown', keys, true); r.remove(); document.documentElement.style.overflow = $('#gate').classList.contains('on') ? 'hidden' : ''; back?.focus?.({preventScroll: true}); done?.(); };
  const show = () => {
    const [c, art, h, p] = pages[i], lastOne = i === pages.length - 1; clock?.cancel(); clock = null; r.style.background = c;
    r.innerHTML = `<div class="rbar" aria-hidden="true">${pages.map((_, j) => `<i class="${j < i || (still && j === i) ? 'on' : ''}"><b></b></i>`).join('')}</div><div class="rtop">${auto && !calmMotion() ? `<button class="ib" data-r="p" aria-label="${still ? 'המשך' : 'עצירה'}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${still ? 'M8 5l11 7-11 7z' : 'M8.500 5v14M15.500 5v14'}"/></svg></button>` : ''}<button class="ib" data-r="x" aria-label="סגירה">${ic('x')}</button></div><div class="rp1"><div class="ra">${art}</div><h1>${h}</h1><p>${p}</p></div><button class="btn" data-r="n">${lastOne ? last : 'הלאה'}</button>`;
    const hs = r.querySelector('.rh'); if (hs) hs.append(tidyHouse());
    if (!calmMotion()) r.querySelector('.rp1').animate([{opacity: 0, transform: 'translateX(-28px)'}, {opacity: 1, transform: 'none'}], {duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)'});
    if (!still) { clock = r.querySelectorAll('.rbar b')[i].animate([{width: 0}, {width: '100%'}], {duration: auto, fill: 'forwards'}); if (!lastOne) clock.onfinish = () => go(1); }
    r.querySelector('[data-r=n]').focus({preventScroll: true});
  };
  const go = d => { i += d; if (i >= pages.length) return end(); i = Math.max(0, i); show(); };
  const keys = e => { if (e.key === 'Escape') { e.preventDefault(); end(); } else if (e.key === 'ArrowLeft') go(1); else if (e.key === 'ArrowRight') go(-1); else if (e.key === 'Tab') { e.preventDefault(); const b = [...r.querySelectorAll('button')]; b[(b.indexOf(document.activeElement) + 1) % b.length].focus(); } else return; e.stopPropagation(); };
  addEventListener('keydown', keys, true); document.documentElement.style.overflow = 'hidden';
  r.onclick = e => { e.stopPropagation(); if (e.target.closest('[data-r=x]')) return end(); if (e.target.closest('[data-r=p]')) { still = !still; return show(); } go(1); }; show();
}

/* ---------- the explainer: a made-up family shows it, so it also works before signing in ---------- */
const CAST = [{id: 'a', kind: 'adult', name: '', color: '#0ea5e9', look: {hair: 'curly', hairColor: '#2b1d1a', skin: '#cf9468', top: 'hoodie', bottom: 'jeans', dance: 'disco'}}, {id: 'b', kind: 'adult', name: '', color: '#f59e0b', look: {hair: 'long', hairColor: '#7b4a2b', skin: '#f7c9a3', top: 'wrap', shoes: 'flats', dance: 'wiggle'}}, {id: 'c', kind: 'child', name: '', color: '#a855f7', look: {hair: 'tails', hairColor: '#c58a4a', skin: '#ffe0c7', top: 'overalls', glasses: 'round', dance: 'hop'}}, {id: 'd', kind: 'pet', name: '', color: '#f43f8e', look: {pet: 'dog', fur: '#c98b4a'}}];
const tourRow = (room, l, cls) => `<div class="rb w-${room} tr">${roomPic(room)}<ul>${l.map(([n, s]) => `<li class="row"><div class="rl"><span class="rm"><span class="nm">${n}</span><span class="sub">${s}</span></span><span class="ck ${cls}">${SOAP}</span></div></li>`).join('')}</ul></div>`;
const tourRoom = `<svg viewBox="0 0 106 86" class="tm2"><rect width="106" height="86" class="r-living"/><rect y="78" width="106" height="8" class="floor"/>${RP.living[0]}<g class="t-mess">${RP.living[2]}</g><g class="t-fix">${RP.living[1]}</g></svg>`;
const tourJar = () => `<svg viewBox="90 40 180 230"><path d="${JAR}" fill="#fff" opacity=".7"/>${jarSpots().slice(0, 44).map(([x, y], i) => `<circle class="t-drop" style="animation-delay:${i * 60}ms" cx="${x}" cy="${y}" r="9.300" fill="${CAST[[0, 1, 2, 0, 2, 1][i % 6]].color}" opacity=".82"/>`).join('')}<path d="${JAR}" fill="none" stroke="#fff" stroke-width="5"/><rect x="108" y="56" width="144" height="20" rx="5" fill="#d9965b"/><g transform="translate(252 118) rotate(-7)"><rect x="-28" y="-22" width="56" height="44" rx="4" fill="#fffaf0"/><g transform="scale(1.600)">${PIC.pizza}</g></g></svg>`;
const tourPages = () => [
  ['#bfe6fb', '<div class="rh"></div>', 'ככה זה עובד', 'בית אחד לכולם. בכל חדר רואים מה מחכה בו.'],
  ['#ffe9dd', tourRow('kitchen', [['כלים', 'כל יום'], ['ניקיון מטבח', 'כל שבוע']], 't-tap'), 'עשיתם? לוחצים על הבועה', 'בוחרים מי עשה, וזה נרשם. על כל מטלה כתוב כל כמה זמן היא חוזרת.'],
  ['#d9f3e6', tourRoom, 'הבלגן נעלם', 'החדר בבית מסתדר מול העיניים.'],
  ['#fff0b8', tourJar(), 'הבועות נאספות יחד', 'כשהצנצנת מתמלאת, פותחים פרס שבחרתם. ובדרך נפתחים פריטים מיוחדים לדמויות.'],
  ['#e4defd', `<div class="t-vw">${mineSeg(1, '')}</div>${tourRow('bath', [['ניקוי מקלחת', 'כל שבוע, שלך']], '')}`, 'מה שלי?', 'לוחצים על שם של מטלה כדי לקבוע של מי היא. בלחיצה על ״שלי״ רואים רק את מה שעליך.'],
  ['#ffd9e4', familySvg(true, CAST, 60), 'ועכשיו כולם', 'שולחים קישור לכל מי שגר בבית, וכל אחד מעצב לעצמו דמות.']
];
const tour = () => { LS.set('habayit.tour', '1'); stories(tourPages(), 'איך זה עובד', {auto: 6500, last: 'הבנתי, מתחילים'}); };

/* ---------- signature and a way to write ---------- */
const SEAL = '<svg class="seal" viewBox="0 0 64 64" aria-hidden="true"><circle cx="31" cy="35" r="25" fill="#cfe8d6"/><circle cx="31" cy="35" r="25" fill="none" stroke="#4d7c5f" stroke-width="2.500"/><path d="M13 32a19 19 0 0 1 9-13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M20 27q0 21 12 21t12-21M32 28v12q0 5-7 5" fill="none" stroke="#2f5540" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="54" cy="14" r="7" fill="#ffd9e4" stroke="#e58aa6" stroke-width="2"/><circle cx="44" cy="6" r="3.500" fill="#fff0b8" stroke="#dcb63f" stroke-width="1.600"/></svg>';
const LINKEDIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="5" fill="#0a66c2"/><g fill="#fff"><circle cx="7" cy="7" r="1.700"/><path d="M5.600 10h2.800v8.200H5.600zM10.300 10H13v1.200c.5-.8 1.500-1.400 2.700-1.400 2.300 0 3.100 1.500 3.100 3.700v4.700H16v-4.200c0-1.100-.3-1.900-1.300-1.900-1.100 0-1.600.8-1.600 1.900v4.200h-2.800z"/></g></svg>';
function sign() { const l = window.HABAYIT?.linkedin; return `<div class="sign">${SEAL}<span>פותח ע״י <b>שחר בקר</b></span>${/^https:\/\/([a-z]+\.)?linkedin\.com\//.test(l || '') ? `<a href="${esc(l)}" target="_blank" rel="noopener" aria-label="שחר בקר בלינקדאין">${LINKEDIN}</a>` : ''}<button class="link" data-act="contact">צרו קשר</button></div>`; }
for (const n of document.querySelectorAll('.foot')) n.innerHTML = sign();
/* what a message is about: the choice, the question under it, the name in the inbox */
const TOPICS = {love: ['מילה טובה', 'מה אהבתם?', 'heart'], idea: ['רעיון או שיפור', 'מה היה עושה לכם את הבית קל יותר?', 'bulb'], bug: ['משהו לא עובד', 'מה קרה, ובאיזה מסך?', 'gear'], other: ['משהו אחר', 'מה תרצו לכתוב?', 'mail']};
/* ---------- the inbox: null for everyone but whoever runs the app ---------- */
let inbox = null;
const openMail = () => (inbox || []).filter(x => !x.handledAt), seenMail = () => LS.get('habayit.inbox') || '', freshMail = () => openMail().filter(x => x.createdAt > seenMail());
async function loadInbox() { inbox = await api.inbox().catch(() => inbox); if (inbox && ready) { render(); if (draft?.type === 'inbox') paintSheet(); } }
const mailMenu = () => inbox ? `<button class="menu" data-act="inbox">${ic('mail')}<span>פניות שהתקבלו</span>${openMail().length ? `<b class="cnt">${openMail().length}</b>` : ''}</button>` : '';
const reachHtml = s => { const t = s.trim(), tel = t.replace(/[\s()-]/g, ''); return /^[^\s@<>"?&]+@[^\s@<>"?&]+\.[^\s@<>"?&]+$/.test(t) ? `<a class="link" dir="ltr" href="mailto:${esc(encodeURIComponent(t).replace('%40', '@'))}">${esc(t)}</a>` : /^\+?\d{7,15}$/.test(tel) ? `<a class="link" dir="ltr" href="tel:${tel}">${esc(t)}</a>` : `<bdi>${esc(t)}</bdi>`; };
const mailCard = x => `<article class="ml k-${x.kind}${x.handledAt ? ' ok' : ''}"><header>${ic(TOPICS[x.kind][2])}<b>${TOPICS[x.kind][0]}</b><time>${new Date(x.createdAt).toLocaleString('he-IL', {day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'})}</time></header><p dir="auto">${esc(x.body)}</p>${x.contact ? `<div class="mlc">לחזור אל: ${reachHtml(x.contact)}</div>` : ''}<footer>${x.mayQuote ? '<span>אפשר לצטט</span>' : ''}<button class="btn" data-act="handled" data-id="${x.id}" data-k="hd${x.id}">${x.handledAt ? 'להחזיר לפתוחות' : 'טופל'}</button></footer></article>`;
const ABOUT_SHEETS = {
  inbox: () => { const l = (inbox || []).filter(x => !draft.fk || x.kind === draft.fk), a = l.filter(x => !x.handledAt), b = l.filter(x => x.handledAt), n = k => openMail().filter(x => !k || x.kind === k).length;
    return ['פניות שהתקבלו', seg('fk', [['', 'הכול'], ...Object.entries(TOPICS).map(([k, t]) => [k, t[0]])].map(([k, t]) => [k, t + (n(k) ? ` (${n(k)})` : '')])) + (a.length ? a.map(mailCard).join('') : `<p class="note" style="margin-top:18px">${l.length ? 'אין פניות פתוחות. הכול טופל.' : 'עוד לא הגיעו פניות כאן.'}</p>`) + (b.length ? `<h3 class="f3">טופלו</h3>${b.map(mailCard).join('')}` : '')]; },
  contact: () => ['לכתוב לשחר', `<p class="note">אני קוראת כל הודעה, גם את הטובות וגם את אלה שעוזרות לשפר.</p>${fld('על מה ההודעה?', seg('topic', Object.entries(TOPICS).map(([k, t]) => [k, t[0]])))}<label class="f"><span>${(TOPICS[draft.topic] || TOPICS.other)[1]}</span><textarea id="d-body" data-f="body" maxlength="1000" rows="5">${esc(draft.body)}</textarea></label>` + (draft.topic === 'love' ? fld('אפשר לפרסם את המילים האלה?', seg('quote', [['1', 'כן, אפשר לצטט'], ['', 'עדיף שלא']])) : '') + inp('reach', 'איך לחזור אליך? (לא חובה)', 'maxlength="120" placeholder="אימייל או טלפון"'), 1],
  invites: () => { const l = people().filter(m => !m.userId); return ['להזמין את הבית', api.demo ? '<p class="note">בגרסת הניסיון אין את מי להזמין. נרשמים, פותחים בית, ומכאן שולחים לכל אחד קישור.</p>' : `<p class="note">${l.length ? 'לוחצים על מי שרוצים להזמין, ושולחים.' : 'כולם כבר בפנים.'}</p>` + l.map(m => `<button class="mem" data-act="invite" data-id="${m.id}" data-k="iv${m.id}">${portrait(m)}<span>${esc(m.name)}</span><span class="btn">שליחה</span></button>`).join('') + '<button class="btn q" style="width:100%" data-act="member">+ מישהו שעוד לא ברשימה</button>']; }
};
const ABOUT_SAVE = {contact: 'שליחה'};
async function saveMessage(d) {
  const body = clean(d.body); if (!body) { d.err = 'עוד לא כתבת כלום.'; return paintSheet(); }
  try { await api.sendMessage(d.body.trim(), clean(d.reach), d.topic || 'other', d.topic === 'love' && d.quote === '1'); close_(); toast(d.topic === 'love' ? 'איזה כיף, תודה!' : 'תודה! ההודעה נשלחה'); loadInbox(); }
  catch (e) { console.error(e); d.err = e?.code === 'P0429' ? 'נשלחו היום הרבה הודעות. אפשר לנסות שוב מחר.' : 'ההודעה לא נשלחה. בדקו את החיבור ונסו שוב.'; paintSheet(); }
}
const canShare = () => typeof navigator.share === 'function';
const ABOUT_ACT = {
  tour, contact: () => { if (!api) return; open_({type: 'contact', topic: '', quote: '', body: '', reach: '', back: draft}); },
  inbox: () => { if (!inbox) return; LS.set('habayit.inbox', inbox[0]?.createdAt || ''); render(); open_({type: 'inbox', fk: '', back: draft}); loadInbox(); },
  handled: (v, id) => run(async () => { const x = inbox.find(m => m.id === id), t = x.handledAt ? null : new Date().toISOString(); await api.update('messages', id, {handledAt: t}); x.handledAt = t; paintSheet(); render(); }), invites: () => open_({type: 'invites', back: draft}),
  share: async () => { try { await navigator.share({text: draft.text, url: draft.url}); close_(); } catch (e) { if (e?.name !== 'AbortError') $('#dlg input[readonly]')?.select(); } },
  'not-now': v => { LS.set(`habayit.${v}.${home.id}`, '1'); render(); }, 'my-look': () => { const m = me(); ACT.member('', m.id); $('#dlg [data-studio]')?.click(); }
};
/* the first days: what is worth doing next, one line each, and it goes away */
const startHtml = () => { const m = me(), out = [], off = k => LS.get(`habayit.${k}.${home.id}`), alone = adult() && people().some(x => !x.userId && x.kind === 'adult');
  if (m && !m.look?.top && !off('look')) out.push(`<div class="nt">${portrait(m)}<span><b>הדמות שלך מחכה לעיצוב</b><small>שיער, בגדים, ריקוד ניצחון</small></span><button class="btn" data-act="my-look" data-k="my-look">יאללה</button><button class="ib" data-act="not-now" data-v="look" aria-label="לא עכשיו">${ic('x')}</button></div>`);
  if (alone && !api.demo && !off('ask')) { const w = people().filter(x => !x.userId && x.kind === 'adult'); out.push(`<div class="nt">${ic('invite')}<span><b>${w.length === 1 ? `${esc(w[0].name)} עוד לא כאן` : 'יש מי שעוד לא כאן'}</b><small>שולחים קישור, והבית משותף</small></span><button class="btn" data-act="${w.length === 1 ? 'invite' : 'invites'}" data-id="${w[0].id}" data-k="ask">להזמין</button><button class="ib" data-act="not-now" data-v="ask" aria-label="לא עכשיו">${ic('x')}</button></div>`); }
  if (freshMail().length) { const f = freshMail(); out.unshift(`<div class="nt">${ic('mail')}<span><b>${f.length === 1 ? `פנייה חדשה: ${TOPICS[f[0].kind][0]}` : `${f.length} פניות חדשות`}</b><small>מ״צרו קשר״, רק אצלך</small></span><button class="btn" data-act="inbox" data-k="inbox">לקרוא</button></div>`); }
  return out.join(''); };
