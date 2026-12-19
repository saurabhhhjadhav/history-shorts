// PLACES 2: more real locations, each drawn to its real silhouette and landmarks (same flat ink style as places.js).
//   sinhagad*   broad Sahyadri hill, long ramparts on a triangular plateau, the sheer cliff Tanaji scaled (with ghorpad legend)
//   pratapgad*  conical hill above the dense Javli forest: lower fort + upper fort (two rings of walls), Bhavani temple
//   shivneri*   tall rock with steep scarps near Junnar, walls zig-zagging up, Shivai Devi shrine (birthplace of Shivaji Maharaj)
//   torna*      long high ridge with two spurs (machi), the highest fort of the Pune hills (first fort of Swarajya)
//   chittor*    long flat-topped hill in the Rajasthan plains, walls along the rim, the 9-storey Vijay Stambh and palaces
//   ghat* / ghatRain   a narrow Sahyadri pass between forested cliffs (Pavan Khind, Umberkhind), monsoon rain option
//   panchavati*  a forest hut (kutiya) by the Godavari under five banyan trees (Ramayana)
//   ayodhya*     palaces and temple spires on the ghats of the Sarayu, boats (Ramayana)
//   mughalCourt  the Diwan-i-Aam: red sandstone multifoil arches, the emperor's raised throne (Agra 1666)
// Suffixes: Dawn / Dusk / Night (no suffix = day or the place's default mood).

/** a Sahyadri hill fort: forested slopes below a sheer basalt cap; walls + round bastions follow the cap's top edge.
 *  cap = [[x, y], ...] the top outline left→right; depth = cliff height; spread = how wide the slopes run out */
