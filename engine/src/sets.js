// SETS + PROPS: backgrounds (1080x1920) and close-up props, each a pure function of time.
// ================= FRAME 1: Shivaji Maharaj, Sahyadri forest at dawn =================
function forest(t = 0) {
  let o = `<defs>
    <linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb7d8"/><stop offset="0.45" stop-color="#f3d9a4"/><stop offset="0.7" stop-color="#f6b46a"/></linearGradient>
    <radialGradient id="sun1" cx="0.68" cy="0.33" r="0.45"><stop offset="0" stop-color="#fff4cf" stop-opacity="0.95"/><stop offset="1" stop-color="#fff4cf" stop-opacity="0"/></radialGradient>
    <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2c4" stop-opacity="0.45"/><stop offset="1" stop-color="#fff2c4" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="1080" height="1920" fill="url(#sky1)"/><rect width="1080" height="1920" fill="url(#sun1)"/>`;
  // distant ranges
  const range = (y, amp, col, seed) => { let d = `M0,${y}`; for (let x = 0; x <= 1080; x += 40) d += ` L${x},${y - amp * (0.5 + 0.5 * Math.sin(x * 0.012 + seed) * Math.sin(x * 0.005 + seed * 2))}`; return F(d + ' L1080,1920 L0,1920 Z', col); };
  o += range(760, 160, '#a9b6c4', 1) + range(860, 180, '#8a9fae', 3);
  // Pratapgad on a hill, left
  o += F(`M-20,980 C80,820 220,770 330,800 C420,830 470,900 520,980 Z`, '#6d8a83');
  o += F(`M120,800 L130,760 L170,760 L170,740 L200,740 L200,760 L250,760 L250,745 L280,745 L280,770 L300,790 L110,800 Z`, '#4f655f');
  o += F(`M190,740 L190,680`, 'none') + ln(`M192,742 L192,684`, 4, '#3a4a45') + F(`M194,684 L232,694 L194,708 Z`, '#ff8a1e');
  o += range(1010, 200, '#5f7f63', 5);
  // light rays
  for (let i = 0; i < 6; i++) o += F(`M${640 + i * 60 + Math.sin(t * 0.8 + i) * 25},560 L${300 + i * 150},1920 L${380 + i * 150},1920 Z`, 'url(#ray)', `opacity="${0.4 + 0.2 * Math.sin(t * 1.3 + i * 1.7)}"`);
  // trees: layered foliage blobs, dark at the edges
  const blob = (cx, cy, r, col, colS) => { const n = 11, pts = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, rr = r * (0.8 + 0.2 * Math.sin(i * 2.3 + cx)); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.8]); } const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let m0 = mid(pts[n - 1], pts[0]); let d = `M${m0[0].toFixed(0)},${m0[1].toFixed(0)} `; for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); d += `Q${pts[i][0].toFixed(0)},${pts[i][1].toFixed(0)} ${m[0].toFixed(0)},${m[1].toFixed(0)} `; } return `<path d="${d}Z" fill="${col}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>` + `<ellipse cx="${cx + r * 0.2}" cy="${cy + r * 0.25}" rx="${r * 0.7}" ry="${r * 0.45}" fill="${colS}" opacity="0.6"/>`; };
  o += S(`M70,1920 L95,900 L125,900 L150,1920 Z`, '#5a3e2a') + S(`M930,1920 L950,950 L985,950 L1010,1920 Z`, '#5a3e2a');
  [[60, 880, 170], [-20, 1100, 190], [160, 760, 140], [1000, 900, 180], [1090, 1150, 200], [880, 780, 130]].forEach(([x, y, r], i) => { o += blob(x, y, r, i % 2 ? '#3f7a3c' : '#4e8c45', '#2c5a2c'); });
  // ground ferns foreground
  for (let i = 0; i < 14; i++) { const x = i * 80 - 20, y = 1800 + (i % 3) * 30; o += S(`M${x},1920 C${x - 30},${y - 80} ${x + 10},${y - 150} ${x + 40},${y - 170} C${x + 30},${y - 120} ${x + 50},${y - 60} ${x + 70},1920 Z`, i % 2 ? '#2f6a33' : '#3d7d3a', 'stroke-width="3"'); }
  return o;
}

