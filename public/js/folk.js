/* ---------- little people and pets ----------
   Drawn with their feet at 0,0, facing right. A member's `look` holds the choices; clothes use the member's colour. */
const SKIN = ['#ffe0c7', '#f7c9a3', '#e0a878', '#bb7d50', '#8a5636', '#5d3a26'];
const HAIR = ['#2b1d1a', '#5a3825', '#a0652f', '#e3b25a', '#c2492b', '#a9a6ad', '#6d4bd8'];
const FUR = ['#c98b4a', '#f2dfc2', '#6b4a35', '#2f2b33', '#ffffff', '#e8903c', '#9a9aa6'];
const HAIRS = {short: 'קצר', curly: 'מתולתל', long: 'ארוך', pony: 'קוקו', bun: 'גולגול', bald: 'קירח', scarf: 'מטפחת'};
const EXTRAS = {none: 'בלי', glasses: 'משקפיים', beard: 'זקן', kippa: 'כיפה', hat: 'כובע'};
const PETS = {dog: 'כלב', cat: 'חתול', rabbit: 'ארנב', bird: 'ציפור'};
const lookOf = m => ({skin: SKIN[1], hair: 'short', hairColor: HAIR[1], extra: 'none', pet: 'dog', fur: FUR[0], ...m.look});
const safe = (c, d) => /^#[0-9a-f]{6}$/i.test(c || '') ? c : d;

