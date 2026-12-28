/* ---------- together: the shared jar and its prize, warm words, whose turn it is, the end of the week ---------- */
let prizes = null, kudos = []; /* prizes null: the database doesn't have this part yet (supabase/5-together.sql) */
const more = () => prizes !== null;
async function loadTogether() {
  if (!home) return; loadEvents(); const h = home.id, [p, k] = await Promise.all([api.load('prizes', h), api.load('kudos', h)]).catch(() => [prizes, kudos]);
  if (home?.id === h) { prizes = p; kudos = k; render(); if (draft?.type === 'prize') paintSheet(); }
}
const isParent = () => adult() && (me().parent || !people().some(m => m.parent));
const roleOf = m => m.kind === 'adult' && m.parent ? 'הורה' : KIND[m.kind];
const waiting = l => !!l.waitingSince && Date.now() - new Date(l.waitingSince) < 864e5;
const face = m => `<svg class="face" viewBox="-90 -90 180 180" aria-hidden="true"><circle r="90" fill="${colorOf(m.id)}" opacity=".28"/>${bust(m)}</svg>`;
const faces = w => `<span class="faces">${w.map(memberOf).filter(Boolean).slice(0, 3).map(face).join('')}</span>`;

/* ---------- the jar ---------- */
const prizeNow = () => (prizes || []).find(p => p.startedAt && !p.openedAt);
const jarLogs = p => logs.filter(l => p ? new Date(l.createdAt) >= new Date(p.startedAt) : l.date >= weekStart());
const JAR = 'M116 72V92q-22 10-22 38V232q0 24 24 24H242q24 0 24-24V130q0-28-22-38V72z';
const JAR_FULL = 67; /* how many are drawn in a full jar */
/* how many it holds: what was chosen for the prize, or 30 a week for each person at home. The number is only shown when there is a prize to reach */
const jarUsual = () => 30 * Math.max(1, people().length), jarSize = p => p ? p.goal : jarUsual();
/* one drawn for each one earned. Only a jar that holds more than can be drawn squeezes them, a little at first and more as it fills */
const jarCount = (sum, size, max) => sum <= 0 ? 0 : Math.max(1, size <= max ? Math.min(size, Math.round(sum)) : Math.round(max * (1 - (1 - Math.min(1, sum / size)) ** (size / max))));
/* the bubbles inside: they float, bump and dance. The fuller the jar, the closer and calmer they are */
const jarFoam = {
  b: [], t: 0, last: 0, on: false, cap: JAR_FULL,
  wall: y => { if (y < 92) return 64; if (y >= 130) return 86; const t = (Math.sqrt(400 + 72 * (y - 92)) - 20) / 36; return 64 + 22 * (2 * t - t * t); },
  make: (i, top) => ({r: (8.2 + i * 7 % 5 * .7) * Math.sqrt(JAR_FULL / jarFoam.cap), x: 180 + (top ? rnd(-34, 34) : rnd(-70, 70)), y: top ? rnd(84, 96) : rnd(150, 235), vx: 0, vy: 0, p: rnd(0, 6.3), q: rnd(0, 6.3), w: rnd(.5, 1.1)}),
  /* the right number of bubbles; ones that join later drop in from the top */
  fill(n, b = this.b) { const fresh = !b.length; b.length = Math.min(b.length, n); while (b.length < n) b.push(this.make(b.length, !fresh)); if (fresh) for (let i = 0; i < 150; i++) this.step(.033, b); return b; },
  step(dt, b = this.b) {
    const f = Math.min(1, b.length / jarFoam.cap), e = .06 + .94 * (1 - f) ** .9, top = 256 - 178 * Math.min(1, .55 + .5 * f), t = this.t += dt, drag = Math.exp(-(1.1 + 1.8 * f) * dt), turn = 16 * Math.sin(t * .23), mid = (top + 256) / 2;
    for (const o of b) {
      const dx = (o.x - 180) / 80, dy = (o.y - mid) / 80;
      o.vx = (o.vx + dt * e * (46 * Math.sin(t * o.w + o.p) - turn * dy * 2)) * drag;
      o.vy = (o.vy + dt * (e * (46 * Math.sin(t * o.w * .83 + o.q) + turn * dx * 2) + 26 * f * f + (o.y < top + o.r ? (top + o.r - o.y) * 2 : 0))) * drag;
      o.x += o.vx * dt; o.y += o.vy * dt;
    }
    for (let k = 0; k < 4; k++) {
      for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) {
        const p = b[i], q = b[j], dx = q.x - p.x, dy = q.y - p.y, m = p.r + q.r, d2 = dx * dx + dy * dy; if (d2 >= m * m) continue;
        const d = Math.sqrt(d2) || .01, nx = dx / d, ny = dy / d, c = (m - d) * .45, v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
        p.x -= nx * c; p.y -= ny * c; q.x += nx * c; q.y += ny * c;
        if (v < 0) { const u = v * .8; p.vx += nx * u; p.vy += ny * u; q.vx -= nx * u; q.vy -= ny * u; }
      }
      for (const o of b) {
        const g = o.r + 2.5, w = this.wall(o.y) - g * (o.y < 130 ? 1.12 : 1), s = Math.sign(o.x - 180) || 1;
        if (Math.abs(o.x - 180) > w) { o.x = 180 + s * w; if (o.vx * s > 0) o.vx *= -.6; }
        if (o.y > 256 - g) { o.y = 256 - g; if (o.vy > 0) o.vy *= -.6; } if (o.y < 77 + g) { o.y = 77 + g; if (o.vy < 0) o.vy *= -.6; }
        const cx = 180 + s * 62, ex = o.x - cx, ey = o.y - 232, l = Math.hypot(ex, ey), a = 24 - g;
        if (ex * s > 0 && ey > 0 && l > a) { o.x = cx + ex / l * a; o.y = 232 + ey / l * a; const v = (o.vx * ex + o.vy * ey) / l; if (v > 0) { o.vx -= 1.6 * v * ex / l; o.vy -= 1.6 * v * ey / l; } }
      }
    }
  },
  at: o => `translate(${o.x.toFixed(2)} ${o.y.toFixed(2)})`,
  draw() { document.querySelectorAll('#jar .jb').forEach((n, i) => this.b[i] && n.setAttribute('transform', this.at(this.b[i]))); },
  /* moves only while the jar is on screen */
  play() {
    this.draw(); if (this.on || calmMotion() || !this.b.length) return; this.on = true; this.last = 0;
    const go = now => {
      if ($('#score').hidden || !this.b.length) { this.on = false; return; } requestAnimationFrame(go);
      const dt = Math.min(.033, (now - (this.last || now)) / 1000); this.last = now; if (!dt || $('#jar').getBoundingClientRect().bottom < 0) return;
      this.step(dt); this.draw();
    };
    requestAnimationFrame(go);
  }
};
function jarSvg(p, plain) {
  const t = tally(jarLogs(p)), P = people(), n = jarCount(t.sum, jarSize(p), JAR_FULL);
  /* everyone's colours, mixed, each in proportion to what they brought */
  const cap = Math.max(12, Math.min(JAR_FULL, jarSize(p))); if (cap !== jarFoam.cap) { jarFoam.cap = cap; jarFoam.b.length = 0; }
  const at = jarFoam.fill(n), left = P.map(m => (t.by[m.id] || 0) / (t.sum || 1) * n), balls = many(n, i => { const k = left.map((x, j) => x + ((i * 7 + j * 5) % 11) / 40).reduce((a, x, j, l) => x > l[a] ? j : a, 0); left[k]--; const c = colorOf(P[k]?.id); return `<g class="jb"${plain ? ` transform="${jarFoam.at(at[i])}"` : ''}><circle r="${at[i].r.toFixed(1)}" fill="${c}" opacity=".82"/><path d="M-5-1.500a5.500 5.500 0 0 1 4-4" fill="none" stroke="#fff" stroke-width="1.700" stroke-linecap="round"/></g>`; }).join('');
  const side = P.slice(0, 10), half = Math.ceil(side.length / 2), fig = (l, x0, dir) => { const s = Math.min(1.75, 92 / (l.length * 27)); return l.map((m, i) => `<g class="pn" style="transform:translate(${x0 + dir * (i + .5) * Math.min(48, 92 / l.length)}px,268px)"><g transform="scale(${s})">${figure(m)}</g></g>`).join(''); };
  return `<svg class="jar" viewBox="0 0 360 ${plain ? 262 : 292}" aria-hidden="true">${plain ? '' : '<path d="M-900 262H0q90-10 180-6t180 0h900v400H-900z" class="ground"/>'}<ellipse cx="180" cy="259" rx="84" ry="5" fill="#000" opacity=".12"/><path d="${JAR}" fill="#fff" opacity=".55"/>${balls}<path d="${JAR}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="M106 136v84" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/><rect x="108" y="56" width="144" height="20" rx="5" fill="#d9965b"/><path d="M108 69h144" stroke="#b9763e" stroke-width="2.500"/>
    ${p ? `<g transform="rotate(-7 252 116)"><path d="M236 84q6 6 10 12" stroke="#b9763e" stroke-width="2" fill="none"/><rect x="224" y="94" width="58" height="46" rx="4" fill="#fffaf0"/><g transform="translate(253 117) scale(1.650)">${PIC[p.pic] || PIC.gift}</g></g>` : ''}${plain ? '' : fig(side.slice(0, half), 92, -1) + fig(side.slice(half), 268, 1)}</svg>`;
}
/* the same jar in clay: a list of colours, everyone's mixed in proportion to what they brought */
const jarCols = (t, P, n) => { const left = P.map(m => (t.by[m.id] || 0) / (t.sum || 1) * n); return many(n, i => { const k = left.map((x, j) => x + ((i * 7 + j * 5) % 11) / 40).reduce((a, x, j, l) => x > l[a] ? j : a, 0); left[k]--; return colorOf(P[k]?.id); }); };
function paintJar() {
  const all = people().length > 1, us = all ? ', כולם ביחד' : ''; const p = prizeNow(), sum = tally(jarLogs(p)).sum, full = p && sum >= p.goal;
  if (clayOn()) { set('#jar', ''); const t = tally(jarLogs(p)); D3.jar(p, ready, jarCols(t, people(), jarCount(t.sum, jarSize(p), 92)), jarSize(p)); } else { set('#jar', jarSvg(p)); jarFoam.play(); }
  set('#jar-words', `<h1>${p ? esc(p.title) : all ? 'הצנצנת שלנו' : 'הצנצנת שלך'}</h1><p>${full ? 'הצנצנת מלאה!' : p ? `${sum} בועות מתוך ${p.goal}${us}` : sum >= jarSize() ? 'הצנצנת מלאה!' : all ? 'כל בועה של כל אחד נכנסת לכאן' : 'כל בועה נכנסת לכאן'}</p>${!more() ? '' : full ? `<button class="btn" data-act="open-prize" data-id="${esc(p.id)}">פותחים את הצנצנת</button>` : `<button class="link" data-act="prize">${p ? 'הפרס והרעיונות' : !all ? 'לבחור פרס לעצמי' : adult() ? 'לבחור פרס משותף' : 'להציע פרס משותף'}</button>`}`);
}
const PRIZE_PICS = ['gift', 'pizza', 'cake', 'star', 'ball', 'sun', 'heart', 'coffee'], PRIZE_HE = {gift: 'מתנה', pizza: 'פיצה', cake: 'עוגה', star: 'כוכב', ball: 'כדור', sun: 'שמש', heart: 'לב', coffee: 'קפה'};
const pace = () => { const f = shift(weekStart(), -28); return tally(logs.filter(l => l.date >= f && l.date < weekStart())).sum / 4; };
const howLong = g => { const w = pace(); if (w < 3) return ''; const n = Math.round(g / w); return n < 1 ? 'בקצב שלכם, פחות משבוע.' : n === 1 ? 'בקצב שלכם, בערך שבוע.' : n === 2 ? 'בקצב שלכם, בערך שבועיים.' : `בקצב שלכם, בערך ${n} שבועות.`; };