// ================= FRAME 2: Afzal Khan in the shamiana, arms open =================
function shamiana(t = 0) {
  let o = `<defs>
    <radialGradient id="lamp" cx="0.5" cy="0.28" r="0.6"><stop offset="0" stop-color="#ffe3a6" stop-opacity="0.8"/><stop offset="1" stop-color="#ffe3a6" stop-opacity="0"/></radialGradient>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a1f1c"/><stop offset="1" stop-color="#4a1110"/></linearGradient>
  </defs><rect width="1080" height="1920" fill="url(#wall)"/>`;
  // drapes with gold stripes
  for (let i = 0; i < 9; i++) { const x = i * 130 - 20; o += F(`M${x},0 C${x + 30},500 ${x - 20},1000 ${x + 10},1500 L${x + 120},1500 C${x + 90},1000 ${x + 140},500 ${x + 110},0 Z`, i % 2 ? '#8e2522' : '#7a1d1b'); o += ln(`M${x + 60},0 C${x + 80},500 ${x + 40},1000 ${x + 66},1500`, 8, '#d9a23a', 'opacity="0.55"'); }
  // scalloped valance
  o += F(`M0,0 L1080,0 L1080,170 L0,170 Z`, '#c9902e');
  for (let i = 0; i < 10; i++) o += S(`M${i * 110},170 C${i * 110 + 10},250 ${i * 110 + 100},250 ${i * 110 + 110},170 Z`, '#e2b13c', 'stroke-width="3"');
  o += F(`M0,40 L1080,40 L1080,70 L0,70 Z`, '#8a2520');
  // hanging lantern
  o += `<g transform="rotate(${Math.sin(t * 2.2) * 5} 540 250)">` + ln(`M540,250 L540,330`, 4) + S(`M500,330 L580,330 L570,420 L510,420 Z`, '#d9a23a') + F(`M515,345 L565,345 L558,410 L522,410 Z`, '#fff1b8') + '</g>';
  o += `<rect width="1080" height="1920" fill="url(#lamp)" opacity="${0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3)}"/>`;
  // carpet floor
  o += S(`M-40,1500 L1120,1500 L1120,1960 L-40,1960 Z`, '#8c2b2a');
  for (let i = 0; i < 5; i++) o += ln(`M-40,${1540 + i * 70} L1120,${1540 + i * 70}`, 6, i % 2 ? '#d9a23a' : '#5a1716', 'opacity="0.7"');
  // gaddi (cushion seat) behind, right
  o += S(`M780,1380 C780,1340 1100,1340 1100,1380 L1100,1520 L780,1520 Z`, '#2f6a4a') + S(`M800,1300 C800,1250 1000,1250 1000,1300 C1000,1360 800,1360 800,1300 Z`, '#d9a23a');
  return o;
}
function leaves(t) { let o = ''; for (let i = 0; i < 14; i++) { const ph = (t * (0.18 + (i % 5) * 0.03) + i * 0.137) % 1; const x = ((i * 271) % 1080) + Math.sin(t * 2 + i) * 60, y = -60 + ph * 2050, r = t * 120 + i * 40; o += `<g transform="translate(${x},${y}) rotate(${r})"><path d="M0,-16 C14,-8 14,8 0,16 C-14,8 -14,-8 0,-16 Z" fill="${i % 2 ? '#6aa04a' : '#d8a640'}" stroke="${OL}" stroke-width="2"/></g>`; } return o; }
function dust(t) { let o = ''; for (let i = 0; i < 30; i++) { const ph = (t * 0.05 + i * 0.033) % 1; o += `<circle cx="${(i * 137) % 1080 + Math.sin(t + i) * 20}" cy="${1500 - ph * 1300}" r="${2 + (i % 3)}" fill="#ffe7b0" opacity="${0.5 * Math.sin(ph * Math.PI)}"/>`; } return o; }

// ---------- reel sets ----------
const DEVA = "NotoDeva, 'Noto Sans Devanagari', sans-serif";
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** Bijapur darbar: teal walls, Deccan arches, gold pillars, carpet, hanging lamps */
function darbar(t = 0) {
  let o = `<defs><linearGradient id="dbw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16424a"/><stop offset="1" stop-color="#0c2a30"/></linearGradient>
  <radialGradient id="dbl" cx="0.5" cy="0.35" r="0.6"><stop offset="0" stop-color="#ffd98a" stop-opacity="0.45"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>
  <rect width="1080" height="1920" fill="url(#dbw)"/>`;
  for (let i = 0; i < 3; i++) {                     // three tall Deccan arches with lattice
    const x = 60 + i * 340, w = 280;
    o += S(`M${x},1500 L${x},700 C${x},520 ${x + w * 0.2},420 ${x + w / 2},360 C${x + w * 0.8},420 ${x + w},520 ${x + w},700 L${x + w},1500 Z`, '#0a1f24', 'stroke-width="6"');
    o += F(`M${x + 25},1500 L${x + 25},710 C${x + 25},560 ${x + w * 0.3},470 ${x + w / 2},420 C${x + w * 0.7},470 ${x + w - 25},560 ${x + w - 25},710 L${x + w - 25},1500 Z`, '#e9b45a', 'opacity="0.18"');
    for (let k = 0; k < 7; k++) o += ln(`M${x + 25 + k * 38},720 L${x + 25 + k * 38},1500`, 2, GOLD, 'opacity="0.35"');
    for (let k = 0; k < 10; k++) o += ln(`M${x + 25},${760 + k * 76} L${x + w - 25},${760 + k * 76}`, 2, GOLD, 'opacity="0.35"');
  }
  for (const x of [20, 380, 720, 1060]) o += S(`M${x - 22},1500 L${x - 22},300 L${x + 22},300 L${x + 22},1500 Z`, GOLD) + F(`M${x - 22},1500 L${x - 22},300 L${x - 6},300 L${x - 6},1500 Z`, '#b8862a');
  o += F(`M0,0 L1080,0 L1080,300 L0,300 Z`, '#0e3036') + S(`M0,280 L1080,280 L1080,320 L0,320 Z`, GOLD, 'stroke-width="3"');
  for (let i = 0; i < 4; i++) { const x = 190 + i * 230, sw = Math.sin(t * 1.8 + i) * 4; o += `<g transform="rotate(${sw} ${x} 320)">` + ln(`M${x},320 L${x},420`, 3, '#8a6a2a') + S(`M${x - 26},420 L${x + 26},420 L${x + 18},480 L${x - 18},480 Z`, GOLD) + F(`M${x - 14},432 L${x + 14},432 L${x + 10},470 L${x - 10},470 Z`, '#fff1b8') + '</g>'; }
  o += `<rect width="1080" height="1920" fill="url(#dbl)"/>`;
  o += S(`M-40,1500 L1120,1500 L1120,1960 L-40,1960 Z`, '#5a1c2a');
  for (let i = 0; i < 5; i++) o += ln(`M-40,${1540 + i * 70} L1120,${1540 + i * 70}`, 6, i % 2 ? GOLD : '#3a0f1a', 'opacity="0.7"');
  return o;
}

