// MORE SETS (Ramayana, Mahabharata, gods, Rajput history), OVERLAYS and the STORY MAP. Same toon look.
const skyGrad = (id, a, b) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#${id})"/>`;
const hills = (y, amp, col, seed, step = 40) => { let d = `M0,${y}`; for (let x = 0; x <= 1080; x += step) d += ` L${x},${y - amp * (0.5 + 0.5 * Math.sin(x * 0.011 + seed) * Math.sin(x * 0.004 + seed * 2))}`; return F(d + ' L1080,1920 L0,1920 Z', col); };
const cloud = (x, y, s, col = '#fff6e6') => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-120,30 C-140,-20 -80,-50 -50,-30 C-30,-80 40,-80 60,-30 C100,-50 150,-10 120,30 Z" fill="${col}" stroke="${OL}" stroke-width="4"/></g>`;
const dome = (x, y, w, col) => S(`M${x - w},${y} C${x - w},${y - w * 1.3} ${x + w},${y - w * 1.3} ${x + w},${y} Z`, col) + ln(`M${x},${y - w * 1.15} L${x},${y - w * 1.6}`, 5) + circ(x, y - w * 1.62, 8, GOLD);

/** Ayodhya / Hastinapur / Indraprastha palace: white-gold domes, arches, flags. mood: 'day' | 'dusk' | 'night' (diyas) */
function palace(t = 0, mood = 'day', flag = '#ff8a1e') {
  const sky = mood === 'night' ? ['#0b1030', '#3a2a6a'] : mood === 'dusk' ? ['#f08a5a', '#ffd9a0'] : ['#8fc8f0', '#fff0c8'];
  let o = skyGrad('pal', ...sky);
  if (mood !== 'night') o += cloud(200 + Math.sin(t * 0.2) * 20, 330, 1.1) + cloud(860 - Math.sin(t * 0.15) * 20, 250, 0.9);
  else for (let i = 0; i < 40; i++) o += circ((i * 137) % 1080, (i * 89) % 700, 2 + (i % 3), '#fff6d0', 'none', 0);
  o += hills(1150, 90, mood === 'night' ? '#2a3a4a' : '#9fc39a', 2);
  const wall = mood === 'night' ? '#d8cbb0' : '#f6eedc', shade = mood === 'night' ? '#b8a888' : '#e2d6bc';
  o += S(`M80,1500 L80,820 L1000,820 L1000,1500 Z`, wall) + F(`M80,820 L240,820 L240,1500 L80,1500 Z`, shade);
  for (const x of [80, 1000]) o += S(`M${x - 70},1500 L${x - 70},700 L${x + 70},700 L${x + 70},1500 Z`, wall) + dome(x, 700, 80, GOLD);
  o += S(`M330,820 L330,560 L750,560 L750,820 Z`, wall) + dome(540, 560, 190, GOLD) + dome(380, 560, 60, GOLD) + dome(700, 560, 60, GOLD);
  for (let i = 0; i < 5; i++) { const x = 170 + i * 185; o += S(`M${x},1500 L${x},1100 C${x},1000 ${x + 120},1000 ${x + 120},1100 L${x + 120},1500 Z`, mood === 'night' ? '#4a2a1a' : '#c98a4a'); o += ln(`M${x - 10},1080 C${x},960 ${x + 130},960 ${x + 130},1080`, 6, GOLD); }
  for (let i = 0; i < 12; i++) o += S(`M${80 + i * 77},820 l0,-28 l40,0 l0,28 Z`, wall, 'stroke-width="3"');
  for (const x of [80, 1000, 540]) { const top = x === 540 ? 260 : 560; o += ln(`M${x},${top} L${x},${top - 120}`, 5); let d = `M${x},${top - 120}`; for (let i = 1; i <= 5; i++) d += ` L${x + i * 20},${top - 120 + Math.sin(t * 5 - i) * 6 + i * 3}`; o += S(d + ` L${x},${top - 60} Z`, flag, 'stroke-width="3"'); }
  if (mood === 'night') o += diyas(t, 1450);
  o += F(`M-40,1500 L1120,1500 L1120,1960 L-40,1960 Z`, mood === 'night' ? '#3a2a20' : '#d8b878') + ln(`M-40,1500 L1120,1500`, 5);
  return o;
}
/** Lanka: dark golden city by the sea, optional fire (Hanuman's tail) */
function lanka(t = 0, fire = 0) {
  let o = skyGrad('lnk', fire ? '#3a0f0a' : '#120a22', fire ? '#c8501a' : '#4a2a4a');
  o += `<circle cx="820" cy="300" r="90" fill="#ffe6b0" opacity="${fire ? 0.2 : 0.85}"/>`;
  o += F(`M0,1250 C200,1200 400,1230 540,1210 C700,1190 900,1220 1080,1200 L1080,1920 L0,1920 Z`, '#1a3a5a');
  for (let i = 0; i < 7; i++) { const x = 60 + i * 160, h = 420 + (i % 3) * 140; o += S(`M${x},1220 L${x},${1220 - h} L${x + 120},${1220 - h} L${x + 120},1220 Z`, '#c8962a') + dome(x + 60, 1220 - h, 70, '#e2b13c'); for (let k = 0; k < 3; k++) o += F(`M${x + 30},${1220 - h + 80 + k * 110} l60,0 l0,60 l-60,0 Z`, fire ? '#ffb347' : '#3a1a0a'); }
  if (fire) o += flames(t, 1220, fire);
  o += F(`M-40,1500 L1120,1500 L1120,1960 L-40,1960 Z`, '#2a1a10');
  return o;
}
/** Kurukshetra: dusty battlefield at dawn, chariots, flags, arrows in the sky */
function kurukshetra(t = 0, arrowsOn = 0) {
  let o = skyGrad('kks', '#f0a060', '#ffe0a0') + `<circle cx="540" cy="760" r="160" fill="#fff0c0" opacity="0.9"/>`;
  o += hills(1000, 70, '#c89a6a', 3) + F(`M0,1050 L1080,1030 L1080,1920 L0,1920 Z`, '#d8b080');
  for (let i = 0; i < 8; i++) { const x = ((i * 170 + t * 40) % 1400) - 160; o += `<ellipse cx="${x}" cy="${1150 + (i % 3) * 40}" rx="200" ry="60" fill="#f0d0a0" opacity="0.5"/>`; }
  o += chariot(230, 1300, 0.8, t, '#ffd35a', '#2f5a8a') + chariot(860, 1260, 0.65, t + 1, '#8a1f2a', '#6a1f2a', -1);
  for (let i = 0; i < 6; i++) o += banner(60 + i * 200, 1050, 0.7, t + i, i % 2 ? '#ffd35a' : '#c8202f');
  if (arrowsOn) o += arrows(t, arrowsOn);
  return o;
}
/** a war chariot with horses (dir 1 faces right) */
function chariot(x, y, k, t, flag = '#ffd35a', body = '#2f5a8a', dir = 1) {
  const gallop = Math.sin(t * 10) * 8;
  let o = `<g transform="translate(${x},${y}) scale(${k * dir},${k})">`;
  for (let h = 0; h < 2; h++) { const hx = 170 + h * 50, hy = -60 - h * 10; o += S(`M${hx - 70},${hy + 40} C${hx - 60},${hy - 20} ${hx + 40},${hy - 30} ${hx + 70},${hy - 70 + gallop * 0.3} L${hx + 100},${hy - 60} C${hx + 80},${hy - 20} ${hx + 70},${hy + 20} ${hx + 50},${hy + 40} Z`, h ? '#f4f1ea' : '#e8e2d4'); o += ln(`M${hx - 50},${hy + 40} L${hx - 70 - gallop},${hy + 110}`, 9) + ln(`M${hx + 40},${hy + 40} L${hx + 60 + gallop},${hy + 110}`, 9); }
  o += ln(`M40,-40 L170,-40`, 6, '#7a4a2a');
  o += S(`M-120,-120 L60,-120 L70,10 L-110,10 Z`, body) + S(`M-130,-130 L70,-130 L70,-110 L-130,-110 Z`, GOLD);
  o += circ(-30, 30, 70, 'none', OL, 12) + circ(-30, 30, 70, 'none', GOLD_D, 6); for (let i = 0; i < 8; i++) o += ln(`M-30,30 L${-30 + Math.cos(i * 0.785 + t * 6) * 66},${30 + Math.sin(i * 0.785 + t * 6) * 66}`, 4);
  o += ln(`M-100,-130 L-100,-420`, 6, '#5a3e2a'); let d = 'M-100,-420'; for (let i = 1; i <= 5; i++) d += ` L${-100 + i * 26},${-420 + Math.sin(t * 6 - i) * 8 + i * 4}`; o += S(d + ' L-100,-340 Z', flag, 'stroke-width="3"');
  return o + '</g>';
}
/** Mount Kailash: snowy peaks under a night sky, crescent moon, snowfall */
function kailash(t = 0) {
  let o = skyGrad('kls', '#0e1a40', '#5a6ab0');
  for (let i = 0; i < 50; i++) o += circ((i * 151) % 1080, (i * 67) % 900, 1.5 + (i % 3), '#fff', 'none', 0);
  o += S(`M760,250 C860,250 900,330 880,390 C860,330 820,300 760,300 C790,290 790,260 760,250 Z`, '#fff6d0');
  o += F(`M-60,1200 L260,640 L420,900 L540,520 L700,860 L840,700 L1140,1200 Z`, '#c8d4ee') + F(`M540,520 L470,680 L520,650 L560,720 L610,640 Z`, '#ffffff') + F(`M260,640 L210,760 L250,730 L300,780 Z`, '#ffffff');
  o += ln(`M-60,1200 L260,640 L420,900 L540,520 L700,860 L840,700 L1140,1200`, 5);
  o += hills(1350, 120, '#8a9ac8', 5) + F(`M-40,1550 L1120,1550 L1120,1960 L-40,1960 Z`, '#e8eef8') + ln(`M-40,1550 L1120,1550`, 5);
  o += snow(t);
  return o;
}
/** Haldighati: yellow-ochre Aravalli hills, Rajput fort (Chittor) on the ridge, dust */
function haldighati(t = 0, mood = 'day') {
  let o = skyGrad('hgh', mood === 'dusk' ? '#c8603a' : '#f0b060', mood === 'dusk' ? '#ffcf8a' : '#fff0c0');
  o += hills(820, 200, '#d0a060', 1) + hills(980, 170, '#c08a40', 4);
  o += S(`M560,700 L560,600 L980,600 L980,700 Z`, '#b89a7a') + dome(640, 600, 40, '#d8b88a') + dome(900, 600, 40, '#d8b88a');
  for (let i = 0; i < 10; i++) o += S(`M${566 + i * 42},600 l0,-22 l24,0 l0,22 Z`, '#b89a7a', 'stroke-width="3"');
  o += ln(`M770,600 L770,470`, 5); let d = 'M770,470'; for (let i = 1; i <= 5; i++) d += ` L${770 + i * 20},${470 + Math.sin(t * 5 - i) * 6 + i * 3}`; o += S(d + ' L770,530 Z', '#ff8a1e', 'stroke-width="3"');
  o += hills(1150, 120, '#e0b060', 7) + F(`M-40,1300 L1120,1260 L1120,1960 L-40,1960 Z`, '#e8c070');
  for (let i = 0; i < 7; i++) { const x = ((i * 180 + t * 50) % 1400) - 160; o += `<ellipse cx="${x}" cy="${1320 + (i % 3) * 50}" rx="220" ry="70" fill="#f6dca0" opacity="0.5"/>`; }
  return o;
}
/** the ocean with Ram Setu stones floating ("श्री राम" stones). build 0..1 = how much of the bridge is laid */
function ocean(t = 0, build = 0) {
  let o = skyGrad('ocn', '#7fc0e8', '#fff0c8') + cloud(220, 320, 1) + cloud(840, 420, 0.8);
  o += F(`M0,1000 L1080,1000 L1080,1920 L0,1920 Z`, '#2a7ab0');
  for (let i = 0; i < 14; i++) { const y = 1030 + i * 70, ph = t * 2 + i; let d = `M0,${y}`; for (let x = 0; x <= 1080; x += 60) d += ` Q${x + 30},${y + Math.sin(ph + x * 0.02) * 10 - 8} ${x + 60},${y}`; o += ln(d, 4, '#8fd0f0', 'opacity="0.6"'); }
  const n = Math.round(16 * build);
  for (let i = 0; i < n; i++) { const p = i / 15, x = 100 + p * 880, y = 1820 - p * 760 + Math.sin(t * 2 + i) * 6, s = 1.3 - p * 0.8; o += `<g transform="translate(${x},${y}) scale(${s})">${S('M-60,0 C-60,-40 60,-40 60,0 C60,30 -60,30 -60,0 Z', '#b8a890')}<text x="0" y="8" text-anchor="middle" font-family="${DEVA}" font-weight="700" font-size="30" fill="#8a1a14">राम</text></g>`; }
  o += F(`M820,1000 C880,960 1000,960 1080,980 L1080,1010 L820,1010 Z`, '#3a6a3a');
  return o;
}
/** heavenly sky: golden clouds and rays (gods appear here) */
function devlok(t = 0) {
  let o = skyGrad('dvl', '#ffcf6a', '#fff4d6');
  for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + (i - 7.5) * 0.2 + Math.sin(t * 0.4) * 0.03; o += F(`M540,760 L${540 + Math.cos(a - 0.05) * 1700},${760 + Math.sin(a - 0.05) * 1700} L${540 + Math.cos(a + 0.05) * 1700},${760 + Math.sin(a + 0.05) * 1700} Z`, '#fff8d8', 'opacity="0.5"'); }
  for (let i = 0; i < 9; i++) o += cloud((i * 190 + Math.sin(t * 0.3 + i) * 20) % 1240 - 80, 1300 + (i % 3) * 140, 1.6 + (i % 2) * 0.5, i % 2 ? '#fff6e6' : '#ffe9c0');
  return o;
}
/** night forest (exile, ambush, escape) */
function nightForest(t = 0) {
  let o = skyGrad('nfr', '#0a1028', '#1e2a50') + `<circle cx="780" cy="360" r="80" fill="#f4f0d8"/>`;
  for (let i = 0; i < 30; i++) o += circ((i * 173) % 1080, (i * 61) % 700, 1.5 + (i % 2), '#fff', 'none', 0);
  o += hills(1000, 150, '#1a2a3a', 2);
  for (let i = 0; i < 9; i++) { const x = i * 140 - 40; o += S(`M${x - 14},1950 L${x - 10},${900 + (i % 3) * 60} L${x + 10},${900 + (i % 3) * 60} L${x + 14},1950 Z`, '#1a1410') + `<ellipse cx="${x}" cy="${880 + (i % 3) * 60}" rx="140" ry="160" fill="${i % 2 ? '#1a3a2a' : '#22442f'}" stroke="${OL}" stroke-width="4"/>`; }
  o += F(`M-40,1600 L1120,1600 L1120,1960 L-40,1960 Z`, '#14261c');
  for (let i = 0; i < 12; i++) { const ph = (t * 0.3 + i * 0.37) % 1; o += circ((i * 97) % 1080 + Math.sin(t * 2 + i) * 30, 1500 - ph * 700, 5, '#e8ff8a', 'none', 0) + `<circle cx="${(i * 97) % 1080 + Math.sin(t * 2 + i) * 30}" cy="${1500 - ph * 700}" r="16" fill="#e8ff8a" opacity="0.25"/>`; }
  return o;
}
/** temple at dawn with bells and a flag (festivals, devotion) */
function temple(t = 0) {
  let o = skyGrad('tmp', '#ffb070', '#fff0c8') + `<circle cx="540" cy="900" r="220" fill="#fff6d0" opacity="0.8"/>`;
  o += hills(1180, 80, '#c89a6a', 4);
  o += S(`M380,1300 L380,900 L700,900 L700,1300 Z`, '#e8c890') + S(`M400,900 L540,420 L680,900 Z`, '#e0a860') + ln(`M540,420 L540,300`, 6);
  for (let i = 0; i < 6; i++) o += ln(`M${420 + i * 4},${860 - i * 70} L${660 - i * 4},${860 - i * 70}`, 5, '#b8783a');
  let d = 'M540,300'; for (let i = 1; i <= 5; i++) d += ` L${540 + i * 22},${300 + Math.sin(t * 5 - i) * 6 + i * 3}`; o += S(d + ' L540,360 Z', '#ff8a1e', 'stroke-width="3"');
  o += S(`M480,1300 L480,1080 C480,1020 600,1020 600,1080 L600,1300 Z`, '#5a2a1a');
  for (const x of [300, 780]) o += ln(`M${x},940 L${x},1010`, 3) + S(`M${x - 22},1010 C${x - 22},${980} ${x + 22},${980} ${x + 22},1010 L${x + 26},1050 L${x - 26},1050 Z`, GOLD, `transform="rotate(${Math.sin(t * 3 + x) * 10} ${x} 940)"`);
  o += F(`M-40,1300 L1120,1300 L1120,1960 L-40,1960 Z`, '#d8b070') + diyas(t, 1340);
  return o;
}