/* ---------- warm words ---------- */
const saidOn = l => kudos.filter(k => k.logId === l.id), canSay = l => more() && me() && !(l.who.length === 1 && l.who[0] === me().id);
const words = l => { const s = saidOn(l), mine = s.find(k => k.fromMember === me()?.id); return `<span class="said">${s.filter(k => k !== mine).slice(0, 3).map(k => pic(k.kind)).join('')}${canSay(l) ? `<button data-act="say" data-id="${esc(l.id)}" data-k="say${esc(l.id)}" aria-label="${mine ? 'שליחת ציור אחר' : 'לשלוח כל הכבוד'}: ${esc(choreName(l))}">${mine ? pic(mine.kind) : ic('heart')}</button>` : mine ? pic(mine.kind) : ''}</span>`; };
const sayRow = l => `<div class="says">${Object.entries(CHEERS).map(([k, t]) => `<button data-act="kudos" data-id="${esc(l.id)}" data-v="${k}" data-k="ku${k}${esc(l.id)}" aria-label="כל הכבוד עם ${t}">${pic(k)}</button>`).join('')}</div>`;
const waitingHtml = () => { if (!isParent()) return ''; const l = sorted(logs).filter(waiting); return l.slice(0, 3).map(x => `<section class="wt">${x.who.map(memberOf).filter(Boolean).map(m => portrait(m)).join('')}<div><h3>${esc(choreName(x))}, מוכן!</h3><p>בוחרים ציור ל${esc(and(x.who.map(memberOf).filter(Boolean).map(m => m.name)))}, והבועות נכנסות לצנצנת.</p></div>${sayRow(x)}<button class="link" data-act="almost" data-id="${esc(x.id)}">כמעט, חסרה נגיעה קטנה</button></section>`).join('') + (l.length > 3 ? `<p class="note">ועוד ${l.length - 3} מחכים למילה טובה</p>` : ''); };