/** army on the march across Deccan hills. dense = 0..1 forest closing in; dark = 0..1 dusk */
function army(t = 0, dense = 0, dark = 0, col = '#2f5a3c', flag = '#2f6a4a') {
  let o = `<defs><linearGradient id="arS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dark ? '#4a3d6a' : '#9cc4dc'}"/><stop offset="1" stop-color="${dark ? '#e0845a' : '#f2d7a2'}"/></linearGradient></defs>
  <rect width="1080" height="1920" fill="url(#arS)"/>`;
  const range = (y, amp, col, seed) => { let d = `M0,${y}`; for (let x = 0; x <= 1080; x += 40) d += ` L${x},${y - amp * (0.5 + 0.5 * Math.sin(x * 0.011 + seed) * Math.sin(x * 0.004 + seed * 2))}`; return F(d + ' L1080,1920 L0,1920 Z', col); };
  o += range(780, 170, dark ? '#5e5878' : '#a9b6c4', 2) + range(900, 160, dark ? '#4a4a5e' : '#8fa39a', 4) + range(1040, 120, '#7a8a52', 6);
  o += F(`M0,1100 L1080,1060 L1080,1920 L0,1920 Z`, '#a08a56');
  // dust behind the army
  for (let i = 0; i < 9; i++) { const x = ((i * 160 + t * 60) % 1300) - 120; o += `<ellipse cx="${x}" cy="${1150 + (i % 3) * 30}" rx="${150 + (i % 4) * 30}" ry="${60}" fill="#d8c08a" opacity="0.45"/>`; }
  // rows of soldiers, back to front, marching right
  for (let row = 0; row < 5; row++) {
    const y = 1120 + row * 120, k = 0.55 + row * 0.18, sp = 60 + row * 18;
    for (let i = -2; i < 12; i++) {
      const x = ((i * 120 * k + t * sp + row * 40) % (1080 + 240 * k)) - 120 * k, bob = Math.abs(Math.sin(t * 7 + i + row)) * 6 * k;
      o += soldier(x, y - bob, k, col, row * 20 + i);
    }
    if (row === 1 || row === 3) for (let b = 0; b < 3; b++) { const x = ((b * 420 + t * sp + row * 90) % 1500) - 200; o += banner(x, y - 150 * k, k, t, flag); }
  }
  // forest closing in from the sides
  if (dense > 0) for (let i = 0; i < 12; i++) {
    const s = i % 2 ? 1 : -1, x = s > 0 ? 1080 - (i * 25) * dense - 60 * dense : (i * 25) * dense + 60 * dense - 20, y = 1950 - (i % 6) * 150;
    o += S(`M${x - 18},1960 L${x - 14},${y - 600} L${x + 14},${y - 600} L${x + 18},1960 Z`, '#3a2818');
    o += `<ellipse cx="${x}" cy="${y - 640}" rx="${170 * dense + 40}" ry="${150 * dense + 40}" fill="${i % 3 ? '#24502a' : '#2f6232'}" stroke="${OL}" stroke-width="4"/>`;
  }
  if (dark) o += `<rect width="1080" height="1920" fill="#1a1030" opacity="${0.25 * dark}"/>`;
  return o;
}
/** small soldier: helmet, body, spear. k = scale, dir = 1 walking right, -1 left (fleeing) */
function soldier(x, y, k, col, seed, dir = 1, run = 0) {
  const legA = Math.sin(seed * 1.3 + run) * 18;
  return `<g transform="translate(${x},${y}) scale(${k * dir},${k})">` +
    ln(`M-8,0 L${-14 + legA * 0.4},60`, 9) + ln(`M8,0 L${14 - legA * 0.4},60`, 9) +
    S(`M-26,-90 C-28,-40 -24,0 -18,6 L18,6 C24,0 28,-40 26,-90 Z`, col) +
    S(`M0,-120 m-22,0 a22,22 0 1,0 44,0 a22,22 0 1,0 -44,0`, '#c48551', 'stroke-width="3"') +
    S(`M-26,-128 C-24,-160 24,-160 26,-128 Z`, '#8a8f98', 'stroke-width="3"') +
    ln(`M30,-170 L30,40`, 5, '#5a3e2a') + S(`M24,-170 L30,-196 L36,-170 Z`, '#cfd3da', 'stroke-width="2"') + '</g>';
}
function banner(x, y, k, t, col) {
  let d = `M0,0`; for (let i = 0; i <= 6; i++) d += ` L${i * 16},${Math.sin(t * 5 - i * 0.8) * 6 * (i / 6)}`; d += ` L96,60 L0,60 Z`;
  return `<g transform="translate(${x},${y}) scale(${k})">` + ln(`M0,-20 L0,220`, 6, '#4a3424') + S(d, col, 'stroke-width="3"') + '</g>';
}

