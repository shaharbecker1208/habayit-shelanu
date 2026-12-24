/* ---------- icons: stored as emoji (same as the old app), drawn as line icons ---------- */
const P = {
back:'<path d="M9 5l7 7-7 7"/>',next:'<path d="M15 5l-7 7 7 7"/>',down:'<path d="M5.500 9l6.500 6.500L18.500 9"/>',
list:'<path d="M9 6.500h11M9 12h11M9 17.500h11"/><path d="M4.500 6.500h.01M4.500 12h.01M4.500 17.500h.01" stroke-width="3"/>',
undo:'<path d="M8.500 5L4 9.500 8.500 14M4.500 9.500H14a5.500 5.500 0 0 1 0 11h-3"/>',
heart:'<path d="M12 20C3 13.500 4 6 8.500 6 10.500 6 12 7.500 12 9c0-1.500 1.500-3 3.500-3C20 6 21 13.500 12 20z"/>',
gift:'<path d="M4 11h16v9H4zM3 7.500h18V11H3zM12 7.500V20M12 7.500C8 7.500 7 3.500 9.500 3.500S12 7.500 12 7.500s0-4 2.500-4 1.500 4-2.500 4"/>',
eye:'<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',
eyeoff:'<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 20L20 4"/>',
funnel:'<path d="M3.500 5h17l-6.500 8v6l-4-2v-4z"/>',
clock:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',
bell:'<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15zM10 21h4M12 5V3"/>',
invite:'<circle cx="9.500" cy="8" r="4"/><path d="M2.500 20c0-4 3-6.500 7-6.500s7 2.500 7 6.500M19 7.500v6M16 10.500h6"/>',
wheel:'<circle cx="12" cy="13" r="8.500"/><path d="M12 4.500v17M3.500 13h17M6 7l12 12M18 7L6 19M10.500 2h3L12 4.500z"/>',
sofa:'<path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 12.500a2 2 0 0 1 4 0V15h10v-2.500a2 2 0 0 1 4 0V18H3zM5.500 18v2M18.500 18v2"/>',
cal:'<rect x="4" y="5.500" width="16" height="15" rx="3"/><path d="M4 10.500h16M8.500 3v4M15.500 3v4M12 13.500v4M10 15.500h4"/>',
mail:'<rect x="3.500" y="5.500" width="17" height="13" rx="3"/><path d="M4.500 8l7.500 5.500L19.500 8"/>',
bulb:'<path d="M9 17.500c0-2.500-3-4-3-8a6 6 0 0 1 12 0c0 4-3 5.500-3 8zM9.500 20.500h5"/>',
lock:'<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3M12 14.500v2.500"/>',
broom:'<path d="M19 3l-7 8M9.500 10.500l4 3.500M9.500 10.500C7 11.500 5 13 3.500 17.500L11 21c2-1.800 2.800-4 2.500-7M7 19l1.500-3"/>',
sponge:'<rect x="3" y="9" width="18" height="10" rx="3"/><path d="M3 14h18M7 11.500h.01M12 11.500h.01M16.500 11.500h.01"/><circle cx="9" cy="4.500" r="1.500"/><circle cx="14.500" cy="5" r="1"/>',
toilet:'<path d="M6 3h5v8H6zM4.500 11H19c0 4-2.500 6-5.500 6.500L14 21H8l.5-4C6 16 4.500 14 4.500 11z"/>',
tub:'<path d="M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM6 19l-1 2M18 19l1 2M6 12V6a2.500 2.500 0 0 1 5 0"/>',
basket:'<path d="M3 10h18l-2 10H5zM7 10c0-3 2-6 5-6s5 3 5 6M9 13.500v3M12 13.500v3M15 13.500v3"/>',
shirt:'<path d="M8 4L3 7l2 4 2-1v10h10V10l2 1 2-4-5-3c-.5 2-2 3-4 3S8.500 6 8 4z"/>',
bed:'<path d="M3 5v15M3 16h18v4M21 16v-2a3 3 0 0 0-3-3H3M6 11V9.500A1.500 1.500 0 0 1 7.500 8h2A1.500 1.500 0 0 1 11 9.500V11"/>',
plant:'<path d="M7 15h10l-1.500 6h-7zM12 15V8M12 10C8 10 6 8 5.500 4.500 9 4.500 12 6 12 10zM12 12c0-4 2.500-6 6.500-6 0 4-2.500 6-6.500 6z"/>',
sprout:'<path d="M12 20V10M12 12C7 12 4.500 9.500 4 5c5 0 8 2 8 7zM12 10c0-4 2.500-6 8-6 0 4.500-3 7-8 7M7 20h10"/>',
plate:'<circle cx="12" cy="12" r="5"/><path d="M4 4v4a1.500 1.500 0 0 0 3 0V4M5.500 9.500V20M20 20V4c-2 1-2.500 4-2.500 8H20"/>',
trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
fridge:'<rect x="6" y="2.500" width="12" height="18" rx="2.500"/><path d="M6 9.500h12M9 5.500v1.500M9 12v3M8 20.500V22M16 20.500V22"/>',
paw:'<path d="M12 12c-3 0-5.500 3-5.500 5.500S9 20.500 12 19.500s5.500.500 5.500-2S15 12 12 12z"/><circle cx="5" cy="11" r="1.600"/><circle cx="9.300" cy="6.500" r="1.800"/><circle cx="14.700" cy="6.500" r="1.800"/><circle cx="19" cy="11" r="1.600"/>',
dog:'<path d="M4 9.500l3-1V5.500l3 2.500h1.500l1 3.500H18c1 0 1.800-.8 1.800-2.500M18 11.500V20M15.500 16v4M8.500 12.500V20M11 16v4M4 9.500c0 2 1 3 4.500 3M11 16h4.500M10.500 8q4-6 9.500-5"/>',
bowl:'<path d="M3 11h18l-2 8H5zM7 11c0-2.500 1.500-4 3.500-3 1-2.500 4-2 4 .5 1.500 0 2.500 1 2.500 2.500M9 15h6"/>',
cart:'<path d="M3 4h2.500l2.200 11h10l2-8H6.200"/><circle cx="9.500" cy="19.500" r="1.500"/><circle cx="16.500" cy="19.500" r="1.500"/>',
window:'<rect x="4" y="3" width="16" height="16" rx="1.500"/><path d="M12 3v16M4 11h16M3 21.500h18M7 7.500l1.500-1.500"/>',
shower:'<path d="M5 21V6.500a3.500 3.500 0 0 1 7 0V8M7.500 11.500a4.500 4.500 0 0 1 9 0zM9 15v1.500M12 15v3.500M15 15v1.500"/>',
pan:'<circle cx="9.500" cy="12" r="6.500"/><path d="M16 12h6"/><circle cx="9.500" cy="12" r="2.200"/>',
recycle:'<path d="M9 4.500h6l3 5M15.500 9.500H18V7M20 13l-3 6h-5M14 16.500L11.500 19l2.500 2.500M8 19H6l-3-5 3-5.500M3.500 9L6.200 8l1 2.700"/>',
bottle:'<path d="M7 11a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v10H7zM10.500 8V4h6M10.500 4H8M7 13.500h10"/>',
wrench:'<path d="M20 7a5 5 0 0 1-6.500 5.500L7 19.500a2 2 0 0 1-3-3l7-6.500A5 5 0 0 1 17 4l-3 3 .5 2.500L17 10z"/>',
milk:'<path d="M7 9l2-5h6l2 5v12H7zM7 9h10M9 4V2.500h6V4M7 14h10"/>',
bread:'<path d="M5 11c-3-1-2-6 3-6h8c5 0 6 5 3 6v9H5zM10 9v2M14 9v2"/>',
meat:'<path d="M13 15c-4 1-6-2-5-6s5-6.500 9-5.500 5 5 2.500 8.500S15 15 13 15zM9.500 14L6 17.500a2 2 0 1 0-2 2 2 2 0 1 0 2.500 1.500L10 15"/>',
can:'<path d="M5 5v14c0 1.500 3 2.500 7 2.500s7-1 7-2.500V5M5 9.500c0 1.300 3 2.300 7 2.300s7-1 7-2.300M5 15.500c0 1.300 3 2.300 7 2.300s7-1 7-2.300"/><ellipse cx="12" cy="5" rx="7" ry="2.500"/>',
snow:'<path d="M12 2.500v19M4 7.200l16 9.600M20 7.200L4 16.800M9.500 4L12 6l2.500-2M9.500 20l2.500-2 2.500 2"/>',
cup:'<path d="M6 8h12l-1.500 13h-9zM5 8h14M12 8l1-5.500h3"/>',
sweet:'<path d="M6 3h12v11H6zM12 3v11M6 8.500h12M5 14h14v7H5z"/>',
leaf:'<path d="M5 19C4 10 9 4 20 4c0 11-6 16-15 15zM5 19c3-5 6-7.500 10-9.500"/>',
bag:'<path d="M5 8h14l1 13H4zM8.500 11V7a3.500 3.500 0 0 1 7 0v4"/>',
home:'<path d="M3 11.500L12 4l9 7.500M5.500 10v10h13V10M10 20v-5.500h4V20"/>',
bub:'<circle cx="10" cy="13.500" r="7.500"/><path d="M6 12.500a4.500 4.500 0 0 1 3.300-3.300"/><circle cx="19" cy="5.500" r="2.500"/>',
cup1:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H3.500c0 3 1.500 4.500 3.800 4.500M17 6h3.500c0 3-1.500 4.500-3.800 4.500M12 14v3.500M8 20.500h8M9.500 17.500h5v3h-5z"/>',
check:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',
gear:'<path d="M10.3 5.5L10.5 2.7L13.5 2.7L13.7 5.5A6.7 6.7 0 0 1 15.4 6.2L17.5 4.4L19.6 6.5L17.8 8.6A6.7 6.7 0 0 1 18.5 10.3L21.3 10.5L21.3 13.5L18.5 13.7A6.7 6.7 0 0 1 17.8 15.4L19.6 17.5L17.5 19.6L15.4 17.8A6.7 6.7 0 0 1 13.7 18.5L13.5 21.3L10.5 21.3L10.3 18.5A6.7 6.7 0 0 1 8.6 17.8L6.5 19.6L4.4 17.5L6.2 15.4A6.7 6.7 0 0 1 5.5 13.7L2.7 13.5L2.7 10.5L5.5 10.3A6.7 6.7 0 0 1 6.2 8.6L4.4 6.5L6.5 4.4L8.6 6.2A6.7 6.7 0 0 1 10.3 5.5z"/><circle cx="12" cy="12" r="2.900"/>',
out:'<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>',link:'<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
star:'<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>',
crown:'<path d="M3.500 8l4.500 4 4-7.500 4 7.500 4.500-4-2 11h-13z" fill="currentColor"/>'};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const EMO = {'🧹':'broom','🧽':'sponge','🚽':'toilet','🛁':'tub','🧺':'basket','👕':'shirt','🛏️':'bed','🪴':'plant','🌱':'sprout','🍽️':'plate','🗑️':'trash','🧊':'fridge','🐾':'paw','🐕':'dog','🥣':'bowl','🛒':'cart','🪟':'window','🚿':'shower','🍳':'pan','♻️':'recycle','🧴':'bottle','🔧':'wrench'};
const emo = e => EMO[e] ? ic(EMO[e]) : esc(e || '');
const EMO_HE = ['מטאטא','ספוג','אסלה','אמבטיה','סל כביסה','חולצה','מיטה','עציץ','נבט','צלחת','פח','מקרר','חיית מחמד','טיול עם הכלב','קערת אוכל','עגלת קניות','חלון','מקלחת','מחבת','מחזור','בקבוק','כלי עבודה'];
const guessIcon = n => ([[/שירות|אסל/,'🚽'],[/כביס/,'🧺'],[/מצע|מיט/,'🛏️'],[/ייחור/,'🌱'],[/עציצ|צמח|השקי|השקות/,'🪴'],[/כלים/,'🍽️'],[/זבל|פח|אשפה/,'🗑️'],[/אמבט/,'🛁'],[/מקלח/,'🚿'],[/מקרר/,'🧊'],[/קני|סופר/,'🛒'],[/חלונ/,'🪟'],[/בישול|לבשל/,'🍳'],[/אבק|כיור|שיש/,'🧽'],[/האכל|להאכיל|אוכל ל/,'🥣'],[/חתול|ארגז חול|כלוב/,'🐾'],[/כלב/,'🐕'],[/תיקון|לתקן/,'🔧']].find(m => m[0].test(n)) || [0,'🧹'])[1];