/* ---------- sheets ---------- */
const TOGETHER_SHEETS = {
  prize: () => { const p = prizeNow(), ideas = prizes.filter(x => !x.startedAt), old = prizes.filter(x => x.openedAt).sort((a, b) => b.openedAt.localeCompare(a.openedAt)), g = Number(draft.goal);
    const row = (x, s, b) => `<div class="pz">${pic(PIC[x.pic] ? x.pic : 'gift')}<span class="rt"><b>${esc(x.title)}</b><small>${s}</small></span>${b}</div>`, by = x => memberOf(x.byMember) ? `הרעיון של ${esc(memberOf(x.byMember).name)}, ` : '';
    return [people().length > 1 ? 'הפרס המשותף' : 'הפרס שלי', (p ? fld('אוספים עכשיו', row(p, `${p.goal} בועות`, adult() ? `<button class="link" data-act="drop-prize" data-id="${esc(p.id)}">להוריד</button>` : '')) : `<p class="note">${people().length > 1 ? 'בוחרים משהו שכולם רוצים. כל הבועות של כולם נאספות יחד עד שהצנצנת מתמלאת.' : 'בוחרים משהו שכיף לחכות לו. הבועות נאספות עד שהצנצנת מתמלאת.'}</p>`)
      + (ideas.length ? fld('רעיונות', ideas.map(x => row(x, `${by(x)}${x.goal} בועות`, adult() && !p ? `<button class="btn q" data-act="start-prize" data-id="${esc(x.id)}">מתחילים</button>` : adult() || x.byMember === me()?.id ? `<button class="ib" data-act="drop-prize" data-id="${esc(x.id)}" aria-label="הסרת הרעיון">${ic('x')}</button>` : '')).join('')) : '')
      + inp('title', p ? 'רעיון לפעם הבאה' : 'מה יהיה הפרס?', 'maxlength="40" placeholder="למשל: ערב סרט עם פופקורן"') + `<div class="ppick" role="group" aria-label="ציור">${PRIZE_PICS.map(k => `<button data-act="set" data-f="pic" data-v="${k}" data-k="pp${k}" aria-label="${PRIZE_HE[k]}" aria-pressed="${draft.pic === k}">${pic(k)}</button>`).join('')}</div>`
      + fld('כמה בועות ממלאות את הצנצנת?', seg('goal', [.5, 1, 2, 4].map(k => k * jarUsual()).map(v => [v, v])) + `<p class="note">${jarUsual()} זה 30 בועות${people().length > 1 ? ' לכל אחד' : ''} בשבוע. ${howLong(g)}</p>`)
      + (old.length ? fld('כבר פתחתם', old.slice(0, 6).map(x => row(x, fmt(key(new Date(x.openedAt))), '')).join('')) : ''), 1]; },
  say: () => { const l = logs.find(x => x.id === draft.id); return l ? ['כל הכבוד!', `<p class="note">${esc(choreName(l))}, ${esc(nameOf(l.who))}. בוחרים ציור והוא נשלח.</p>` + sayRow(l)] : ['כל הכבוד!', '']; },
  almost: () => ['כמעט!', '<p class="note">המטלה תחזור לרשימה עם המילים שלכם, בלי שאף בועה הלכה לאיבוד.</p>' + inp('text', 'מה נשאר?', 'maxlength="80" placeholder="עוד נגיעה קטנה וזה מושלם"'), 1],
  words: () => ['מילה טובה לילדים', `<div style="margin-top:8px">${familySvg(false, kids(), 60)}</div>` + fld('כשילד או ילדה מסמנים מטלה', optsFor('mode', [['0', 'הבועות נכנסות מיד'], ['1', 'הבועות נכנסות עם ״כל הכבוד״ מההורים']]) + `<p class="note">${draft.mode === '1' ? 'הבועות מחכות למילה טובה. בפעמון שלכם תופיע המטלה, ובלחיצה אחת שולחים ציור והבועות נכנסות. לא הספקתם? אחרי יום הן נכנסות לבד.' : 'אפשר לשלוח ״כל הכבוד״ על כל מטלה של כל אחד, גם בלי זה.'}</p>`) + `<p class="note">הורים בבית: ${esc(and(people().filter(m => m.parent).map(m => m.name)) || 'כל המבוגרים')}. משנים בהגדרות, בלחיצה על הדמות.</p>`, 1]
};
const TOGETHER_SAVE = {prize: 'לצנצנת', almost: 'שליחה', words: 'שמירה'};
async function saveTogether(d) {
  if (d.type === 'words') { if (await run(() => write(['homes'], () => api.update('homes', home.id, {kudosFirst: d.mode === '1'})))) { close_(); toast('נשמר'); } return; }
  if (d.type === 'almost') { if (await run(() => write(DONE, () => api.almost(d.id, clean(d.text))))) { close_(); toast('חזר לרשימה, עם מילה טובה'); } return; }
  const t = clean(d.title); if (!t) { d.err = 'מה יהיה הפרס?'; return paintSheet(); }
  await run(async () => { const start = adult() && !prizeNow(), id = await api.suggestPrize(home.id, t, d.pic, Number(d.goal)); if (start) await api.startPrize(id, Number(d.goal)); await loadTogether(); close_(); start ? toast(t, null, {scene: 'bubbles', sub: people().length > 1 ? 'אוספים לזה ביחד' : 'מתחילים לאסוף'}) : toast('הרעיון נוסף'); });
}
const TOGETHER_ACT = {
  prize: () => open_({type: 'prize', title: '', pic: 'gift', goal: jarUsual(), back: draft}), words: () => open_({type: 'words', mode: home.kudosFirst ? '1' : '0', back: draft}),
  'start-prize': (v, id) => run(async () => { const p = prizes.find(x => x.id === id); await api.startPrize(id, p.goal); await loadTogether(); close_(); toast(p.title, null, {scene: 'bubbles', sub: people().length > 1 ? 'אוספים לזה ביחד' : 'מתחילים לאסוף'}); }),
  'drop-prize': (v, id) => { const p = prizes.find(x => x.id === id); if (p.startedAt && v !== 'yes') return askSure(`להוריד את ״${esc(p.title)}״?`, 'הבועות של כולם נשארות, רק הפרס יורד.', 'drop-prize', 'להוריד', id); return run(async () => { await api.dropPrize(id); await loadTogether(); }); },
  'open-prize': (v, id) => run(async () => { const p = prizes.find(x => x.id === id), art = jarSvg(p, true); await api.openPrize(id); party(art, p.title, people().length > 1 ? 'מילאתם את הצנצנת ביחד. מגיע לכם!' : 'הצנצנת מלאה. מגיע לך!'); await loadTogether(); }),
  say: (v, id) => open_({type: 'say', id}), almost: (v, id) => open_({type: 'almost', id, text: ''}),
  kudos: (v, id, n) => run(async () => { const l = logs.find(x => x.id === id), was = waiting(l) && isParent(), at0 = n.getBoundingClientRect(); await api.giveKudos(id, v); if (['say', 'bell'].includes(draft?.type)) close_(); if (was) { fly(at0, l.who, l.points, 0); setTimeout(() => folk.cheer(l.who), 900); } await Promise.all([pull('log'), loadTogether()]); toast(`נשלח ל${nameOf(l.who) === 'ביחד' ? 'שניכם' : nameOf(l.who)}`); }),
  recap: () => recap(recapWeek(true))
};
function party(art, h, p, alone) {
  $('#yay')?.remove(); const y = document.createElement('div'); y.id = 'yay'; y.setAttribute('role', 'status'); y.innerHTML = `${art}${alone ? '' : familySvg(true)}<h1>${esc(h)}</h1><p>${esc(p)}</p>`; document.body.append(y);
  const end = () => y.remove(); y.onclick = end; setTimeout(end, 7000); if (!calmMotion()) { fx.style.zIndex = 31; play('bubbles'); setTimeout(() => fx.style.zIndex = '', 2000); }
}