function hillFort(t, mood, cap, opt = {}) {
  const night = mood === 'night', rock = opt.rock || (night ? '#2e2824' : '#54443a'), rockL = night ? '#3a322c' : '#6e5a4a', band = night ? '#221c18' : '#3e3028';
  const green = night ? '#16241a' : (opt.green || '#3e6a3a'), wall = night ? '#3a3430' : '#6e6258', base = opt.base || 1560, depth = opt.depth || 240, spread = opt.spread || 300;
  const L = cap[0], R = cap[cap.length - 1], botL = L[1] + depth, botR = R[1] + depth;
  // forested slopes
  let o = S(`M${L[0] + 10},${botL - 10} C${L[0] - spread * 0.4},${botL + 60} ${L[0] - spread},${base - 120} ${L[0] - spread * 1.3},${base} L${R[0] + spread * 1.3},${base} C${R[0] + spread},${base - 120} ${R[0] + spread * 0.4},${botR + 60} ${R[0] - 10},${botR - 10} Z`, green, 'stroke-width="5"');
  for (let i = 0; i < 16; i++) { const u = i / 15, x = L[0] - spread + u * (R[0] - L[0] + 2 * spread), y = base - 60 - Math.sin(u * Math.PI) * (base - Math.max(botL, botR) - 80) * 0.55; o += `<ellipse cx="${x}" cy="${y}" rx="44" ry="32" fill="${night ? '#1c2e20' : i % 2 ? '#2f5a32' : '#356836'}" stroke="${OL}" stroke-width="3"/>`; }
  // the basalt cap: top outline, sheer sides
  let c = ''; cap.forEach(([x, y], i) => { c += (i ? ' L' : 'M') + `${x},${y}`; });
  c += ` L${R[0] - 8},${botR} C${(L[0] + R[0]) / 2},${Math.max(botL, botR) + 30} ${(L[0] + R[0]) / 2},${Math.max(botL, botR) + 30} ${L[0] + 8},${botL} Z`;
  o += S(c, rock, 'stroke-width="5"');
  o += F(`M${L[0]},${L[1]} L${L[0] + (R[0] - L[0]) * 0.22},${cap[1] ? cap[1][1] : L[1]} L${L[0] + (R[0] - L[0]) * 0.18},${botL + 20} L${L[0] + 8},${botL} Z`, rockL, 'opacity="0.6"');
  for (let i = 1; i < 5; i++) { const y0 = Math.min(L[1], R[1]) + i * depth / 5 + 20; o += ln(`M${L[0] + 6},${y0 + (L[1] - Math.min(L[1], R[1]))} C${(L[0] + R[0]) / 2},${y0 + 6} ${(L[0] + R[0]) / 2},${y0 - 6} ${R[0] - 6},${y0 + (R[1] - Math.min(L[1], R[1]))}`, 4, band, 'opacity="0.7"'); }
  for (let i = 0; i < 9; i++) { const x = L[0] + 30 + i * (R[0] - L[0] - 60) / 8; o += ln(`M${x},${Math.max(L[1], R[1]) - 20 + (i % 3) * 30} l${i % 2 ? 6 : -6},${depth * 0.45}`, 3, band, 'opacity="0.7"'); }
  // grass crown, walls along the top, round bastions
  let w = ''; cap.forEach(([x, y], i) => { w += (i ? ' L' : 'M') + `${x},${y - 6}`; });
  o += ln(w, 18, OL) + ln(w, 11, wall);
  for (const i of opt.bast || []) { const [x, y] = cap[i]; o += S(`M${x - 22},${y + 2} L${x - 22},${y - 30} C${x - 22},${y - 46} ${x + 22},${y - 46} ${x + 22},${y - 30} L${x + 22},${y + 2} Z`, wall, 'stroke-width="3"'); }
  if (night) for (const i of opt.bast || []) { const [x, y] = cap[i]; o += `<circle cx="${x}" cy="${y - 36}" r="18" fill="#ffb347" opacity="0.35"/>` + circ(x, y - 36, 4, '#ffd27a', 'none', 0); }
  return o;
}
const flagAt = (x, y, t, k = 1) => ln(`M${x},${y} L${x},${y - 120 * k}`, 5 * k, '#3a2414') + S(`M${x},${y - 116 * k} C${x + 40 * k},${y - 112 * k + Math.sin(t * 4) * 6 * k} ${x + 70 * k},${y - 104 * k} ${x + 96 * k},${y - 100 * k} L${x + 66 * k},${y - 84 * k} L${x + 96 * k},${y - 68 * k} C${x + 60 * k},${y - 70 * k} ${x + 30 * k},${y - 76 * k} ${x},${y - 76 * k} Z`, '#ff8a1e', `stroke-width="${3 * k}"`);
const shikhara = (x, y, h, col) => S(`M${x - h * 0.28},${y} L${x - h * 0.22},${y - h * 0.55} C${x - h * 0.16},${y - h * 0.9} ${x + h * 0.16},${y - h * 0.9} ${x + h * 0.22},${y - h * 0.55} L${x + h * 0.28},${y} Z`, col, 'stroke-width="3"') + circ(x, y - h * 0.86, h * 0.06, GOLD) + ln(`M${x},${y - h * 0.9} L${x},${y - h * 1.05}`, 3);
const mist = (t, y, n = 4, a = 0.2) => { let o = ''; for (let i = 0; i < n; i++) { const x = ((i * 380 + t * 30) % 1600) - 300; o += `<ellipse cx="${x}" cy="${y + i * 60}" rx="360" ry="46" fill="#e8eef6" opacity="${a}"/>`; } return o; };
const valley = (mood, y = 1560) => F(`M0,${y} C300,${y - 40} 760,${y - 30} 1080,${y} L1080,1920 L0,1920 Z`, mood === 'night' ? '#121c14' : '#3a5a30');
const trees = (y0, n, mood, s = 1) => { let o = ''; for (let i = 0; i < n; i++) { const x = (i * 1180 / n) - 40 + (i % 2) * 30, y = y0 + (i % 3) * 26; o += `<ellipse cx="${x}" cy="${y}" rx="${60 * s}" ry="${46 * s}" fill="${mood === 'night' ? '#14241a' : i % 2 ? '#2f5a32' : '#3a6a3a'}" stroke="${OL}" stroke-width="3"/>`; } return o; };

