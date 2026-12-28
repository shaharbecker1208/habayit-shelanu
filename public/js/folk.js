/* ---------- small talk: they chat in little drawings, never in words (each drawing sits around 0,0, about 18 across) ---------- */
const PIC = {
  heart: '<path d="M0 7C-11-1-7-8-3-7-1-7 0-5 0-4 0-5 1-7 3-7 7-8 11-1 0 7z" fill="#f43f5e"/>',
  pizza: '<path d="M-8-5Q0-10 8-5L0 9z" fill="#ffc94d"/><path d="M-8-5Q0-10 8-5L7-3Q0-7-7-3z" fill="#c9803a"/><circle cx="-2" cy="-1" r="1.700" fill="#e0452b"/><circle cx="3" cy="0" r="1.500" fill="#e0452b"/><circle cx="0" cy="4" r="1.300" fill="#e0452b"/>',
  coffee: '<path d="M-7-2H5V3a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4z" fill="#8d5a3b"/><path d="M5-1h1.500a2.500 2.500 0 0 1 0 5H5" fill="none" stroke="#8d5a3b" stroke-width="1.600"/><path d="M-3-4q-1.500-2 0-4M1-4q-1.500-2 0-4" fill="none" stroke="#9aa3b2" stroke-width="1.300" stroke-linecap="round"/>',
  sock: '<path d="M-4-8H3V1L8 4a3 3 0 0 1-3 4H1L-4 3z" fill="#4b7bff"/><path d="M-4-8H3v3h-7z" fill="#fff" stroke="#4b7bff"/><path d="M-4-1.500h7" stroke="#ffd23f" stroke-width="1.800"/>',
  note: '<path d="M-3 5V-6L6-8V3" fill="none" stroke="#a855f7" stroke-width="1.800"/><ellipse cx="-5" cy="5" rx="2.700" ry="2.100" fill="#a855f7"/><ellipse cx="4" cy="3" rx="2.700" ry="2.100" fill="#a855f7"/>',
  star: '<path d="M0-8l2.400 5 5.600.7-4.100 3.800L5 7 0 4.300-5 7l1.100-5.500L-8-2.300-2.400-3z" fill="#ffc21f"/>',
  sun: '<circle r="4.200" fill="#ffb31f"/><path d="M0-8.500v2M0 6.500v2M-8.500 0h2M6.500 0h2M-6-6l1.400 1.400M4.600 4.600L6 6M-6 6l1.400-1.400M4.600-4.600L6-6" stroke="#ffb31f" stroke-width="1.700" stroke-linecap="round"/>',
  moon: '<path d="M3-8A8 8 0 1 0 7 5 7 7 0 0 1 3-8z" fill="#6d6bd6"/><circle cx="6" cy="-4" r="1" fill="#ffc21f"/>',
  flower: '<path d="M0 2v7M0 7q3-3 5-2" stroke="#16a34a" stroke-width="1.600" fill="none"/><g fill="#ff7aa8"><circle cy="-6" r="2.800"/><circle cx="3.300" cy="-3" r="2.800"/><circle cx="2" cy=".8" r="2.800"/><circle cx="-2" cy=".8" r="2.800"/><circle cx="-3.300" cy="-3" r="2.800"/></g><circle cy="-2.300" r="2.200" fill="#ffd23f"/>',
  bulb: '<path d="M-2.500 4C-3 2-5.500 1-5.500-2.500a5.500 5.500 0 0 1 11 0C5.500 1 3 2 2.500 4z" fill="#ffd23f"/><path d="M-2.300 5.800h4.600M-1.500 8h3" stroke="#7b8494" stroke-width="1.700" stroke-linecap="round"/>',
  laugh: '<circle r="7.500" fill="#ffd23f"/><path d="M-4.500-2q1.500-2 3 0M1.500-2q1.500-2 3 0" fill="none" stroke="#3a2a12" stroke-width="1.300" stroke-linecap="round"/><path d="M-4.500 1h9a4.500 4.500 0 0 1-9 0z" fill="#7a2130"/>',
  gift: '<rect x="-7" y="-2" width="14" height="9" rx="1" fill="#0fb3a2"/><rect x="-8" y="-4.500" width="16" height="3.500" rx="1" fill="#0b8f82"/><path d="M0-4.500V7M0-5c-5 0-5-4-2.500-4S0-5 0-5s0-4 2.500-4S5-5 0-5" fill="none" stroke="#ff6a55" stroke-width="1.700"/>',
  cake: '<path d="M-8 0h16v7H-8z" fill="#ff9dbd"/><path d="M-8 0q2 4 4 0 2 4 4 0 2 4 4 0 2 4 4 0v-2H-8z" fill="#fff" stroke="#f3a6bf" stroke-width=".6"/><path d="M0-2v-4" stroke="#4b7bff" stroke-width="1.600"/><circle cy="-7.500" r="1.400" fill="#ffb31f"/>',
  ball: '<circle r="7" fill="#ff6a55"/><path d="M-7 0Q0-4 7 0M0-7Q4 0 0 7" fill="none" stroke="#fff" stroke-width="1.400"/>',
  bone: '<path d="M-4 0h8" stroke="#cdbfa6" stroke-width="4"/><g fill="#cdbfa6"><circle cx="-6" cy="-2" r="2.500"/><circle cx="-6" cy="2" r="2.500"/><circle cx="6" cy="-2" r="2.500"/><circle cx="6" cy="2" r="2.500"/></g>',
  fish: '<path d="M-8 0Q-2-7 4 0q-6 7-12 0z" fill="#38a3e0"/><path d="M3 0l5-4v8z" fill="#38a3e0"/><circle cx="-4.500" cy="-1" r="1" fill="#fff"/>',
  carrot: '<path d="M-3-3Q0-6 3-3L0 9z" fill="#ff8a2a"/><path d="M0-4v-5M0-4l-3-4M0-4l3-4" stroke="#16a34a" stroke-width="1.600" stroke-linecap="round"/>',
  ask: '<path d="M-3.500-4a3.500 3.500 0 1 1 5 3.200Q0 0 0 2.500" fill="none" stroke="#5c6b8a" stroke-width="2.400" stroke-linecap="round"/><circle cy="6.500" r="1.600" fill="#5c6b8a"/>'
};
const TALKS = [['pizza', 'heart', 'pizza', 'laugh'], ['sock', 'ask', 'sock', 'laugh'], ['note', 'note', 'star'], ['coffee', 'heart', 'coffee'], ['bulb', 'ask', 'gift', 'heart'], ['flower', 'heart', 'laugh'], ['cake', 'star', 'cake', 'laugh'], ['ball', 'ask', 'ball', 'star'], ['laugh', 'laugh', 'heart']];
const PET_TALK = {dog: ['bone', 'ball'], cat: ['fish', 'heart'], rabbit: ['carrot', 'heart'], bird: ['note', 'sun'], hamster: ['carrot', 'heart'], turtle: ['carrot', 'sun'], fish: ['heart', 'note']};

