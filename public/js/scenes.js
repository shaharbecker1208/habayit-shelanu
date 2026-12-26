/* ---------- scenes: a short ending for each kind of chore ---------- */
const fx = $('#fx');
const put = (css, html = '', cls = '') => { const n = document.createElement('div'); n.style.cssText = css; n.className = cls; n.innerHTML = html; fx.append(n); return n; };
const mv = (n, frames, duration, o = {}) => n.animate(frames, {duration, fill: 'both', easing: 'ease-in-out', ...o});
const svg = (vb, body, x = '') => `<svg viewBox="${vb}" width="100%" height="100%" style="display:block;overflow:visible" ${x}>${body}</svg>`;
const glint = (W, H, n, from) => many(n, () => { const s = rnd(26, 64), g = put(`left:${rnd(.06, .9) * W}px;top:${rnd(.08, .8) * H}px;width:${s}px;height:${s}px`, svg('0 0 40 40', '<path d="M20 0q2 18 20 20-18 2-20 20-2-18-20-20 18-2 20-20z" fill="#fff" stroke="#ffd23f" stroke-width="1.500"/>')); mv(g, [{transform: 'scale(0)'}, {transform: 'scale(1) rotate(45deg)', offset: .5}, {transform: 'scale(0) rotate(90deg)'}], 520, {delay: from + rnd(0, 260)}); });
const foam = (x, y, s, c = '#fff') => put(`left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;--c:${c}`, '', 'b1');
const LEAF = c => svg('0 0 100 160', `<path d="M50 160C-12 116-6 44 50 0c56 44 62 116 0 160z" fill="${c}"/><path d="M50 156V24M50 118L22 92M50 118l28-26M50 84L27 62M50 84l23-22" stroke="#ffffff70" stroke-width="3" fill="none" stroke-linecap="round"/>`);