function hairOf(l, back) {
  const c = safe(l.hairColor, HAIR[1]);
  if (back) return {long: `<path d="M-8-33q0-9 8-9t8 9l1 14H-9z" fill="${c}"/>`, pony: `<path d="M-6-37q-9 0-8 12 3 2 5-1 0-6 4-7z" fill="${c}"/>`, bun: `<circle cx="-3" cy="-43" r="4" fill="${c}"/>`, scarf: `<path d="M-8.500-33q0-9.500 8.500-9.500t8.500 9.500l-2 9H-9z" fill="${c}"/>`}[l.hair] || '';
  const cap = `<path d="M-7.600-32q-1.500-10 7.600-10t7.600 9q-3-4-7-4.200-5 0-6 1.700z" fill="${c}"/>`;
  return {bald: '', curly: `<g fill="${c}"><circle cx="-6" cy="-37" r="3.600"/><circle cx="-2" cy="-40.500" r="4"/><circle cx="3.500" cy="-40" r="3.800"/><circle cx="6.500" cy="-36.500" r="2.800"/><circle cx="-7.300" cy="-33" r="2.600"/></g>`, scarf: `<path d="M-8-31q-1-11.500 8-11.500T8-33q-4-4-8-4-5 0-8 6z" fill="${c}"/><path d="M-7-35q7-5 14 0" stroke="#ffffff70" stroke-width="1.200" fill="none"/>`}[l.hair] ?? cap;
}
function personArt(m) {
  const l = lookOf(m), s = safe(l.skin, SKIN[1]), c = safe(m.color, '#0ea5e9'), h = safe(l.hairColor, HAIR[1]);
  return `<ellipse rx="8" ry="1.800" fill="#000" opacity=".16"/>
  <g class="fl2"><g class="ar2"><path d="M4-23.500q3 3 3.200 9" stroke="${c}" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="7.200" cy="-13" r="2" fill="${s}"/></g>
  <g class="lg1"><path d="M-2.600-11v9" stroke="#3b4a6b" stroke-width="4.400" stroke-linecap="round"/><path d="M-3.500-1h4" stroke="#2b2433" stroke-width="2.800" stroke-linecap="round"/></g>
  <g class="lg2"><path d="M2.600-11v9" stroke="#46587e" stroke-width="4.400" stroke-linecap="round"/><path d="M2-1h4" stroke="#2b2433" stroke-width="2.800" stroke-linecap="round"/></g>
  <g class="bd">${hairOf(l, true)}<path d="M-6.200-20q0-5.500 6.200-5.500t6.200 5.500v9q0 1.500-1.500 1.500h-9.400q-1.500 0-1.500-1.500z" fill="${c}"/><path d="M-6.200-14h12.400" stroke="#ffffff66" stroke-width="1.800"/>
  <circle cy="-32" r="7.600" fill="${s}"/><circle cx="-7.200" cy="-31" r="1.500" fill="${s}"/>${l.extra === 'beard' ? `<path d="M-6.500-31q0 7.500 7 7.500t6.500-7.500q-3 2.500-6.500 2.500t-7-2.500z" fill="${h}"/>` : ''}
  <g class="eye" fill="#241a22"><circle cx="0" cy="-32.500" r="1.050"/><circle cx="4.600" cy="-32.500" r="1.050"/></g><path d="M.5-28.600q2 1.700 4 0" stroke="#8a3b33" stroke-width="1.100" fill="none" stroke-linecap="round"/><circle cx="-1.800" cy="-29.800" r="1.300" fill="#ff6f61" opacity=".35"/>
  ${hairOf(l)}${l.extra === 'glasses' ? '<g fill="#ffffff55" stroke="#241a22" stroke-width=".9"><circle cy="-32.500" r="2.300"/><circle cx="5" cy="-32.500" r="2.300"/></g>' : l.extra === 'kippa' ? `<path d="M-6-38.500q5-5.500 9-3.200-4 .5-9 3.200z" fill="${c}" stroke="#ffffff90" stroke-width=".7"/>` : l.extra === 'hat' ? `<path d="M-8-35.500q0-8.500 8-8.500t7.600 8z" fill="${c}"/><path d="M3-36.500h9" stroke="${c}" stroke-width="2.600" stroke-linecap="round"/>` : ''}</g>
  <g class="ar1"><path d="M-4-23.500q-2.500 3-2.600 9" stroke="${c}" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M-4-23.500q-2.500 3-2.600 9" stroke="#00000018" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="-6.600" cy="-13" r="2" fill="${s}"/>
  <g class="prop"><path d="M-9-26L-4 1" stroke="#c98b4a" stroke-width="1.700" stroke-linecap="round"/><path d="M-8 0l8-1 2 7-11 1z" fill="#ffc93c"/></g></g></g>`;
}
function petArt(m) {
  const l = lookOf(m), f = safe(l.fur, FUR[0]), c = safe(m.color, '#f43f8e'), leg = '<path d="M0-5v4" stroke-width="3" stroke-linecap="round"/>', st = `stroke="${f}"`, line = f === '#ffffff' ? 'stroke="#cfcad6" stroke-width=".7"' : '';
  const legs = `<g ${st}><g class="lg1"><path d="M-6-5v4" stroke-width="3" stroke-linecap="round"/></g><g class="lg2"><path d="M-3-5v4" stroke-width="3" stroke-linecap="round"/></g><g class="lg2"><path d="M4-5v4" stroke-width="3" stroke-linecap="round"/></g><g class="lg1"><path d="M7-5v4" stroke-width="3" stroke-linecap="round"/></g></g>`;
  const face = (x, y) => `<circle class="eye" cx="${x}" cy="${y}" r="1" fill="${f === '#2f2b33' ? '#fff' : '#241a22'}"/>`;
  const sh = '<ellipse rx="10" ry="1.600" fill="#000" opacity=".16"/>';
  return sh + '<g class="fl2">' + ({
    dog: `<g class="tail"><path d="M-9-10q-5-2-5-7" ${st} stroke-width="3" fill="none" stroke-linecap="round"/></g>${legs}<rect x="-10" y="-12.500" width="19" height="8.500" rx="4.200" fill="${f}" ${line}/><circle cx="10" cy="-15" r="5.600" fill="${f}" ${line}/><rect x="11" y="-15" width="7.500" height="4.800" rx="2.400" fill="${f}" ${line}/><circle cx="18" cy="-14" r="1.300" fill="#241a22"/><path d="M6.500-19.500q-4 2-2.500 8 3 0 4-4z" fill="#00000040"/><path d="M5.500-10.500l6 1.500" stroke="${c}" stroke-width="2.200" stroke-linecap="round"/>${face(11.5, -16.2)}`,
    cat: `<g class="tail"><path d="M-9-9q-7-1-5-11" ${st} stroke-width="2.600" fill="none" stroke-linecap="round"/></g>${legs}<rect x="-10" y="-12" width="18" height="7.500" rx="3.800" fill="${f}" ${line}/><path d="M4.500-18l0-6 4 3h3l4-3v6z" fill="${f}" ${line}/><circle cx="10" cy="-15.500" r="5.500" fill="${f}" ${line}/><path d="M6-10.500q4 2 7.500.500" stroke="${c}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M13-14l5-1M13-13l5 .5" stroke="#8c8296" stroke-width=".7"/>${face(9, -16)}${face(13, -16)}<circle cx="11.500" cy="-13.800" r=".8" fill="#ff8fa3"/>`,
    rabbit: `<circle cx="-8" cy="-6" r="2.600" fill="#fff" ${line}/><g ${st}><g class="lg1"><path d="M-5-2h5" stroke-width="3" stroke-linecap="round"/></g><g class="lg2"><path d="M4-4v3" stroke-width="2.800" stroke-linecap="round"/></g></g><ellipse cx="-1" cy="-7" rx="7.500" ry="6" fill="${f}" ${line}/><path d="M5-16q-4-10-.5-11.500 3 1 3 11zM8.500-16q0-10 3-10.500 2.500 2-.5 11z" fill="${f}" ${line}/><circle cx="7.500" cy="-12.500" r="5" fill="${f}" ${line}/><path d="M3.500-8.500q3 2 6 1" stroke="${c}" stroke-width="2" fill="none" stroke-linecap="round"/>${face(9, -13.5)}`,
    bird: `<g class="tail"><path d="M-6-8l-7-2 2 5z" fill="${c}"/></g><g stroke="#e8903c" stroke-width="1.300" stroke-linecap="round"><g class="lg1"><path d="M-1-4v4h2"/></g><g class="lg2"><path d="M2-4v4h2"/></g></g><ellipse cy="-8" rx="7" ry="5.500" fill="${f}" ${line}/><circle cx="5" cy="-13" r="4.300" fill="${f}" ${line}/><path d="M9-13.500l4.500 1.500L9-11z" fill="#e8903c"/><path d="M-4-9q4-3 6 0-1 4-6 3z" fill="${c}"/>${face(6, -14)}`
  }[l.pet] || '') + '</g>';
}
const sizeOf = m => m.kind === 'child' ? .74 : 1;
const figure = m => m.kind === 'pet' ? petArt(m) : `<g transform="scale(${sizeOf(m)})">${personArt(m)}</g>`;
const portrait = (m, cls = '') => `<svg class="${cls}" viewBox="${m.kind === 'pet' ? '-20 -30 44 36' : '-15 -47 30 50'}" aria-hidden="true"><g class="pn">${figure(m)}</g></svg>`;
function familySvg(cheer, list = living(), min = 230) {
  const w = m => m.kind === 'pet' ? 36 : m.kind === 'child' ? 24 : 28; let x = 0;
  const g = list.map(m => { x += w(m); return `<g class="pn ${cheer ? 'jump' : ''}" style="transform:translate(${x - w(m) / 2}px,0)"><g style="animation-delay:-${(x * 7) % 360}ms">${figure(m)}</g></g>`; }).join('');
  return `<svg class="family" viewBox="${Math.min(0, (x - min) / 2)} -56 ${Math.max(min, x)} 60" aria-hidden="true">${g}</svg>`;
}

