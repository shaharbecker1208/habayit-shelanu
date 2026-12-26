/* ---------- moments: the app never slides a message bar in. Big things get a scene with the words across it,
   small ones a bubble that says it and pops. If it can be taken back, a second bubble stays: pop it and it never happened ---------- */
const BACK_MS = 7000;
let momentT, backOff;
const layer = () => $('#dlg').open ? $('#dlg') : document.body; /* an open sheet covers the page, so speak from inside it */
/* o.scene: play this scene now. o.over: a scene is already playing. o.sub: a second line, only in a scene */
function toast(m, undo, o = {}) {
  $('#said').textContent = m + (o.sub ? `, ${o.sub}` : '') + (undo ? '. אפשר לבטל' : '');
  clearTimeout(momentT); document.querySelectorAll('.moment,.wash').forEach(n => n.remove()); backOff?.();
  if (undo && (lite() || o.small)) { momentT = setTimeout(() => backBubble(undo, o.other, lite()), 40); return; } /* the plain list: the line moved, that says it all */
  momentT = setTimeout(() => { /* after the sheet has closed or repainted */
    const calm = calmMotion(), big = (o.scene || o.over) && !calm && !lite(), ms = o.scene && big ? play(o.scene) : 0, n = document.createElement('div');
    n.className = big ? 'moment big' : 'moment'; n.setAttribute('aria-hidden', 'true');
    n.innerHTML = big ? `<div class="sticker">${esc(m)}${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</div>` : `<div class="msg${m.length + (o.sub || '').length > 26 ? ' long' : ''}">${esc(m)}${o.sub ? `<br>${esc(o.sub)}` : ''}</div>`;
    layer().append(n); const k = n.firstChild, hold = big ? Math.max(1500, ms - 150) : Math.max(1000, 500 + m.length * 45);
    if (big) { const w = document.createElement('div'); w.className = 'wash'; layer().append(w); w.animate([{opacity: 0}, {opacity: 1, offset: .12}, {opacity: 1, offset: .82}, {opacity: 0}], {duration: hold + 260, fill: 'both'}).onfinish = () => w.remove(); }
    if (!calm) k.animate(big ? [{transform: 'translateY(26px) scale(.7)', opacity: 0}, {transform: 'none', opacity: 1}] : [{transform: 'translateY(90px) scale(.2)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 420, delay: o.scene && big ? 260 : 0, fill: 'backwards', easing: 'cubic-bezier(.3,1.45,.5,1)'});
    momentT = setTimeout(() => {
      if (undo) backBubble(undo, o.other);
      if (calm) return n.remove();
      if (!big && !undo) burst(k, '#8fd0fa');
      k.animate(undo ? [{transform: 'none', opacity: 1}, {transform: `translateY(${innerHeight * (big ? .12 : .3)}px) scale(.3)`, opacity: 0}] : [{transform: 'none', opacity: 1}, {transform: 'scale(1.18)', opacity: 0}], {duration: undo ? 260 : 170, fill: 'forwards', easing: 'ease-in'}).onfinish = () => n.remove();
    }, hold);
  }, 40);
}
function burst(n, c) {
  if (calmMotion()) return; const r = n.getBoundingClientRect(), R = r.width / 2, x = r.left + R, y = r.top + R;
  many(12, i => { const d = document.createElement('i'), a = i / 12 * 2 * Math.PI, s = rnd(.5, 1.3); d.className = 'drop'; d.style.cssText = `left:${x - 6}px;top:${y - 6}px;background:${c}`; layer().append(d);
    const at = k => `translate(${Math.cos(a) * R * k}px,${Math.sin(a) * R * k}px)`; d.animate([{transform: `${at(.85)} scale(${s})`, opacity: 1}, {transform: `${at(1.55)} scale(0)`, opacity: 1}], {duration: 420, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards'}).onfinish = () => d.remove(); });
}
function backBubble(undo, other, still) {
  const b = document.createElement('button'), calm = still || calmMotion(); b.className = 'back'; b.type = 'button'; b.setAttribute('aria-label', 'ביטול הפעולה האחרונה');
  b.innerHTML = `<svg class="left" viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="45"/><circle cx="48" cy="48" r="45" pathLength="100" stroke-dasharray="100"/></svg>${ic('undo')}ביטול`;
  layer().append(b); let c = null; if (other) { c = document.createElement('button'); c.className = 'back2'; c.type = 'button'; c.textContent = people().length > 1 ? 'לשנות מי או מתי' : 'לשנות מתי'; layer().append(c); }
  /* the ring is the time left; it waits while a finger, mouse or keyboard is on the bubble */
  const time = b.querySelector('.left circle:last-child').animate([{strokeDashoffset: 0}, {strokeDashoffset: 100}], {duration: BACK_MS, fill: 'forwards'});
  const up = calm ? null : b.animate([{transform: 'translateY(40px) scale(.3)', opacity: 0}, {transform: 'none', opacity: 1, offset: .05, easing: 'ease-in-out'}, {transform: 'translate(7px,-16px)', offset: .35, easing: 'ease-in-out'}, {transform: 'translate(-7px,-32px)', offset: .68, easing: 'ease-in-out'}, {transform: 'translate(3px,-48px)', opacity: 1}], {duration: BACK_MS, fill: 'both'});
  const wait = () => { time.pause(); up?.pause(); }, on = () => { if (!b.matches(':focus-visible,:hover')) { time.play(); up?.play(); } };
  b.onpointerenter = b.onfocus = wait; b.onpointerleave = b.onblur = on;
  const gone = backOff = () => { if (backOff === gone) backOff = null; time.onfinish = null; time.cancel(); b.remove(); c?.remove(); };
  if (c) { c.onpointerenter = c.onfocus = wait; c.onpointerleave = c.onblur = on; c.onclick = async e => { e.stopPropagation(); if (busy) return; gone(); busy = true; try { if (await run(undo)) other(); } finally { busy = false; } }; }
  time.onfinish = () => { if (!still) burst(b, '#cfeafb'); gone(); };
  b.onclick = async e => { e.stopPropagation(); if (busy) return; if (!still) burst(b, '#38a3e0'); gone(); busy = true; try { if (await run(undo)) toast('כאילו לא קרה'); } finally { busy = false; } };
}
