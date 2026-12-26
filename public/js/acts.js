/* ---------- what people do in the house: two things for every room. folk.js picks one, house3.js puts it on the figure ----------
   x: where to stand in the room (0-106). z: how far from the front. face: which way they turn. s: how long it takes. chore: the one that fits when something waits here */
const ACTS = {
  laundry: {hang: {x: 62, z: .2, face: 1.15, s: 7.2, one: 1, chore: 1}, unhang: {x: 62, z: .2, face: 1.15, s: 7.2, one: 1, chore: 1}},
  balcony: {water: {x: 47, z: .1, face: -1.15, s: 6.5, chore: 1}, plant: {x: 78, z: .16, face: .25, s: 6.5}},
  kitchen: {pancake: {x: 30, z: .24, face: .45, s: 6.4}, dishes: {x: 62, z: .26, face: -.2, s: 6, chore: 1}},
  bath: {teeth: {x: 74, z: .24, face: -.3, s: 5.5}, mop: {x: 40, z: .26, face: .35, s: 6.5, chore: 1}},
  bed: {sheet: {x: 34, z: .26, face: .5, s: 6, chore: 1}, pillow: {x: 76, z: .26, face: -.35, s: 5.5}},
  living: {read: {x: 65, z: -.2, face: 0, s: 9, one: 1, sit: 1}, tidy: {x: 26, z: .3, face: 1, s: 6, chore: 1}}
};
const actRoom = k => Object.values(ACTS).find(r => r[k])?.[k];