const SCENES = {
  sweep(W, H) {
    const T = 1250, bh = Math.min(H * .92, 860), bw = bh * .3, go = p => (W - p + bw * .5) / (W + bw * 1.6) * T;
    many(46, () => { const x = rnd(0, W), y = rnd(H * .12, H * .96), s = rnd(26, 92), d = put(`left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;border-radius:50%;background:radial-gradient(#a3937fd9,#b8aa9880 45%,#b8aa9800 70%)`), t = go(x);
      mv(d, [{opacity: 0, transform: 'scale(.5)'}, {opacity: 1, transform: 'none', offset: Math.min(.3, 150 / (t + 420))}, {opacity: 1, transform: 'none', offset: t / (t + 420)}, {opacity: 0, transform: `translate(${-rnd(120, 280)}px,${-rnd(20, 130)}px) scale(1.7)`}], t + 420, {easing: 'linear'}); });
    const shine = put(`left:0;top:0;width:${W * .5}px;height:100%;background:linear-gradient(90deg,#fff0,#fff9 30%,#fff0)`);
    mv(shine, [{transform: `translateX(${W * 1.3}px)`}, {transform: `translateX(${-W * .3}px)`}], T, {easing: 'linear', delay: 90});
    const b = put(`left:0;top:${H - bh * 1.01}px;width:${bw}px;height:${bh}px;transform-origin:50% 0`, svg('0 0 120 400', '<rect x="53" y="0" width="14" height="276" rx="7" fill="#c98b4a"/><rect x="53" y="0" width="5" height="276" rx="2.500" fill="#e2ab6c"/><path d="M38 262h44q8 0 8 8v24H30v-24q0-8 8-8z" fill="#e5432a"/><path d="M30 292h60q4 58 26 98-56 20-112 0 22-40 26-98z" fill="#ffc93c"/><path d="M44 296q-4 60-20 98M60 296v104M76 296q4 60 20 98" stroke="#d99a14" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M31 306h58" stroke="#fff" stroke-width="5"/>'));
    const f = many(9, i => ({transform: `translateX(${W + bw * .3 - (W + bw * 1.6) * i / 8}px) rotate(${i % 2 ? 15 : 3}deg)`}));
    mv(b, f, T, {easing: 'linear'}); glint(W, H, 6, T * .75); return T + 420;
  },
  laundry(W, H) {
    const T = 1500, R = Math.hypot(W, H) / 2 + 20, w = put(`inset:0;background:radial-gradient(circle,#7fd3ee,#2c97c4)`);
    mv(w, [{clipPath: 'circle(0px at 50% 50%)'}, {clipPath: `circle(${R}px at 50% 50%)`, offset: .28, easing: 'linear'}, {clipPath: `circle(${R}px at 50% 50%)`, offset: .74}, {clipPath: 'circle(0px at 50% 50%)'}], T);
    const S = Math.min(W, H) * 1.05, spin = document.createElement('div');
    spin.style.cssText = `position:absolute;left:${(W - S) / 2}px;top:${(H - S) / 2}px;width:${S}px;height:${S}px`;
    spin.innerHTML = svg('0 0 400 400', '<g fill="none" stroke="#ffffff80" stroke-width="9" stroke-linecap="round"><path d="M200 34a166 166 0 0 1 150 96M200 366A166 166 0 0 1 50 270M36 190a166 166 0 0 1 60-118"/></g><g stroke-linejoin="round" stroke-width="14"><path stroke="#ffc93c" d="M92 96l44-24q22 20 46 0l44 26-16 42-22-8v72h-60v-74l-22 8z" fill="#ffc93c"/><path stroke="#3b5fd4" d="M238 214h74l14 110h-34l-16-66-20 66h-34z" fill="#3b5fd4"/><path stroke="#fff" d="M90 236h40v52l34 16q14 22-12 26H98q-10 0-8-12z" fill="#fff"/><path d="M84 250h52" stroke="#f43f8e" stroke-width="12"/><path d="M136 78q22 20 46 0" fill="none" stroke="#e5a516" stroke-width="7" stroke-linecap="round"/><path d="M282 86q46-8 56 32-4 46-46 44-40-20-10-76z" fill="#f43f8e"/></g>');
    w.append(spin); mv(spin, [{transform: 'rotate(0)'}, {transform: 'rotate(-900deg)'}], T, {easing: 'cubic-bezier(.4,0,.3,1)'});
    many(26, () => { const s = rnd(18, 76), b = document.createElement('div'); b.className = 'b1'; b.style.cssText = `position:absolute;left:${rnd(0, W)}px;top:${H}px;width:${s}px;height:${s}px;--c:#ffffff55`; w.append(b); mv(b, [{transform: 'none'}, {transform: `translate(${rnd(-50, 50)}px,${-rnd(.35, 1.1) * H}px)`}], rnd(800, 1300), {delay: rnd(60, 380), easing: 'ease-out'}); });
    return T;
  },
  trash(W, H, row) {
    const T = 1450, r = row?.getBoundingClientRect() || {left: 20, top: H * .35, width: W - 40, height: 74}, bx = W / 2 - 75, by = H - 270;
    const veil = put('inset:0;background:var(--bg)'); mv(veil, [{opacity: 0}, {opacity: .72, offset: .2}, {opacity: .72, offset: .8}, {opacity: 0}], T);
    const p = put(`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${Math.min(r.height, 90)}px;background:var(--card);border-radius:20px;box-shadow:0 12px 30px #0003;overflow:hidden;direction:rtl;color:var(--ink);padding:0 16px`);
    if (row) p.append(row.querySelector('.rl').cloneNode(true));
    mv(p, [{transform: 'none', opacity: 1}, {transform: 'scale(.8,.9) rotate(-4deg) skewX(10deg)', borderRadius: '34px', offset: .5}, {transform: 'scale(.24,.8) rotate(24deg) skewX(-14deg)', borderRadius: '50%', opacity: 1, offset: .92}, {transform: 'scale(.18,.6) rotate(40deg)', borderRadius: '50%', opacity: 0}], 420);
    const cx = r.left + r.width / 2 - 38, cy = r.top + Math.min(r.height, 90) / 2 - 38;
    const ball = put(`left:0;top:0;width:76px;height:76px`, svg('0 0 80 80', '<path d="M22 8l22-4 22 14 10 24-8 24-24 12-26-6L4 48l4-26z" fill="#ffeeb8" stroke="#d9b95c" stroke-width="2"/><path d="M22 8l12 22-26-8M34 30l32-12M34 30l8 26 34-14M42 56l2 22M42 56L4 48M42 56L18 72" stroke="#d9b95c" stroke-width="2.500" fill="none"/>'));
    mv(ball, [{transform: `translate(${cx}px,${cy}px) scale(.5)`, opacity: 0}, {transform: `translate(${cx}px,${cy}px) scale(1)`, opacity: 1, offset: .15, easing: 'ease-out'}, {transform: `translate(${W / 2 - 38}px,${Math.max(30, Math.min(cy, by) - 110)}px) rotate(200deg)`, opacity: 1, offset: .55, easing: 'ease-in'}, {transform: `translate(${W / 2 - 38}px,${by + 80}px) rotate(420deg) scale(.8)`, opacity: 1}], 700, {delay: 340});
    const bin = put(`left:${bx}px;top:${by}px;width:150px;height:200px`, svg('0 0 150 200', '<g class="lid" style="transform-origin:138px 46px"><path d="M14 34h122q8 0 8 10H6q0-10 8-10z" fill="#3b3b46"/><path d="M58 34v-8q0-6 6-6h22q6 0 6 6v8" fill="none" stroke="#3b3b46" stroke-width="7"/></g><path d="M16 50h118l-10 142q-1 8-9 8H35q-8 0-9-8z" fill="#5b5b6b"/><path d="M16 50h30l4 150H35q-8 0-9-8z" fill="#70707f"/><path d="M54 74l4 102M75 74v102M96 74l-4 102" stroke="#3b3b46" stroke-width="7" stroke-linecap="round"/>'));
    mv(bin, [{transform: 'translateY(300px)'}, {transform: 'translateY(-14px)', offset: .2}, {transform: 'none', offset: .28}, {transform: 'none', offset: .72}, {transform: 'scale(1.1,.9) translateY(10px)', offset: .77}, {transform: 'none', offset: .84}, {transform: 'translateY(300px)'}], T);
    mv(bin.querySelector('.lid'), [{transform: 'none', offset: 0}, {transform: 'none', offset: .24}, {transform: 'rotate(68deg)', offset: .36}, {transform: 'rotate(68deg)', offset: .7}, {transform: 'none', offset: .78}, {transform: 'none', offset: 1}], T);
    return T;
  },
  plants(W, H) {
    const T = 1600, cs = ['#2f9e55', '#57b96a', '#1f7f4b', '#86cf6c', '#3aa877'];
    many(22, () => { const s = rnd(12, 28), d = put(`left:${rnd(0, W)}px;top:-40px;width:${s}px;height:${s * 1.4}px`, svg('0 0 20 28', '<path d="M10 0c6 10 10 13 10 18a10 10 0 0 1-20 0C0 13 4 10 10 0z" fill="#4ab8ea"/><path d="M5 18a5 5 0 0 0 4 5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>')); mv(d, [{transform: 'none', opacity: 1}, {transform: `translateY(${H * rnd(.6, 1.05)}px)`, opacity: 1, offset: .9}, {transform: `translateY(${H * 1.05}px) scale(1.6,.2)`, opacity: 0}], rnd(480, 760), {delay: rnd(0, 380), easing: 'ease-in'}); });
    const grow = (x, y, a, i) => { const s = rnd(.3, .52) * Math.min(W, 620), n = put(`left:${x - s * .31}px;top:${y - s}px;width:${s * .62}px;height:${s}px;transform-origin:50% 100%`, LEAF(cs[i % 5])); mv(n, [{transform: `rotate(${a - 50}deg) scale(0)`}, {transform: `rotate(${a + 7}deg) scale(1.06)`, offset: .4}, {transform: `rotate(${a}deg) scale(1)`, offset: .52}, {transform: `rotate(${a + 4}deg) scale(1)`, offset: .74}, {transform: `rotate(${a - 24}deg) scale(0)`}], T - 330, {delay: 260 + (i % 6) * 22}); };
    many(7, i => { grow(-8, H * (.12 + i * .145), rnd(50, 104), i); grow(W + 8, H * (.12 + i * .145), -rnd(50, 104), i + 2); }); many(6, i => grow(W * (i + .5) / 6, H + 12, rnd(-24, 24), i + 1));
    many(5, i => { const s = rnd(40, 66), n = put(`left:${i % 2 ? W - s - rnd(6, 70) : rnd(6, 70)}px;top:${H * (.16 + i * .17)}px;width:${s}px;height:${s}px`, svg('0 0 60 60', `<g fill="${['#ff8fb8', '#ffd23f', '#fff'][i % 3]}">${many(6, k => `<ellipse cx="30" cy="13" rx="9" ry="13" transform="rotate(${k * 60} 30 30)"/>`).join('')}</g><circle cx="30" cy="30" r="8" fill="#f59e0b"/>`)); mv(n, [{transform: 'scale(0) rotate(-90deg)'}, {transform: 'scale(1.1)', offset: .4}, {transform: 'none', offset: .7}, {transform: 'scale(0) rotate(60deg)'}], 940, {delay: 580}); });
    return T;
  },
  sponge(W, H) {
    const T = 1250, rows = 3, rh = H / rows, s = Math.min(rh * .92, W * .5);
    many(rows, i => { const b = put(`left:0;top:${i * rh - 12}px;width:100%;height:${rh + 24}px;background:linear-gradient(#ffffffd9,#e3f6fde6);filter:blur(16px);transform-origin:${i % 2 ? '100%' : '0'} 50%`); mv(b, [{transform: 'scaleX(0)', opacity: 1}, {transform: 'none', opacity: 1}], T / rows, {delay: i * T / rows, easing: 'linear'}); mv(b, [{opacity: 1}, {opacity: 0}], 360, {delay: T + 40, composite: 'replace', fill: 'forwards'});
      many(11, k => { const x = W * (k + .5) / 11, f = foam(x, i * rh + rnd(.05, .95) * rh, rnd(20, 74), '#c9ecf9aa'), at = i * T / rows + (i % 2 ? 1 - k / 11 : k / 11) * T / rows; mv(f, [{transform: 'scale(0)'}, {transform: 'scale(1)'}], 200, {delay: at}); mv(f, [{opacity: 1}, {opacity: 0, transform: `translateY(-50px) scale(1.3)`}], 420, {delay: T + rnd(0, 100), fill: 'forwards'}); }); });
    const g = put(`left:0;top:0;width:${s}px;height:${s * .64}px`, svg('0 0 200 128', '<rect x="4" y="30" width="192" height="94" rx="26" fill="#ffc93c"/><path d="M4 56q0-50 28-50h136q28 0 28 50z" fill="#18a08a"/><g fill="#e5a516"><circle cx="40" cy="82" r="8"/><circle cx="78" cy="100" r="6"/><circle cx="112" cy="78" r="9"/><circle cx="150" cy="98" r="7"/><circle cx="168" cy="74" r="4"/></g>')), y = i => i * rh + (rh - s * .64) / 2, L = -s * .5, R = W - s * .5;
    mv(g, [{transform: `translate(${L - s}px,${y(0)}px) rotate(-8deg)`}, {transform: `translate(${R}px,${y(0)}px) rotate(8deg)`, offset: .32}, {transform: `translate(${R}px,${y(1)}px) rotate(-8deg)`, offset: .36}, {transform: `translate(${L}px,${y(1)}px) rotate(8deg)`, offset: .65}, {transform: `translate(${L}px,${y(2)}px) rotate(-8deg)`, offset: .69}, {transform: `translate(${W + s}px,${y(2)}px) rotate(8deg)`}], T, {easing: 'linear'});
    glint(W, H, 10, T + 60); return T + 720;
  },
  steam(W, H) {
    const T = 1650, f = put('inset:0;background:linear-gradient(#eef7fbe6,#d5ebf4f0);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)');
    mv(f, [{opacity: 0}, {opacity: 1}], 420); mv(f, [{clipPath: 'inset(0 0 0 0)'}, {clipPath: 'inset(0 0 0 100%)'}], 720, {delay: 760});
    many(14, () => { const s = rnd(120, 300), c = put(`left:${rnd(-.2, .9) * W}px;top:${rnd(.2, 1) * H}px;width:${s}px;height:${s}px;border-radius:50%;background:radial-gradient(#fffffff0,#fff0 68%)`); mv(c, [{opacity: 0, transform: 'scale(.4)'}, {opacity: 1, offset: .4}, {opacity: 0, transform: `translateY(${-rnd(120, 340)}px) scale(1.5)`}], 960); });
    many(16, () => { const d = document.createElement('div'); d.style.cssText = `position:absolute;left:${rnd(0, W)}px;top:${rnd(0, H * .7)}px;width:7px;height:${rnd(20, 90)}px;border-radius:9px;background:linear-gradient(#fff0,#ffffffd9)`; f.append(d); mv(d, [{transform: 'none', opacity: 0}, {opacity: 1, offset: .3}, {transform: `translateY(${rnd(60, 220)}px)`, opacity: 1}], 1100, {delay: 240}); });
    const q = put(`left:-26px;top:-4%;width:52px;height:108%`, svg('0 0 52 800', '<rect x="6" y="376" width="190" height="34" rx="17" fill="#18a08a"/><rect x="6" y="366" width="58" height="54" rx="14" fill="#0f7f6d"/><rect x="2" y="0" width="22" height="800" rx="9" fill="#3b3b46"/><rect x="22" y="0" width="16" height="800" rx="5" fill="#ffc93c"/>', 'preserveAspectRatio="none"'));
    mv(q, [{transform: 'translateX(-240px)'}, {transform: 'translateX(0)'}], 160, {delay: 600}); mv(q, [{transform: 'translateX(0)'}, {transform: `translateX(${W}px)`}], 720, {delay: 760, fill: 'forwards'}); mv(q, [{transform: `translateX(${W}px)`}, {transform: `translateX(${W + 260}px)`}], 130, {delay: 1480, fill: 'forwards'});
    glint(W, H, 7, 1050); return T + 180;
  },
  sheet(W, H) {
    const T = 1500, s = put(`left:-6%;top:0;width:112%;height:122%`, svg(`0 0 ${W} ${H}`, (() => { const k = W / 4, wave = (y, h) => `M${-W * .1} ${y}q${k * .6} ${h} ${k * 1.2} 0t${k * 1.2} 0 ${k * 1.2} 0 ${k * 1.2} 0`, g = Math.max(46, W / 9);
      return `<defs><pattern id="dots" width="${g}" height="${g}" patternUnits="userSpaceOnUse"><g fill="#fff"><circle cx="${g / 4}" cy="${g / 4}" r="5"/><circle cx="${g * .75}" cy="${g * .75}" r="5"/></g></pattern></defs><path d="M${-W * .1} 0H${W * 1.1}V${H - 26}q${-k * .6} 34 ${-k * 1.2} 0t${-k * 1.2} 0 ${-k * 1.2} 0 ${-k * 1.2} 0z" fill="#a99bf0"/><path d="M${-W * .1} 0H${W * 1.1}V${H - 26}q${-k * .6} 34 ${-k * 1.2} 0t${-k * 1.2} 0 ${-k * 1.2} 0 ${-k * 1.2} 0z" fill="url(#dots)"/>${many(5, i => `<path d="${wave(H * (.1 + i * .18), i % 2 ? 60 : -60)}" fill="none" stroke="${i % 2 ? '#fff' : '#6b59d3'}" stroke-opacity=".26" stroke-width="${H * .07}" style="filter:blur(14px)"/>`).join('')}<path d="M${W * 1.1} ${H - 60}q${-k * .6} 34 ${-k * 1.2} 0t${-k * 1.2} 0 ${-k * 1.2} 0 ${-k * 1.2} 0" fill="none" stroke="#fff" stroke-width="14"/>`; })(), 'preserveAspectRatio="none"'));
    s.style.transformOrigin = '50% 0';
    mv(s, [{transform: 'translateY(-105%) scaleY(.7) skewX(-7deg)'}, {transform: 'translateY(-4%) scaleY(1.08) skewX(4deg)', offset: .36}, {transform: 'translateY(-7%) scaleY(.98) skewX(-2deg)', offset: .5}, {transform: 'translateY(-5%) scaleY(1) skewX(1deg)', offset: .62}, {transform: 'translateY(105%) scaleY(.8) skewX(-5deg)'}], T);
    glint(W, H, 6, T * .72); return T + 200;
  },
  cart(W, H) {
    const T = 1500, s = Math.min(W * .72, 380), items = ['#e5432a', '#57b96a', '#ffc93c', '#f58a2c', '#8b5fd0', '#e5432a', '#57b96a'];
    const c = put(`left:0;top:${H * .5 - s * .3}px;width:${s}px;height:${s * .86}px`, svg('0 0 260 224', `${items.map((f, i) => `<g class="it"><circle cx="${84 + i % 4 * 38 + (i > 3 ? 18 : 0)}" cy="${i > 3 ? 46 : 78}" r="22" fill="${f}"/><path d="M${84 + i % 4 * 38 + (i > 3 ? 18 : 0)} ${i > 3 ? 26 : 58}q4-12 14-12" stroke="#1f7f4b" stroke-width="5" fill="none" stroke-linecap="round"/></g>`).join('')}<path d="M8 40h30l30 122h142" fill="none" stroke="#3b3b46" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 78h190l-26 64H66z" fill="#dfe6eed9" stroke="#3b3b46" stroke-width="7" stroke-linejoin="round"/><path d="M92 80l8 60M132 80v60M172 80l-6 60M206 80l-14 60M56 110h170" stroke="#3b3b46" stroke-width="4"/><g class="wh" style="transform-origin:92px 180px"><circle cx="92" cy="180" r="17" fill="#3b3b46"/><path d="M92 170v20M82 180h20" stroke="#fff" stroke-width="4"/></g><g class="wh" style="transform-origin:190px 180px"><circle cx="190" cy="180" r="17" fill="#3b3b46"/><path d="M190 170v20M180 180h20" stroke="#fff" stroke-width="4"/></g>`));
    mv(c, [{transform: `translateX(${-s * 1.2}px) rotate(-3deg)`}, {transform: `translateX(${(W - s) / 2}px) rotate(5deg)`, offset: .42, easing: 'ease-in'}, {transform: `translateX(${(W - s) / 2 + 8}px) rotate(-7deg)`, offset: .56, easing: 'ease-in'}, {transform: `translateX(${W * 1.25}px) rotate(-3deg)`}], T, {easing: 'ease-out'});
    c.querySelectorAll('.it').forEach((n, i) => mv(n, [{transform: `translateY(${-H * .75}px)`}, {transform: 'translateY(6px)', offset: .75}, {transform: 'translateY(-9px)', offset: .88}, {transform: 'none'}], 460, {delay: 230 + i * 48, easing: 'ease-in'}));
    c.querySelectorAll('.wh').forEach(n => mv(n, [{transform: 'none'}, {transform: 'rotate(1080deg)'}], T, {easing: 'linear'}));
    return T;
  },
  bubbles(W, H) {
    many(34, i => { const s = rnd(24, 120), b = foam(rnd(0, W), H + s, s, ['#8fd8f799', '#ffc4dc99', '#ffe89a99', '#c9bffa99'][i % 4]); mv(b, [{transform: 'none', opacity: 1}, {transform: `translate(${rnd(-70, 70)}px,${-H * rnd(.55, 1.15)}px)`, opacity: 1, offset: .9}, {transform: `translate(${rnd(-70, 70)}px,${-H * rnd(.7, 1.2)}px) scale(1.4)`, opacity: 0}], rnd(900, 1450), {delay: rnd(0, 260), easing: 'ease-out'}); });
    return 1700;
  }
};
const BY_ICON = {toilet: 'steam', tub: 'steam', shower: 'steam', window: 'steam', basket: 'laundry', shirt: 'laundry', bed: 'sheet', plant: 'plants', sprout: 'plants', trash: 'trash', cart: 'cart', sponge: 'sponge', plate: 'sponge', fridge: 'sponge', bowl: 'sponge', bottle: 'sponge'};
const sceneOf = c => { const k = EMO[c.icon || guessIcon(c.name)]; return k === 'broom' ? (/אבק|מטבח|כיור|שיש/.test(c.name) ? 'sponge' : 'sweep') : BY_ICON[k] || 'bubbles'; };
let fxT;
function play(kind, row) {
  if (calmMotion() || lite()) return 0;
  clearTimeout(fxT); fx.replaceChildren();
  const ms = SCENES[kind](innerWidth, innerHeight, row);
  fxT = setTimeout(() => fx.replaceChildren(), ms + 60);
  return ms;
}
/* the earned bubbles float up from the button and land in the bubbles tab */
function fly(from, who, n, wait) {
  if (calmMotion() || lite()) return;
  const list = who.flatMap(k => many(n, () => k)).slice(0, 12);
  list.forEach((k, i) => {
    const p = document.createElement('i'), s = 46, x = from.left + from.width / 2 - s / 2, y = from.top + from.height / 2 - s / 2;
    p.className = 'b1'; p.style.cssText = `position:fixed;z-index:21;pointer-events:none;left:0;top:0;width:${s}px;height:${s}px;--c:${colorOf(k)}`; document.body.append(p);
    const t = $('#nav [data-v=score]').getBoundingClientRect(), tx = t.left + t.width / 2 - s / 2, ty = t.top + t.height / 2 - s / 2, mx = innerWidth / 2 + (i - (list.length - 1) / 2) * Math.min(54, innerWidth / (list.length + 1)) - s / 2, my = innerHeight * .4 + (i % 2) * 24;
    p.animate([{transform: `translate(${x}px,${y}px) scale(0)`}, {transform: `translate(${mx}px,${my}px) scale(1.5)`, offset: .4}, {transform: `translate(${mx}px,${my - 14}px) scale(1.5)`, offset: .62, easing: 'ease-in'}, {transform: `translate(${tx}px,${ty}px) scale(.35)`}], {duration: 1150, delay: Math.max(0, wait - 420) + i * 70, fill: 'both', easing: 'cubic-bezier(.2,.8,.3,1)'}).onfinish = () => { p.remove(); const b = $('#nav [data-v=score]'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); };
  });
}
/* a clean copy of the house for the opening and the celebration */
function tidyHouse(lamps) {
  if (clayOn() && D3.ready()) { const i = new Image(); i.className = 'house'; i.alt = ''; i.src = D3.home(); return i; }
  const s = $('#house').cloneNode(true); s.removeAttribute('id'); s.removeAttribute('aria-label'); s.setAttribute('aria-hidden', 'true');
  s.querySelectorAll('.bdg,.hit,.ground,.folk,.dim').forEach(n => n.remove()); s.setAttribute('viewBox', houseBox(GEO));
  s.insertAdjacentHTML('afterbegin', `<ellipse cx="180" cy="274" rx="${GEO.frames.at(-1)[2] / 2 - 1}" ry="8" fill="#1d1d1f" opacity=".13"/>`);
  s.querySelectorAll('[role]').forEach(n => { for (const a of ['role', 'tabindex', 'data-act', 'aria-label', 'aria-pressed', 'id']) n.removeAttribute(a); n.classList.remove('due'); });
  s.querySelectorAll('text').forEach(n => n.remove());
  if (lamps) s.querySelectorAll('.room').forEach((n, i) => { const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); r.setAttribute('width', 106); r.setAttribute('height', 86); r.setAttribute('class', 'lamp'); r.style.animationDelay = `${180 + [3, 0, 4, 1, 5, 2][i] * 130}ms`; n.append(r); });
  return s;
}
let gated = false;
/* whatever wants to open by itself waits for the opening to finish */
const afterOpening = () => new Promise(r => { const t = setInterval(() => { if (!$('#splash')) { clearInterval(t); r(); } }, 120); });
function opening(skip) {
  const sp = $('#splash'); if (!sp) return;
  /* back within the hour: straight home */
  const was = +LS.get('habayit.in') || 0, ago = Date.now() - was; LS.set('habayit.in', Date.now());
  if (skip || (ago >= 0 && ago < 36e5)) return sp.remove();
  if (D3.on) return calmMotion() ? sp.remove() : D3.open();
  /* a small story: the house lands messy, the lights come on, foam sweeps through every room, and whoever lives here jumps in */
  const calm = calmMotion(), s = tidyHouse(!calm); sp.prepend(s); const fam = document.createElement('div'); fam.className = 's-fam'; s.after(fam);
  const h1 = sp.querySelector('h1'), txt = [...h1.childNodes].find(n => n.nodeType === 3);
  const later = [], at = (ms, f) => later.push(setTimeout(f, ms));
  if (!calm) {
    const SVG = 'http://www.w3.org/2000/svg', put = (cls, html) => { const g = document.createElementNS(SVG, 'g'); g.setAttribute('class', cls); g.innerHTML = html; s.append(g); return g; };
    if (txt) { h1.setAttribute('aria-label', txt.textContent); const w = document.createElement('span'); w.setAttribute('aria-hidden', 'true'); w.className = 's-ttl'; w.innerHTML = [...txt.textContent.trim()].map((c, i) => c === ' ' ? ' ' : `<i style="animation-delay:${500 + i * 65}ms">${c}</i>`).join(''); txt.replaceWith(w); }
    sp.insertAdjacentHTML('beforeend', `<div class="s-bub">${many(14, i => `<i class="b1" style="--c:${['#8fd8f7', '#ff9db5', '#ffd76b', '#a8e0b8', '#c9bffa'][i % 5]};--z:${rnd(18, 64) | 0}px;left:${(i % 2 ? rnd(-4, 15) : rnd(80, 96)).toFixed(1)}%;--t:${rnd(3.2, 5.4).toFixed(2)}s;--w:${rnd(0, 1.8).toFixed(2)}s"></i>`).join('')}</div>`);
    s.animate([{transform: 'translateY(-70vh) rotate(-5deg)'}, {transform: 'translateY(0) scale(1.06,.93)', offset: .55, easing: 'ease-out'}, {transform: 'translateY(-12px) scale(.98,1.03)', offset: .75, easing: 'ease-in'}, {transform: 'none'}], {duration: 850, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'backwards'});
    const rooms = [...s.querySelectorAll('.room')], xs = Object.values(POS); rooms.forEach(r => r.classList.add('due'));
    s.insertAdjacentHTML('afterbegin', '<clipPath id="s-in">' + GEO.frames.map(([x, y, w, h]) => `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}"/>`).join('') + '</clipPath>');
    const foam = put('s-foam', `<g>${many(34, i => `<circle cx="${(i % 4) * 17 + rnd(-7, 7) | 0}" cy="${76 + i * 5.5 | 0}" r="${rnd(12, 23) | 0}" fill="${['#fff', '#f1fbff', '#dff4ff'][i % 3]}"/>`).join('')}${many(9, i => `<circle cx="${rnd(-26, 78) | 0}" cy="${88 + i * 19}" r="${rnd(4, 8) | 0}" fill="#bfe9fb" stroke="#fff" stroke-width="1.500"/>`).join('')}</g>`); foam.setAttribute('clip-path', 'url(#s-in)');
    foam.firstChild.animate([{transform: 'translateX(400px)'}, {transform: 'translateX(-110px)'}], {duration: 1250, delay: 1350, fill: 'both', easing: 'cubic-bezier(.4,.1,.6,.9)'});
    rooms.forEach((r, i) => at(1350 + 900 - (xs[i][0] - 17) / 220 * 520, () => { r.classList.remove('due'); r.classList.add('just'); put('s-star', `<g transform="translate(${xs[i][0] + 80} ${xs[i][1] + 22})"><path d="M0-13Q1.500-1.500 13 0 1.500 1.500 0 13-1.500 1.500-13 0-1.500-1.500 0-13z" fill="#fff"/></g><g transform="translate(${xs[i][0] + 26} ${xs[i][1] + 40}) scale(.6)"><path d="M0-13Q1.500-1.500 13 0 1.500 1.500 0 13-1.500 1.500-13 0-1.500-1.500 0-13z" fill="#fff3b0"/></g>`); }));
  }
  at(calm ? 0 : 2250, () => { const l = ready ? living() : []; fam.innerHTML = familySvg(!calm, l.length ? l.slice(0, 7) : CAST); });
  const t0 = performance.now();
  let gone = false;
  const line = () => { if (!$('#line') || $('#line').textContent) return; if (!ready) { if (gated) $('#line').textContent = 'מטלות הבית, אבל בכיף'; return; } const n = openCount(); $('#line').textContent = !n ? one(['הבית מבריק. כל הכבוד לכולם', 'הכול נקי. היום נחים']) : n === 1 ? 'דבר קטן אחד והבית מבריק' : one([`${n} דברים קטנים והבית מבריק`, 'מתחילים באחת, השאר כבר יבוא', 'קצת סדר, הרבה בועות', `${n} מטלות, ואז רגליים למעלה`]); };
  const leave = () => {
    if (gone) return; gone = true; clearInterval(iv); later.forEach(clearTimeout);
    sp.style.pointerEvents = 'none'; sp.classList.add('out');
    const a = s.getBoundingClientRect(), b = ((!ready && $('#gate .house')) || $('#house')).getBoundingClientRect(), home = (ready ? tab === 'home' : gated) && b.width && !calm;
    const m = s.animate(home ? [{transform: 'none', opacity: 1}, {transform: `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${b.width / a.width})`, opacity: 1, offset: .8}, {transform: `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${b.width / a.width})`, opacity: 0}] : [{opacity: 1}, {opacity: 0}], {duration: home ? 850 : 350, easing: 'cubic-bezier(.5,0,.15,1)', fill: 'forwards'});
    m.onfinish = () => sp.remove();
  };
  const iv = setInterval(() => { if (!sp.isConnected) return clearInterval(iv); line(); const t = performance.now() - t0; if (ready || gated ? t > (calm ? 2500 : 3650) : t > 6000) leave(); }, 60);
  sp.onclick = leave;
}
function celebrate() {
  if ($('#yay')) return;
  const n = logs.filter(l => l.date === today()).reduce((s, l) => s + l.who.reduce((a, w) => a + worthTo(l, w), 0), 0), y = document.createElement('div');
  y.id = 'yay'; y.setAttribute('role', 'status'); y.append(tidyHouse()); y.insertAdjacentHTML('beforeend', familySvg(true));
  const h1 = document.createElement('h1'), p = document.createElement('p'); h1.textContent = 'הבית מבריק!'; p.textContent = `${people().length > 1 ? 'סיימתם' : 'סיימת'} הכול להיום${n ? `, ועם ${ptsW(n)}` : ''}`; y.append(h1, p); document.body.append(y);
  let off = false; const end = () => { if (off) return; off = true; y.animate([{opacity: 1}, {opacity: 0}], {duration: 350, fill: 'forwards'}).onfinish = () => y.remove(); };
  if (!calmMotion()) { y.animate([{opacity: 0}, {opacity: 1}], 350); y.firstChild.animate([{transform: 'scale(.8)'}, {transform: 'none'}], {duration: 700, easing: 'cubic-bezier(.3,1.45,.5,1)'}); fx.style.zIndex = 31; play('bubbles'); glint(innerWidth, innerHeight * .75, 14, 300); setTimeout(() => fx.style.zIndex = '', 2000); }
  y.onclick = end; setTimeout(end, 4200);
}