/** Pratapgad at dusk / dawn, close and big. fire = time of a cannon shot (or -1) */
function fortWide(t = 0, fire = -1, mood = 'dusk') {
  const sky = mood === 'dawn' ? ['#f6b46a', '#ffe2a8'] : mood === 'night' ? ['#0b1030', '#2a2a5a'] : ['#3a2d5a', '#e07a4a'];
  let o = `<defs><linearGradient id="fwS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#fwS)"/>`;
  if (mood === 'dawn') for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + (i - 5.5) * 0.16 + Math.sin(t * 0.5) * 0.02; o += F(`M540,980 L${540 + Math.cos(a - 0.04) * 1600},${980 + Math.sin(a - 0.04) * 1600} L${540 + Math.cos(a + 0.04) * 1600},${980 + Math.sin(a + 0.04) * 1600} Z`, '#fff1c4', 'opacity="0.22"'); }
  o += `<circle cx="540" cy="${mood === 'dawn' ? 1000 : 560}" r="${mood === 'dawn' ? 150 : 70}" fill="${mood === 'dawn' ? '#fff0c0' : '#ffe2b0'}" opacity="0.9"/>`;
  o += F(`M-60,1250 C120,900 330,760 540,740 C760,760 960,900 1140,1250 L1140,1920 L-60,1920 Z`, '#3f5a46');
  // fort walls + bastions
  o += S(`M170,860 L910,860 L910,700 L170,700 Z`, '#6b6460', 'stroke-width="5"');
  for (let i = 0; i < 16; i++) o += S(`M${178 + i * 46},700 l0,-30 l28,0 l0,30 Z`, '#6b6460', 'stroke-width="3"');
  for (const x of [170, 540, 910]) { o += S(`M${x - 80},880 L${x - 80},620 C${x - 80},590 ${x + 80},590 ${x + 80},620 L${x + 80},880 Z`, '#5a5450', 'stroke-width="5"'); for (let i = 0; i < 4; i++) o += S(`M${x - 74 + i * 40},620 l0,-28 l26,0 l0,28 Z`, '#5a5450', 'stroke-width="3"'); }
  o += S(`M490,860 L490,780 C490,740 590,740 590,780 L590,860 Z`, '#2a1d16');
  // saffron flag on the middle bastion
  o += ln(`M540,592 L540,380`, 7, '#3a2a1e');
  let fd = 'M544,388'; for (let i = 1; i <= 8; i++) fd += ` L${544 + i * 22},${388 + Math.sin(t * 5 - i * 0.7) * 10 * (i / 8) + i * 4}`; fd += ` L${544 + 8 * 22 - 30},${470 + Math.sin(t * 5 - 6) * 8} L544,500 Z`;
  o += S(fd, '#ff8a1e', 'stroke-width="4"');
  // torches
  for (const x of [300, 420, 660, 780]) o += circ(x, 760, 9 + Math.sin(t * 9 + x) * 2, '#ffc061', 'none', 0) + `<circle cx="${x}" cy="760" r="26" fill="#ffb347" opacity="0.25"/>`;
  // cannon shot from the left bastion: flash + rising smoke
  if (fire >= 0 && t >= fire) {
    const u = t - fire;
    o += `<circle cx="120" cy="720" r="${60 + u * 260}" fill="#fff3c0" opacity="${Math.max(0, 0.9 - u * 3)}"/>`;
    for (let i = 0; i < 7; i++) { const r = (50 + i * 18) * Math.min(1, u * 2.5), x = 120 - i * 30 - u * 40, y = 700 - i * 28 - u * 60; o += `<circle cx="${x}" cy="${y}" r="${r}" fill="#ddd6cc" stroke="${OL}" stroke-width="3" opacity="${Math.max(0, 0.95 - u * 0.35)}"/>`; }
  }
  // foreground trees
  for (let i = 0; i < 8; i++) { const x = i * 150 - 30, y = 1500 + (i % 2) * 80; o += `<ellipse cx="${x}" cy="${y}" rx="150" ry="120" fill="${i % 2 ? '#24502a' : '#2f6232'}" stroke="${OL}" stroke-width="4"/>`; }
  o += F(`M-40,1560 L1120,1560 L1120,1960 L-40,1960 Z`, '#1f3f24');
  return o;
}