/* the poses and what they hold, in clay. Sizes are the figure's own: 1.66 tall, shoulders at 1, facing +z */
const DO3 = K && (() => {
  const {mat, mesh, box, cyl, sph, caps, lathe, G, flower, rr, ext} = K, T = THREE, S = Math.sin, C = Math.cos, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x));
  const CLOTH = ['#ffd23f', '#3f7fd6', '#ff8fb0', '#6fc79a'], ink = {side: T.DoubleSide};
  /* arms: how far up in front, how far in */
  const arm = (g, i, x, z = 0) => g.arms[i].rotation.set(x, 0, (i ? -1 : 1) * z);
  const hand = (g, i) => { const r = g.arms[i].rotation, p = g.arms[i].position; return [p.x + .41 * S(r.z), p.y - .41 * C(r.z) * C(r.x), -.41 * C(r.z) * S(r.x)]; };
  const between = g => { const a = hand(g, 0), b = hand(g, 1); return a.map((v, i) => (v + b[i]) / 2); };
  const shirt = c => { const s = new T.Shape(); [[-.06, .1], [-.13, .06], [-.11, 0], [-.07, .02], [-.07, -.12], [.07, -.12], [.07, .02], [.11, 0], [.13, .06], [.06, .1], [0, .075]].forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](...p)); return mesh(ext(s, .03, .008), c, 0, 0, 0); };
  const drops = (n, c, r) => Array.from({length: n}, () => { const q = sph(r, c, 0, 0, 0); q.castShadow = false; return q; });
  /* bend at the hips: the feet stay where they are */
  const bend = (g, a) => { g.body.rotation.x = a; g.body.position.y += .6 * (1 - C(a)); g.body.position.z = -.6 * S(a); g.legs.forEach(l => l.rotation.x = -a); };
  /* a long tool whose end stays on the floor, however the arm moves */
  const toFloor = (g, prop, x0, len) => { arm(g, 0, x0, .1); arm(g, 1, x0 * .8, .34); const y = hand(g, 0)[1]; prop.rotation.x = -Math.acos(clamp((y - .03) / len, .2, 1)) - x0; };
  const cloth = () => { const q = mesh(new T.PlaneGeometry(1, 1, 8, 10), mat('#8f7df0', ink), 0, 0, 0); q.geometry.attributes.position.setUsage(T.DynamicDrawUsage); return q; };
  const laundry = (g, h, u, t, up) => { /* up: 1 from the basket to the rack, 0 back down */
    const i = Math.floor(u), f = u - i, k = up ? f : 1 - f, high = ease((k - .3) / .35); arm(g, 0, -.75 - high * .95, .12); arm(g, 1, -.75 - high * .95, .12); bend(g, .6 * (1 - high)); g.hd.rotation.x = -.1 * high;
    const has = k > .2 && k < .82 && i < 4, m = between(g); h.position.set(m[0], m[1] - .08, m[2] + .03); h.children.forEach((q, j) => q.visible = has && j === (up ? i : 3 - i) % 4); h.rotation.z = S(t * 5) * .06; };
  const D = {
    hang: {make: () => G(CLOTH.map(c => at0(shirt(c), 1.7))), step: (g, h, u, t) => laundry(g, h, u * 4, t, 1)},
    unhang: {make: () => G(CLOTH.map(c => at0(shirt(c), 1.7))), step: (g, h, u, t) => laundry(g, h, u * 4, t, 0)},
    water: {
      make() { const c = '#ff8a5c', sp = caps(.018, .2, c, 0, .02, .17), hd = K.mesh(new T.TorusGeometry(.075, .014, 8, 20, Math.PI), mat(c), 0, .08, 0); sp.rotation.x = .95; hd.rotation.y = Math.PI / 2; const can = G(cyl(.075, .09, .16, c, 0, 0, 0), sp, hd, cyl(.04, .026, .03, '#ffd23f', 0, .11, .275)); can.children[3].rotation.x = .95; return G(can, drops(9, '#4fb7ee', .017)); },
      step(g, h, u, t) { const tilt = ease(u * 6) * ease((1 - u) * 6); arm(g, 1, -1.15 - tilt * .2 + S(t * 2.2) * .06, .12); arm(g, 0, -.35, .05); bend(g, tilt * .2); const p = hand(g, 1), can = h.children[0]; can.position.set(p[0], p[1] - .06, p[2] + .03); can.rotation.x = tilt * .85; h.children.slice(1).forEach((q, i) => { const k = (t * 1.5 + i / 9) % 1; q.visible = tilt > .75; q.position.set(p[0] + S(i * 2.4) * .03, p[1] - .13 - k * k * .5, p[2] + .28 + k * .12 + C(i * 2.4) * .03); }); }
    },
    plant: {
      make() { const f = flower('#ff7fa5'), leaf = [sph(.04, '#4fae62', -.04, .02, 0, 1.3, .5, .8), sph(.04, '#4fae62', .04, .035, 0, 1.3, .5, .8)]; const fl = G(cyl(.009, .009, .16, '#4fae62', 0, 0, 0, 8), leaf, at0(f, 2.1, .08)); return G(G(cyl(.1, .075, .13, '#d9764a', 0, 0, 0), cyl(.11, .11, .035, '#c9643a', 0, .06, 0), cyl(.09, .09, .01, '#5a3b2a', 0, .08, 0)), fl); },
      step(g, h, u, t) { const down = ease(u * 4), pat = u > .5 && u < .85 ? S(t * 9) * .1 : 0; arm(g, 0, -1.2, .3); arm(g, 1, -1.95 + down * .6 + pat, .34); g.hd.rotation.x = .22; const p = hand(g, 0), [pot, fl] = h.children; pot.position.set(p[0] + .04, p[1] + .06, p[2] + .08); const y = p[1] + .17 + (1 - down) * .22; fl.position.set(pot.position.x, y, pot.position.z); fl.scale.setScalar(.8 + ease(u * 2 - .9) * .5); fl.rotation.z = S(t * 2) * .08; }
    },
    pancake: {
      make() { const pan = G(lathe([[.001, 0], [.12, 0], [.145, .035], [.135, .035], [.115, .012], [.001, .012]], mat('#3b3a46', {roughness: .4, side: T.DoubleSide}), 0, 0, .17), caps(.016, .14, '#8a5a34', 0, .015, -.02)); pan.children[1].rotation.x = Math.PI / 2; return G(pan, G(cyl(.095, .095, .022, '#f0b45c', 0, 0, 0), cyl(.075, .075, .024, '#d98f3a', 0, .001, 0))); },
      step(g, h, u, t) { const k = (t * .8) % 1, up = k < .6 ? k / .6 : 1, kick = k < .12 ? S(k / .12 * Math.PI) : 0; arm(g, 1, -1.3 - kick * .3, .22); arm(g, 0, -.45 + S(t * 3) * .05, -.25); const p = hand(g, 1), [pan, pc] = h.children; pan.position.set(p[0], p[1], p[2] + .05); pan.rotation.x = -kick * .3; pc.position.set(p[0], p[1] + .03 + S(up * Math.PI) * .42, p[2] + .22); pc.rotation.x = -up * Math.PI * 2; g.hd.rotation.x = .12 - S(up * Math.PI) * .3; }
    },
    dishes: {
      make() { const plate = G(cyl(.13, .1, .022, '#ffffff', 0, 0, 0), cyl(.085, .085, .024, '#cfe6fb', 0, .002, 0)); plate.rotation.x = 1.25; return G(plate, box(.1, .07, .05, '#ffd23f', 0, 0, 0, .015), drops(6, mat('#e6f7ff', {roughness: .1, transparent: true, opacity: .75}), .028)); },
      step(g, h, u, t) { const a = t * 6; arm(g, 0, -1.35, .3); arm(g, 1, -1.35 + S(a) * .09, .42 + C(a) * .1); g.hd.rotation.x = .15; const p = hand(g, 0), r = hand(g, 1), [pl, sp] = h.children; pl.position.set(p[0] + .08, p[1] + .05, p[2] + .05); sp.position.set(r[0] - .02, r[1] + .03, r[2] + .1); h.children.slice(2).forEach((q, i) => { const k = (t * .45 + i / 6) % 1; q.position.set(p[0] + .1 + S(i * 2.4 + k * 3) * .12, p[1] + .1 + k * .45, p[2] + .12); q.scale.setScalar(Math.sin(k * Math.PI) * 1.1 + .01); }); }
    },
    teeth: {
      make: () => G(G(box(.17, .018, .018, '#3aa0d8', .03, 0, 0, .007), box(.045, .028, .024, '#ffffff', -.05, .012, -.005, .008)), drops(5, '#ffffff', .022)),
      step(g, h, u, t) { const w = S(t * 14) * .016; arm(g, 1, -2.38, .1 + w * 1.5); arm(g, 0, -.1, -.1); g.hd.rotation.set(0, 0, S(t * 1.6) * .06); const b = h.children[0]; b.position.set(.055 + w, 1.3, .262); h.children.slice(1).forEach((q, i) => q.position.set(-.035 + i * .02 + w * .4, 1.282 + (i % 2) * .016, .235)); h.children.slice(1).forEach((q, i) => q.scale.setScalar(ease(u * 5 - i * .3) * (.8 + S(t * 6 + i) * .15) + .01)); }
    },
    mop: {
      on: 0, make() { const m = G(cyl(.014, .014, 1.15, '#9aa5b5', 0, -.26, 0, 10), box(.3, .05, .1, '#3aa0d8', 0, -.82, 0, .02)); for (let i = 0; i < 7; i++) m.add(sph(.035, '#e9f4fb', -.12 + i * .04, -.85, .02, 1, .7, 1.7)); return m; },
      step(g, h, u, t) { const q = S(t * 3.4); toFloor(g, h, -.95 - q * .15, .87); g.body.rotation.y = q * .32; }
    },
    tidy: { step(g, h, u, t) { g.tidy(t); } },
    sheet: {
      make: () => cloth(),
      step(g, h, u, t) { const w = S(t * 3.6), v = C(t * 3.6); arm(g, 0, -1.55 + w * .45, -.18); arm(g, 1, -1.55 + w * .45, -.18); const a = hand(g, 0), b = hand(g, 1), P = h.geometry.attributes.position; g.hd.rotation.x = -.08 - w * .06;
        for (let j = 0, i = 0; j <= 10; j++) for (let k = 0; k <= 8; k++, i++) { const x = k / 8, d = j / 10, bell = S(d * Math.PI); P.setXYZ(i, (a[0] + (b[0] - a[0]) * x) * (1 + d * .35), a[1] - d * .5 + bell * (.16 + v * .13) + S(x * 9 + t * 5) * .012 * d, a[2] + .03 + d * .34 + S(d * 5 - t * 4) * .03 * d); } P.needsUpdate = true; h.geometry.computeVertexNormals(); }
    },
    pillow: {
      make: () => G(box(.34, .24, .12, '#fff6fb', 0, 0, 0, .055), box(.2, .025, .124, '#ff9fb8', 0, -.05, 0, .01)),
      step(g, h, u, t) { const k = (t * .9) % 1, fly = k < .55 ? S(k / .55 * Math.PI) : 0, hug = k > .6 ? S((k - .6) / .4 * Math.PI * 3) : 0; arm(g, 0, -1.4 - fly * .5, .05 + Math.abs(hug) * .1); arm(g, 1, -1.4 - fly * .5, .05 + Math.abs(hug) * .1); const m = between(g); h.position.set(0, m[1] + .06 + fly * .34, m[2] + .05); h.rotation.set(fly * .5, 0, fly * .5); h.scale.set(1 - Math.abs(hug) * .14, 1 + Math.abs(hug) * .1, 1); g.hd.rotation.x = -fly * .28; g.body.position.y += fly * .03; }
    },
    read: {
      make() { const side = s => { const q = G(box(.19, .25, .018, '#e2574c', s * .095, 0, 0, .006), box(.17, .225, .02, '#fffdf5', s * .09, 0, .012, .005)); q.rotation.y = -s * .32; return q; }, leaf = G(box(.165, .22, .004, '#fffdf5', .085, 0, 0, .001)); return G(side(-1), side(1), leaf); },
      step(g, h, u, t) { g.legs.forEach((l, i) => l.rotation.x = -1.42 + S(t * 2.4 + i * 1.6) * .05); arm(g, 0, -1.02, .12); arm(g, 1, -1.02, .12); g.hd.rotation.set(.26, S(t * .8) * .12, 0); const m = between(g); h.position.set(0, m[1] + .06, m[2] + .02); h.rotation.x = 2.5; h.rotation.z = Math.PI; h.children.forEach(q => 0); const k = (t * .4) % 1, a = k > .75 ? ease((k - .75) / .25) : 0; h.children[2].visible = a > 0; h.children[2].rotation.y = -.32 - a * 2.5; }
    }
  };
  function at0(q, s, y = 0) { q.scale.setScalar(s); q.position.y = y; return q; }
  /* called every frame, after the figure's own movement. u: how far into it, 0-1 */
  const step = (g, k, u, t, fix) => {
    const d = D[k]; if (g.held !== k) { if (g.held && g.holds?.[g.held]) g.holds[g.held].visible = false; g.held = k; if (d?.make) { g.holds ||= {}; if (!g.holds[k]) { const h = g.holds[k] = d.make(); d.on === undefined ? g.body.add(h) : (h.position.y = -.42, g.arms[d.on].add(h)); fix?.(g); } g.holds[k].visible = true; } }
    if (d) d.step(g, g.holds?.[k], u, t);
  };
  return {step, shirt, CLOTH};
})();

