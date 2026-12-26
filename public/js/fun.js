/* ---------- small joys: the wheel, "no energy", the lost sock, things that open up, and a rare surprise ---------- */
/* items for the characters that open up with the bubbles a person earned. Everything else is always open */
/* everyday things come first, the wild ones late. What stays open from the start: skin, hair, glasses to see with, a kippa or scarf, a hearing aid, and long and short clothes */
const LEVELS = [
  [15, 'טיפה', [['glasses', 'sun'], ['hat', 'bow'], ['shoes', 'socks']]],
  [40, 'סבון', [['top', 'heart'], ['hat', 'beanie'], ['tool', 'duster']]],
  [70, 'קצף', [['glasses', 'stars'], ['dance', 'spin'], ['acc', 'belt']]],
  [100, 'ענן קצף', [['hat', 'party'], ['shoes', 'slippers'], ['top', 'star']]],
  [150, 'בועה קטנה', [['hat', 'sunhat'], ['acc', 'watch'], ['tool', 'spray']]],
  [210, 'בועה צפה', [['top', 'jersey'], ['acc', 'bag'], ['glasses', 'hexa']]],
  [280, 'בועה נוצצת', [['glasses', 'hearts'], ['hat', 'flower'], ['shoes', 'flats']]],
  [360, 'בועה מרחפת', [['top', 'pajama'], ['dance', 'disco'], ['acc', 'bowtie'], ['marks', 'plaster']]],
  [430, 'גל בועות', [['hat', 'chef'], ['acc', 'gloves'], ['top', 'knit']]],
  [500, 'חצי אלף', [['acc', 'cape'], ['hat', 'wizard'], ['bottom', 'tutu']]],
  [600, 'מזרקת בועות', [['hat', 'phones'], ['top', 'jacket'], ['acc', 'necklace']]],
  [720, 'שובל נוצץ', [['shoes', 'skates'], ['top', 'overalls'], ['acc', 'hoops']]],
  [850, 'קשת בבועה', [['hat', 'kitty'], ['tool', 'vacuum'], ['bottom', 'flare'], ['glasses', 'aviator']]],
  [1000, 'אלף בועות', [['acc', 'wings'], ['hat', 'crown'], ['dance', 'robot']]],
  [1250, 'סופת בועות', [['hat', 'pirate'], ['acc', 'parrot'], ['top', 'cardigan']]],
  [1500, 'גן בועות', [['hat', 'wreath'], ['top', 'sundress'], ['glasses', 'sunbig'], ['acc', 'balloon']]],
  [2000, 'בועת קריסטל', [['hat', 'unicorn'], ['dance', 'flip'], ['shoes', 'heels'], ['top', 'blazer']]],
  [2500, 'מערבולת', [['top', 'galaxy'], ['tool', 'lolly'], ['acc', 'handbag'], ['bottom', 'pencil']]],
  [3500, 'בועה בחלל', [['hat', 'astro'], ['tool', 'wand'], ['top', 'wrap'], ['acc', 'pearls']]],
  [5000, 'אגדת הבועות', [['dance', 'float'], ['hat', 'halo'], ['acc', 'sparkle'], ['acc', 'medal'], ['top', 'gown']]]
];
const PRIZED = LEVELS.flatMap(([n, , l]) => l.map(x => [...x, n]));
const levelAt = n => LEVELS.filter(l => l[0] <= n).length, levelName = n => LEVELS[levelAt(n) - 1]?.[1] || 'בועה ראשונה';
/* somebody with one more thing on */
const wearing = (m, f, k) => { const l = lookOf(m); return {...m, look: {...l, [f]: MULTI[f] ? [...l[f], k] : k, ...(f === 'bottom' && ['overalls', 'pajama', ...DRESS].includes(l.top) ? {top: 'tee'} : {})}}; };
const earned = id => id ? logs.reduce((n, l) => n + (l.who.includes(id) ? worthTo(l, id) : 0), 0) : 0;
/* the animals earn nothing themselves: theirs open with the bubbles of the whole home */
const PET_PRIZED = {wear: {glasses: 100, party: 250, cape: 500, crown: 1000}}, earnedAll = () => people().reduce((n, m) => n + earned(m.id), 0);
const priceOf = (f, k) => PRIZED.find(p => p[0] === f && p[1] === k)?.[2] || 0;
const prizedName = ([f, k]) => (LOOKS[f]?.[k] || MULTI[f]?.[k]);

