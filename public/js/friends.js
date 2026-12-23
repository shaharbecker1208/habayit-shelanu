/* ---------- friend homes: how the neighbours are doing, and a small drawing to cheer them on. Never their chores ---------- */
let friends = null; /* null: not loaded, or the database doesn't have this part yet, so nothing about it is shown */
const CHEERS = {heart: 'לב', star: 'כוכב', flower: 'פרח', cake: 'עוגה', coffee: 'קפה', laugh: 'צחוק'};
const SHARES = [['none', 'רק את השם'], ['total', 'כמה בועות יש לבית'], ['members', 'גם מי צבר כמה']];
const SHARE_HE = {none: 'הבתים החברים רואים רק את שם הבית.', total: 'הם רואים את שם הבית וכמה בועות יש לכולם ביחד השבוע.', members: 'הם רואים גם את השמות והדמויות של כל מי שגר כאן, וכמה בועות יש לכל אחד השבוע.'};
const pic = k => `<svg class="pic" viewBox="-10 -10 20 20" aria-hidden="true">${PIC[k] || ''}</svg>`;
const friendCode = () => new URLSearchParams(location.search).get('friend');
const dropFriend = () => history.replaceState(null, '', location.pathname);
async function loadFriends() { if (!home) return; const h = home.id, r = await api.friends(h).catch(() => friends); if (home?.id === h) { friends = r; render(); } }

/* a tiny house: each home keeps its own roof colour */
function miniHouse(f) {
  const roofs = ['#e5432a', '#4b7bff', '#0fb3a2', '#a855f7', '#f59e0b', '#f43f8e'], c = roofs[[...String(f.id)].reduce((a, x) => a + x.charCodeAt(0), 0) % roofs.length], w = ['#ffe0cf', '#c5ecdd', '#d9d2fc', '#bdeaf3'];
  return `<svg class="mini" viewBox="0 0 64 60" aria-hidden="true"><rect x="44" y="6" width="7" height="16" fill="${c}"/><path d="M32 3L62 26H2z" fill="${c}"/><rect x="8" y="25" width="48" height="32" rx="2" fill="#cfc9dc"/>${w.map((x, i) => `<rect x="${11 + i % 2 * 22}" y="${28 + (i >> 1) * 14}" width="20" height="12" fill="${x}"/>`).join('')}</svg>`;
}
const friendCard = f => `<li class="fr"><button class="frh" data-act="friend" data-id="${esc(f.id)}" data-k="fr${esc(f.id)}">${miniHouse(f)}<span><b>${esc(f.name)}</b><small>${f.points === null ? 'שומרים את הבועות בסוד' : f.points ? `${ptsW(f.points)} השבוע` : 'עוד אין בועות השבוע'}</small></span></button>
  ${f.members ? `<div class="frm">${f.members.map(m => `<span>${portrait(m)}<small>${esc(m.name)}</small>${m.kind === 'pet' ? '' : `<b>${m.points}</b>`}</span>`).join('')}</div>` : ''}
  ${f.got ? `<p class="got">${pic(f.got)}נשלח אליכם מהם</p>` : ''}
  <div class="chs" role="group" aria-label="לשלוח ציור אל ${esc(f.name)}">${Object.entries(CHEERS).map(([k, l]) => `<button data-act="cheer" data-id="${esc(f.id)}" data-v="${k}" data-k="ch${esc(f.id)}${k}" aria-label="${l}" aria-pressed="${f.sent === k}">${pic(k)}</button>`).join('')}</div></li>`;
function friendsSection() {
  if (!friends) return '';
  return `<section class="sec" id="friends"><div class="sh"><h2>בתים חברים</h2></div>${friends.length ? `<ul class="frs">${friends.map(friendCard).join('')}</ul>` : `<div class="calm"><b>רוצים לקבל הצצה לבתים של חברים?</b><p>מתחברים, רואים כמה בועות יש להם ושולחים ציור קטן לעידוד. את המטלות שלכם אף אחד לא רואה.</p></div>`}
  ${adult() ? `<div class="two"><button class="btn q" data-act="addfriend">${friends.length ? 'עוד בית חבר' : 'חיבור בית חבר'}</button><button class="btn q" data-act="share">מה רואים עלינו?</button></div>` : ''}</section>`;
}
/* on the home screen: only when somebody sent something */
const gotCheers = () => (friends || []).filter(f => f.got).map(f => `<button class="gotc" data-act="tofriends" data-k="got${esc(f.id)}">${pic(f.got)}<span>ציור מ״${esc(f.name)}״</span></button>`).join('');