/** Maratha mavle charging out of the forest, left to right; enemies fleeing right */
function charge(t = 0, flee = 0, kind = 'maratha', enemy = '#2f5a3c') {
  let o = `<defs><linearGradient id="chS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6b46a"/><stop offset="1" stop-color="#ffe2a8"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#chS)"/>`;
  o += F(`M0,980 C300,880 700,900 1080,960 L1080,1920 L0,1920 Z`, '#6a8a52') + F(`M0,1160 L1080,1120 L1080,1920 L0,1920 Z`, '#8a7a4a');
  for (let i = 0; i < 6; i++) o += `<ellipse cx="${i * 220 - 40}" cy="1000" rx="170" ry="190" fill="${i % 2 ? '#24502a' : '#2f6232'}" stroke="${OL}" stroke-width="4"/>`;
  for (let i = 0; i < 8; i++) { const x = ((i * 180 + t * 90) % 1400) - 200; o += `<ellipse cx="${x}" cy="${1250 + (i % 3) * 40}" rx="180" ry="60" fill="#e0c89a" opacity="0.5"/>`; }
  if (flee > 0) for (let i = 0; i < 7; i++) { const x = 600 + ((i * 140 + t * 260) % 900), y = 1180 + (i % 3) * 50; o += soldier(x, y, 0.55, enemy, i + 50, 1, t * 14 + i); }
  for (let row = 0; row < 3; row++) {
    const y = 1300 + row * 210, k = 0.8 + row * 0.25, sp = 300 + row * 90;
    for (let i = 0; i < 7; i++) {
      const x = ((i * 230 * k + t * sp + row * 70) % (1080 + 400 * k)) - 200 * k, bob = Math.abs(Math.sin(t * 12 + i * 2 + row)) * 14 * k;
      o += mavla(x, y - bob, k, t * 12 + i + row * 3, kind);
    }
  }
  return o;
}
/** a running Maratha soldier: red pagdi, cream tunic, sword raised */
const KINDS = { maratha: ['#efe2c4', '#e8641a', '#c8202f', '#c98a58'], rajput: ['#c8202f', '#ffb02a', '#ff8a1e', '#d09060'], pandava: ['#f4e8cc', '#2f5a8a', GOLD, '#d09060'],
  kaurava: ['#6a1f2a', '#3a1018', '#8a8f98', '#c58656'], vanara: ['#b0602a', '#7a3a1a', '#b0602a', '#d07a3a'], devta: ['#ffd35a', '#c8202f', GOLD, '#eab68a'], sikh: ['#2f3e8a', '#ff8a1e', '#1f2a6a', '#d09060'], mughal: ['#2f6a4a', '#d9a23a', '#f2ede0', '#c58656'] };
function mavla(x, y, k, ph, kind = 'maratha') {
  const a = Math.sin(ph) * 30, [tunic, belt, hat, skin] = KINDS[kind] || KINDS.maratha;
  if (kind === 'vanara') return `<g transform="translate(${x},${y}) scale(${k})">` + ln(`M-6,0 L${-24 + a * 0.7},62`, 10) + ln(`M6,0 L${24 - a * 0.7},62`, 10) + ln(`M-16,-10 C-70,-20 -80,-90 -50,-110`, 8, '#7a3a1a') +
    S(`M-26,-86 C-28,-40 -22,0 -16,6 L18,6 C24,0 28,-40 26,-86 Z`, tunic) + S(`M0,-112 m-23,0 a23,23 0 1,0 46,0 a23,23 0 1,0 -46,0`, '#b0602a', 'stroke-width="3"') + S(`M-14,-108 C-14,-96 14,-96 14,-108 C14,-118 -14,-118 -14,-108 Z`, '#f2c79a', 'stroke-width="2"') +
    ln(`M18,-80 L46,-130`, 9, '#b0602a') + ln(`M46,-130 L58,-190`, 12, '#5a3e2a') + `<circle cx="60" cy="-196" r="16" fill="${GOLD}" stroke="${OL}" stroke-width="3"/></g>`;
  return `<g transform="translate(${x},${y}) scale(${k})">` +
    ln(`M-6,0 L${-24 + a * 0.7},62`, 10) + ln(`M6,0 L${24 - a * 0.7},62`, 10) +
    S(`M-24,-86 C-26,-40 -22,0 -16,6 L18,6 C24,0 26,-40 24,-86 Z`, tunic) + F(`M-24,-30 L24,-30 L22,-18 L-22,-18 Z`, belt) +
    S(`M0,-112 m-21,0 a21,21 0 1,0 42,0 a21,21 0 1,0 -42,0`, skin, 'stroke-width="3"') +
    S(`M-24,-118 C-26,-150 26,-150 24,-118 Z`, hat, 'stroke-width="3"') +
    ln(`M18,-80 L46,-130`, 9, skin) + ln(`M46,-130 L70,-210`, 6, '#d8dde5') + ln(`M38,-128 L56,-136`, 6, GOLD) + '</g>';
}