/* ---------- the yard: every dog and cat has a little house of its own under the big one, up to five ---------- */
const yardPets = () => living().filter(m => m.kind === 'pet' && ['dog', 'cat'].includes(lookOf(m).pet)).slice(0, 5);
const YARD = [0, 243], homeX = id => { const l = yardPets(), i = l.findIndex(m => m.id === id); return i < 0 ? null : 298 - i * Math.min(84, (tented() ? 118 : 248) / Math.max(1, l.length - 1)); };
const tented = () => [...bedsOf(living()).values()].some(b => b.k === 'tent');
const spotOf = r => POS[r] || YARD;
/* who sleeps where. Grown-ups first: two in the bed, one on the sofa, a mattress in the living room and one in the bedroom, and everybody else in a tent in the yard.
   It depends only on who lives here, so whoever wakes up for a moment goes back to the same place */
const TENT = 105, bedsOf = l => {
  const p = l.filter(m => m.kind !== 'pet'), all = [...p.filter(m => m.kind !== 'child'), ...p.filter(m => m.kind === 'child')], at = new Map(); let t = 0;
  const free = [['bed', 0, 'bed'], ['bed', 1, 'bed'], ['sofa', 0, 'living'], ['mat', 0, 'living'], ['mat', 1, 'bed']].filter(q => POS[q[2]]);
  all.forEach((m, i) => { const [k, n, room] = free[i] || ['tent', t++, 'yard']; at.set(m.id, {k, i: n, room}); }); return at;
};
const petHome = m => { const c = safe(m.color, '#f43f8e'), d = dk(c, .22), cat = lookOf(m).pet === 'cat';
  return cat ? `<ellipse rx="25" ry="2.500" fill="#000" opacity=".16"/><path d="M-17-29L-19-47-4-37zM17-29L19-47 4-37z" fill="${d}"/><path d="M-15.500-33l-1.200-9 7.500 5zM15.500-33l1.200-9-7.500 5z" fill="#ffd9e4"/><path d="M-21 0V-20Q-21-39 0-39T21-20V0z" fill="${c}"/><path d="M-21-6H21V0H-21z" fill="${d}"/><circle cy="-13" r="10.500" fill="#3b2a3f"/><path d="M-9.500-8.500a10.500 10.500 0 0 0 19 0Q0-12-9.500-8.500z" fill="#ffe9c9"/><g transform="translate(0 -31) scale(.55)"><rect x="-13" y="-8" width="26" height="16" rx="8" fill="#fff"/>${PIC.fish}</g><rect x="28" y="-25" width="5" height="25" fill="#d9b98a"/><path d="M28-21l5 2M28-16l5 2M28-11l5 2M28-6l5 2" stroke="#b08f5e" stroke-width="1"/><rect x="24" y="-2.500" width="13" height="2.500" rx="1" fill="${d}"/><rect x="25" y="-27.500" width="11" height="3" rx="1.500" fill="${d}"/>`
    : `<ellipse rx="26" ry="2.500" fill="#000" opacity=".16"/><rect x="-19" y="-25" width="38" height="25" fill="#e3ae6e"/><path d="M-19-17H19M-19-9H19" stroke="#c98f4e" stroke-width="1"/><path d="M-19-24L0-42 19-24z" fill="#d49a58"/><path d="M-26-21L0-46 26-21l-4 3L0-39-22-18z" fill="${c}"/><path d="M-22-18L0-39 22-18l-1.600 1.300L0-35.500-20.400-16.700z" fill="${d}"/><path d="M-9.500 0V-11a9.500 9.500 0 0 1 19 0V0z" fill="#4a2f22"/><path d="M-9.500 0v-3Q0-6 9.500-3v3z" fill="#ffe9c9"/><g transform="translate(0 -27.500) scale(.5)"><rect x="-12" y="-7" width="24" height="14" rx="7" fill="#fff"/>${PIC.bone}</g><path d="M26-6h14l2 6H24z" fill="${c}"/><ellipse cx="33" cy="-6" rx="7" ry="1.800" fill="#8d5a3b"/>`; };