// ---------- overlays ----------
function flames(t, base, k = 1) {
  let o = '';
  for (let i = 0; i < 14; i++) { const x = i * 80 + 20, h = (160 + (i % 4) * 80) * k * (0.85 + 0.15 * Math.sin(t * 9 + i * 1.7)); o += S(`M${x - 50},${base} C${x - 60},${base - h * 0.5} ${x - 10},${base - h * 0.7} ${x},${base - h} C${x + 10},${base - h * 0.7} ${x + 60},${base - h * 0.5} ${x + 50},${base} Z`, '#ff7a1a', 'stroke-width="3"') + F(`M${x - 25},${base} C${x - 30},${base - h * 0.35} ${x},${base - h * 0.5} ${x},${base - h * 0.6} C${x},${base - h * 0.5} ${x + 30},${base - h * 0.35} ${x + 25},${base} Z`, '#ffd35a'); }
  for (let i = 0; i < 20; i++) { const ph = (t * 0.6 + i * 0.13) % 1; o += circ((i * 113) % 1080, base - ph * 900, 4, '#ffb347', 'none', 0); }
  return o;
}
function diyas(t, y) { let o = ''; for (let i = 0; i < 9; i++) { const x = 70 + i * 118, f = 1 + 0.15 * Math.sin(t * 9 + i); o += S(`M${x - 34},${y} C${x - 30},${y + 26} ${x + 30},${y + 26} ${x + 34},${y} Z`, '#c8602a') + `<ellipse cx="${x}" cy="${y - 22 * f}" rx="${10 * f}" ry="${22 * f}" fill="#ffcf4a"/><circle cx="${x}" cy="${y - 20}" r="40" fill="#ffd35a" opacity="0.25"/>`; } return o; }
function snow(t) { let o = ''; for (let i = 0; i < 60; i++) { const ph = (t * (0.05 + (i % 5) * 0.012) + i * 0.071) % 1; o += circ((i * 97) % 1080 + Math.sin(t + i) * 25, ph * 1950 - 20, 3 + (i % 3) * 2, '#fff', 'none', 0); } return o; }
function petals(t) { let o = ''; for (let i = 0; i < 28; i++) { const ph = (t * (0.12 + (i % 4) * 0.03) + i * 0.061) % 1; const x = (i * 131) % 1080 + Math.sin(t * 2 + i) * 50, y = ph * 2000 - 40; o += `<g transform="translate(${x},${y}) rotate(${t * 150 + i * 30})"><path d="M0,-14 C12,-6 12,6 0,14 C-12,6 -12,-6 0,-14 Z" fill="${i % 3 ? '#ff9f1c' : '#ff4d6d'}" stroke="${OL}" stroke-width="1.5"/></g>`; } return o; }
function arrows(t, k = 1) { let o = ''; for (let i = 0; i < Math.round(14 * k); i++) { const ph = (t * 0.9 + i * 0.137) % 1, x = -200 + ph * 1500, y = 300 + (i * 97) % 700 + ph * 220; o += `<g transform="translate(${x},${y}) rotate(14)">${ln('M-70,0 L70,0', 4, '#3a2a1a')}${S('M70,-9 L92,0 L70,9 Z', '#c9ced6', 'stroke-width="2"')}${S('M-70,0 L-86,-10 L-80,0 L-86,10 Z', '#c8202f', 'stroke-width="2"')}</g>`; } return o; }
function overlay(kind, t) { if (kind === 'rain') return rainOverlay(t); return kind === 'leaves' ? leaves(t) : kind === 'dust' ? dust(t) : kind === 'petals' ? petals(t) : kind === 'snow' ? snow(t) : kind === 'arrows' ? arrows(t) : kind === 'fire' ? flames(t, 1950, 1.4) : kind === 'diyas' ? diyas(t, 1500) : ''; }

