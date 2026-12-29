/* ---------- small helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

/* ---------- dates + words ---------- */
const pad = n => String(n).padStart(2, '0');
const key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => key(new Date());
const parse = k => { const [y, m, d] = String(k).split('-').map(Number); return new Date(y, m - 1, d); };
const shift = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return key(d); };
const num = k => { const d = parse(k); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5; };
const since = k => num(today()) - num(k);
const fmt = k => parse(k).toLocaleDateString('he-IL', {weekday: 'long', day: 'numeric', month: 'long'});
const days = n => n === 1 ? 'יום' : n === 2 ? 'יומיים' : `${n} ימים`;
const ago = n => n <= 0 ? 'היום' : n === 1 ? 'אתמול' : `לפני ${days(n)}`;
const freq = n => ({1:'כל יום',2:'כל יומיים',7:'כל שבוע',14:'כל שבועיים',30:'כל חודש'})[n] || `כל ${n} ימים`;
const timesW = n => n === 1 ? 'פעם אחת' : n === 2 ? 'פעמיים' : `${n} פעמים`;
/* how often, in words: also for things that come up again during the same day */
const oftenW = c => c.onNeed ? 'כשצריך' : c.times > 1 ? `${timesW(c.times)} ביום` : c.onDay != null && weekly(c.everyDays) ? `${Number(c.everyDays) === 7 ? 'בכל' : `${freq(c.everyDays)}, ב`}${Number(c.everyDays) === 7 ? ' ' : ''}${dayW(c.onDay)}` : freq(c.everyDays);
const ptsW = n => n === 1 ? 'בועה אחת' : n === 2 ? 'שתי בועות' : `${n} בועות`;
const greet = () => { const h = new Date().getHours(); return h < 5 ? 'לילה טוב' : h < 12 ? 'בוקר טוב' : h < 17 ? 'צהריים טובים' : h < 21 ? 'ערב טוב' : 'לילה טוב'; };

const LS = {get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} }};
const inkOn = h => { const v = [1, 3, 5].map(i => { const x = parseInt(h.slice(i, i + 2), 16) / 255; return x <= .04 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return v[0] * .2126 + v[1] * .7152 + v[2] * .0722 > .16 ? '#1f1726' : '#fff'; };
const calmMotion = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const clean = s => String(s || '').trim().replace(/\s+/g, ' ');
const rnd = (a, b) => a + Math.random() * (b - a), many = (n, f) => Array.from({length: n}, (_, i) => f(i)), one = l => l[Math.floor(Math.random() * l.length)];

/* the page always fits the phone: an accidental pinch used to leave everything slightly too wide and sliding sideways.
   Larger text still works through the phone's own settings */
if (navigator.maxTouchPoints) { for (const t of ['gesturestart', 'gesturechange']) document.addEventListener(t, e => e.preventDefault(), {passive: false}); document.addEventListener('touchmove', e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, {passive: false}); }

/* ---------- iPhone keyboard ----------
   After typing, an iPhone sometimes keeps the page at its "keyboard is open" size, and the bar at the bottom floats in the middle of the screen.
   So: let go of the field before its window closes, and if the page is still short once the keyboard is gone, have it measured again. */
const typing = () => document.activeElement?.matches?.('input:not([type=checkbox],[type=radio],[type=range],[type=button]),textarea,select,[contenteditable=true]') || false;
const settle = (() => {
  const ios = 'standalone' in navigator, tall = {}, note = () => tall[innerWidth] = Math.max(tall[innerWidth] || 0, innerHeight); let ts = [];
  const short = () => { const v = visualViewport; note(); return tall[innerWidth] - innerHeight > 40 || !!v && v.scale < 1.01 && (v.offsetTop > 2 || innerHeight - v.height > 40); };
  const fix = () => {
    if (typing() || !short()) return;
    const m = $('main'), n = $('nav'), y = scrollY, ds = [m, n].map(x => x.style.display);
    m.style.display = n.style.display = 'none'; void document.body.offsetHeight; [m, n].forEach((x, i) => x.style.display = ds[i]);
    scrollTo(0, y + 1); scrollTo(0, y);
  };
  const go = () => { if (!ios) return; ts.forEach(clearTimeout); ts = [150, 450, 1000].map(t => setTimeout(fix, t)); };
  note(); addEventListener('resize', note); addEventListener('focusout', go); addEventListener('pageshow', go); document.addEventListener('visibilitychange', () => document.hidden || go());
  return go;
})();
const putDown = box => { if (box.contains(document.activeElement)) document.activeElement.blur(); settle(); };