/* ---------- the wheel, next to the filter ---------- */
const openNow = () => [...active(chores).filter(c => stat(c).due && isMine(c)).map(c => ({id: c.id, n: c.name, p: c.points, r: roomOf(c)})), ...active(tasks).filter(t => !t.eventId && !t.done && t.date <= today() && isMine(t)).map(t => ({id: t.id, n: t.title, p: taskPts(), r: 'note'}))];
const funBar = () => openNow().length > 1 && logs.length > 2 ? `<button class="flb whb" data-act="wheel" data-k="wheel" aria-label="גלגל מזל">${ic('wheel')}</button>` : '';
const mixUp = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
function goTo(id) { draft = null; paintSheet(); tab = 'home'; room = null; onlyMine = ''; span = 'day'; pick = {id, when: '0', date: today(), who: []}; render(); document.querySelector(`#list [data-id="${CSS.escape(id)}"]`)?.closest('.row').scrollIntoView({behavior: calmMotion() ? 'auto' : 'smooth', block: 'center'}); }
const WHEEL_C = ['#ffd23f', '#8fd8f7', '#ff9db5', '#a8e0b8', '#c9bffa', '#ffb98a', '#7fd6c8', '#f4a6e0'];
function wheelSvg(l, rot) {
  const n = l.length, a = 2 * Math.PI / n, at = (r, t) => `${(r * Math.sin(t)).toFixed(1)} ${(-r * Math.cos(t)).toFixed(1)}`, cut = s => s.length > 13 ? s.slice(0, 12).trim() + '…' : s;
  return `<svg class="whl" viewBox="-112 -122 224 236" aria-hidden="true"><circle r="110" fill="#fff"/><g class="spin" style="transform:rotate(${rot}deg)">${l.map((x, i) => `<path d="M0 0L${at(104, i * a - a / 2)}A104 104 0 ${a > Math.PI ? 1 : 0} 1 ${at(104, i * a + a / 2)}z" fill="${WHEEL_C[i % 8]}" stroke="#fff" stroke-width="2.500"/><g transform="rotate(${i * 360 / n - 90}) translate(64 0) rotate(180)"><text y="4" text-anchor="middle" direction="rtl" font-size="${n > 6 ? 10.5 : 12}" font-weight="500" fill="#1d1d1f">${esc(cut(x.n))}</text></g>`).join('')}</g><circle r="17" fill="#fff"/><circle r="12" fill="#cfe8f7"/><path d="M-7-3a8 8 0 0 1 5-5" stroke="#fff" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M-11-120H11L0-94z" fill="#1d1d1f" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/></svg>`;
}
/* ---------- the sock: about once a week one hides somewhere in the house, for that day only. Kept on this device ---------- */
const SOCKS = [['#4b7bff', '#ffd23f'], ['#ef5f7f', '#ffffff'], ['#2f9c95', '#ffb98a'], ['#a855f7', '#8ff0d0'], ['#f59e0b', '#7a3b12'], ['#23304d', '#ff7b7b'], ['#57a65a', '#fff0b8'], ['#8d5a3b', '#8fd8f7']];
const sockArt = (i, k = 1) => `<g transform="scale(${k})"><path d="M-4-8H3V1L8 4a3 3 0 0 1-3 4H1L-4 3z" fill="${SOCKS[i][0]}" stroke="#fff" stroke-width=".7"/><path d="M-4-8H3v2.500h-7zM-4-3h7v1.800h-7z" fill="${SOCKS[i][1]}"/></g>`;
const sockBox = () => { try { const s = JSON.parse(LS.get('habayit.socks.' + home.id)); if (Array.isArray(s.list)) return {day: s.day, list: s.list.filter(i => SOCKS[i])}; } catch {} return {day: '', list: []}; };
/* where it can hide: two spots in every room, then the roof, the chimney and the grass. [x, y, turn] */
const SOCK_AT = {laundry: [[62, 25, 0], [84, 41, 75]], bath: [[24, 47, 15], [92, 37, 80]], bed: [[88, 47, 20], [18, 79, 70]], balcony: [[92, 45, 10], [53, 79, -20]], kitchen: [[88, 46, 0], [44, 40, 80]], living: [[52, 41, 60], [20, 79, -20]]};
function sockSpots() {
  const l = Object.keys(POS), t = GEO.top, w = GEO.half, two = n => l.map(k => { const [x, y, a] = (SOCK_AT[k] || [[20, 79, 70], [84, 79, -20]])[n]; return [POS[k][0] + x, POS[k][1] + y, a]; });
  return [...two(0), [180 - w * .62, t + 47, -22], [100, 274, 70], ...two(1), [284 + (w - 174) * .66, t + 22, 0], [262, 274, -20]];
}
/* one day a week, never two close together; every spot gets its turn before one repeats; and never a third sock of a pair */
function sockNow() {
  const b = sockBox(), n = Math.round(Date.parse(today()) / 864e5), w = Math.floor(n / 7), dice = s => { let h = 7; for (const c of s + home.id) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ h >>> 15) >>> 0; };
  if (b.day === today() || n % 7 !== dice(w + 'day') % 5) return null;
  const all = SOCKS.map((_, i) => i), left = all.filter(i => b.list.filter(x => x === i).length < 2), from = left.length ? left : all, l = sockSpots();
  return {i: from[dice(w + 'sock') % from.length], at: l[(w * 11 + dice('spot') % l.length) % l.length]};
}
function paintSock() { if (!ready || !$('#sock')) return; const s = sockNow(); set('#sock', s ? `<g transform="translate(${s.at[0]},${s.at[1]}) rotate(${s.at[2]})" data-act="sock" role="button" tabindex="0" aria-label="משהו קטן שלא במקום"><circle r="12" class="hit"/>${sockArt(s.i, .72)}</g>` : ''); }
const sockMenu = () => { const n = ready ? sockBox().list.length : 0; return n ? `<button class="menu" data-act="socks">${pic('sock')}<span>הגרביים שמצאתי</span></button>` : ''; };
const pairsW = l => { const n = SOCKS.reduce((s, _, i) => s + Math.floor(l.filter(x => x === i).length / 2), 0); return n === 0 ? 'עוד אין זוג' : n === 1 ? 'זוג אחד שלם' : `${n} זוגות שלמים`; };