/** set by name (used by scenes). Unknown names fall back to the forest. */
function setByName(name, t, o = {}) {
  switch (name) {
    case 'forest': return forest(t); case 'shamiana': return shamiana(t); case 'darbar': return darbar(t);
    case 'army': return army(t, o.dense || 0, o.dark || 0, o.armyColor, o.flagColor); case 'fortDusk': return fortWide(t, o.fire ?? -1, 'dusk');
    case 'fortDawn': return fortWide(t, o.fire ?? -1, 'dawn'); case 'fortNight': return fortWide(t, o.fire ?? -1, 'night'); case 'fort': return fortWide(t, o.fire ?? -1, o.mood || 'dusk');
    case 'palace': return palace(t, o.mood || 'day', o.flagColor); case 'palaceNight': return palace(t, 'night', o.flagColor);
    case 'lanka': return lanka(t, 0); case 'lankaFire': return lanka(t, 1); case 'kurukshetra': return kurukshetra(t, o.arrows || 0);
    case 'kailash': return kailash(t); case 'haldighati': return haldighati(t, o.mood); case 'ocean': return ocean(t, o.build ?? 1); case 'oceanOpen': return ocean(t, 0);
    case 'raigad': return raigadSet(t, o.mood || 'dawn'); case 'raigadDawn': return raigadSet(t, 'dawn'); case 'raigadDusk': return raigadSet(t, 'dusk'); case 'raigadNight': return raigadSet(t, 'night');
    case 'mahaDarwaja': return mahaDarwajaSet(t, o.mood || 'dusk', 0); case 'mahaDarwajaNight': return mahaDarwajaSet(t, 'night', 1);
    case 'raigadWall': return raigadWallSet(t, o.mood || 'dusk'); case 'raigadWallNight': return raigadWallSet(t, 'night'); case 'raigadWallDawn': return raigadWallSet(t, 'dawn');
    case 'village': return villageSet(t, o.mood || 'dawn'); case 'villageDusk': return villageSet(t, 'dusk'); case 'villageNight': return villageSet(t, 'night');
    case 'cliff': return cliffSet(t, 'night'); case 'cliffDawn': return cliffSet(t, 'dawn'); case 'cliffTop': return cliffTopSet(t, o.mood || 'night');
    case 'devlok': return devlok(t); case 'nightForest': return nightForest(t); case 'temple': return temple(t);
    case 'mughalCourt': return mughalCourtSet(t);
    case 'tapasya': return tapasyaSet(t, o.mood || 'night'); case 'chamkaur': return chamkaurSet(t, o.mood || 'dusk'); case 'chamkaurNight': return chamkaurSet(t, 'night');
    case 'gajendraLake': return gajendraLakeSet(t, !!o.free); case 'gajendraFree': return gajendraLakeSet(t, true);
    case 'punjab': return punjabSet(t, o.mood || 'day'); case 'punjabNight': return punjabSet(t, 'night'); case 'lohri': return lohriSet(t);
    case 'purandar': return purandarSet(t, o.mood || 'dusk'); case 'purandarNight': return purandarSet(t, 'night');
    case 'kumbhSleep': return kumbhSleepSet(t, 0); case 'kumbhAwake': return kumbhSleepSet(t, 1); case 'peepal': return peepalSet(t, o.mood || 'day');
    case 'river': return riverSet(t, o.mood || 'day', !!o.basket); case 'riverDusk': return riverSet(t, 'dusk', !!o.basket); case 'riverBasket': return riverSet(t, 'dusk', true); case 'riverNight': return riverSet(t, 'night', !!o.basket);
    case 'sun': return sunSet(t);
    case 'camp3d': return plateSet('camp', t, o); case 'banyan3d': return plateSet('banyan', t, o); case 'fort3d': return plateSet('fort', t, o); case 'burning3d': return plateSet('burning', t, o);
    case 'sky': return skySet(t, o.mood || 'day'); case 'skyDusk': return skySet(t, 'dusk'); case 'skyNight': return skySet(t, 'night');
    case 'manthan': return manthanSet(t, false); case 'manthanPoison': return manthanSet(t, true);
    case 'vishalgad': return vishalgadSet(t, o.mood || 'dusk'); case 'vishalgadNight': return vishalgadSet(t, 'night'); case 'panhala': return panhalaSet(t, o.mood || 'dusk'); case 'panhalaNight': return panhalaSet(t, 'night');
    case 'surat': return suratSet(t, o.mood || 'day'); case 'suratNight': return suratSet(t, 'night');
    case 'thandaBurj': return thandaBurjSet(t); case 'gurdwara': return gurdwaraSet(t, o.mood || 'dawn'); case 'tailPath': return tailPathSet(t, o.mood || 'day');
    default: {
      const m = String(name).match(/^(sinhagad|pratapgad|shivneri|torna|chittor|ghatRain|ghat|panchavati|ayodhya)(Dawn|Dusk|Night|Day)?$/);
      if (m) { const mood = m[2] ? m[2].toLowerCase() : (o.mood || (m[1] === 'chittor' || m[1].startsWith('ghat') || m[1] === 'panchavati' || m[1] === 'ayodhya' ? 'day' : 'dawn'));
        const F2 = { sinhagad: sinhagadSet, pratapgad: pratapgadSet, shivneri: shivneriSet, torna: tornaSet, chittor: chittorSet, panchavati: panchavatiSet, ayodhya: ayodhyaSet };
        if (m[1] === 'ghat' || m[1] === 'ghatRain') return ghatSet(t, mood, m[1] === 'ghatRain' || !!o.rain);
        return F2[m[1]](t, mood); }
      if (typeof CUSTOM_SETS !== 'undefined' && CUSTOM_SETS[name]) { try { return CUSTOM_SETS[name](t, o.mood || 'day'); } catch (e) { console.error('custom set ' + name, e); } }
      return forest(t);
    }
  }
}
const SET_NAMES = ['forest', 'shamiana', 'darbar', 'army', 'fortDusk', 'fortDawn', 'fortNight', 'palace', 'palaceNight', 'lanka', 'lankaFire', 'kurukshetra', 'kailash', 'haldighati', 'ocean', 'devlok', 'nightForest', 'temple', 'cliff', 'cliffDawn', 'cliffTop', 'raigad', 'raigadDawn', 'raigadDusk', 'raigadNight', 'mahaDarwaja', 'mahaDarwajaNight', 'village', 'villageDusk', 'villageNight', 'raigadWall', 'raigadWallNight', 'raigadWallDawn', 'mughalCourt', 'tapasya', 'chamkaur', 'chamkaurNight', 'thandaBurj', 'gurdwara', 'tailPath', 'surat', 'suratNight', 'sky', 'skyDusk', 'skyNight', 'oceanOpen', 'sun', 'camp3d', 'banyan3d', 'fort3d', 'burning3d', 'river', 'riverDusk', 'riverBasket', 'riverNight', 'gajendraLake', 'gajendraFree', 'punjab', 'punjabNight', 'lohri', 'purandar', 'purandarNight', 'kumbhSleep', 'kumbhAwake', 'peepal', 'manthan', 'manthanPoison', 'vishalgad', 'vishalgadNight', 'panhala', 'panhalaNight', 'sinhagad', 'sinhagadDawn', 'sinhagadDusk', 'sinhagadNight', 'sinhagadDay', 'pratapgad', 'pratapgadDawn', 'pratapgadDusk', 'pratapgadNight', 'pratapgadDay', 'shivneri', 'shivneriDawn', 'shivneriDusk', 'shivneriNight', 'shivneriDay', 'torna', 'tornaDawn', 'tornaDusk', 'tornaNight', 'tornaDay', 'chittor', 'chittorDawn', 'chittorDusk', 'chittorNight', 'chittorDay', 'ghat', 'ghatDawn', 'ghatDusk', 'ghatNight', 'ghatDay', 'ghatRain', 'ghatRainDawn', 'ghatRainDusk', 'ghatRainNight', 'ghatRainDay', 'panchavati', 'panchavatiDawn', 'panchavatiDusk', 'panchavatiNight', 'panchavatiDay', 'ayodhya', 'ayodhyaDawn', 'ayodhyaDusk', 'ayodhyaNight', 'ayodhyaDay'];

