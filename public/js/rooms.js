/* ---------- the shape of the house: which rooms, where, and what they are called. ROOMS and POS always describe the house on screen ---------- */
const BASE_ROOMS = {...ROOMS}, BASE_ORDER = Object.keys(POS);
/* names are shown all over the app, so anything that could be read as markup is dropped here, once */
const roomName = s => clean(String(s || '')).replace(/[<>&`\\]/g, '').replace(/"/g, '״').replace(/'/g, '׳').slice(0, 20);
const roomList = r => { const l = (Array.isArray(r) ? r : []).filter((x, i, a) => x && BASE_ROOMS[x.k] && a.findIndex(y => y?.k === x.k) === i).map(x => ({k: x.k, n: roomName(x.n)})); return l.length > 1 ? l : BASE_ORDER.map(k => ({k, n: ''})); };
/* up to three in a row; the narrow floor is on top, the way houses are built */
function geometry(n) {
  const rows = n <= 3 ? [n] : n === 4 ? [2, 2] : [n - 3, 3], top = rows.length === 1 ? 90 : 0, spots = [], frames = [];
  rows.forEach((c, i) => { const x0 = Math.round(180 - (c * 110 - 4) / 2), y = rows.length - 1 === i ? 168 : 78; for (let j = 0; j < c; j++) spots.push([x0 + j * 110, y]); frames.push([x0 - 6, y - 6, c * 110 + 8, rows.length - 1 === i ? 98 : 96]); });
  return {rows, top, spots, frames, half: frames[0][2] / 2 + 5, people: {1: 40, 2: 96, 3: 150}[rows[0]]};
}
let GEO = geometry(6), ROWS = [BASE_ORDER.slice(0, 3), BASE_ORDER.slice(3)], houseKey = '';
const houseBox = (g, yard) => `0 ${g.top} 360 ${(yard ? 332 : 282) - g.top}`;
/* chimney, walls and roof. What lives on the roof goes inside, so it moves along with it */
const houseShell = (g, up = '', attic = '') => { const [f0, f1] = g.frames, w = g.half, dx = (w - 174) * .66, r = ([x, y, a, b]) => `<rect x="${x}" y="${y}" width="${a}" height="${b}" rx="4" class="frame"/>`;
  return `<g transform="translate(0 ${g.top})"><g transform="translate(${dx.toFixed(1)} 0)"><rect x="272" y="10" width="24" height="46" class="roof2"/><rect x="268" y="6" width="32" height="8" rx="2" class="frame"/>${up}</g></g>${g.frames.map(r).join('')}${f1 && f1[2] > f0[2] ? `<rect x="${f1[0] - 5}" y="${f1[1] - 4}" width="${f0[0] - f1[0] + 5}" height="9" rx="2" class="roof2"/><rect x="${f0[0] + f0[2]}" y="${f1[1] - 4}" width="${f0[0] - f1[0] + 5}" height="9" rx="2" class="roof2"/>` : ''}<g transform="translate(0 ${g.top})"><path d="M180 4L${180 + w} 76H${180 - w}z" class="roof"/><path d="M180 4L${180 + w} 76h-22L180 13 ${202 - w} 76H${180 - w}z" class="roof2"/>${attic}</g>`; };
function applyRooms(r) {
  const l = roomList(r), key = JSON.stringify(l); if (key === houseKey) return; houseKey = key;
  for (const o of [ROOMS, POS]) for (const k in o) delete o[k];
  for (const k in BASE_ROOMS) { const x = l.find(y => y.k === k); if (x) ROOMS[k] = x.n || BASE_ROOMS[k]; }
  GEO = geometry(l.length); l.forEach((x, i) => { POS[x.k] = GEO.spots[i]; }); let i = 0; ROWS = GEO.rows.map(c => l.slice(i, i += c).map(x => x.k));
  if (room && !ROOMS[room]) room = null; for (const s of folk.at.values()) if (s.room !== 'yard' && !POS[s.room]) { s.room = l[0].k; s.nap = null; }
}
/* remembered on this device, so the opening already shows the right house */
const rememberRooms = () => LS.set('habayit.rooms', home?.rooms ? JSON.stringify(home.rooms) : null);
const storedRooms = () => { try { return JSON.parse(LS.get('habayit.rooms')); } catch { return null; } };
const named = k => ROOMS[k] !== BASE_ROOMS[k];

/* ---------- arranging it ---------- */
const canArrange = () => adult() && home?.rooms !== undefined;
const draftName = k => roomName(draft['nm_' + k]) || BASE_ROOMS[k];
const choresIn = k => active(chores).filter(c => roomOf(c) === k);
const hiddenNow = () => Object.keys(BASE_ROOMS).filter(k => !draft.rooms.includes(k));
const landing = k => draft.rooms.includes(draft['to_' + k]) ? draft['to_' + k] : draft['to_' + k] = draft.rooms.includes('living') ? 'living' : draft.rooms[0];
const cutName = s => s.length > 15 ? s.slice(0, 14).trim() + '…' : s;
function arrangeSvg() {
  const g = geometry(draft.rooms.length);
  return `<svg class="house arr${draft.swap ? ' swp' : ''}" viewBox="${houseBox(g)}" role="group" aria-label="החדרים בבית">${houseShell(g)}${draft.rooms.map((k, i) => { const n = cutName(draftName(k)), w = Math.min(100, n.length * 6.2 + 16), on = draft.sel === k; return `<g transform="translate(${g.spots[i].join(' ')})" class="rmv" data-act="rm-pick" data-v="${k}" data-k="rm${k}" role="button" tabindex="0" aria-pressed="${on}" aria-label="${draftName(k)}"><rect width="106" height="86" class="r-${k}"/><rect y="78" width="106" height="8" class="floor"/>${RP[k][0]}${RP[k][1]}<rect x="${53 - w / 2}" y="3" width="${w}" height="19" rx="9.500" fill="#fff"/><text x="53" y="16.500" font-size="11.500" fill="#1d1d1f" direction="rtl">${n}</text><rect x="1.500" y="1.500" width="103" height="83" rx="2" class="sel"/></g>`; }).join('')}</svg>`;
}
const ROOM_SHEETS = {
  rooms: () => { const k = draft.sel, few = draft.rooms.length < 3, out = hiddenNow(), move = out.filter(x => choresIn(x).length);
    return ['לסדר את הבית', `<p class="note" role="status">${draft.swap ? `עם איזה חדר להחליף את ״${draftName(k)}״?` : 'גוררים חדר למקום אחר, או לוחצים עליו כדי לתת לו שם או להסתיר.'}</p>${arrangeSvg()}`
      + (k ? `<div class="rmp">${inp('nm_' + k, 'שם החדר', `maxlength="20" placeholder="${BASE_ROOMS[k]}"`)}<div class="two"><button class="btn q" data-act="rm-swap" data-k="rm-swap">${draft.swap ? 'בלי להחליף' : 'להחליף מקום'}</button><button class="btn q" data-act="rm-hide" data-v="${k}" data-k="rm-hide" ${few ? 'disabled' : ''}>להסתיר</button></div>${few ? '<p class="note">בבית נשארים לפחות שני חדרים.</p>' : ''}</div>` : '')
      + move.map(x => { const n = choresIn(x).length; return fld(`${n === 1 ? 'מטלה אחת' : `${n} מטלות`} מ״${draftName(x)}״ עוברות אל:`, (landing(x), seg('to_' + x, draft.rooms.map(y => [y, draftName(y)])))); }).join('')
      + (out.length ? fld('חדרים מוסתרים', `<div class="seg">${out.map(x => `<button data-act="rm-show" data-v="${x}" data-k="rs${x}">+ ${draftName(x)}</button>`).join('')}</div>`) : '')
      + `<button class="link" style="display:block;margin:18px auto 0" data-act="rm-reset">להחזיר לסידור הרגיל</button>`, 1]; }
};
const ROOM_SAVE = {rooms: 'שמירה'};
async function saveRooms(d) {
  const l = d.rooms.map(k => ({k, n: roomName(d['nm_' + k]) === BASE_ROOMS[k] ? '' : roomName(d['nm_' + k])})), usual = l.every((x, i) => !x.n && x.k === BASE_ORDER[i]) && l.length === BASE_ORDER.length;
  const moves = hiddenNow().flatMap(k => choresIn(k).map(c => [c.id, landing(k)]));
  if (await run(async () => { await Promise.all(moves.map(([id, to]) => api.update('chores', id, {room: to}))); await api.update('homes', home.id, {rooms: usual ? null : l}); await pull('homes', 'chores'); })) { d.back = null; close_(); tab = 'home'; render(); scrollTo(0, 0); toast('הבית מסודר', null, {sub: 'ככה בדיוק כמו אצלכם'}); }
}
let dragged = 0;
const ROOM_ACT = {
  rooms: () => { if (!canArrange()) return; const l = roomList(home.rooms), d = {type: 'rooms', rooms: l.map(x => x.k), sel: null, swap: false, back: draft}; for (const x of l) d['nm_' + x.k] = x.n; for (const k in BASE_ROOMS) d['nm_' + k] ||= ''; open_(d); },
  'rm-pick': v => { if (Date.now() - dragged < 350) return; if (draft.swap && v !== draft.sel) return swapRooms(draft.sel, v); draft.swap = false; draft.sel = draft.sel === v ? null : v; paintSheet(); },
  'rm-swap': () => { draft.swap = !draft.swap; paintSheet(); if (draft.swap) $('#dlg .arr')?.scrollIntoView({block: 'nearest', behavior: calmMotion() ? 'auto' : 'smooth'}); },
  'rm-hide': v => { if (draft.rooms.length < 3) return; draft.rooms = draft.rooms.filter(k => k !== v); draft.sel = null; draft.swap = false; paintSheet(); },
  'rm-show': v => { draft.rooms.push(v); draft.sel = null; draft.swap = false; paintSheet(); },
  'rm-reset': () => { draft.rooms = [...BASE_ORDER]; draft.sel = null; draft.swap = false; for (const k in BASE_ROOMS) draft['nm_' + k] = ''; paintSheet(); }
};
function swapRooms(a, b) { const r = draft.rooms, i = r.indexOf(a), j = r.indexOf(b); [r[i], r[j]] = [r[j], r[i]]; draft.swap = false; draft.sel = null; paintSheet(); }
document.addEventListener('input', e => {
  const k = /^nm_(.+)/.exec(e.target.dataset?.f || '')?.[1], t = k && $(`#dlg .rmv[data-v="${k}"] text`); if (!t || draft?.type !== 'rooms') return;
  const n = cutName(roomName(e.target.value) || BASE_ROOMS[k]), w = Math.min(100, n.length * 6.2 + 16), r = t.previousElementSibling; t.textContent = n; r.setAttribute('width', w); r.setAttribute('x', 53 - w / 2);
});
/* dragging, with a finger or a mouse */
document.addEventListener('pointerdown', e => {
  const n = e.target.closest?.('.rmv'); if (!n || draft?.type !== 'rooms' || e.button > 0) return;
  const svg = n.ownerSVGElement, r = svg.getBoundingClientRect(), z = 360 / r.width, g = geometry(draft.rooms.length), k = n.dataset.v, from = g.spots[draft.rooms.indexOf(k)]; let on = false, over = null;
  const spot = q => g.spots.findIndex(([x, y]) => { const px = (q.clientX - r.left) * z, py = (q.clientY - r.top) * z + g.top; return px >= x && px <= x + 106 && py >= y && py <= y + 86; });
  const move = q => { if (q.pointerId !== e.pointerId) return; const dx = (q.clientX - e.clientX) * z, dy = (q.clientY - e.clientY) * z; if (!on && Math.hypot(dx, dy) < 7) return; if (!on) { on = true; n.setPointerCapture?.(e.pointerId); svg.append(n); n.classList.add('drg'); }
    n.setAttribute('transform', `translate(${from[0] + dx} ${from[1] + dy}) translate(53 43) scale(1.06) translate(-53 -43)`); const i = spot(q); over = i >= 0 && draft.rooms[i] !== k ? draft.rooms[i] : null; for (const m of svg.querySelectorAll('.rmv')) m.classList.toggle('ovr', m.dataset.v === over); };
  const end = q => { if (q.pointerId !== e.pointerId) return; removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); if (!on || draft?.type !== 'rooms') return; dragged = Date.now(); over && q.type === 'pointerup' ? swapRooms(k, over) : paintSheet(); };
  addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
});