/* ---------- rooms ---------- */
const ROOMS = {living:'סלון',kitchen:'מטבח',bed:'חדר שינה',bath:'מקלחת ושירותים',laundry:'כביסה',balcony:'צמחים ומרפסת'};
const roomOf = c => ROOMS[c.room] ? c.room : roomFor(c.name || '');
const guessRoom = n => /עציצ|צמח|השק|ייחור|פיקוס|מרפסת|גינה/.test(n) ? 'balcony' : /כביס|לקפל|גיהוץ/.test(n) ? 'laundry' : /מצע|מיט|ארון|שינה/.test(n) ? 'bed' : /שירות|אסל|מקלח|אמבט/.test(n) ? 'bath' : /מטבח|זבל|אשפה|קומקום|בישול|קטני|מקרר|תנור|כלים|סופר|קניות|כיור/.test(n) ? 'kitchen' : 'living';
const roomFor = n => { const k = guessRoom(n); return ROOMS[k] ? k : ROOMS.living ? 'living' : Object.keys(ROOMS)[0]; };

const RP = {
living: ['<rect x="8" y="9" width="25" height="25" rx="2" class="glass"/><path d="M20.500 9v25M8 21.500h25" stroke="#fff" stroke-width="2"/><rect x="50" y="9" width="30" height="21" rx="2" fill="#fff"/><path d="M52 28l9-11 6 6 4-4 7 9z" fill="#2f8f83"/><circle cx="72" cy="15" r="2.500" fill="#ffb300"/><ellipse cx="60" cy="81" rx="40" ry="4" fill="#ffc93c"/><path d="M16 78V48" stroke="#5b3a4a" stroke-width="2.500"/><path d="M8 50h16l-4-12h-8z" fill="#ffd95a"/><rect x="36" y="42" width="58" height="26" rx="9" fill="#2a9fb8"/><rect x="31" y="54" width="68" height="20" rx="7" fill="#1d8299"/><path d="M38 74v5M92 74v5" stroke="#5b3a4a" stroke-width="3"/>',
 '<rect x="42" y="45" width="14" height="13" rx="3" fill="#ff8a5c"/><rect x="75" y="45" width="14" height="13" rx="3" fill="#ffd95a"/>',
 '<path d="M106 0v18Q98 12 94 8T86 0zM106 0L93 9M106 9q-6 0-9-9" fill="none" stroke="#fff" stroke-width="1.200"/><rect x="50" y="47" width="15" height="13" rx="3" fill="#ff8a5c" transform="rotate(38 57 53)"/><g fill="#8c8296"><circle cx="26" cy="77" r="5"/><circle cx="21" cy="79" r="3.500"/><circle cx="31" cy="79" r="3.500"/><circle cx="102" cy="79" r="3.500"/></g><path d="M66 73l9-1 1 5 7 1c2 3-1 5-4 5h-9z" fill="#f4f1f6"/><path d="M66 74l9-1" stroke="#e5432a" stroke-width="2.500"/>'],
kitchen: ['<rect x="6" y="24" width="50" height="3" fill="#7a4a2e"/><path d="M12 24v-9h8v9zM26 24v-6h9v6zM41 24V12h6v12z" fill="#fff"/><rect x="4" y="50" width="66" height="5" rx="1" fill="#5b3a4a"/><rect x="6" y="55" width="62" height="23" fill="#f6a93b"/><path d="M37 55v23" stroke="#c97f18" stroke-width="2"/><path d="M32 62v5M42 62v5" stroke="#fff" stroke-width="2.500"/><path d="M58 50V40q0-5-5-5t-5 5v2" fill="none" stroke="#8c8296" stroke-width="2.500"/><rect x="76" y="20" width="25" height="58" rx="4" fill="#e5432a"/><path d="M76 42h25" stroke="#a82c17" stroke-width="2"/><path d="M81 30v7M81 48v10" stroke="#fff" stroke-width="2.500"/>',
 '<path d="M10 41h20q-1 9-10 9t-10-9z" fill="#fff"/><circle cx="15" cy="39" r="4" fill="#e5432a"/><circle cx="21" cy="37" r="4" fill="#57a65a"/><circle cx="26" cy="39" r="3.500" fill="#ffc93c"/>',
 '<g fill="#fff" stroke="#a79bb0" stroke-width=".8"><ellipse cx="20" cy="48" rx="12" ry="2.500"/><ellipse cx="21" cy="44.500" rx="11" ry="2.500"/><ellipse cx="19" cy="41" rx="12" ry="2.500"/><ellipse cx="21" cy="37.500" rx="9" ry="2.200"/></g><path d="M44 82q-5-19 7-22l-3-5h9l-3 5q13 3 9 22z" fill="#33283d"/><path d="M50 66q-3 5-2 10" stroke="#75658a" stroke-width="2" fill="none"/><path d="M40 55q3-3 0-6M66 54q3-3 0-6" stroke="#57733a" stroke-width="1.800" fill="none"/>'],
balcony: ['<circle cx="86" cy="17" r="9" fill="#ffe27a"/><path d="M12 22h26a6 6 0 0 0-6-7 8 8 0 0 0-14-1 6 6 0 0 0-6 8z" fill="#fff" opacity=".85"/><path d="M0 52h106M8 52v26M22 52v26M36 52v26M50 52v26M64 52v26M78 52v26M92 52v26" stroke="#fff" stroke-width="3"/><path d="M12 62h24l-3 20H15zM70 66h20l-3 16H73z" fill="#c9562f"/><path d="M10 60h28v5H10zM68 64h24v4H68z" fill="#e0744a"/>',
 '<path d="M24 60V34" stroke="#2c6b3c" stroke-width="2.500"/><g fill="#2f8f4a"><ellipse cx="15" cy="44" rx="9" ry="5" transform="rotate(28 15 44)"/><ellipse cx="33" cy="42" rx="9" ry="5" transform="rotate(-28 33 42)"/><ellipse cx="17" cy="32" rx="9" ry="5" transform="rotate(38 17 32)"/><ellipse cx="31" cy="30" rx="9" ry="5" transform="rotate(-42 31 30)"/></g><path d="M80 64V50M80 60q-7-1-8-8M80 60q7-1 8-8" stroke="#2f8f4a" stroke-width="2.500" fill="none"/><circle cx="80" cy="47" r="5" fill="#f43f5e"/><circle cx="71" cy="50" r="4" fill="#ffd23f"/><circle cx="89" cy="50" r="4" fill="#fff"/>',
 '<path d="M24 60q0-18 10-20M24 60q-1-14-10-14" stroke="#7d6a2c" stroke-width="2.500" fill="none"/><g fill="#b08a2e"><ellipse cx="38" cy="47" rx="4" ry="8" transform="rotate(-14 38 47)"/><ellipse cx="11" cy="53" rx="4" ry="8" transform="rotate(12 11 53)"/><ellipse cx="50" cy="82" rx="7" ry="3"/><ellipse cx="60" cy="80" rx="5" ry="2.500" transform="rotate(-20 60 80)"/></g><path d="M80 64q0-12 9-11 4 1 3 7" stroke="#7d6a2c" stroke-width="2.500" fill="none"/><circle cx="92" cy="62" r="3.500" fill="#a8744f"/>'],
bed: ['<rect x="64" y="9" width="27" height="25" rx="2" class="glass"/><path d="M77.500 9v25" stroke="#fff" stroke-width="2"/><path d="M60 7h10q0 14-7 28h-3zM95 7H85q0 14 7 28h3z" fill="#fff" opacity=".8"/><path d="M30 27c-9-6-8-13-4-13 2 0 4 2 4 4 0-2 2-4 4-4 4 0 5 7-4 13z" fill="#e5432a"/><rect x="8" y="38" width="8" height="42" rx="3" fill="#7a4a2e"/><rect x="92" y="54" width="7" height="26" rx="3" fill="#7a4a2e"/><rect x="14" y="58" width="80" height="14" rx="4" fill="#fff"/>',
 '<rect x="18" y="49" width="24" height="12" rx="6" fill="#fff" stroke="#c9c0e6"/><path d="M42 55h48q4 0 4 4v13H40z" fill="#5a46c8"/><path d="M42 55h9v17H40z" fill="#8b7bea"/>',
 '<rect x="16" y="46" width="24" height="12" rx="6" fill="#fff" stroke="#c9c0e6" transform="rotate(-24 28 52)"/><path d="M38 66q3-19 14-12 7-12 17-1 12-6 20 7 5 8 1 22-6 3-10-1-9 4-13-4-10 3-14-6-9 4-15-5z" fill="#5a46c8"/><path d="M52 55q3 7-2 12M69 54q0 9 6 14" stroke="#8b7bea" stroke-width="2.500" fill="none"/><path d="M20 76h14l2 6H17z" fill="#ff8a5c"/>'],
bath: ['<circle cx="62" cy="21" r="11" fill="#fff"/><circle cx="62" cy="21" r="8.500" class="glass"/><path d="M13 56V15q0-5 5-5h10v5" fill="none" stroke="#8c8296" stroke-width="3"/><path d="M21 19q0-5 7-5t7 5z" fill="#8c8296"/><path d="M5 52h62v8q0 16-14 16H19Q5 76 5 60z" fill="#fff"/><path d="M3 50h66v5H3z" fill="#e8f7fa"/><path d="M18 76l-2 5M54 76l2 5" stroke="#c98b1f" stroke-width="3"/><rect x="87" y="42" width="14" height="19" rx="2" fill="#fff"/><path d="M74 58h27q0 12-9 13v9H82v-9q-8-2-8-13z" fill="#fff"/><path d="M73 56h16v4H73z" fill="#e5432a"/>',
 '<g fill="#fff" stroke="#8fd3e2"><circle cx="24" cy="47" r="6"/><circle cx="35" cy="45" r="8"/><circle cx="47" cy="47" r="6"/><circle cx="55" cy="36" r="3"/><circle cx="46" cy="29" r="2"/></g><circle cx="61" cy="47" r="4.500" fill="#ffc93c"/><path d="M64 45l5 1-5 2z" fill="#e5432a"/>',
 '<path d="M5 55q3 12 6 0 3 18 8 0 3 9 6 0 5 14 9 0z" fill="#8a9a4a" opacity=".8"/><ellipse cx="44" cy="82" rx="22" ry="3" fill="#4ab4d6"/><path d="M50 50q5-7 14 0l2 18-7-3-4 6-6-3z" fill="#ff8a5c"/><path d="M82 66q-5 1-5 3 1 2 5 1" fill="#8a9a4a"/><path d="M56 18l5 6M63 15l4 9" stroke="#8a9a4a" stroke-width="2"/><rect x="88" y="33" width="10" height="9" rx="2" fill="#f4f1f6"/><path d="M98 41q7 20 1 40" stroke="#f4f1f6" stroke-width="4" fill="none"/>'],
laundry: ['<path d="M4 13q48 9 98 0" fill="none" stroke="#7a4a2e" stroke-width="1.800"/><rect x="8" y="42" width="38" height="38" rx="4" fill="#fff"/><path d="M8 51h38" stroke="#d6cede" stroke-width="2"/><circle cx="15" cy="46.500" r="1.800" fill="#e5432a"/><circle cx="21" cy="46.500" r="1.800" fill="#8c8296"/><circle cx="27" cy="65" r="11.500" fill="#8c8296"/><circle cx="27" cy="65" r="8.500" fill="#4ab4d6"/><path d="M19 66q4-4 8 0t8 0" stroke="#fff" stroke-width="2" fill="none"/>',
 '<path d="M56 58h42l-4 23H60z" fill="#c98b4a"/><path d="M58 64h38M59 71h36" stroke="#9c6428" stroke-width="2"/><path d="M60 58v-5h34v5z" fill="#fff"/><path d="M61 53v-5h32v5z" fill="#4ab4d6"/><path d="M62 48v-5h30v5z" fill="#ffc93c"/>',
 '<path d="M20 15l-6 5 3 5 3-2v13h15V23l3 2 3-5-6-4q-7 5-15-1z" fill="#ffc93c"/><path d="M62 17h14v20h-5V24h-4v13h-5z" fill="#3b6fd4"/><path d="M53 62q-4-10 8-12 2-11 15-9 14-4 15 8 12 2 8 13z" fill="#5a46c8"/><path d="M56 60q2-9 12-7 8-8 15 0 9 0 11 7z" fill="#e5432a"/><path d="M61 47q8-9 17-2" stroke="#fff" stroke-width="5" fill="none"/><path d="M56 60h42l-4 21H60z" fill="#c98b4a"/><path d="M58 66h38M59 73h36" stroke="#9c6428" stroke-width="2"/><path d="M92 58q8 6 6 15" stroke="#ffc93c" stroke-width="6" fill="none"/><path d="M46 71h6v6l5 2c1 3-1 4-4 4h-8z" fill="#fff"/>']};
const POS = {laundry: [17, 78], bath: [127, 78], bed: [237, 78], balcony: [17, 168], kitchen: [127, 168], living: [237, 168]};