/* ---------- life in the house: every few seconds each of them decides what to do ---------- */
const folk = {
  at: new Map(), timer: 0, key: '',
  /* rooms sit in two rows of three; people walk along a floor and take the stairs (a quick fade) between floors */
  rows: [['laundry', 'bath', 'bed'], ['balcony', 'kitchen', 'living']],
  FLOOR: 81,
  sleepy() { const h = new Date().getHours(); return h >= 23 || h < 6; },
  mount(list) {
    const h = $('#house'); let g = h.querySelector('.folkers');
    const key = JSON.stringify(list.map(m => [m.id, m.kind, m.color, m.look, m.name]));
    if (g && key === this.key) return;
    this.key = key;
    if (!g) { g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'folkers folk'); h.append(g); }
    for (const id of [...this.at.keys()]) if (!list.some(m => m.id === id)) this.at.delete(id);
    g.innerHTML = list.map(m => `<g class="pn" id="pn-${esc(m.id)}" data-act="poke" data-id="${esc(m.id)}" role="button" tabindex="0" aria-label="${esc(m.name)}"><g class="up"><rect x="-10" y="${m.kind === 'pet' ? -26 : -42}" width="22" height="${m.kind === 'pet' ? 28 : 44}" fill="transparent"/><g class="fl">${figure(m)}</g></g><g class="nap" style="display:none"></g></g>`).join('') + '<g class="saying"></g>';
    list.forEach((m, i) => { const s = this.at.get(m.id) || {room: Object.keys(POS)[(i * 2 + 5) % 6], x: 26 + i * 17 % 60}; s.nap = null; this.at.set(m.id, s); this.place(m.id, 0); });
    this.list = list; this.settle();
    clearTimeout(this.timer); this.timer = setTimeout(() => this.tick(), 900);
  },
  el: id => document.getElementById('pn-' + id),
  mode(id, k) { const n = this.el(id); if (n) n.setAttribute('class', 'pn ' + (k || '')); },
  place(id, t) { const n = this.el(id), s = this.at.get(id); if (!n) return; n.style.setProperty('--t', t + 's'); n.style.transform = `translate(${POS[s.room][0] + s.x}px,${POS[s.room][1] + this.FLOOR}px)`; },
  face(id, dir) { const f = this.el(id)?.querySelector('.fl'); if (f) f.style.transform = dir < 0 ? 'scale(-1,1)' : ''; },
  walk(id, x) {
    const s = this.at.get(id), d = x - s.x; if (Math.abs(d) < 3) return 0;
    const t = Math.abs(d) / 24; this.face(id, d); this.mode(id, 'walk'); s.x = x; this.place(id, t);
    clearTimeout(s.t); s.t = setTimeout(() => this.mode(id, ''), t * 1000); return t;
  },
  /* same floor: walk through. Other floor: fade out, appear there */
  goto(id, room, then) {
    const s = this.at.get(id), row = r => this.rows.findIndex(x => x.includes(r)), n = this.el(id); if (!n) return;
    const x = rnd(22, 84);
    if (row(room) === row(s.room)) {
      const from = POS[s.room][0] + s.x, to = POS[room][0] + x, t = Math.abs(to - from) / 34;
      this.face(id, to - from); this.mode(id, 'walk'); s.room = room; s.x = x; this.place(id, t);
      clearTimeout(s.t); s.t = setTimeout(() => { this.mode(id, ''); this.dim(); then?.(); }, t * 1000 + 30);
    } else {
      n.style.opacity = 0; clearTimeout(s.t);
      s.t = setTimeout(() => { s.room = room; s.x = x; this.place(id, 0); n.style.opacity = 1; this.mode(id, ''); this.dim(); then?.(); }, 380);
    }
  },
  work(id, ms = 3400) { const s = this.at.get(id); this.mode(id, 'work'); clearTimeout(s.t); s.t = setTimeout(() => this.mode(id, ''), ms); },
  dueRooms: () => Object.keys(ROOMS).filter(k => prevDue?.[k]),
  /* at night: two in the bed, two on the sofa, a sleepover on the floors for the rest */
  settle() {
    const night = this.sleepy(); let bed = 0, sofa = 0, rug = 0;
    for (const m of this.list || []) {
      const n = this.el(m.id), s = this.at.get(m.id); if (!n) continue;
      const nap = night && !(s.awake > Date.now());
      if (nap === s.nap) continue; s.nap = nap;
      const up = n.querySelector('.up'), z = n.querySelector('.nap'); up.style.display = nap ? 'none' : ''; z.style.display = nap ? '' : 'none'; n.style.opacity = 1;
      if (!nap) { z.innerHTML = ''; this.mode(m.id, ''); this.place(m.id, 0); continue; }
      const Z = (x, y) => `<text class="zz" x="${x}" y="${y}" font-size="9" fill="#fff" stroke="#1d1d1f55" stroke-width=".4">z</text>`;
      clearTimeout(s.t);
      if (m.kind === 'pet') { s.room = 'living'; s.x = 48 + rug++ * 20; this.place(m.id, 0); z.innerHTML = `<g transform="translate(0,1) scale(.92,.8)">${petArt(m).replace(/class="(tail|eye)"/g, '')}</g>${Z(12, -22)}`; continue; }
      const inBed = bed < 2, i = inBed ? bed++ : sofa++, k = sizeOf(m), l = lookOf(m);
      const f = inBed ? -1 : i - 2, onFloor = f >= 0; s.room = inBed ? 'bed' : onFloor ? ['living', 'laundry', 'kitchen', 'bath', 'bed'][f % 5] : 'living'; s.x = inBed ? 29 : onFloor ? 20 + (f / 5 | 0) % 2 * 46 : 44 + i % 2 * 34; this.place(m.id, 0);
      const y = inBed ? -26 - (1 - i) * 7 : onFloor ? -7 : -24, w = inBed ? 52 : 22;
      z.innerHTML = `<g transform="translate(0,${y})"><g transform="rotate(-90) translate(0,${32 * k}) scale(${k * .82})"><circle cy="-32" r="7.600" fill="${safe(l.skin, SKIN[1])}"/>${hairOf(l)}<path d="M-1-32.500h2.200M4-32.500h2.200" stroke="#241a22" stroke-width="1"/></g></g><rect x="${inBed ? 8 : 6}" y="${y - 3}" width="${w}" height="${inBed ? 13 : 12}" rx="5" fill="${safe(m.color, '#0ea5e9')}"/><path d="M${inBed ? 14 : 11} ${y - 2}v11" stroke="#ffffff80" stroke-width="2.500"/>${Z(0, y - 10)}`;
    }
    this.dim();
  },
  /* after dark, rooms with nobody in them switch the light off */
  dim() {
    const p = document.documentElement.dataset.part, h = new Date().getHours(), dark = p === 'night' && (h >= 21 || h < 6), busy = new Set([...this.at.values()].filter(s => !s.nap).map(s => s.room));
    for (const k in ROOMS) $('#room-' + k)?.querySelector('.dim')?.classList.toggle('on', dark && !busy.has(k));
  },
  tick() {
    clearTimeout(this.timer); this.timer = setTimeout(() => this.tick(), rnd(1700, 3200) / Math.max(1, (this.list?.length || 1) / 4));
    if (document.hidden || tab !== 'home' || calmMotion() || !this.list?.length) return;
    this.settle();
    const free = this.list.filter(m => { const s = this.at.get(m.id); return !s.nap && !(s.busy > Date.now()); }); if (!free.length) return;
    const m = one(free), s = this.at.get(m.id), due = this.dueRooms(), r = Math.random();
    if (m.kind === 'pet') {
      const pal = r < .3 && one(this.list.filter(x => x.kind !== 'pet')), to = pal && this.at.get(pal.id);
      if (to && !to.nap && to.room !== s.room) return this.goto(m.id, to.room); if (r < .85) return this.walk(m.id, rnd(18, 88));
      this.mode(m.id, 'jump'); s.t = setTimeout(() => this.mode(m.id, ''), 1300); return;
    }
    s.busy = Date.now() + 3600;
    if (due.length && r < .55) { const k = due.includes(s.room) ? s.room : one(due); return k === s.room ? this.work(m.id) : this.goto(m.id, k, () => this.work(m.id)); }
    if (r < .7) return this.goto(m.id, one(Object.keys(ROOMS)));
    if (r < .92) return this.walk(m.id, rnd(18, 90));
    this.mode(m.id, 'wave'); s.t = setTimeout(() => this.mode(m.id, ''), 1500);
  },
  /* whoever did a chore runs to that room and celebrates */
  cheer(ids, room) {
    puff(ids);
    for (const id of ids) {
      const s = this.at.get(id); if (!s || !this.el(id)) continue;
      s.awake = Date.now() + 90000; if (s.nap) { this.settle(); }
      s.busy = Date.now() + 6000; const go = () => { this.mode(id, 'jump'); clearTimeout(s.t); s.t = setTimeout(() => this.mode(id, ''), 2600); };
      room && room !== s.room ? this.goto(id, room, go) : go();
    }
  },
  poke(id) {
    const m = memberOf(id), s = this.at.get(id); if (!m || !s) return;
    if (s.nap) { s.awake = Date.now() + 20000; this.settle(); }
    const n = openCount(), due = this.dueRooms(), mine = chores.filter(c => c.forWho.includes(id) && stat(c).due).length;
    const say = m.kind === 'pet' ? one({dog: ['הב!', 'טיול?', 'הב הב!'], cat: ['מיאו', 'אני הבוס כאן', 'פררר'], rabbit: ['גזר?', 'הופ!'], bird: ['ציוץ!', 'טוויט']}[lookOf(m).pet] || ['!'])
      : mine ? (mine === 1 ? 'מטלה אחת שלי מחכה' : `${mine} מטלות שלי מחכות`) : !n ? one(['איזה בית מבריק!', 'עכשיו נחים', 'כל הכבוד לנו']) : one([`אני ${m.name}!`, n === 1 ? 'נשאר רק דבר אחד' : `נשארו ${n}, קטן עלינו`, ...(due.length ? [`מי בא איתי ל${ROOMS[due[0]]}?`] : [])]);
    const g = $('#house .saying'), w = say.length * 6.4 + 18, px = POS[s.room][0] + s.x, x = Math.max(4, Math.min(356 - w, px - w / 2)), y = POS[s.room][1] + this.FLOOR - (m.kind === 'pet' ? 28 : 44 * sizeOf(m)) - 26;
    g.innerHTML = `<g class="say"><rect x="${x}" y="${y}" width="${w}" height="21" rx="10.500"/><path d="M${px - 4} ${y + 20}h8l-4 6z" fill="#fff"/><text x="${x + w / 2}" y="${y + 14.500}" direction="rtl">${esc(say)}</text></g>`;
    s.busy = Date.now() + 2600; this.mode(id, m.kind === 'pet' ? 'jump' : 'wave'); clearTimeout(s.t); s.t = setTimeout(() => this.mode(id, ''), 1700);
    clearTimeout(this.sayT); this.sayT = setTimeout(() => g.innerHTML = '', 2600);
  }
};