const FUN_SHEETS = {
  wheel: () => { const h = draft.hit != null && draft.items[draft.hit]; return ['גלגל מזל', `${wheelSvg(draft.items, draft.rot || 0)}<div class="whr" role="status">${h ? `<b>${esc(h.n)}</b><p>${ptsW(h.p)}. הגלגל החליט.</p>` : `<p>${draft.busy ? 'מסתובב…' : 'לא יודעים במה להתחיל? שהגלגל יחליט.'}</p>`}</div>${h ? `<div class="two"><button class="btn" data-act="fun-go" data-id="${esc(h.id)}">יאללה</button><button class="btn q" data-act="spin">עוד סיבוב</button></div>` : `<button class="btn" style="width:100%" data-act="spin" data-k="spin" ${draft.busy ? 'disabled' : ''}>לסובב</button>`}`]; },
  tired: () => { const l = draft.items, x = l[draft.i % l.length], m = me() || people()[0]; return ['אין לי כוח', `<svg class="sofa" viewBox="-62 -68 124 76" aria-hidden="true"><rect x="-44" y="-34" width="88" height="30" rx="9" fill="#8a7bd8"/><g transform="translate(0,-4) scale(1.12)">${m ? figure(m) : ''}</g><rect x="-52" y="-22" width="16" height="24" rx="7" fill="#6f5fc4"/><rect x="36" y="-22" width="16" height="24" rx="7" fill="#6f5fc4"/><path d="M-36-13h72v14h-72z" fill="#a597ea"/><path d="M0-13v14" stroke="#8a7bd8" stroke-width="1.500"/><path d="M-44 2v4M44 2v4" stroke="#7a4a2e" stroke-width="3" stroke-linecap="round"/></svg><p class="tr0">${['מותר. אז רק דבר קטן אחד, והשאר יחכה.', 'גם קצת זה משהו. מה עם זה?', 'אולי זה? ואז ישר לספה.'][draft.i % 3]}</p><div class="tr1"><b>${esc(x.n)}</b><span class="pb">${x.p}${ic('bub')}</span></div><button class="btn" style="width:100%" data-act="fun-go" data-id="${esc(x.id)}">רק את זה</button>${l.length > 1 ? '<button class="btn q" style="width:100%;margin-top:10px" data-act="other" data-k="other">משהו אחר</button>' : ''}${adult() && reminders && reachable().length > 1 && chores.some(c => c.id === x.id) ? `<button class="btn q" style="width:100%;margin-top:10px" data-act="nudge" data-v="${esc(x.id)}">לבקש ממישהו בבית</button>` : ''}<button class="link" style="display:block;margin:10px auto 0" data-act="rest">היום באמת אין</button>`]; },
  socks: () => { const l = sockBox().list; return ['הגרביים שמצאתי', `<p class="note">${pairsW(l)}. מדי פעם גרב אבודה מתחבאת אי שם בבית, ורק ליום אחד.</p><div class="sks">${SOCKS.map((_, i) => { const n = l.filter(x => x === i).length; return n ? `<div class="${n > 1 ? 'pair' : ''}"><svg viewBox="-13 -11 28 22" aria-hidden="true">${n > 1 ? `<g transform="translate(-4 -1) rotate(-8)">${sockArt(i)}</g>` : ''}<g transform="translate(${n > 1 ? 3 : 0} 0)">${sockArt(i)}</g></svg><small>${n > 1 ? 'יש זוג!' : 'מחכה לזוג'}</small></div>` : '<div class="no"><svg viewBox="-13 -11 28 22" aria-hidden="true"><path d="M-4-8H3V1L8 4a3 3 0 0 1-3 4H1L-4 3z"/></svg><small>עוד לא נמצאה</small></div>'; }).join('')}</div>`]; }
};
const FUN_ACT = {
  wheel: () => { const l = mixUp(openNow()).slice(0, 8); if (l.length) open_({type: 'wheel', items: l, rot: 0}); },
  spin: () => { const d = draft, n = d.items.length, i = Math.floor(Math.random() * n), from = d.rot || 0, to = from - from % 360 + 360 * 5 - i * 360 / n + rnd(-.32, .32) * 360 / n; d.hit = null; d.busy = true; paintSheet();
    const end = () => { if (draft !== d) return; Object.assign(d, {hit: i, busy: false, rot: to}); paintSheet(); if (!calmMotion()) burst($('.whl'), '#ffd23f'); };
    if (calmMotion()) return end(); $('.whl .spin').animate([{transform: `rotate(${from}deg)`}, {transform: `rotate(${to}deg)`}], {duration: 3600, easing: 'cubic-bezier(.12,.75,.12,1)', fill: 'forwards'}).onfinish = end; },
  'fun-go': (v, id) => goTo(id),
  tired: () => { const l = openNow().sort((a, b) => a.p - b.p); if (l.length) open_({type: 'tired', items: l, i: 0}); }, other: () => { draft.i++; paintSheet(); },
  rest: () => { close_(); toast('מותר לנוח', null, {sub: 'הבית יחכה למחר'}); },
  sock: () => { const b = sockBox(), s = sockNow(); if (!s) return; const i = s.i, pair = b.list.filter(x => x === i).length % 2; b.list.push(i); LS.set('habayit.socks.' + home.id, JSON.stringify({day: today(), list: b.list})); render(); open_({type: 'socks'}); toast(pair ? 'יש זוג!' : 'גרב אבודה!', null, {sub: pair ? 'הגרביים התאחדו' : 'עכשיו רק למצוא את השנייה'}); },
  socks: () => open_({type: 'socks', back: draft})
};