// ---------- PROPS (close-ups) ----------
/** green sleeve diagonally across the frame, the katar sliding out of it (u 0..1) with a glint at the end */
function katarSleeve(t, u) {
  let o = F(`M0,0 L1080,0 L1080,1920 L0,1920 Z`, '#1a0f0c');
  o += `<radialGradient id="ksl" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stop-color="#ffcf8a" stop-opacity="0.35"/><stop offset="1" stop-color="#ffcf8a" stop-opacity="0"/></radialGradient><rect width="1080" height="1920" fill="url(#ksl)"/>`;
  o += `<g transform="translate(540,960) rotate(-30)">`;
  const out = 40 + u * 330;
  o += katar(out - 260, 0, 1.4);
  o += S(`M-900,-150 L-60,-130 C-30,-70 -30,70 -60,130 L-900,150 Z`, '#2f6a4a', 'stroke-width="6"');
  o += F(`M-900,40 L-60,60 C-36,90 -40,110 -60,130 L-900,150 Z`, '#1f4a33');
  o += S(`M-80,-138 L-40,-136 C-12,-70 -12,70 -40,136 L-80,138 C-52,70 -52,-70 -80,-138 Z`, GOLD, 'stroke-width="4"');
  if (u > 0.85) { const g = Math.min(1, (u - 0.85) / 0.15); o += star(out + 230, -10, 70 * g, '#fff'); }
  return o + '</g>';
}
/** katar (push dagger): H-grip + triangular blade pointing +x, at (x, y) */
function katar(x, y, k = 1) {
  return `<g transform="translate(${x},${y}) scale(${k})">` +
    S(`M-40,-70 L-20,-70 L-20,70 L-40,70 Z`, GOLD, 'stroke-width="3"') + S(`M60,-70 L80,-70 L80,70 L60,70 Z`, GOLD, 'stroke-width="3"') +
    S(`M-20,-22 L60,-22 L60,-10 L-20,-10 Z`, '#b8862a', 'stroke-width="3"') + S(`M-20,10 L60,10 L60,22 L-20,22 Z`, '#b8862a', 'stroke-width="3"') +
    S(`M80,-48 L340,0 L80,48 Z`, '#d8dde5', 'stroke-width="4"') + F(`M80,0 L340,0 L80,48 Z`, '#9aa1ac') + ln(`M90,0 L320,0`, 2, '#6a707a') + '</g>';
}
function star(x, y, r, col) { let d = ''; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, rr = i % 2 ? r * 0.18 : r; d += `${i ? 'L' : 'M'}${x + Math.cos(a) * rr},${y + Math.sin(a) * rr} `; } return F(d + 'Z', col) + `<circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="${col}" opacity="0.5"/>`; }