/* ---------- the sky: sun, moon, stars and clouds by the real hour and season ---------- */
function sunTimes(d = new Date()) {
  const doy = (d - new Date(d.getFullYear(), 0, 0)) / 864e5, dec = .4093 * Math.sin(2 * Math.PI * (doy - 81) / 365), half = Math.acos(-Math.tan(.56) * Math.tan(dec)) * 12 / Math.PI;
  const std = Math.max(new Date(d.getFullYear(), 0, 1).getTimezoneOffset(), new Date(d.getFullYear(), 6, 1).getTimezoneOffset()), noon = 11.7 + (std - d.getTimezoneOffset()) / 60;
  return [noon - half, noon + half];
}
function partOf(h, [rise, set]) { return h < rise - .8 || h > set + 1.2 ? 'night' : h < rise + .6 ? 'dawn' : h < 11 ? 'morning' : h < set - 1.6 ? 'day' : h < set ? 'golden' : 'dusk'; }
function paintSky(now = new Date()) {
  const h = now.getHours() + now.getMinutes() / 60, st = sunTimes(now), part = partOf(h, st), [rise, set] = st, root = document.documentElement;
  root.dataset.part = part;
  const up = h >= rise && h <= set, t = up ? (h - rise) / (set - rise) : ((h - set + 24) % 24) / (24 - set + rise);
  /* it travels over the roof: low at the sides, high in the middle */
  const x = 5 + t * 90, y = 215 - Math.sin(Math.PI * t) * 185, k = `${part}|${Math.round(x)}`;
  const a = $('#skyart'); if (a.dataset.k === k) return; a.dataset.k = k;
  const dark = part === 'night' || part === 'dusk', r = i => (Math.sin(i * 127.1) * 43758.5453 % 1 + 1) % 1;
  a.innerHTML = (dark ? many(part === 'night' ? 46 : 14, i => `<i class="star" style="left:${r(i) * 100}%;top:${r(i + 50) * 270}px;animation-delay:-${r(i + 9) * 6}s;scale:${.6 + r(i + 7)}"></i>`).join('') + (part === 'night' ? '<i class="shoot" style="left:18%;top:60px"></i>' : '') : '')
    + (up ? `<i class="sun" style="left:${x}%;top:${y}px"></i>` : part === 'night' ? `<i class="moon" style="left:${x}%;top:${y}px"></i>` : '')
    + many(3, i => `<i class="cloud" style="left:0;top:${[96, 30, 160][i]}px;scale:${[.8, .55, .65][i]};--t:${[95, 130, 110][i]}s;--w:-${[20, 85, 70][i]}s"></i>`).join('')
    + (part === 'morning' || part === 'golden' ? many(3, i => `<svg class="bird" viewBox="0 0 22 9" style="left:${i * 26}px;top:${118 + i % 2 * 12}px;--w:-${12 + i * .4}s"><path d="M1 7q5-7 10 0 5-7 10 0"/></svg>`).join('') : '');
}