/* ---------- the end of the week: a few quiet pages, something good about everyone, no ranking ---------- */
/* from Saturday evening, about the week that ends; until Tuesday, about the one that ended */
function recapWeek(any) { const d = new Date(), w = weekStart(); return d.getDay() === 6 && d.getHours() >= 19 ? w : any || d.getDay() < 3 ? shift(w, -7) : null; }
function recapPages(w) {
  const l = logs.filter(x => x.date >= w && x.date < shift(w, 7)), t = tally(l), count = f => { const o = {}; for (const x of l) { const k = f(x); if (k) o[k] = (o[k] || 0) + 1; } return Object.entries(o).sort((a, b) => b[1] - a[1])[0]; };
  const times = n => n === 1 ? 'פעם אחת' : n === 2 ? 'פעמיים' : `${n} פעמים`, room = count(x => { const c = chores.find(y => y.id === x.choreId); return c && roomOf(c); }), k = kudos.filter(x => l.some(y => y.id === x.logId)).length, p = prizeNow(), end = shift(w, 6);
  if (!l.length) return null;
  return [['#bfe6fb', '<div class="rh"></div>', people().length > 1 ? `${ptsW(t.sum)}, ביחד` : ptsW(t.sum), `השבוע של ${parse(w).getDate()}.${parse(w).getMonth() + 1} עד ${parse(end).getDate()}.${parse(end).getMonth() + 1} בבית`],
    ...people().map((m, i) => { const mine = l.filter(x => x.who.includes(m.id)), c = {}; for (const x of mine) c[choreName(x)] = (c[choreName(x)] || 0) + 1; const top = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
      return [['#ffe0cf', '#d9d2fc', '#c5ecdd', '#ffd0df'][i % 4], portrait(m), esc(m.name), top ? `${esc(top[0])}, ${times(top[1])}. ${mine.length > top[1] ? `ובסך הכול ${mine.length} דברים שעשו לכולם טוב בבית.` : 'הבית הרגיש את זה.'}` : 'שבוע חדש מתחיל, וכיף שיש אותך בבית.']; }),
    ...(room ? [['#fff0b8', `<svg viewBox="0 0 106 86"><rect width="106" height="86" class="r-${room[0]}"/><rect y="78" width="106" height="8" class="floor"/>${RP[room[0]][0]}${RP[room[0]][1]}</svg>`, ROOMS[room[0]], `החדר שקיבל הכי הרבה אהבה השבוע, ${times(room[1])}.`]] : []),
    ['#bdeaf3', familySvg(true), 'שבוע טוב!', [k ? `${k === 1 ? 'נשלח ״כל הכבוד״ אחד' : `נשלחו ${k} ״כל הכבוד״`} בבית.` : '', p ? `בצנצנת ל״${esc(p.title)}״ יש כבר ${tally(jarLogs(p)).sum} מתוך ${p.goal}.` : ''].filter(Boolean).join(' ') || 'תודה לכל מי שעזר.']];
}
function recap(w) {
  const pages = w && recapPages(w); if (!pages) return toast('עוד אין שבוע לסכם. ניפגש במוצאי שבת'); if ($('#recap')) return;
  LS.set('habayit.recap', w); stories(pages, 'הסיכום של השבוע');
}
function autoRecap() { const w = recapWeek(); if (!w || LS.get('habayit.recap') === w || logs.filter(l => l.date >= w && l.date < shift(w, 7)).length < 3) return; setTimeout(() => { if (!draft && !g && !$('#splash')) recap(w); }, 1500); }