/** big date title "१६५९" in gold on a darkened background */
function dateCard(t, u, big = '१६५९', sub = '') {
  const sc = 0.8 + 0.2 * ease(u * 2), op = Math.min(1, u * 4);
  return `<rect width="1080" height="1920" fill="#0b0a12" opacity="0.55"/>` +
    `<g transform="translate(540,900) scale(${sc})" opacity="${op}">` +
    ln(`M-330,120 L-60,120`, 5, GOLD) + ln(`M60,120 L330,120`, 5, GOLD) + `<circle cx="0" cy="120" r="10" fill="${GOLD}"/>` +
    `<text x="0" y="60" text-anchor="middle" font-family="${DEVA}" font-weight="700" font-size="${big.length > 6 ? Math.max(110, 1300 / big.length) : 260}" fill="${GOLD}" stroke="${OL}" stroke-width="8" paint-order="stroke">${big}</text>` +
    `<text x="0" y="210" text-anchor="middle" font-family="${DEVA}" font-weight="700" font-size="64" fill="#f3ead6" stroke="${OL}" stroke-width="6" paint-order="stroke">${sub}</text></g>`;
}
/** a heavy iron chain swinging in the foreground */
function chains(t) {
  let o = ''; const sw = Math.sin(t * 2.4) * 0.12;
  for (const [cx, len, ph] of [[180, 10, 0], [900, 12, 1.3]]) {
    for (let i = 0; i < len; i++) { const a = sw * Math.sin(t * 2.4 + ph) * i * 0.4, x = cx + Math.sin(a) * i * 90, y = -40 + i * 92; o += `<ellipse cx="${x}" cy="${y}" rx="${i % 2 ? 18 : 34}" ry="${i % 2 ? 48 : 52}" fill="none" stroke="${OL}" stroke-width="22"/><ellipse cx="${x}" cy="${y}" rx="${i % 2 ? 18 : 34}" ry="${i % 2 ? 48 : 52}" fill="none" stroke="#7a7f88" stroke-width="14"/>`; }
  }
  return o;
}
/** parchment scroll unrolling (u 0..1) with Hindi text */
function scroll(t, u, line1, line2) {
  const h = 80 + 520 * ease(u), y0 = 960 - h / 2;
  let o = `<rect width="1080" height="1920" fill="#000" opacity="${0.35 * Math.min(1, u * 3)}"/>`;
  o += S(`M190,${y0} L890,${y0} L890,${y0 + h} L190,${y0 + h} Z`, '#f1dfb2', 'stroke-width="5"') + F(`M190,${y0} L890,${y0} L890,${y0 + 30} L190,${y0 + 30} Z`, '#d9c28c');
  for (const yy of [y0, y0 + h]) o += S(`M160,${yy - 26} L920,${yy - 26} L920,${yy + 26} L160,${yy + 26} Z`, '#8a5a2a', 'rx="20"') + circ(150, yy, 30, GOLD) + circ(930, yy, 30, GOLD);
  if (u > 0.6) { const op = Math.min(1, (u - 0.6) * 4); o += `<g opacity="${op}"><text x="540" y="${930}" text-anchor="middle" font-family="${DEVA}" font-weight="700" font-size="72" fill="#5a1a14">${line1}</text><text x="540" y="${1040}" text-anchor="middle" font-family="${DEVA}" font-weight="700" font-size="72" fill="#5a1a14">${line2}</text>` + `<circle cx="760" cy="${y0 + h - 90}" r="46" fill="#a82c28" stroke="${OL}" stroke-width="4"/></g>`; }
  return o;
}
/** chainmail tunic close-up (rings) rising into frame, u 0..1 */
function chainmail(t, u) {
  const y = 1900 - 1100 * ease(u);
  let o = `<rect width="1080" height="1920" fill="#241612"/><radialGradient id="cmL" cx="0.5" cy="0.4" r="0.6"><stop offset="0" stop-color="#ffd59a" stop-opacity="0.35"/><stop offset="1" stop-color="#ffd59a" stop-opacity="0"/></radialGradient><rect width="1080" height="1920" fill="url(#cmL)"/>`;
  o += `<g transform="translate(540,${y})">` + S(`M-150,0 L-380,80 L-400,260 L-250,250 L-250,900 L250,900 L250,250 L400,260 L380,80 L150,0 C80,70 -80,70 -150,0 Z`, '#7d838e', 'stroke-width="7"');
  for (let r = 0; r < 26; r++) for (let c = 0; c < 22; c++) { const x = -330 + c * 31 + (r % 2) * 15, yy = 40 + r * 33; const inside = (yy < 250 && Math.abs(x) < 360 - yy * 0.1) || (yy >= 250 && Math.abs(x) < 240); if (inside && yy < 880) o += `<ellipse cx="${x}" cy="${yy}" rx="14" ry="12" fill="none" stroke="${(r + c) % 5 ? '#4a4f58' : '#c9ced6'}" stroke-width="3.5"/>`; }
  o += '</g>';
  if (u > 0.9) o += star(700, y + 200, 80 * Math.min(1, (u - 0.9) * 10), '#fff');
  return o;
}
/** steel cap (jiretop) dropping in, u 0..1 */
function steelCap(t, u) {
  const y = 820 + (1 - ease(u)) * -700;
  let o = `<rect width="1080" height="1920" fill="#241612"/><radialGradient id="scL" cx="0.5" cy="0.45" r="0.55"><stop offset="0" stop-color="#ffd59a" stop-opacity="0.35"/><stop offset="1" stop-color="#ffd59a" stop-opacity="0"/></radialGradient><rect width="1080" height="1920" fill="url(#scL)"/>`;
  o += `<g transform="translate(540,${y})">` + S(`M-300,200 C-300,-160 300,-160 300,200 Z`, '#9aa1ac', 'stroke-width="7"') + F(`M-300,200 C-300,-160 -60,-170 -40,-150 C-200,-60 -230,80 -220,200 Z`, '#6a707a');
  for (let i = 0; i < 9; i++) o += ln(`M${-260 + i * 65},190 C${-160 + i * 40},20 ${-40 + i * 10},-110 0,-150`, 3, '#5a606a', 'opacity="0.6"');
  o += S(`M-330,190 L330,190 L330,240 L-330,240 Z`, GOLD, 'stroke-width="5"') + ln(`M0,-150 L0,-220`, 12) + circ(0, -235, 20, GOLD) + '</g>';
  if (u > 0.9) o += star(720, y - 40, 80 * Math.min(1, (u - 0.9) * 10), '#fff');
  return o;
}
/** a fist with bagh nakh claws between the fingers, u 0..1 (claws slide out), glint */
function baghNakh(t, u) {
  let o = `<rect width="1080" height="1920" fill="#1c100c"/><radialGradient id="bnL" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stop-color="#ffb070" stop-opacity="0.4"/><stop offset="1" stop-color="#ffb070" stop-opacity="0"/></radialGradient><rect width="1080" height="1920" fill="url(#bnL)"/>`;
  o += `<g transform="translate(540,1000) rotate(-8)">`;
  const out = ease(u);
  for (let i = 0; i < 4; i++) { const x = -165 + i * 110; o += S(`M${x - 18},-120 C${x - 14},${-120 - 160 * out} ${x + 30},${-150 - 220 * out} ${x + 70},${-170 - 240 * out} C${x + 26},${-120 - 160 * out} ${x + 20},-150 ${x + 18},-120 Z`, '#d8dde5', 'stroke-width="4"'); }
  o += S(`M-250,-120 C-260,-200 260,-200 250,-120 L260,180 C200,320 -200,320 -260,180 Z`, '#c48551', 'stroke-width="6"');
  for (let i = 0; i < 4; i++) { const x = -165 + i * 110; o += S(`M${x - 55},-150 C${x - 55},-200 ${x + 55},-200 ${x + 55},-150 L${x + 55},-40 C${x + 55},0 ${x - 55},0 ${x - 55},-40 Z`, '#d09a66', 'stroke-width="5"'); }
  o += S(`M-250,-60 C-330,-40 -330,120 -250,140 L-170,120 L-180,-20 Z`, '#d09a66', 'stroke-width="5"');
  o += S(`M-210,-130 L210,-130 L210,-104 L-210,-104 Z`, GOLD, 'stroke-width="4"');
  o += S(`M-200,240 L200,240 L240,600 L-240,600 Z`, '#efe2c4', 'stroke-width="6"') + S(`M-210,230 L210,230 L215,280 L-215,280 Z`, GOLD, 'stroke-width="4"');
  o += '</g>';
  if (u > 0.85) o += star(760, 610, 90 * Math.min(1, (u - 0.85) * 7), '#fff');
  return o;
}
/** three claw slashes across the frame, drawn in over u 0..1 */
function slashes(u) {
  let o = '';
  for (let i = 0; i < 3; i++) { const v = cl((u - i * 0.12) / 0.4); if (v <= 0) continue; const x0 = 180 + i * 210, y0 = 380 + i * 40, x1 = x0 + 520 * v, y1 = y0 + 900 * v; o += ln(`M${x0},${y0} L${x1},${y1}`, 54, '#fff', 'opacity="0.85"') + ln(`M${x0},${y0} L${x1},${y1}`, 30, '#c8202f'); }
  return o;
}
/** sparks bursting from (x, y), u = seconds since impact */
function sparks(x, y, u) {
  if (u < 0 || u > 0.8) return ''; let o = `<circle cx="${x}" cy="${y}" r="${40 + u * 300}" fill="#fff6d0" opacity="${Math.max(0, 0.85 - u * 2.5)}"/>`;
  for (let i = 0; i < 22; i++) { const a = rnd(i) * Math.PI * 2, r0 = u * 600 * (0.4 + rnd(i + 9)), r1 = r0 + 60; o += ln(`M${x + Math.cos(a) * r0},${y + Math.sin(a) * r0 + u * u * 300} L${x + Math.cos(a) * r1},${y + Math.sin(a) * r1 + u * u * 300}`, 7, i % 3 ? '#ffd35a' : '#fff', `opacity="${1 - u}"`); }
  return o;
}
/** a raised talwar (sword) at (x, y), angle deg */
function talwar(x, y, ang, k = 1) {
  return `<g transform="translate(${x},${y}) rotate(${ang}) scale(${k})">` + S(`M-8,0 C-10,-200 30,-420 90,-560 C50,-410 20,-200 12,0 Z`, '#d8dde5', 'stroke-width="4"') +
    S(`M-50,0 L50,0 L50,18 L-50,18 Z`, GOLD, 'stroke-width="3"') + S(`M-12,18 L12,18 L10,110 L-10,110 Z`, '#5a2e18', 'stroke-width="3"') + circ(0, 122, 16, GOLD) + '</g>';
}
/** a big waving saffron double pennant (bhagwa) behind a hero, top-left at (x, y) */
function bhagwa(x, y, t, k = 1) {
  let d = 'M0,0'; for (let i = 1; i <= 10; i++) d += ` L${i * 46},${Math.sin(t * 4 - i * 0.6) * 14 * (i / 10) + i * 12}`;
  d += ` L${360},${210 + Math.sin(t * 4 - 7) * 10} L${470},${300 + Math.sin(t * 4 - 9) * 12} L0,420 Z`;
  return `<g transform="translate(${x},${y}) scale(${k})">` + ln(`M-6,-20 L-6,1300`, 14, '#3a2a1e') + S(d, '#ff8a1e', 'stroke-width="5"') + F(d, '#ffb04a', 'opacity="0.25" transform="translate(0,20)"') + '</g>';
}