function sinhagadSet(t, mood = 'dawn') {
  let o = skyFor('shS', mood, t) + ridge(1150, 220, mood === 'night' ? '#1e2440' : '#8a92b0', 2);
  o += hillFort(t, mood, [[130, 760], [330, 690], [560, 650], [760, 690], [950, 790]], { bast: [0, 1, 3, 4], depth: 300, spread: 260 });
  o += S(`M520,650 L520,600 L600,600 L600,650 Z`, mood === 'night' ? '#3a3430' : '#6e6258', 'stroke-width="3"') + flagAt(560, 600, t);
  o += valley(mood) + trees(1560, 12, mood) + mist(t, 1380, 4, mood === 'night' ? 0.06 : 0.22);
  return o + nightVeil(mood, 0.2);
}
function pratapgadSet(t, mood = 'dawn') {
  let o = skyFor('pgS', mood, t) + ridge(1100, 260, mood === 'night' ? '#1a2238' : '#7f8fa8', 5);
  o += hillFort(t, mood, [[200, 930], [420, 880], [660, 880], [880, 940]], { bast: [0, 1, 2, 3], depth: 170, spread: 280, base: 1320 });
  o += hillFort(t, mood, [[360, 760], [540, 700], [720, 760]], { bast: [0, 2], depth: 140, spread: 60, base: 900 });
  o += shikhara(470, 650, 110, mood === 'night' ? '#4a4038' : '#e8dcc0') + flagAt(610, 650, t);
  // the dense Javli forest below
  o += F('M0,1300 C300,1260 760,1270 1080,1300 L1080,1920 L0,1920 Z', mood === 'night' ? '#0e1a10' : '#24502a');
  for (let r = 0; r < 4; r++) o += trees(1330 + r * 120, 14, mood, 1.2 + r * 0.25);
  return o + mist(t, 1250, 5, mood === 'night' ? 0.06 : 0.25) + nightVeil(mood, 0.2);
}
function shivneriSet(t, mood = 'dawn') {
  let o = skyFor('snS', mood, t) + ridge(1200, 200, mood === 'night' ? '#1e2440' : '#9a9ab0', 3);
  o += hillFort(t, mood, [[270, 640], [400, 590], [520, 560], [660, 590], [780, 650]], { bast: [0, 1, 3, 4], depth: 480, spread: 220, green: '#5a7a3a' });
  // zig-zag path with gates up the face
  o += ln('M820,1500 L700,1350 L860,1220 L700,1090 L820,960 L720,840', 6, mood === 'night' ? '#3a3428' : '#d8b888', 'stroke-dasharray="14 10"');
  for (const [x, y] of [[700, 1350], [860, 1220], [700, 1090], [820, 960]]) o += S(`M${x - 18},${y} L${x - 18},${y - 34} C${x - 18},${y - 52} ${x + 18},${y - 52} ${x + 18},${y - 34} L${x + 18},${y} Z`, mood === 'night' ? '#3a3430' : '#6e6258', 'stroke-width="3"');
  o += shikhara(440, 560, 80, mood === 'night' ? '#4a4038' : '#f2e6cc') + flagAt(600, 560, t);
  return o + valley(mood, 1500) + trees(1520, 12, mood) + nightVeil(mood, 0.2);
}
function tornaSet(t, mood = 'dawn') {
  let o = skyFor('tnS', mood, t) + ridge(1100, 200, mood === 'night' ? '#1e2440' : '#8a92b0', 6);
  o += hillFort(t, mood, [[40, 860], [260, 740], [470, 620], [620, 650], [820, 760], [1040, 880]], { bast: [0, 2, 3, 5], depth: 210, spread: 200 });
  o += S('M440,600 L440,540 L520,540 L520,600 Z', mood === 'night' ? '#3a3430' : '#6e6258', 'stroke-width="3"') + flagAt(480, 540, t);
  return o + valley(mood) + trees(1560, 12, mood) + mist(t, 1360, 4, mood === 'night' ? 0.06 : 0.25) + nightVeil(mood, 0.2);
}
function chittorSet(t, mood = 'day') {
  const night = mood === 'night';
  let o = skyFor('chS', mood, t);
  o += F('M0,1250 C300,1230 760,1240 1080,1250 L1080,1920 L0,1920 Z', night ? '#2a2418' : '#d8b878');   // dry plains
  o += hillFort(t, mood, [[60, 900], [300, 880], [600, 870], [900, 880], [1020, 900]], { bast: [0, 1, 3, 4], depth: 200, spread: 160, base: 1260, green: night ? '#2a2a1c' : '#9a9050', rock: night ? '#3a3024' : '#9a7a52' });
  // Vijay Stambh: 9-storey tower, tapering, with a domed chhatri
  const vx = 640, vb = 870, st = night ? '#5a5048' : '#e8d4b0';
  for (let i = 0; i < 9; i++) { const y = vb - i * 46, w = 46 - i * 1.6; o += S(`M${vx - w},${y} L${vx - w + 2},${y - 44} L${vx + w - 2},${y - 44} L${vx + w},${y} Z`, st, 'stroke-width="3"') + ln(`M${vx - w},${y - 6} L${vx + w},${y - 6}`, 3, night ? '#3a3028' : '#b89a6a'); }
  o += S(`M${vx - 36},${vb - 414} C${vx - 36},${vb - 470} ${vx + 36},${vb - 470} ${vx + 36},${vb - 414} Z`, st, 'stroke-width="3"');
  // palaces and temples on the plateau
  for (const [x, h] of [[200, 70], [330, 90], [860, 80], [980, 60]]) o += S(`M${x - 50},880 L${x - 50},${880 - h} L${x + 50},${880 - h} L${x + 50},880 Z`, st, 'stroke-width="3"') + (h > 75 ? shikhara(x, 880 - h, 60, st) : '');
  o += flagAt(420, 870, t);
  for (let i = 0; i < 7; i++) { const x = (i * 173) % 1080, y = 1330 + (i % 3) * 90; o += ln(`M${x},${y} L${x},${y - 60}`, 6, '#6a4a2a') + `<ellipse cx="${x}" cy="${y - 70}" rx="44" ry="22" fill="${night ? '#2a3a20' : '#7a8a3a'}" stroke="${OL}" stroke-width="3"/>`; }
  return o + nightVeil(mood, 0.25);
}
function ghatSet(t, mood = 'day', rain = false) {
  const night = mood === 'night';
  let o = skyFor('ghS', mood, t) + (rain ? `<rect width="1080" height="1920" fill="#5a6a7a" opacity="0.55"/>` : '');
  // two forested cliffs closing in on a narrow rocky pass
  o += S('M-20,300 L330,420 L400,900 L360,1500 L-20,1600 Z', night ? '#2a2420' : '#5a4a3c') + S('M1100,260 L760,400 L690,900 L730,1500 L1100,1600 Z', night ? '#241e1a' : '#4e4034');
  for (let i = 0; i < 8; i++) o += ln(`M${40 + i * 40},${420 + i * 130} l${60},20`, 4, night ? '#1a1410' : '#3a2e24') + ln(`M${1040 - i * 40},${420 + i * 130} l-60,20`, 4, night ? '#1a1410' : '#3a2e24');
  o += trees(330, 6, mood, 1.0).replace(/cx="(\d+)/g, (m, x) => `cx="${+x * 0.3}`) + trees(330, 6, mood, 1.0).replace(/cx="(\d+)/g, (m, x) => `cx="${760 + +x * 0.3}`);
  // the narrow path between boulders
  o += F('M360,1500 C420,1300 480,1100 520,900 L600,900 C620,1100 680,1300 730,1500 Z', night ? '#3a3428' : '#8a7a5a');
  for (const [x, y, r] of [[420, 1420, 70], [680, 1380, 60], [470, 1180, 44], [620, 1120, 40]]) o += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.7}" fill="${night ? '#3a342e' : '#7a6e62'}" stroke="${OL}" stroke-width="4"/>`;
  o += F('M0,1500 L1080,1500 L1080,1920 L0,1920 Z', night ? '#1a1812' : '#5a4e3a');
  if (rain) o += rainOverlay(t) + mist(t, 900, 5, 0.25);
  return o + nightVeil(mood, 0.25);
}
function rainOverlay(t) { let o = ''; for (let i = 0; i < 90; i++) { const ph = (t * 1.6 + i * 0.137) % 1, x = (i * 97) % 1120 - 20, y = ph * 2100 - 100; o += ln(`M${x},${y} l-14,44`, 2.5, '#d8e4f2', 'opacity="0.55"'); } return o; }
function panchavatiSet(t, mood = 'day') {
  const night = mood === 'night';
  let o = skyFor('pvS', mood, t) + ridge(1050, 160, night ? '#18243a' : '#8aa0a0', 7);
  o += F('M0,1050 L1080,1050 L1080,1920 L0,1920 Z', night ? '#14241a' : '#5a8a4a');
  // the Godavari
  o += F('M0,1180 C300,1150 700,1220 1080,1170 L1080,1300 C700,1350 300,1290 0,1320 Z', night ? '#1a2a4a' : '#5aa0c8') + ln('M80,1240 C200,1230 300,1250 420,1240', 4, '#cfe8f6', 'opacity="0.7"') + ln('M620,1260 C720,1250 820,1270 940,1255', 4, '#cfe8f6', 'opacity="0.7"');
  // five banyan trees (pancha-vati)
  for (const [x, s] of [[110, 1.1], [300, 1.3], [760, 1.25], [930, 1.05], [520, 0.9]]) { const y = 1520; o += ln(`M${x},${y} L${x},${y - 280 * s}`, 34 * s, '#5a3a1e'); for (let r = 0; r < 4; r++) o += ln(`M${x - 80 * s + r * 50 * s},${y - 250 * s} L${x - 80 * s + r * 50 * s},${y - 60 * s}`, 4, '#6a4a2a'); o += `<ellipse cx="${x}" cy="${y - 330 * s}" rx="${170 * s}" ry="${110 * s}" fill="${night ? '#14261a' : '#2f6232'}" stroke="${OL}" stroke-width="4"/>`; }
  // the kutiya: a hut of wood and leaves
  o += S('M420,1640 L420,1480 L660,1480 L660,1640 Z', night ? '#4a3a24' : '#a88050') + S('M380,1490 L540,1330 L700,1490 Z', night ? '#3a4a24' : '#7a9a4a');
  for (let i = 0; i < 6; i++) o += ln(`M${400 + i * 50},${1470 - (i < 3 ? i * 40 : (5 - i) * 40)} L${410 + i * 50},1490`, 3, '#4a6a2a');
  o += S('M510,1640 L510,1540 L570,1540 L570,1640 Z', night ? '#ffb347' : '#3a2414', 'stroke-width="3"');
  return o + F('M0,1640 L1080,1640 L1080,1920 L0,1920 Z', night ? '#1e2a16' : '#6a9a4a') + nightVeil(mood, 0.25);
}
function ayodhyaSet(t, mood = 'day') {
  const night = mood === 'night', st = night ? '#5a5048' : '#f2e2c4', stD = night ? '#3a342e' : '#d8c09a';
  let o = skyFor('ayS', mood, t);
  // palaces + temple spires on the far bank
  for (const [x, h, w] of [[120, 360, 130], [330, 460, 150], [560, 520, 170], [790, 420, 150], [980, 340, 120]]) {
    o += S(`M${x - w},1150 L${x - w},${1150 - h * 0.55} L${x + w},${1150 - h * 0.55} L${x + w},1150 Z`, st, 'stroke-width="4"');
    for (let i = 0; i < 3; i++) o += S(`M${x - w + 20 + i * w * 0.66},${1150 - h * 0.1} L${x - w + 20 + i * w * 0.66},${1150 - h * 0.35} C${x - w + 20 + i * w * 0.66},${1150 - h * 0.45} ${x - w + 60 + i * w * 0.66},${1150 - h * 0.45} ${x - w + 60 + i * w * 0.66},${1150 - h * 0.35} L${x - w + 60 + i * w * 0.66},${1150 - h * 0.1} Z`, night ? '#ffb347' : stD, 'stroke-width="2"');
    o += shikhara(x, 1150 - h * 0.55, h * 0.6, st);
  }
  o += flagAt(560, 1150 - 520 * 0.55 - 520 * 0.6 + 10, t, 0.9);
  // ghats (steps) down to the Sarayu, boats
  for (let i = 0; i < 5; i++) o += F(`M0,${1150 + i * 30} L1080,${1150 + i * 30} L1080,${1180 + i * 30} L0,${1180 + i * 30} Z`, i % 2 ? stD : st) + ln(`M0,${1150 + i * 30} L1080,${1150 + i * 30}`, 3);
  o += F('M0,1300 L1080,1300 L1080,1920 L0,1920 Z', night ? '#1a2a4a' : '#6aaed0');
  for (let i = 0; i < 6; i++) o += ln(`M${(i * 211 + t * 20) % 1180 - 50},${1400 + i * 80} l120,0`, 4, '#d8eef8', 'opacity="0.6"');
  for (const [x, y] of [[260, 1480], [780, 1600]]) { const b = Math.sin(t * 2 + x) * 6; o += S(`M${x - 110},${y + b} C${x - 90},${y + 40 + b} ${x + 90},${y + 40 + b} ${x + 110},${y + b} Z`, '#8a5a2a') + ln(`M${x},${y + b} L${x},${y - 120 + b}`, 4, '#5a3a1e') + S(`M${x},${y - 116 + b} L${x + 70},${y - 40 + b} L${x},${y - 30 + b} Z`, '#fff4dc', 'stroke-width="3"'); }
  if (night) o += diyas(t, 1145);
  return o + nightVeil(mood, 0.2);
}
function mughalCourtSet(t) {
  let o = `<rect width="1080" height="1920" fill="#6a2a1c"/>`;
  // red sandstone multifoil arches in rows
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) {
    const x = 135 + i * 270, y = 380 + r * 520, w = 110;
    o += S(`M${x - w},${y + 420} L${x - w},${y + 120} C${x - w},${y + 40} ${x - w * 0.5},${y} ${x},${y - 20} C${x + w * 0.5},${y} ${x + w},${y + 40} ${x + w},${y + 120} L${x + w},${y + 420} Z`, '#2a120c');
    o += ln(`M${x - w},${y + 420} L${x - w},${y + 120} C${x - w},${y + 40} ${x - w * 0.5},${y} ${x},${y - 20} C${x + w * 0.5},${y} ${x + w},${y + 40} ${x + w},${y + 120} L${x + w},${y + 420}`, 14, '#b8482a');
    o += S(`M${x - w - 30},${y + 420} L${x - w - 30},${y - 60} L${x - w + 10},${y - 60} L${x - w + 10},${y + 420} Z`, '#c8583a', 'stroke-width="3"');
  }
  o += F('M0,1360 L1080,1360 L1080,1920 L0,1920 Z', '#7a3020') + S('M180,1360 L900,1360 L960,1500 L120,1500 Z', '#c8a040');   // carpet
  for (let i = 0; i < 6; i++) o += ln(`M${180 + i * 144},1360 L${150 + i * 162},1500`, 3, '#8a5a1a');
  // the raised throne platform with a canopy
  o += S('M380,1360 L380,1220 L700,1220 L700,1360 Z', '#e8d4b0') + S('M420,1220 L420,1040 L660,1040 L660,1220 Z', '#c8a040') + S('M400,1040 C400,960 680,960 680,1040 Z', '#e8d4b0');
  for (let i = 0; i < 5; i++) o += circ(420 + i * 60, 1010, 8, GOLD);
  return o;
}