/* ---------- after a chore: something opened up, or once in a while a surprise ---------- */
function funAfter(who, before, ms) {
  const hit = who.map((id, i) => ({m: memberOf(id), n: levelAt(earned(id)), was: levelAt(before[i])})).find(x => x.m && x.n > x.was);
  /* only once the undo button is gone and nothing is open, and not if it was undone */
  const calmly = (f, n = 40) => setTimeout(() => $('.back') || draft || pick || $('#recap') || $('#yay') ? n && calmly(f, n - 1) : f(), 700);
  if (hit) return void setTimeout(() => calmly(() => { const {m, n} = hit; if (levelAt(earned(m.id)) < n) return; const [, name, items] = LEVELS[n - 1], [f, k] = items[0]; party(`<svg class="won" viewBox="-26 -56 52 60" aria-hidden="true"><g class="pn ${f === 'tool' ? 'work' : 'jump d-' + (f === 'dance' ? k : 'hop')}">${figure(wearing(m, f, k))}</g></svg>`, `דרגה חדשה: ${name}`, `נפתחו ל${m.name}: ${items.map(prizedName).join(', ')}.`, true); }), ms + 900);
  if (openCount() && Math.random() < .1) setTimeout(() => surprise(), ms + 1700);
}
const SURPRISES = {
  /* everyone who lives here marches past */
  parade: () => [`<div class="s-par">${living().map(m => `<svg viewBox="-17 -54 34 57"><g class="pn walk">${figure(m)}</g></svg>`).join('')}</div>`, 'מצעד הניצחון!'],
  rain: () => { const k = one(['pizza', 'cake', 'heart', 'flower', 'star']); return [many(26, () => `<i class="s-drop" style="left:${rnd(0, 94)}%;--d:${rnd(0, 1.6).toFixed(2)}s;--r:${rnd(-200, 200) | 0}deg;scale:${rnd(1, 2).toFixed(2)}">${pic(k)}</i>`).join(''), {pizza: 'יורדות פיצות!', cake: 'יורדות עוגות!', heart: 'יורדים לבבות!', flower: 'יורדים פרחים!', star: 'יורדים כוכבים!'}[k]]; },
  boss: () => [`<svg class="s-boss" viewBox="-5 -30 28 27">${petArt({kind: 'pet', color: '#f43f8e', look: {pet: 'cat', fur: '#9a9aa6', coat: 'stripes', wear: 'glasses'}})}</svg>`, 'המפקח בדק. מאשר.'],
  gold: () => [`<div class="s-gold"></div>`, one(['בועת זהב! יום של מזל', 'בועת זהב! מגיע לך משהו טוב', 'בועת זהב! נדירה ומבריקה'])]
};
function surprise(k = one(Object.keys(SURPRISES))) {
  if ($('#yay') || $('#sur') || draft || document.hidden) return; const [art, t] = SURPRISES[k](), n = document.createElement('div'); n.id = 'sur'; n.setAttribute('aria-hidden', 'true'); n.innerHTML = `${calmMotion() ? '' : art}<div class="sticker">${t}</div>`; $('#said').textContent = t; document.body.append(n);
  setTimeout(() => n.animate([{opacity: 1}, {opacity: 0}], 300).onfinish = () => n.remove(), 3800);
}
