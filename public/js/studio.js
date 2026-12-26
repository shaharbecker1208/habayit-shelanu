/* ---------- the character studio: one big stage, and steps you swipe through ---------- */
const HEAD_BOX = '-78 -92 156 156', SPOT = {face: '-66 -76 132 148', eyes: '-46 -22 92 44', lashes: '-46 -22 92 44', brows: '-46 -42 92 52', nose: '-32 -18 64 56', mouth: '-36 6 74 58', beard: '-62 -40 124 142', glasses: '-58 -30 116 58', marks: '-54 -38 108 104', hair: '-90 -112 180 226', hat: '-94 -136 188 206', top: '-13 -35.500 26 25', bottom: '-11.500 -20 23 23', shoes: '-8.500 -8 17 11'};
const STEPS = {
  person: [
    {k: 'base', t: 'בסיס', zoom: 'full', g: [['sw', 'גוון עור', 'skin', SKIN], ['one', 'צורת פנים', 'face'], ['one', 'מבנה גוף', 'build'], ['one', 'גובה', 'tall']]},
    {k: 'hair', t: 'שיער', zoom: 'head', g: [['one', 'תסרוקת', 'hair'], ['sw', 'צבע', 'hairColor', HAIR]]},
    {k: 'eyes', t: 'עיניים', zoom: 'head', g: [['one', 'צורה', 'eyes'], ['sw', 'צבע', 'eyeColor', EYES], ['one', 'ריסים', 'lashes'], ['one', 'גבות', 'brows']]},
    {k: 'face', t: 'אף ופה', zoom: 'head', g: [['one', 'אף', 'nose'], ['one', 'פה', 'mouth'], ['one', 'זקן ושפם', 'beard'], ['many', 'פרטים קטנים', 'marks']]},
    {k: 'wear', t: 'בגדים', zoom: 'body', g: [['color', 'הצבע שלי', 'color'], ['one', 'למעלה', 'top'], ['one', 'למטה', 'bottom'], ['sw', 'צבע למטה', 'bottomColor', WEAR], ['one', 'נעליים', 'shoes'], ['sw', 'צבע הנעליים', 'shoeColor', WEAR]]},
    {k: 'extra', t: 'אביזרים', zoom: 'full', g: [['one', 'משקפיים', 'glasses'], ['sw', 'צבע המסגרת', 'glassColor', ['#2b2430', '#8a5a2b', '#b98a2e', '#c8374b', '#e07fa6', '#7a5cc4', '#3f86c2', '#2f8f7a', '#ffffff']], ['one', 'על הראש', 'hat'], ['sw', 'צבע הכובע', 'hatColor', WEAR], ['many', 'ועוד', 'acc']]},
    {k: 'soul', t: 'אופי', zoom: 'full', g: [['one', 'הכלי שלי', 'tool'], ['one', 'ריקוד הניצחון שלי', 'dance']]}
  ],
  pet: [
    {k: 'pet', t: 'מי זה?', zoom: 'full', g: [['one', 'איזו חיה?', 'pet']]},
    {k: 'fur', t: 'פרווה', zoom: 'full', g: [['color', 'צבע', 'color', 'body'], ['sw', 'צבע', 'fur', FUR], ['one', 'דוגמה', 'coat'], ['sw', 'צבע הדוגמה', 'fur2', FUR], ['one', 'אוזניים', 'ears']]},
    {k: 'petx', t: 'אביזרים', zoom: 'full', g: [['color', 'צבע הקולר והאביזרים', 'color'], ['one', 'מה לובשים?', 'wear']]}
  ]
};
/* not everyone has fur. What the second step, its colours and its patterns are called for each animal */
const PET_WORDS = {
  bird: {step: 'נוצות', fur: 'צבע הנוצות', color: 'צבע הציצית והזנב', coat: {spots: 'מנומר', patch: 'כנפיים וכיפה', stripes: 'כנף מפוספסת'}},
  turtle: {step: 'שריון', fur: 'צבע העור', color: 'צבע השריון', pat: 'דוגמה על השריון', coat: {plain: 'משבצות', spots: 'נקודות', patch: 'צבעוני', stripes: 'מסגרות'}},
  fish: {step: 'קשקשים', fur: 'צבע הקשקשים', color: 'צבע הסנפירים', coat: {patch: 'כתמים'}}
}, FURRY = {step: 'פרווה', fur: 'צבע הפרווה', coat: {patch: 'כתמים'}}, petWords = m => PET_WORDS[m.look.pet] || FURRY;
const STAGE_SAY = {hair: ['איזה שיער!', 'רוח בשיער', 'יום של שיער טוב'], eyes: ['אני רואה אותך', 'קריצה'], face: ['זה כל כך אני', 'חיוך!'], wear: ['לזה קוראים סטייל', 'מוכנים ליציאה', 'גם לשטוף רצפה בזה?'], extra: ['וואו, איזה פריט', 'זה הולך עם הכול'], soul: ['תנו לי משימה!', 'הרחבה שלי'], base: ['נעים מאוד', 'זה אני!'], pet: ['אני בפנים!', 'יש חטיף?'], fur: ['מי ליטף אותי?', 'רך ונעים'], petx: ['מי הכי יפה בבית?', 'מוכנים לתצוגה']};
const studio = {
  open(m, others, title, done) {
    this.last = {}; this.q = []; this.m = {...m, look: lookOf(m)}; this.was = this.m.look; this.done = done; this.step = 0; this.hist = []; this.ask = false; this.title = title; this.steps = STEPS[m.kind === 'pet' ? 'pet' : 'person'];
    this.taken = new Map(m.kind === 'pet' ? [] : others.filter(o => o.kind !== 'pet').map(o => [String(o.color).toLowerCase(), o]));
    let d = $('#studio'); if (!d) { d = document.createElement('dialog'); d.id = 'studio'; document.body.append(d); this.wire(d); }
    d.setAttribute('aria-label', 'עיצוב הדמות');
    d.innerHTML = `<div class="st-top"><button class="wayb" data-st="x">ביטול</button><b>${esc(title)}</b><button class="ib" data-st="back" aria-label="צעד אחורה" disabled><svg class="i" viewBox="0 0 24 24"><path d="M15 6l5 5-5 5M20 11H9a5 5 0 0 0 0 10h2"/></svg></button><button class="ib" data-st="dice" aria-label="הפתעה"><svg class="i" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4.500"/><g fill="currentColor" stroke="none"><circle cx="8.500" cy="8.500" r="1.500"/><circle cx="15.500" cy="8.500" r="1.500"/><circle cx="12" cy="12" r="1.500"/><circle cx="8.500" cy="15.500" r="1.500"/><circle cx="15.500" cy="15.500" r="1.500"/></g></svg></button></div>
      <div class="st-stage" data-st="poke"><i class="st-b" style="--x:12%;--s:46px;--d:0s"></i><i class="st-b" style="--x:80%;--s:62px;--d:-3s"></i><i class="st-b" style="--x:64%;--s:24px;--d:-5s"></i><i class="st-b" style="--x:26%;--s:20px;--d:-7s"></i><div class="st-who"></div><p class="st-say" aria-hidden="true"></p></div>
      <div class="st-sheet"><div class="st-tabs" role="tablist">${this.steps.map((s, i) => `<button role="tab" id="stt${i}" aria-controls="stp${i}" data-st="go" data-v="${i}">${this.named(s)}</button>`).join('')}</div>
      <div class="st-pages">${this.steps.map((s, i) => `<div class="st-page" role="tabpanel" id="stp${i}" aria-labelledby="stt${i}"></div>`).join('')}</div>
      <div class="st-foot"></div></div>`;
    this.pages = d.querySelector('.st-pages'); this.dirty = new Set(this.steps.keys());
    this.pages.addEventListener('scroll', () => { const i = Math.round(Math.abs(this.pages.scrollLeft) / (this.pages.clientWidth || 1)); if (i !== this.step && this.steps[i] && !(this.aim >= 0 && i !== this.aim)) { this.step = i; this.at(); } if (i === this.aim) this.aim = -1; }, {passive: true});
    d.showModal(); this.aim = -1; if (clayOn()) D3.stage(d.querySelector('.st-who')); this.at(); this.mood('wave', 1500);
  },
  named(s) { return s.k === 'fur' ? petWords(this.m).step : s.t; },
  /* one listener for the whole dialog */
  wire(d) {
    /* a finger on the stage turns the figure around; a tap still makes it dance */
    let x = null, far = 0; d.addEventListener('pointerdown', e => { far = 0; if (clayOn() && e.target.closest('.st-stage')) x = e.clientX; }); d.addEventListener('pointermove', e => { if (x === null) return; const k = e.clientX - x; x = e.clientX; far += Math.abs(k); if (far > 6) D3.turn(k * .012); });
    for (const t of ['pointerup', 'pointercancel']) d.addEventListener(t, () => x = null);
    d.addEventListener('click', e => { if (far > 8 && e.target.closest('.st-stage')) e.stopImmediatePropagation(); far = 0; }, true);
    d.addEventListener('cancel', e => { e.preventDefault(); this.ask ? this.stay() : this.leave(); });
    d.addEventListener('click', e => {
      const n = e.target.closest('[data-st]'); if (!n || n.disabled) return; e.stopPropagation(); const {st, f, v} = n.dataset;
      if (st === 'x') return this.leave(); if (st === 'no') return this.close(); if (st === 'save') return this.finish(); if (st === 'stay') return n.classList.contains('st-ask') && e.target !== n ? 0 : this.stay(); if (st === 'go') return this.go(+v);
      if (st === 'next') return this.go(this.step + 1);
      if (st === 'poke') { this.say(); return this.mood('jump d-' + danceOf(this.m), 1900); }
      if (st === 'back') { const last = this.hist.pop(); if (last) { this.m = last; this.changed(); } return; }
      if (st === 'lock') return this.say([`עוד ${ptsW(+v)}${this.m.kind === 'pet' ? ' של כל הבית' : ''} וזה נפתח`]);
      this.hist.push(this.m); if (this.hist.length > 40) this.hist.shift();
      if (st === 'dice') { this.m = this.shuffle(); this.changed(); this.say(['טה־דה!', 'מי זה?!', 'אהבתי', 'עוד פעם!']); return this.mood('jump d-spin', 900); }
      const l = this.m.look; if (st === 'many') this.m = {...this.m, look: {...l, [f]: l[f].includes(v) ? l[f].filter(x => x !== v) : [...l[f], v]}}; else this.m = setLook(this.m, f, v);
      /* a new animal brings its own natural colour, unless a colour was chosen */
      if (f === 'pet') { if (l.fur === furOf(l.pet)) this.m = setLook(this.m, 'fur', furOf(v)); if (v === 'fish' && ['kerchief', 'glasses', 'cape'].includes(l.wear)) this.m = setLook(this.m, 'wear', 'none'); }
      this.changed(); if (f === 'dance') this.mood('jump d-' + v, 1900); else if (f === 'tool') this.mood('work', 1900); else if (Math.random() < .3) this.say();
    });
    d.addEventListener('keydown', e => { if (e.target.role !== 'tab' && e.target.getAttribute('role') !== 'tab') return; const k = {ArrowLeft: 1, ArrowRight: -1}[e.key]; if (k && this.steps[this.step + k]) { e.preventDefault(); this.go(this.step + k); $('#stt' + this.step).focus(); } });
  },
  shuffle() {
    const o = {}, pet = this.m.kind === 'pet', kid = this.m.kind === 'child'; for (const k in LOOKS) o[k] = one(Object.keys(LOOKS[k]).filter(x => !this.locked(k, x)));
    Object.assign(o, {skin: one(SKIN), hairColor: one(HAIR), eyeColor: one(EYES), bottomColor: one(WEAR), shoeColor: one(WEAR), hatColor: one(WEAR), fur: one(FUR), fur2: ''});
    for (const k of ['beard', 'glasses', 'hat', 'wear']) if (Math.random() < .6) o[k] = 'none'; if (kid) { o.beard = 'none'; if (['receding', 'bald'].includes(o.hair)) o.hair = 'curly'; }
    for (const k in MULTI) o[k] = Object.keys(MULTI[k]).filter(x => !this.locked(k, x) && Math.random() < .13);
    if (kid) o.marks = o.marks.filter(x => x !== 'lines'); if (pet) { o.pet = this.m.look.pet; if (o.pet === 'fish' && ['kerchief', 'glasses', 'cape'].includes(o.wear)) o.wear = 'none'; } return {...this.m, look: o};
  },
  /* how many bubbles are missing. What somebody already wears stays theirs */
  locked(f, k) { const pet = this.m.kind === 'pet', p = pet ? PET_PRIZED[f]?.[k] : priceOf(f, k), had = [this.m.look[f], this.was[f]].flat(); return !p || had.includes(k) ? 0 : Math.max(0, p - (pet ? earnedAll() : earned(this.m.id))); },
  /* leaving with changes asks first; saving is possible from every step */
  leave() {
    if (!this.hist.length) return this.close(); if (this.ask) return; this.ask = true; const d = $('#studio');
    for (const n of d.children) n.inert = true;
    d.insertAdjacentHTML('beforeend', '<div class="st-ask" data-st="stay"><div role="alertdialog" aria-modal="true" aria-labelledby="st-q"><b id="st-q">לשמור את השינויים?</b><button class="btn" data-st="save">שמירה</button><button class="btn q" data-st="no">לא לשמור</button><button class="link" data-st="stay">להמשיך לעצב</button></div></div>'); d.querySelector('.st-ask .btn').focus();
  },
  stay() { this.ask = false; const d = $('#studio'); d.querySelector('.st-ask')?.remove(); for (const n of d.children) n.inert = false; d.querySelector('[data-st=x]').focus({preventScroll: true}); },
  foot() { const nx = this.steps[this.step + 1]; $('#studio .st-foot').innerHTML = `<button class="btn" data-st="save">שמירה</button>${nx ? `<button class="btn q" data-st="next">הלאה: ${this.named(nx)}</button>` : ''}`; },
  close() { clearTimeout(this.mt); this.q = []; D3.stage?.(null); putDown($('#studio')); $('#studio').close(); this.shut = Date.now(); },
  finish() { this.close(); this.done({color: this.m.color, look: this.m.look}); },
  go(i) { this.aim = i; this.step = i; this.at(); this.pages.scrollTo({left: -i * this.pages.clientWidth, behavior: calmMotion() ? 'auto' : 'smooth'}); setTimeout(() => this.aim = -1, 700); },
  at() {
    const d = $('#studio'), s = this.steps[this.step]; d.querySelectorAll('[role=tab]').forEach((n, i) => { n.setAttribute('aria-selected', i === this.step); n.tabIndex = i === this.step ? 0 : -1; if (i === this.step) n.parentNode.scrollTo({left: n.offsetLeft - (n.parentNode.clientWidth - n.offsetWidth) / 2, behavior: calmMotion() ? 'auto' : 'smooth'}); });
    d.querySelectorAll('.st-page').forEach((n, i) => n.inert = i !== this.step);
    d.querySelector('.st-who').dataset.zoom = this.m.kind === 'pet' ? 'pet' : s.zoom + (this.m.kind === 'child' ? ' kid' : ''); this.foot();
    for (const i of [this.step, this.step + 1, this.step - 1]) this.fill(i);
    this.stage();
  },
  changed() { this.dirty = new Set(this.steps.keys()); this.steps.forEach((s, i) => { if (s.k === 'fur') $('#stt' + i).textContent = this.named(s); }); if (this.m.kind === 'pet') this.foot(); $('#studio [data-st=back]').disabled = !this.hist.length; this.stage(true); this.fill(this.step); clearTimeout(this.ft); this.ft = setTimeout(() => { this.fill(this.step + 1); this.fill(this.step - 1); }, 250); },
  stage(pop) {
    /* a hat would hide the very hair being chosen */
    if (clayOn()) return D3.dress(this.steps[this.step].k === 'hair' ? {...this.m, look: {...this.m.look, hat: 'none'}} : this.m, this.steps[this.step].zoom), $('#studio').style.setProperty('--c', safe(this.m.color, '#0ea5e9'));
    const bare = this.steps[this.step].k === 'hair', w = $('#studio .st-who'), c = safe(this.m.color, '#0ea5e9'); $('#studio').style.setProperty('--c', c);
    w.innerHTML = `<svg viewBox="${this.m.kind === 'pet' ? '-24 -36 52 40' : '-30 -57 60 61'}" aria-hidden="true"><g class="pn ${this.pose || ''}">${figure(bare ? {...this.m, look: {...this.m.look, hat: 'none'}} : this.m)}</g></svg>`;
    if (pop && !calmMotion()) w.firstChild.animate([{transform: 'scale(.97,1.02)'}, {transform: 'scale(1.025,.985)'}, {transform: 'none'}], {duration: 260, easing: 'ease-out'});
  },
  mood(k, ms) { const set = x => { this.pose = x; D3.pose?.(x); $('#studio .st-who .pn')?.setAttribute('class', 'pn ' + x); }; set(k); clearTimeout(this.mt); this.mt = setTimeout(() => set(''), ms); },
  say(l = STAGE_SAY[this.steps[this.step].k]) { const p = $('#studio .st-say'); p.textContent = one(l); p.classList.remove('on'); void p.offsetWidth; p.classList.add('on'); },
  fill(i) {
    const s = this.steps[i], n = $('#stp' + i); if (!s || !this.dirty.has(i)) return; this.dirty.delete(i); const k = n.contains(document.activeElement) && document.activeElement.dataset.k;
    n.innerHTML = s.g.filter(g => this.fits(g[2], g[3])).map(([type, t, f, list]) => `<h3>${s.k === 'fur' ? {fur: petWords(this.m).fur, color: petWords(this.m).color, coat: petWords(this.m).pat}[f] || t : t}</h3>` + (type === 'sw' ? this.swatches(f, list, t) : type === 'color' ? this.colors() : this.tiles(f, type === 'many'))).join('');
    if (k) n.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({preventScroll: true});
  },
  /* no point in choosing what cannot be seen */
  fits(f, part) {
    if (this.m.kind === 'pet' && f === 'color') return part === 'body' ? !!PET_WORDS[this.m.look.pet] : !PET_WORDS[this.m.look.pet] || ['bow', 'kerchief', 'party'].includes(this.m.look.wear);
    const l = this.m.look, has = x => ['chef', 'crown', 'none', 'unicorn', 'astro', 'wreath', 'pirate', 'halo'].includes(x); if (f === 'beard' && this.m.kind === 'child') return false;
    if (f === 'hatColor') return !has(l.hat); if (f === 'glassColor') return !['none', 'hearts', 'stars'].includes(l.glasses); if (f === 'hairColor') return l.hair !== 'bald'; if (f === 'eyeColor') return l.eyes !== 'happy'; if (f === 'shoeColor') return l.shoes !== 'bare';
    if (['bottom', 'bottomColor'].includes(f)) return !['overalls', 'pajama', ...DRESS].includes(l.top); if (f === 'fur2') return l.coat !== 'plain'; if (f === 'ears') return ['dog', 'rabbit'].includes(l.pet); return true;
  },
  swatches(f, list, t) { const cur = this.m.look[f]; return `<div class="st-sw" role="group" aria-label="${t}">${list.map((c, i) => `<button data-st="set" data-f="${f}" data-v="${c}" data-k="${f + c}" style="--k:${c}" aria-label="${t} ${i + 1}" aria-pressed="${cur === c}"></button>`).join('')}</div>`; },
  colors() { return `<div class="st-sw" role="group" aria-label="הצבע שלי">${COLORS.map((c, i) => { const o = this.taken.get(c); return `<button data-st="set" data-f="color" data-v="${c}" data-k="color${c}" style="--k:${c};color:${inkOn(c)}" ${o ? `disabled aria-label="הצבע של ${esc(clean(o.name) || 'מישהו אחר')}"` : `aria-label="צבע ${i + 1}"`} aria-pressed="${this.m.color === c}">${o ? esc([...(clean(o.name) || '?')][0]) : ''}</button>`; }).join('')}</div>${this.taken.size ? '<p class="note">צבע עם אות כבר שייך למישהו בבית.</p>' : ''}`; },
  tiles(f, many_) {
    const l = this.m.look, L = (many_ ? MULTI : LOOKS)[f], kid = this.m.kind === 'child';
    return `<div class="st-tiles ${['eyes', 'lashes', 'brows', 'glasses'].includes(f) ? 'wide' : ['hair', 'hat', 'acc', 'dance', 'build', 'tall', 'wear', 'pet'].includes(f) ? 'high' : ''}" role="group">${Object.entries(L).filter(([k]) => !(kid && (k === 'lines' || k === 'receding')) && !(f === 'wear' && l.pet === 'fish' && ['kerchief', 'glasses', 'cape'].includes(k))).map(([k, t]) => { if (f === 'coat') t = petWords(this.m).coat[k] || t; const on = many_ ? l[f].includes(k) : l[f] === k, miss = this.locked(f, k); if (miss) return `<button class="lk" data-st="lock" data-v="${miss}" data-k="${f + k}" aria-label="${t}, נפתח אחרי עוד ${ptsW(miss)}">${this.thumb(f, k, many_)}<span>${t}<small>עוד ${miss} ${ic('bub')}</small></span></button>`; return `<button data-st="${many_ ? 'many' : 'set'}" data-f="${f}" data-v="${k}" data-k="${f + k}" aria-pressed="${on}">${this.thumb(f, k, many_)}<span>${t}</span></button>`; }).join('')}</div>`;
  },
  /* the clay pictures arrive one by one, so choosing never waits for them; until then the previous picture stays */
  clay(m, f, k, l) {
    if (f === 'bottom' && l.top !== 'tee') l.top = 'tee'; if (['top', 'bottom', 'shoes', 'build', 'tall'].includes(f)) l.acc = []; if (!['hat', 'acc', 'build', 'tall', 'dance', 'tool'].includes(f)) l.hat = 'none'; if (!['glasses', 'acc', 'build', 'tall', 'dance', 'tool'].includes(f)) l.glasses = 'none'; if (f === 'face' || f === 'mouth') l.beard = 'none'; if (f === 'mouth' || f === 'marks') l.acc = [];
    const id = f + k, wide = ['eyes', 'lashes', 'brows', 'glasses'].includes(f), high = ['hair', 'hat', 'acc', 'dance', 'build', 'tall', 'wear', 'pet'].includes(f); this.last ||= {}; this.q ||= [];
    this.q = this.q.filter(x => x.id !== id); this.q.push({id, m, f, w: wide ? 300 : 270, h: wide ? 150 : high ? 294 : 228}); clearTimeout(this.qt); this.qt = setTimeout(() => this.draw(), 30);
    return `<img class="th" alt="" data-th="${id}" ${this.last[id] ? `src="${this.last[id]}"` : ''}>`;
  },
  draw() {
    const t = performance.now(), on = $('#stp' + this.step), at = x => $(`#studio [data-th="${x.id}"]`); this.q.sort((a, b) => !!on?.contains(at(b)) - !!on?.contains(at(a)));
    while (this.q.length && performance.now() - t < 14) { const x = this.q.shift(), n = at(x); if (n && D3.on) n.src = this.last[x.id] = D3.part(x.m, x.f, x.w, x.h); }
    if (this.q.length) this.qt = setTimeout(() => this.draw(), 12);
  },
  thumb(f, k, many_) {
    const m = {...this.m, look: {...this.m.look, [f]: many_ ? [k] : k}}; if (clayOn()) return this.clay(m, f, k, m.look); const svg = (box, x) => `<svg viewBox="${box}" aria-hidden="true">${x}</svg>`, l = m.look;
    if (m.kind === 'pet') return svg('-20 -34 44 37', petArt(m)); if (f === 'dance') return svg('-17 -54 34 57', `<g class="pn jump d-${k}">${figure(m)}</g>`); if (f === 'bottom' && l.top !== 'tee') l.top = 'tee'; if (f === 'tool') return svg({broom: '-14 -1 28 34', mop: '-14 -1 28 34', vacuum: '-9 9 22 23'}[k] || '-8 7 19 23', TOOL[k]);
    if (['build', 'tall', 'acc'].includes(f)) return svg(m.kind === 'child' ? '-14 -41 28 44' : '-17 -57 34 60', figure(m)); if (['top', 'bottom', 'shoes'].includes(f)) return svg(SPOT[f], personArt({...m, look: {...l, acc: [], hair: f === 'top' ? 'buzz' : l.hair}}));
    /* things a hat or glasses would hide are shown without them */
    if (f !== 'hat') l.hat = 'none'; if (f !== 'glasses') l.glasses = 'none'; if (f === 'face') l.beard = 'none'; if (f === 'mouth' && l.beard !== 'none') l.beard = 'none';
    return svg(f === 'hair' && !['afro', 'locs', 'long', 'bangs', 'wavy', 'curlylong', 'pony', 'braids', 'tails', 'scarf', 'mohawk', 'bun'].includes(k) ? '-74 -100 148 164' : SPOT[f] || HEAD_BOX, headArt(l, m.color).join(''));
  }
};
/* a person who has an account is dressed only by themselves. Children, pets and whoever hasn't joined yet are dressed by the adults */
const mayDress = m => !m?.id || !home || m.id === me()?.id || !memberOf(m.id)?.userId && adult();
/* the way in, from the set-up and from the settings */
function lookEditor(m, attr) { return `<button type="button" class="lkb" data-studio="${attr}" data-k="studio" style="--c:${safe(m.color, '#0ea5e9')}">${portrait(m)}<span class="btn">${m.kind === 'pet' ? 'לעצב את החיה' : 'לעצב את הדמות'}</span></button>`; }
document.addEventListener('click', e => {
  const n = e.target.closest('[data-studio]'); if (!n) return;
  studio.open(draft, people().filter(x => x.id !== draft.id), clean(draft.name) || KIND[draft.kind], x => { draft = {...draft, ...x}; paintSheet(); if (draft.id && !busy) { busy = true; Promise.resolve(save()).finally(() => busy = false); } });
});