// ---------- STORY MAP (parchment India, places by name, animated route) ----------
const PLACES = {
  ayodhya: [610, 640, 'अयोध्या'], lanka: [640, 1560, 'लंका'], rameshwaram: [610, 1430, 'रामेश्वरम'], chitrakoot: [600, 760, 'चित्रकूट'], panchavati: [440, 1000, 'पंचवटी'], kishkindha: [500, 1210, 'किष्किंधा'],
  mithila: [720, 620, 'मिथिला'], kurukshetra: [480, 520, 'कुरुक्षेत्र'], hastinapur: [520, 540, 'हस्तिनापुर'], mathura: [500, 600, 'मथुरा'], dwarka: [210, 820, 'द्वारका'], indraprastha: [490, 560, 'इंद्रप्रस्थ'],
  delhi: [490, 560, 'दिल्ली'], agra: [520, 610, 'आगरा'], chittor: [370, 720, 'चित्तौड़'], udaipur: [340, 760, 'उदयपुर'], haldighati: [330, 740, 'हल्दीघाटी'], kumbhalgarh: [320, 730, 'कुंभलगढ़'],
  raigad: [330, 1030, 'रायगढ़'], pratapgad: [340, 1060, 'प्रतापगढ़'], pune: [370, 1020, 'पुणे'], sinhagad: [360, 1035, 'सिंहगढ़'], bijapur: [460, 1120, 'बीजापुर'], shivneri: [360, 990, 'शिवनेरी'], panhala: [380, 1110, 'पन्हाला'],
  surat: [290, 900, 'सूरत'], kashi: [700, 650, 'काशी'], kailash: [600, 330, 'कैलाश'], ujjain: [420, 780, 'उज्जैन'], prayag: [660, 660, 'प्रयागराज'],
  sindkhed: [470, 940, 'सिंदखेड राजा'], tarain: [470, 500, 'तराइन'], lahore: [400, 330, 'लाहौर'], ghazni: [250, 260, 'ग़ज़नी'], purandar: [380, 1030, 'पुरंदर'], khatu: [420, 620, 'खाटू'],
};
const INDIA = 'M470,260 L560,250 L620,300 L600,380 L700,430 L820,520 L930,520 L960,580 L880,640 L800,700 L760,780 L700,880 L640,980 L600,1100 L580,1220 L560,1330 L520,1400 L480,1360 L440,1240 L400,1120 L360,1000 L300,900 L230,860 L170,820 L200,760 L280,740 L320,680 L360,600 L420,520 L440,420 Z';
function storyMap(t, u, from, to, extra = [], via = null) {
  let o = `<rect width="1080" height="1920" fill="#2a1d14"/><rect x="40" y="200" width="1000" height="1480" rx="20" fill="#ecd9a8" stroke="${OL}" stroke-width="6"/>`;
  o += F(`M40,200 L1040,200 L1040,1680 L40,1680 Z`, '#7fb0c8', 'opacity="0.35"');
  o += S(INDIA, '#e2c68a', 'stroke-width="6"') + S('M620,1500 C660,1480 690,1520 680,1580 C670,1630 620,1640 605,1590 C595,1550 600,1515 620,1500 Z', '#e2c68a', 'stroke-width="5"');
  for (let i = 0; i < 9; i++) o += ln(`M${560 + i * 40},${330 + Math.sin(i) * 10} l15,-25 l15,25`, 4, '#8a6a3a');
  o += ln('M520,420 C560,520 640,600 700,660 C780,720 860,720 900,700', 5, '#4a8ab0', 'opacity="0.7"') + ln('M380,1000 C450,1060 520,1100 600,1120', 4, '#4a8ab0', 'opacity="0.7"');
  o += `<text x="540" y="290" text-anchor="middle" font-family="${DEVA}" font-weight="700" font-size="44" fill="#6a4a2a" opacity="0.6">भारतवर्ष</text>`;
  const pts = [from, via, to].filter(Boolean).map((n) => PLACES[n]).filter(Boolean);
  for (const n of extra) if (PLACES[n]) { const [x, y, nm] = PLACES[n]; o += circ(x, y, 9, OL, 'none', 0) + `<text x="${x + 16}" y="${y + 10}" font-family="${DEVA}" font-weight="700" font-size="34" fill="#4a3424">${nm}</text>`; }
  if (pts.length >= 2) {
    let d = `M${pts[0][0]},${pts[0][1]}`; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; d += ` Q${(a[0] + b[0]) / 2 + 80},${(a[1] + b[1]) / 2} ${b[0]},${b[1]}`; }
    const len = 2400, k = ease(u);
    o += `<path d="${d}" fill="none" stroke="#a82c28" stroke-width="12" stroke-linecap="round" stroke-dasharray="${len * k} ${len}" />`;
  }
  pts.forEach(([x, y, nm], i) => { const show = i === 0 || u > (i / (pts.length - 1)) * 0.9; if (!show) return; const pulse = 1 + 0.25 * Math.sin(t * 6); o += `<circle cx="${x}" cy="${y}" r="${30 * pulse}" fill="#a82c28" opacity="0.25"/>` + circ(x, y, 16, '#a82c28', OL, 4) + `<text x="${x + (x > 700 ? -24 : 24)}" y="${y - 22}" text-anchor="${x > 700 ? 'end' : 'start'}" font-family="${DEVA}" font-weight="700" font-size="52" fill="#2a1a10" stroke="#ecd9a8" stroke-width="10" paint-order="stroke">${nm}</text>`; });
  return o;
}