/* ---------- and the animals: two things each, wherever they are. home: the cat prefers the sofa ---------- */
const PET_ACTS = {
  dog: {ball: {x: 53, s: 7}, bone: {s: 6.5}}, cat: {doze: {x: 84, s: 9, home: 'living'}, yarn: {s: 6}}, rabbit: {hops: {x: 53, s: 6.5}, carrot: {s: 6}}, hamster: {wheel: {s: 6.5}, seed: {s: 6}},
  bird: {fly: {x: 53, s: 7}, sing: {s: 6}}, turtle: {hide: {s: 6.5}, leaf: {s: 6.5}}, fish: {bubbles: {s: 6}, leap: {s: 6}}
};
const PET3 = K && (() => {
  const {mat, mesh, box, cyl, sph, caps, lathe, G, bubbleMat} = K, T = THREE, S = Math.sin, C = Math.cos, PI = Math.PI, ease = x => (x = Math.max(0, Math.min(1, x)), x * x * (3 - 2 * x)), io = (u, k = 8) => ease(u * k) * ease((1 - u) * k);
  const ring = (r, w, m) => mesh(new T.TorusGeometry(r, w, 8, 36), m, 0, 0, 0), run = (g, t, k = 1, v = 13) => g.legs.forEach((p, i) => p.rotation.x = (i % 3 ? 1 : -1) * S(t * v) * .65 * k);
  /* down on the belly, paws forward */
  const lie = (g, o, k, y) => { o.y = -y * k; g.legs.forEach(p => p.rotation.x = -1.45 * k); };
  /* round and round: x wide, z narrow, always looking where it is going */
  const round = (o, a, rx, rz, k) => { o.x = S(a) * rx * k; o.z = (C(a) - .4) * rz * k; o.ry = Math.atan2(C(a) * rx, -S(a) * rz); };
  const A = {
    ball: {
      make: () => { const b = G(sph(.085, '#ff6a55', 0, 0, 0), ring(.084, .01, '#ffffff')); b.position.set(0, .085, .5); return b; },
      step(g, h, u, t, o) { const k = io(u, 7); round(o, t * 1.9, .36, .1, k); run(g, t); h.position.z = .46 + (S(t * 2.6) + 1) * .06; h.position.y = .085 + Math.abs(S(t * 5)) * .07; h.rotation.x = t * 9; g.up += Math.abs(S(t * 6.5)) * .035; }
    },
    bone: {
      make: () => { const m = mat('#fff3dc'), b = G(caps(.022, .13, m, 0, 0, 0)); b.children[0].rotation.z = PI / 2; for (const x of [-1, 1]) for (const y of [-1, 1]) b.add(sph(.03, m, x * .085, y * .022, 0)); return b; },
      step(g, h, u, t, o) { const k = io(u), c = S(t * 9); lie(g, o, k, .17); o.ry = .75; g.h.position.y -= .2 * k - Math.abs(c) * .016; g.h.position.z += .05 * k; g.h.rotation.x = .22 * k; g.h.rotation.z = S(t * 2.2) * .14; h.position.set(0, .245 - .02 * c, .43); h.rotation.z = g.h.rotation.z + c * .05; h.visible = u > .06 && u < .95; }
    },
    doze: { step(g, h, u, t, o, f) { const k = io(u, 7); lie(g, o, k, .2); if (f.sofa) { o.lift = .39 * k; o.z = (-.16 - .44) * k; } o.ry = .8; o.sy = 1 + S(t * 1.8) * .025; g.h.position.y -= .1 * k; g.h.rotation.z = .3 * k; g.h.rotation.x = .3 * k; g.tl.rotation.z = -.9 * k + S(t * 1.4) * .12; if (k > .6) g.eyes.scale.y = .1; } },
    yarn: {
      make: () => { const b = G(sph(.09, '#f06ba0', 0, 0, 0)); for (let i = 0; i < 4; i++) { const r = ring(.089, .007, i % 2 ? '#d94c86' : '#ff9cc2'); r.rotation.set(i * .8, i * 1.1, 0); b.add(r); } const tail = mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[0, .012, 0], [.09, .012, .05], [.15, .012, -.03], [.24, .012, .03]].map(p => new T.Vector3(...p))), 24, .007, 6), '#f06ba0', 0, 0, 0); return G(b, tail); },
      step(g, h, u, t, o) { const q = S(t * 3.4), k = io(u); o.ry = .6; g.legs[q > 0 ? 1 : 0].rotation.x = -Math.abs(q) * 1.25 * k; g.h.rotation.x = .3 * k; g.h.rotation.y = q * .3; g.h.position.y -= .05 * k; const x = -C(t * 3.4) * .12; h.children[0].position.set(x, .09, .4 + S(t * 6.8) * .02); h.children[0].rotation.z = -x * 11; h.children[1].position.set(x, 0, .4); }
    },
    hops: { step(g, h, u, t, o) { const k = io(u, 7), b = (t * 1.9) % 1, a = (Math.floor(t * 1.9) + ease(b)) * .62; round(o, a, .36, .1, k); g.up = S(b * PI) * .2; g.legs.forEach((p, i) => p.rotation.x = (i % 2 ? 1 : -1) * S(b * PI) * .8); g.h.rotation.x = -S(b * PI * 2) * .16; } },
    carrot: {
      make: () => { const c = mesh(new T.ConeGeometry(.036, .19, 16), '#ff8a2a', 0, 0, .06); c.rotation.x = PI / 2; const l = [-.5, 0, .5].map(a => { const q = sph(.02, '#3fae5c', a * .05, .012, .19, .7, .6, 2.4); q.rotation.y = a; return q; }); const g = G(c, l); c.rotation.x = -PI / 2; return g; },
      step(g, h, u, t, o) { const c = S(t * 15), k = 1 - ease(u * 1.05) * .75; o.ry = .75; g.h.position.y += c * .006; g.h.rotation.x = .08; const y = g.h0.y - .075; h.position.set(0, y + c * .004, g.h0.z + .15); h.rotation.x = .12 + c * .04; h.scale.set(1, 1, k); h.visible = u < .92; g.legs[0].rotation.x = g.legs[2].rotation.x = -.9; }
    },
    wheel: {
      make: () => { const w = new T.Group(), m = mat('#4fb7d8'), r = [-.13, .13].map(x => { const q = ring(.27, .014, m); q.rotation.y = PI / 2; q.position.x = x; return q; }); w.add(...r); for (let i = 0; i < 16; i++) { const a = i * PI / 8; w.add(box(.26, .012, .035, '#bfe8f4', 0, C(a) * .27, S(a) * .27, .005)); w.children[w.children.length - 1].rotation.x = a; } const sp = [0, PI / 2].map(a => { const q = box(.012, .54, .014, '#4fb7d8', -.135, 0, 0, .004); q.rotation.x = a; return q; }); w.add(...sp); w.position.y = .3; const st = [-1, 1].map(s => { const q = caps(.013, .34, '#ffffff', -.165, .16, s * .09); q.rotation.x = -s * .5; return q; }); return G(w, st, box(.05, .02, .36, '#ffffff', -.165, .01, 0, .008)); },
      step(g, h, u, t, o) { const v = io(u, 6); o.ry = 1.15; g.run = (g.run || 0) + v * .16; h.children[0].rotation.x = -g.run; run(g, t, v, 24); o.y = .035 + Math.abs(S(t * 12)) * .012 * v; g.h.rotation.x = -.08; }
    },
    seed: {
      make: () => { const s = sph(.03, '#5b4636', 0, 0, 0, .7, 1.25, .5), l = sph(.03, '#f3e6cf', .006, 0, .004, .28, 1.1, .5); return G(s, l); },
      step(g, h, u, t, o) { const n = u * 4, f = n % 1, full = Math.min(3, Math.floor(n) + ease(f * 3 - 1)), c = S(t * 18); o.ry = .45; const p = u > .9 ? ease((1 - u) * 10) : 1; g.h.scale.set(1 + full * .085 * p, 1 - full * .012, 1 + full * .03 * p); g.h.position.y += c * .004; h.visible = f < .5 && u < .76; h.position.set(0, g.h0.y - .1 + ease(f * 2.5) * .05, g.h0.z + .15); h.rotation.z = c * .1; g.legs[0].rotation.x = g.legs[2].rotation.x = -.9; }
    },
    fly: { step(g, h, u, t, o, f) { const k = io(u, 4), a = t * 1.7; round(o, a, .36, .1, k); o.lift = k * (.42 + S(t * 2.1) * .07); const w = k > .04 ? S(t * 21) * .75 + .55 : 0; g.wings.forEach((q, i) => q.rotation.z = (i ? 1 : -1) * w); g.legs.forEach(p => p.rotation.x = .9 * k); o.rx = .18 * k; } },
    sing: {
      make: () => G(['#a855f7', '#0ea5e9', '#f43f8e'].map(c => G(sph(.03, c, 0, 0, 0, 1.25, .9, .8), cyl(.006, .006, .12, c, .032, .06, 0, 8), box(.05, .016, .012, c, .055, .115, 0, .005)))),
      step(g, h, u, t, o) { const b = Math.abs(S(t * 5)); o.ry = .5; g.h.rotation.x = -.3 - b * .12; g.h.position.y += b * .012; o.sy = 1 + b * .04; g.wings.forEach((q, i) => q.rotation.z = (i ? 1 : -1) * b * .3); h.children.forEach((q, i) => { const k = (t * .42 + i / 3) % 1; q.position.set((i - 1) * .1 + S(k * 6 + i) * .05 + .1, .46 + k * .42, .15); q.scale.setScalar(S(k * PI) * 1.25 + .01); q.rotation.z = S(k * 7) * .25; }); }
    },
    hide: { step(g, h, u, t, o) { const peek = u > .5 && u < .62 ? S((u - .5) / .12 * PI) * .5 : 0, k = io(u, 7) * (1 - peek); o.ry = .7; g.h.position.z -= .2 * k; g.h.position.y -= .1 * k; g.h.scale.setScalar(1 - .35 * k); g.legs.forEach(p => { p.scale.setScalar(1 - .7 * k); }); o.y = -.045 * k; o.rz = k > .9 ? S(t * 9) * .035 : 0; g.tl.scale.setScalar(1 - k * .9); } },
    leaf: {
      make: () => { const l = mesh(new T.SphereGeometry(.1, 20, 12), '#7ecb5a', 0, 0, .06); l.scale.set(.85, .16, 1); return G(l, caps(.008, .15, '#d8f0b8', 0, .012, .06), sph(.05, '#93d86c', -.06, .012, .1, 1, .3, 1), sph(.045, '#6bbb4b', .06, .008, .03, 1, .3, 1.1)); },
      step(g, h, u, t, o) { const c = S(t * 5), k = io(u); o.ry = .7; g.h.position.y -= (.085 + c * .02) * k; g.h.position.z += .02; g.h.rotation.x = (.2 + c * .08) * k; h.children[1].rotation.x = PI / 2; h.position.set(0, .05, .33); h.rotation.x = -.15; h.scale.setScalar(Math.max(.01, 1.15 - ease(u * 1.1) * 1.05)); }
    },
    bubbles: {
      make: () => G(Array.from({length: 7}, (_, i) => { const q = sph(.02 + (i % 3) * .008, bubbleMat(['#8fd8f7', '#ffb3c9', '#c9bffa'][i % 3]), 0, 0, 0); q.castShadow = false; q.renderOrder = 6; return q; })),
      step(g, h, u, t, o) { o.ry = .1; const p = g.h.position, a = g.h.rotation.y; g.h.scale.setScalar(1 + Math.max(0, S(t * 4)) * .04); h.children.forEach((q, i) => { const k = (t * .5 + i / 7) % 1; q.position.set(p.x + S(a) * .16 * (1 - k) + S(k * 9 + i) * .025, p.y + .02 + k * .62, p.z + C(a) * .16 * (1 - k)); q.scale.setScalar((.5 + k * 1.1) * ease((1 - k) * 8) * ease(k * 8) + .01); }); }
    },
    leap: {
      make: () => G(Array.from({length: 10}, () => { const q = sph(.017, '#6cc6f2', 0, 0, 0); q.castShadow = false; return q; })),
      step(g, h, u, t, o, f) { const k = (u * 3) % 1, j = k > .3 && k < .8 ? (k - .3) / .5 : -1; o.ry = .1; if (j >= 0) { g.h.position.set(0, .27 + S(j * PI) * .44, 0); g.h.rotation.x = -1.15 + ease(j) * 2.3; } else g.h.position.y -= S(Math.min(1, k / .3) * PI) * .05 * (k < .3); h.children.forEach((q, i) => { const d = i % 2 ? k - .33 : k - .76, a = i * 2.4; q.visible = d > 0 && d < .2; const v = d / .2; q.position.set(C(a) * (.05 + v * .16), .44 + S(v * PI) * .13, S(a) * (.05 + v * .16)); q.scale.setScalar(1.1 - v * .6); }); }
    }
  };
  /* back to how it was built, then the act. o: how far from its place, in the room's own measure */
  const step = (g, k, u, t, f, fix) => {
    const o = {x: 0, y: 0, z: 0, lift: 0, ry: null, rx: 0, rz: 0, sy: 1}, a = A[k];
    if (g.held !== k) { if (g.holds?.[g.held]) g.holds[g.held].visible = false; g.held = k; g.h.scale.setScalar(1); g.h.rotation.x = 0; g.tl.scale.setScalar(1); g.legs.forEach(p => { p.scale.setScalar(1); p.rotation.x = 0; }); g.wings.forEach(q => q.rotation.z = 0); g.h.rotation.y = g.h1; if (!g.pet_fish) g.h.position.copy(g.h0); if (a?.make) { g.holds ||= {}; if (!g.holds[k]) { g.add(g.holds[k] = a.make()); fix?.(g); } g.holds[k].visible = true; } }
    if (a) { if (!g.pet_fish) g.h.position.copy(g.h0); g.h.rotation.x = 0; a.step(g, g.holds?.[k], u, t, o, f); }
    return o;
  };
  return {step};
})();