const shareFld = () => `<div class="f"><h3>מה הבתים החברים רואים עלינו?</h3><div class="opts" role="group">${SHARES.map(([v, l]) => `<button data-act="set" data-f="share" data-v="${v}" data-k="share${v}" aria-pressed="${draft.share === v}">${l}</button>`).join('')}</div><p class="note">${SHARE_HE[draft.share]} מטלות, קניות והיסטוריה לא נראות אף פעם. הבחירה תקפה לכל הבתים החברים.</p></div>`;
const FRIEND_SHEETS = {
  share: () => ['מה רואים עלינו?', shareFld(), 1],
  addfriend: () => ['בית חבר חדש', `<p class="note">יוצרים קישור ושולחים אותו לחברים. כשמבוגר בבית שלהם יאשר, הבתים יתחברו. הקישור טוב לבית אחד ולשבועיים.</p>` + shareFld(), 1],
  befriend: () => [`${esc(draft.name)} רוצים להיות חברים`, `<div style="text-align:center;margin-top:10px">${miniHouse({id: draft.code})}</div>` + shareFld(), 1],
  friend: () => [esc(draft.name), `<p class="note">אחרי הניתוק אף אחד מהבתים לא יראה את השני. אפשר להתחבר שוב עם קישור חדש.</p><button class="btn del${draft.sure ? ' sure' : ''}" style="width:100%;margin-top:14px" data-act="unfriend" data-k="unfriend">${draft.sure ? 'בטוח? לנתק' : 'ניתוק הבית'}</button>`]
};
const FRIEND_SAVE = {share: 'שמירה', addfriend: 'יצירת קישור', befriend: 'להיות חברים'};
async function saveFriend(d) {
  if (api.demo && d.type === 'addfriend') { close_(); return toast('כדי להזמין בית אמיתי צריך להירשם'); }
  await run(async () => {
    if (d.share !== home.share) await write(['homes'], () => api.update('homes', home.id, {share: d.share}));
    if (d.type === 'share') { close_(); return toast('נשמר'); }
    if (d.type === 'addfriend') { const url = `${location.origin}${location.pathname}?friend=${await api.friendLink(home.id)}`; return open_({type: 'invite', friend: 1, url, text: `בואו נהיה בתים חברים ב״הבית שלנו״. מחכים לכם ב״${home.name}״`}); }
    try { await api.addFriend(d.code, home.id); } catch (e) { dropFriend(); close_(); return toast(/own home/.test(e?.message) ? 'זה הקישור של הבית שלכם. שולחים אותו לחברים.' : 'הקישור כבר לא פעיל. אפשר לבקש חדש.'); }
    dropFriend(); close_(); toast(`אתם ו״${d.name}״ בתים חברים`); await loadFriends(); FRIEND_ACT.tofriends();
  });
}
const FRIEND_ACT = {
  share: () => open_({type: 'share', share: home.share || 'none'}),
  addfriend: () => open_({type: 'addfriend', share: friends?.length || home.share !== 'none' ? home.share : 'total'}),
  friend: (v, id) => { if (adult()) open_({type: 'friend', id, name: friends.find(f => f.id === id).name}); },
  unfriend: () => { if (!draft.sure) { draft.sure = true; return paintSheet(); } const d = draft; return run(async () => { await api.unfriend(home.id, d.id); close_(); toast(`${d.name}: הבתים כבר לא מחוברים`); await loadFriends(); }); },
  cheer: (v, id, n) => run(async () => { const f = friends.find(x => x.id === id), was = f.sent; if (was === v) return; f.sent = v; render(); if (!calmMotion()) n.querySelector('.pic')?.animate([{transform: 'none'}, {transform: 'translateY(-26px) scale(1.7) rotate(-12deg)'}, {transform: 'none'}], {duration: 620, easing: 'cubic-bezier(.3,1.45,.5,1)'}); try { await api.cheer(home.id, id, v); toast(`נשלח אל ״${f.name}״`); } catch (e) { f.sent = was; render(); throw e; } }),
  tofriends: () => { if (draft?.type === 'bell') close_(); if (tab !== 'score') ACT.tab('score'); setTimeout(() => $('#friends')?.scrollIntoView({behavior: calmMotion() ? 'auto' : 'smooth', block: 'center'}), 60); }
};
/* arriving from a friend's link, signed in and with a home */
async function askFriend() {
  const code = friendCode(); if (!code) return;
  const name = await api.peekFriend(code).catch(() => null);
  if (!name) { dropFriend(); return toast('הקישור כבר לא פעיל. אפשר לבקש חדש.'); }
  if (!adult()) { dropFriend(); return toast('רק מבוגר בבית יכול לאשר בית חבר.'); }
  open_({type: 'befriend', code, name, share: home.share && home.share !== 'none' ? home.share : 'total'});
}