/** a horse in profile, galloping or standing. col = coat, mane colour, rider = a CAST entry or null. (x, y) = hooves line centre */
function horseSVG(x, y, k, ph, col = '#f2ece0', run = true, rider = null) {
  const g = [], a = run ? Math.sin(ph) : 0, b = run ? Math.sin(ph + Math.PI) : 0, OLs = OL, dark = '#4a3a2a';
  const leg = (hx, hy, ang, len = 150) => { const r = ang * Math.PI / 180, kx = hx + Math.sin(r) * len * 0.55, ky = hy + Math.cos(r) * len * 0.55; return ln(`M${hx},${hy} L${kx},${ky} L${kx + Math.sin(r * 1.6) * len * 0.45},${ky + len * 0.45}`, 22, OLs) + ln(`M${hx},${hy} L${kx},${ky} L${kx + Math.sin(r * 1.6) * len * 0.45},${ky + len * 0.45}`, 15, col); };
  g.push(leg(-110, -170, 30 * b), leg(110, -170, 30 * a), leg(-80, -170, 30 * a), leg(140, -170, 30 * b));
  const bob = run ? Math.abs(Math.sin(ph)) * -10 : 0;
  g.push(`<g transform="translate(0,${bob})">`);
  g.push(S('M-170,-240 C-170,-330 150,-340 180,-250 C190,-200 150,-160 100,-160 L-120,-160 C-160,-170 -170,-200 -170,-240 Z', col));
  g.push(S('M-170,-250 C-230,-240 -250,-170 -240,-120 C-220,-170 -200,-200 -170,-210 Z', dark, 'stroke-width="3"'));                        // tail
  g.push(S('M140,-290 C170,-360 200,-420 230,-440 C270,-450 300,-420 296,-390 L250,-360 C230,-330 200,-280 180,-250 Z', col));            // neck
  g.push(S('M230,-440 C260,-470 330,-460 350,-420 C356,-400 340,-390 320,-392 L280,-380 C260,-390 240,-410 230,-440 Z', col));             // head
  g.push(S('M150,-300 C170,-370 200,-430 236,-450 C214,-420 196,-370 176,-300 Z', dark, 'stroke-width="3"'), circ(300, -430, 5, OL, 'none', 0), S('M246,-462 L254,-490 L264,-460 Z', col, 'stroke-width="3"'));
  g.push(ln('M330,-410 C300,-360 230,-300 180,-260', 4, '#6a3a1e'));   // reins
  if (rider) g.push(`<g transform="translate(-30,-212)">${figure(rider, 0, 0, 0.8, { kind: 'ride' })}</g>`);
  g.push('</g>');
  return `<g transform="translate(${x},${y}) scale(${k})">${g.join('')}</g>`;
}