function paintYard() {
  const l = ready ? yardPets() : [], h = $('#house'); h.setAttribute('viewBox', houseBox(GEO, l.length)); if (!$('#yard')) return;
  set('#yard', !l.length ? '' : `<g class="fence" aria-hidden="true">${many(57, i => `<path d="M${i * 19 - 357} 304v-17l4-4 4 4v17z"/>`).join('')}<path d="M-360 289h1080v3H-360zM-360 298h1080v3H-360z"/></g>${l.map(m => `<g transform="translate(${homeX(m.id)} 324)" class="knl" data-act="kennel" data-id="${esc(m.id)}" role="button" tabindex="0" aria-label="${lookOf(m).pet === 'cat' ? 'הבית' : 'המלונה'} של ${esc(m.name)}"><rect x="-26" y="-48" width="66" height="52" class="hit"/>${petHome(m)}</g>`).join('')}`);
}

/* ---------- life in the house: every few seconds each of them decides what to do ---------- */
const folk = {
  at: new Map(), timer: 0, key: '',
  /* rooms sit in two rows of three; people walk along a floor and take the stairs (a quick fade) between floors */
  FLOOR: 81,
  sleepy() { const h = new Date().getHours(); return h >= 23 || h < 6; },
  mount(list) {
    const h = $('#house'); let g = h.querySelector('.folkers');
    const key = clayOn() + JSON.stringify(list.map(m => [m.id, m.kind, m.color, m.look, m.name]));
    if (g && key === this.key) return;
    this.key = key;
    if (!g) { g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'folkers folk'); h.append(g); }
    for (const id of [...this.at.keys()]) if (!list.some(m => m.id === id)) this.at.delete(id);
    g.innerHTML = list.map(m => `<g class="pn" id="pn-${esc(m.id)}" data-act="poke" data-id="${esc(m.id)}" role="button" tabindex="0" aria-label="${esc(m.name)}"><g class="up"><rect x="-10" y="${m.kind === 'pet' ? -26 : -47}" width="22" height="${m.kind === 'pet' ? 28 : 49}" fill="transparent"/><g class="fl">${clayOn() ? '' : drawn(m)}</g></g><g class="nap" style="display:none"></g></g>`).join('') + '<g class="chat" aria-hidden="true"></g><g class="saying"></g>'; if (this.chatting) this.hush();
    list.forEach((m, i) => { const s = this.at.get(m.id) || {room: Object.keys(POS)[(i * 2 + 5) % Object.keys(POS).length], x: 26 + i * 17 % 60}; s.nap = null; this.at.set(m.id, s); this.place(m.id, 0); });
    this.list = list; this.settle();
    clearTimeout(this.timer); this.timer = setTimeout(() => this.tick(), 900);
  },
  el: id => document.getElementById('pn-' + id),
  mode(id, k) { const n = this.el(id); if (n) n.setAttribute('class', 'pn ' + (k || '')); },
  place(id, t) { const n = this.el(id), s = this.at.get(id); if (!n) return; n.style.setProperty('--t', t + 's'); n.style.transform = `translate(${spotOf(s.room)[0] + s.x}px,${spotOf(s.room)[1] + this.FLOOR}px)`; },
  face(id, dir) { const f = this.el(id)?.querySelector('.fl'); if (f) f.style.transform = dir < 0 ? 'scale(-1,1)' : ''; },
  walk(id, x) {
    const s = this.at.get(id), d = x - s.x; if (Math.abs(d) < 3) return 0;
    const t = Math.abs(d) / 24; this.face(id, d); this.mode(id, 'walk'); s.x = x; this.place(id, t);
    clearTimeout(s.t); s.t = setTimeout(() => this.mode(id, ''), t * 1000); return t;
  },
  /* same floor: walk through. Other floor: fade out, appear there */
  goto(id, room, then) {
    const s = this.at.get(id), row = r => ROWS.findIndex(x => x.includes(r)), n = this.el(id); if (!n) return;
    const x = room === 'yard' ? (homeX(id) ?? 180) - rnd(24, 34) : rnd(22, 84);
    if (row(room) === row(s.room)) {
      const from = spotOf(s.room)[0] + s.x, to = spotOf(room)[0] + x, t = Math.abs(to - from) / 34;
      this.face(id, to - from); this.mode(id, 'walk'); s.room = room; s.x = x; this.place(id, t);
      clearTimeout(s.t); s.t = setTimeout(() => { this.mode(id, ''); this.dim(); then?.(); }, t * 1000 + 30);
    } else {
      n.style.opacity = 0; clearTimeout(s.t);
      s.t = setTimeout(() => { s.room = room; s.x = x; this.place(id, 0); n.style.opacity = 1; this.mode(id, ''); this.dim(); then?.(); }, 380);
    }
  },
  /* what they do fits the room they are in (acts.js). Nobody does what somebody else there is already doing */
  act(id) {
    const s = this.at.get(id), all = ACTS[s?.room], now = Date.now(); if (!all || s.nap) return;
    const taken = [...this.at.values()].filter(o => o !== s && o.room === s.room && o.actTill > now).map(o => o.act), due = prevDue?.[s.room];
    let l = Object.keys(all).filter(k => !taken.includes(k) && !(all[k].one && taken.some(q => all[q]?.one)));
    if (s.room === 'laundry') l = l.filter(k => k === (this.rackEmpty ? 'hang' : 'unhang'));
    if (due && l.some(k => all[k].chore)) l = l.filter(k => all[k].chore); else if (l.length > 1) l = l.filter(k => k !== s.act);
    const k = one(l); if (!k) return this.walk(id, rnd(18, 90));
    const a = all[k], t = this.walk(id, a.x), ms = a.s * 1000; s.act = k; s.actTill = s.busy = now + t * 1000 + ms + 700; clearTimeout(s.t);
    s.t = setTimeout(() => { if (s.nap) return; if (s.room === 'laundry') this.rackEmpty = k === 'unhang'; this.mode(id, 'work do-' + k); s.t = setTimeout(() => { s.actTill = 0; this.mode(id, ''); }, ms); }, t * 1000 + 60);
  },
  /* the animals have their own things to do, by kind (acts.js) */
  play(id) {
    const s = this.at.get(id), m = memberOf(id), all = m && PET_ACTS[lookOf(m).pet]; if (!all || s.nap) return; const now = Date.now(), k = one(Object.keys(all).filter(q => q !== s.act)), a = all[k];
    const sofa = a.home && POS[a.home] && ![...this.at.values()].some(o => o !== s && o.act === k && o.actTill > now);
    if (sofa && s.room !== a.home) { s.busy = now + 14000; return this.goto(id, a.home, () => { s.act = Object.keys(all).find(q => q !== k); this.play(id); }); }
    const t = sofa || a.x && !a.home && s.room !== 'yard' ? this.walk(id, a.x) : s.room === 'yard' ? this.walk(id, Math.max(60, Math.min(300, s.x))) : this.walk(id, Math.max(28, Math.min(78, s.x))), ms = a.s * 1000;
    s.act = k; s.sofa = !!sofa; s.actTill = s.busy = now + t * 1000 + ms + 700; clearTimeout(s.t);
    s.t = setTimeout(() => { if (s.nap) return; this.mode(id, 'work do-' + k); s.t = setTimeout(() => { s.actTill = 0; this.mode(id, ''); }, ms); }, t * 1000 + 60);
  },
  dueRooms: () => Object.keys(ROOMS).filter(k => prevDue?.[k]),
  settle() {
    const night = this.sleepy(); const beds = bedsOf(this.list || []); let rug = 0;
    for (const m of this.list || []) {
      const n = this.el(m.id), s = this.at.get(m.id); if (!n) continue;
      const nap = night && !(s.awake > Date.now());
      if (nap === s.nap) continue; s.nap = nap;
      const up = n.querySelector('.up'), z = n.querySelector('.nap'); up.style.display = nap ? 'none' : ''; z.style.display = nap ? '' : 'none'; n.style.opacity = 1;
      if (!nap) { z.innerHTML = ''; this.mode(m.id, ''); this.place(m.id, 0); continue; }
      const Z = (x, y) => `<text class="zz" x="${x}" y="${y}" font-size="9" fill="#fff" stroke="#1d1d1f55" stroke-width=".4">z</text>`;
      clearTimeout(s.t);
      const hx = m.kind === 'pet' ? homeX(m.id) : null; if (hx != null) { s.room = 'yard'; s.x = hx; this.place(m.id, 0); z.innerHTML = `<g transform="translate(-1,2) scale(.72,.62)">${petArt(m).replace(/class="(tail|eye)"/g, '')}</g>${Z(12, -20)}`; continue; }
      if (m.kind === 'pet') { s.room = POS.living ? 'living' : Object.keys(POS)[0]; s.x = 48 + rug++ * 20; s.rug = rug; this.place(m.id, 0); z.innerHTML = `<g transform="translate(0,1) scale(.92,.8)">${petArt(m).replace(/class="(tail|eye)"/g, '')}</g>${Z(12, -22)}`; continue; }
      const b = beds.get(m.id), k = sizeOf(m), l = lookOf(m), inBed = b.k === 'bed', mat = b.k === 'mat', tent = b.k === 'tent', c = safe(m.color, '#0ea5e9'); s.room = b.room;
      s.x = inBed ? 29 : mat ? 34 : tent ? TENT + (b.i % 2 ? 24 : -14) : 44; this.place(m.id, 0);
      const y = inBed ? -26 - (1 - b.i) * 7 : mat ? -9 : tent ? -20 + (b.i % 6 >> 1) * 9 : -24, w = inBed ? 52 : mat ? 40 : 22;
      z.innerHTML = `${mat ? '<rect x="-12" y="-7" width="62" height="7" rx="3" fill="#fff7ea"/>' : tent && !b.i ? '<path d="M-24 4L-8-46H42L58 4z" fill="#f2a73d"/><path d="M-12 4L0-38H34L46 4z" fill="#7a4d1c"/>' : ''}<g transform="translate(0,${y})"><g transform="rotate(-90) scale(${k})"><g transform="scale(${m.kind === 'child' ? .165 : .135})">${headArt({...l, hat: 'none', glasses: 'none'}, c, true).join('')}</g></g></g><rect x="${inBed ? 8 : 6}" y="${y - 3}" width="${w}" height="${inBed ? 13 : 12}" rx="5" fill="${c}"/><path d="M${inBed ? 14 : 11} ${y - 2}v11" stroke="#ffffff80" stroke-width="2.500"/>${Z(0, y - 10)}`;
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
    if (this.chatting && !(this.chatting.until > Date.now())) this.hush();
    const free = this.list.filter(m => { const s = this.at.get(m.id); return !s.nap && !(s.busy > Date.now()); }); if (!free.length) return;
    if (!this.chatting && Date.now() > (this.nextChat ||= Date.now() + 4000) && this.chat(free)) return;
    const m = one(free), s = this.at.get(m.id), due = this.dueRooms(), r = Math.random();
    if (m.kind === 'pet') {
      const pal = r < .3 && one(this.list.filter(x => x.kind !== 'pet')), to = pal && this.at.get(pal.id);
      if (to && !to.nap && to.room !== s.room) { s.busy = Date.now() + 14000; return this.goto(m.id, to.room, () => this.play(m.id)); } if (r < .42 && s.room !== 'yard' && homeX(m.id) != null) { s.busy = Date.now() + 14000; return this.goto(m.id, 'yard', () => this.play(m.id)); }
      if (r < .8) return this.play(m.id); if (r < .93) return this.walk(m.id, s.room === 'yard' ? Math.max(16, Math.min(344, s.x + rnd(-90, 90))) : rnd(18, 88));
      this.mode(m.id, 'jump'); s.t = setTimeout(() => this.mode(m.id, ''), 1300); return;
    }
    s.busy = Date.now() + 3600;
    const room = r < .4 && due.length ? one(due) : r < .7 ? s.room : r < .94 ? one(Object.keys(ROOMS)) : null;
    if (room === s.room) return this.act(m.id);
    if (room) { s.busy = Date.now() + 14000; return this.goto(m.id, room, () => this.act(m.id)); }
    this.mode(m.id, 'wave'); s.t = setTimeout(() => this.mode(m.id, ''), 1500);
  },
  /* two of them meet, turn to each other and take turns. A tap or a finished chore cuts it short */
  chat(free) {
    const ppl = free.filter(m => m.kind !== 'pet'), a = one(ppl); if (!a || free.length < 2) return false;
    const A = this.at.get(a.id), rest = free.filter(m => m !== a), near = rest.filter(m => this.at.get(m.id).room === A.room), b = one(near.length ? near : rest), B = this.at.get(b.id);
    const due = active(chores).filter(c => stat(c).due && EMO[c.icon || guessIcon(c.name)]), pet = b.kind === 'pet' && (PET_TALK[lookOf(b).pet] || PET_TALK.dog), h = new Date().getHours();
    const talk = pet ? ['heart', pet[0], pet[1], 'heart'] : due.length && Math.random() < .35 ? ['ask', '=' + (c => EMO[c.icon || guessIcon(c.name)])(one(due)), 'bulb', 'star'] : h >= 20 || h < 5 ? one([['moon', 'star', 'moon', 'heart'], ...TALKS]) : h < 10 ? one([['sun', 'coffee', 'heart'], ...TALKS]) : one(TALKS);
    const c = this.chatting = {ids: [a.id, b.id], until: Date.now() + 16000}; A.busy = B.busy = c.until;
    const live = () => this.chatting === c && !A.nap && !B.nap, start = () => {
      if (!live()) return;
      const left = A.x <= B.x ? a : b, mid = Math.max(40, Math.min(66, (A.x + B.x) / 2)), t = Math.max(this.walk(left.id, mid - 16), this.walk(left === a ? b.id : a.id, mid + 16));
      c.t = setTimeout(() => {
        if (!live()) return; this.face(left.id, 1); this.face(left === a ? b.id : a.id, -1);
        const turn = i => {
          if (!live()) return; const who = i % 2 ? b : a, other = i % 2 ? a : b;
          if (i >= talk.length) { this.hush(); for (const id of c.ids) { this.mode(id, 'jump'); const s = this.at.get(id); clearTimeout(s.t); s.t = setTimeout(() => this.mode(id, ''), 750); } return; }
          this.mode(who.id, 'talk'); this.mode(other.id, ''); this.picture(who, talk[i]); c.t = setTimeout(() => turn(i + 1), 1700);
        }; turn(0);
      }, t * 1000 + 250);
    };
    if (A.room === B.room) start(); else this.goto(b.id, A.room, start);
    return true;
  },
  picture(m, k) {
    if (clayOn()) return D3.say(m.id, `<svg viewBox="-11 -11 22 22">${k[0] === '=' ? `<g transform="translate(-9,-9) scale(.75)" fill="none" stroke="#1d1d1f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[k.slice(1)] || ''}</g>` : PIC[k]}</svg>`, 'pc');
    const g = $('#house .chat'), s = this.at.get(m.id); if (!g) return;
    const px = spotOf(s.room)[0] + s.x, x = Math.max(20, Math.min(340, px)), top = spotOf(s.room)[1] + this.FLOOR - (m.kind === 'pet' ? 28 : 53 * sizeOf(m)), y = top - 17, col = safe(m.color, '#0ea5e9');
    const pic = k[0] === '=' ? `<g transform="translate(-9,-9) scale(.75)" fill="none" stroke="#1d1d1f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[k.slice(1)] || ''}</g>` : PIC[k];
    g.innerHTML = `<g class="say pic"><rect x="${x - 16}" y="${y - 13}" width="32" height="26" rx="12" stroke="${col}" stroke-width="1.500"/><path d="M${px - 4} ${y + 12.200}h8l-4 6z" fill="#fff" stroke="${col}" stroke-width="1.500" stroke-linejoin="round"/><path d="M${px - 3.200} ${y + 11.800}h6.400" stroke="#fff" stroke-width="2.400"/><g transform="translate(${x},${y})">${pic}</g></g>`;
  },
  hush() {
    const c = this.chatting, g = $('#house .chat'); if (g) g.innerHTML = ''; if (clayOn()) D3.say(); this.nextChat = Date.now() + rnd(7000, 15000); if (!c) return;
    this.chatting = null; clearTimeout(c.t); for (const id of c.ids) { const s = this.at.get(id); if (s) { s.busy = Date.now() + 900; this.mode(id, ''); } }
  },
  /* a tap on the little house: its owner comes running and is happy about it */
  callHome(id) {
    const s = this.at.get(id); if (!s) return; if (this.chatting?.ids.includes(id)) this.hush(); s.awake = Date.now() + 20000; if (s.nap) this.settle(); s.busy = Date.now() + 3500;
    const m = memberOf(id), go = () => { this.mode(id, 'jump'); this.picture(m, one([...(PET_TALK[lookOf(m).pet] || []), 'heart'])); clearTimeout(s.t); s.t = setTimeout(() => { this.mode(id, ''); if (!this.chatting) { $('#house .chat').innerHTML = ''; if (clayOn()) D3.say(id); } }, 2000); };
    if (s.room !== 'yard') return this.goto(id, 'yard', go); const t = this.walk(id, homeX(id) - 30); clearTimeout(s.t); s.t = setTimeout(go, t * 1000);
  },
  /* whoever did a chore runs to that room and celebrates */
  cheer(ids, room) {
    puff(ids); if (this.chatting?.ids.some(id => ids.includes(id))) this.hush();
    for (const id of ids) {
      const s = this.at.get(id); if (!s || !this.el(id)) continue;
      s.awake = Date.now() + 90000; if (s.nap) { this.settle(); }
      s.busy = Date.now() + 6000; const go = () => { this.mode(id, 'jump d-' + danceOf(memberOf(id))); clearTimeout(s.t); s.t = setTimeout(() => this.mode(id, ''), 2600); };
      room && room !== s.room ? this.goto(id, room, go) : go();
    }
  },
  poke(id) {
    const m = memberOf(id), s = this.at.get(id); if (!m || !s) return;
    if (this.chatting) this.hush();
    if (s.nap) { s.awake = Date.now() + 20000; this.settle(); }
    const n = openCount(), due = this.dueRooms(), mine = chores.filter(c => c.forWho.includes(id) && stat(c).due).length;
    const say = m.kind === 'pet' ? one({dog: ['הב!', 'טיול?', 'הב הב!'], cat: ['מיאו', 'אני הבוס כאן', 'פררר'], rabbit: ['גזר?', 'הופ!'], bird: ['ציוץ!', 'טוויט'], hamster: ['נום נום', 'מי ראה את הגלגל?'], turtle: ['לאט לאט', 'אני בדרך…'], fish: ['בלופ', 'המים מעולים']}[lookOf(m).pet] || ['!'])
      : mine ? (mine === 1 ? 'מטלה אחת שלי מחכה' : `${mine} מטלות שלי מחכות`) : !n ? one(['איזה בית מבריק!', 'עכשיו נחים', 'כל הכבוד לנו']) : one([`אני ${m.name}!`, n === 1 ? 'נשאר רק דבר אחד' : `נשארו ${n}, קטן עלינו`, ...(due.length ? [`מי בא איתי ${named(due[0]) ? 'אל ' : 'ל'}${ROOMS[due[0]]}?`] : [])]);
    s.busy = Date.now() + 2600; this.mode(id, m.kind === 'pet' ? 'jump' : 'wave'); clearTimeout(s.t); s.t = setTimeout(() => this.mode(id, ''), 1700); clearTimeout(this.sayT);
    if (clayOn()) { D3.say(id, esc(say)); this.sayT = setTimeout(() => D3.say(id), 2600); return; }
    const g = $('#house .saying'), w = say.length * 6.4 + 18, px = spotOf(s.room)[0] + s.x, x = Math.max(4, Math.min(356 - w, px - w / 2)), y = spotOf(s.room)[1] + this.FLOOR - (m.kind === 'pet' ? 28 : 53 * sizeOf(m)) - 26;
    g.innerHTML = `<g class="say"><rect x="${x}" y="${y}" width="${w}" height="21" rx="10.500"/><path d="M${px - 4} ${y + 20}h8l-4 6z" fill="#fff"/><text x="${x + w / 2}" y="${y + 14.500}" direction="rtl">${esc(say)}</text></g>`;
    this.sayT = setTimeout(() => g.innerHTML = '', 2600);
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
  root.dataset.part = part; if (typeof D3 !== 'undefined') D3.light?.();
  const up = h >= rise && h <= set, t = up ? (h - rise) / (set - rise) : ((h - set + 24) % 24) / (24 - set + rise);
  /* it travels behind the roof and stays under the greeting, so the words are always on clear sky */
  const x = 5 + t * 90, y = 236 - Math.sin(Math.PI * t) * 44, k = `${part}|${Math.round(x)}`;
  const a = $('#skyart'); if (a.dataset.k === k) return; a.dataset.k = k;
  const dark = part === 'night' || part === 'dusk', r = i => (Math.sin(i * 127.1) * 43758.5453 % 1 + 1) % 1;
  a.innerHTML = (dark ? many(part === 'night' ? 46 : 14, i => `<i class="star" style="left:${r(i) * 100}%;top:${r(i + 50) * 270}px;animation-delay:-${r(i + 9) * 6}s;scale:${.6 + r(i + 7)}"></i>`).join('') + (part === 'night' ? '<i class="shoot" style="left:18%;top:60px"></i>' : '') : '')
    + (up ? `<i class="sun" style="left:${x}%;top:${y}px"></i>` : part === 'night' ? `<i class="moon" style="left:${x}%;top:${y}px"></i>` : '')
    + many(3, i => `<i class="cloud" style="left:0;top:${[176, 8, 214][i]}px;scale:${[.8, .55, .65][i]};--t:${[95, 130, 110][i]}s;--w:-${[20, 85, 70][i]}s"></i>`).join('');
}
