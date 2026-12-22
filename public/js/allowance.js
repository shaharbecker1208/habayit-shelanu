/* ---------- allowance: coming soon. For now a home can see what its bubbles would be worth. No money moves, and children don't see it ---------- */
let allowance; /* undefined: not loaded or not in the database yet, so nothing is shown. null: this home hasn't chosen */
const canAllow = () => allowance !== undefined && adult() && kids().length > 0;
async function loadAllowance() { if (!home) return; const h = home.id, r = await api.allowance(h).catch(() => undefined); if (home?.id === h) { allowance = r; render(); } }
const ils = a => (a / 100).toLocaleString('he-IL', {style: 'currency', currency: 'ILS'});
const SOON = '<i class="soon">בקרוב</i>';
const allowSection = () => canAllow() ? `<section class="sec"><button class="alw" data-act="allowance" data-k="allowance"><svg class="pic" viewBox="-10 -10 20 20" aria-hidden="true"><circle r="8.500" fill="#ffd23f"/><circle r="6" fill="none" stroke="#c98a00" stroke-width="1.200"/><path d="M-2.600 3V-2.600H.2A1.800 1.800 0 0 1 2 -.8V1M2.800-2.800V3H-.2" fill="none" stroke="#8a5d00" stroke-width="1.200" stroke-linecap="round"/></svg><span class="rt"><b>דמי כיס ${SOON}</b><small>${allowance ? `בועה אחת = ${ils(allowance.agorot)}. סימנתם שזה מעניין אתכם` : 'הבועות של הילדים יוכלו להפוך לדמי כיס'}</small></span></button></section>` : '';
const ALLOW_SHEETS = {allowance: () => { const s = score('month'), a = Number(draft.agorot);
  return [`דמי כיס ${SOON}`, `<p class="note">אנחנו עובדים על זה: ילדים עוזרים בבית, וההורים מחליטים אם להפוך את הבועות לדמי כיס. בינתיים אפשר לראות איך זה ייראה אצלכם.</p>` + fld('כמה תהיה שווה בועה?', seg('agorot', [10, 20, 50, 100].map(v => [v, ils(v)])))
    + fld('לפי הבועות של החודש', `<div class="card">${kids().map(m => `<div class="alk">${portrait(m)}<span class="rt"><b>${esc(m.name)}</b><small>${ptsW(s.by[m.id] || 0)}</small></span><strong>${ils((s.by[m.id] || 0) * a)}</strong></div>`).join('')}</div><p class="note">זה חישוב להמחשה בלבד. שום כסף לא עובר, והילדים לא רואים את המסך הזה.</p>`)
    + (draft.had ? '<button class="link" data-act="no-allowance">כבר לא מעניין אותנו</button>' : ''), 1]; }};
const ALLOW_SAVE = {allowance: 'זה מעניין אותנו'};
async function saveAllowance(v) { if (await run(async () => { await api.saveAllowance(home.id, v); await loadAllowance(); })) { close_(); toast(v ? 'נשמר. כשדמי הכיס ייפתחו, זה יחכה לכם כאן' : 'הוסר'); } }
const ALLOW_ACT = {allowance: () => open_({type: 'allowance', agorot: allowance?.agorot || 20, had: !!allowance, back: draft}), 'no-allowance': () => saveAllowance(null)};
