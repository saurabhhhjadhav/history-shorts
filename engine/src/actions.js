// ACTIONS: full-body story moments (people doing things), in the same flat ink style as the characters.
// figure(p, x, y, k, pose): a full-body person drawn from a CAST entry (skin, cloth, turban/veil, female, beard, face).
//   (x, y) = feet, about 340 px tall at k = 1. pose = { kind: 'stand'|'walk'|'run'|'climb', ph: phase (radians), carry: 'pot'|null, back: true }
// Scenes built on it live in scenes.js: gate, climb, move, baby, tower, gift.

const ACT_FONT = "NotoDeva, 'Noto Sans Devanagari', sans-serif";
const txt = (x, y, size, s, fill = '#fff4dc', w = 10) =>
  `<text x="${x}" y="${y}" font-family="${ACT_FONT}" font-weight="700" font-size="${size}" text-anchor="middle" fill="${fill}" stroke="${OL}" stroke-width="${w}" paint-order="stroke">${s}</text>`;

/** a full-body person. Front view (walk / run / stand) or back view (climb). */
function figure(p, x, y, k = 1, pose = {}) {
  const kind = pose.kind || 'stand', ph = pose.ph || 0, back = pose.back ?? kind === 'climb';
  const skin = p.skin || '#e2a86f', skinS = p.skinShade || '#c48551', cloth = p.bare ? (p.skin || '#e2a86f') : (p.cloth || '#f4e8cc');
  const clothS = p.clothShade || '#dccaa4', hair = p.hair || '#1c120c', trim = p.trim || GOLD;
  const fem = !!p.female, monkey = p.face === 'monkey';
  const sw = kind === 'run' ? 34 : kind === 'walk' ? 20 : 0;            // leg swing (deg)
  const a = Math.sin(ph) * sw, bob = kind === 'run' ? Math.abs(Math.sin(ph)) * -14 : kind === 'walk' ? Math.abs(Math.sin(ph)) * -5 : 0;
  const g = [];
  const leg = (sx, ang, lift = 0) => { const r = ang * Math.PI / 180, kx = sx + Math.sin(r) * 70, ky = -80 + Math.cos(r) * 0 - lift * 0.5, fx = sx + Math.sin(r) * 140, fy = -Math.max(0, lift);
    return ln(`M${sx},-150 L${kx},${ky} L${fx},${fy}`, 26, OL) + ln(`M${sx},-150 L${kx},${ky} L${fx},${fy}`, 18, p.bare ? '#f4e8cc' : clothS) + S(`M${fx - 16},${fy - 6} L${fx + (back ? 6 : 22)},${fy - 6} L${fx + (back ? 8 : 24)},${fy + 6} L${fx - 18},${fy + 6} Z`, skinS, 'stroke-width="3"'); };
  const arm = (sx, ex, ey, hx, hy) => ln(`M${sx},-262 L${ex},${ey} L${hx},${hy}`, 24, OL) + ln(`M${sx},-262 L${ex},${ey} L${hx},${hy}`, 16, p.bare ? skin : cloth) + circ(hx, hy, 12, skin, OL, 3);

  // ---- tail (vanara) ----
  if (monkey) g.push(ln(`M0,-160 C${back ? -120 : 110},-140 ${back ? -150 : 150},-260 ${back ? -90 : 95},-320`, 20, OL) + ln(`M0,-160 C${back ? -120 : 110},-140 ${back ? -150 : 150},-260 ${back ? -90 : 95},-320`, 13, p.fur || '#c46a2a'));
  // ---- legs ----
  if (kind === 'fly') {   // flying: body stretched, legs trailing
    g.push(ln('M-14,-150 L-30,-40 L-40,20', 22, OL) + ln('M-14,-150 L-30,-40 L-40,20', 15, p.bare ? '#f4e8cc' : clothS) + ln('M14,-150 L10,-40 L20,30', 22, OL) + ln('M14,-150 L10,-40 L20,30', 15, p.bare ? '#f4e8cc' : clothS));
  } else if (kind === 'ride') {   // seated astride: thigh forward along the horse, shin down its side
    g.push(ln('M10,-150 L80,-120 L70,-20', 26, OL) + ln('M10,-150 L80,-120 L70,-20', 18, p.bare ? '#f4e8cc' : (fem ? cloth : clothS)) + S('M56,-28 L96,-28 L98,-14 L54,-14 Z', skinS, 'stroke-width="3"'));
  } else if (kind === 'climb') {
    const u = Math.sin(ph);
    g.push(leg(-20, -14, 40 + u * 40), leg(20, 14, 40 - u * 40));
  } else if (fem) {   // sari: a flared skirt, feet peeking out in step
    g.push(S(`M-14,${-150} L${-14 + a * 1.1},-4 L${-34 + a * 1.1},6 L${-34 + a * 1.1},-6 Z`, skinS, 'stroke-width="3"'));
    g.push(S(`M14,${-150} L${14 - a * 1.1},-4 L${34 - a * 1.1},6 L${34 - a * 1.1},-6 Z`, skinS, 'stroke-width="3"'));
  } else g.push(leg(-18, a), leg(18, -a));
  // ---- body ----
  if (fem) {
    g.push(S(`M-44,-262 C-54,-210 -56,-170 -62,-120 C-70,-60 ${-72 + a * 0.6},-30 ${-66 + a * 0.6},-10 L${66 - a * 0.6},-10 C${72 - a * 0.6},-30 70,-60 62,-120 C56,-170 54,-210 44,-262 Z`, cloth));
    g.push(ln(`M${-66 + a * 0.6},-14 L${66 - a * 0.6},-14`, 8, trim));
    if (!back) g.push(S(`M-44,-262 C-10,-230 20,-180 44,-130 L60,-60 L40,-60 C20,-130 -10,-200 -44,-250 Z`, p.veil || clothS), ln(`M-40,-256 C0,-220 30,-160 50,-80`, 5, trim));
  } else {
    g.push(S(`M-46,-262 C-52,-220 -48,-180 -42,-140 L42,-140 C48,-180 52,-220 46,-262 C20,-272 -20,-272 -46,-262 Z`, cloth));
    g.push(F(`M-46,-262 C-52,-220 -48,-180 -42,-140 L-20,-140 C-30,-180 -32,-220 -26,-268 Z`, clothS, 'opacity="0.8"'));
    if (p.sash && !back) g.push(ln(`M-40,-256 L36,-150`, 12, p.sash));
    g.push(ln(`M-42,-150 L42,-150`, 10, trim));
  }
  // ---- arms ----
  if (kind === 'climb') { const u = Math.sin(ph) * 40; g.push(arm(-44, -78, -330 + u * 0.4, -70, -400 + u), arm(44, 78, -330 - u * 0.4, 70, -400 - u)); }
  else if (kind === 'stand') g.push(arm(-46, -60, -200, -56, -140), arm(46, 60, -200, 56, -140));
  else if (kind === 'fly') g.push(arm(-46, -60, -360, -50, -440), arm(46, 60, -360, 50, -440));
  else if (kind === 'ride') g.push(arm(-46, 10, -200, 90, -190), arm(46, 80, -210, 110, -200));
  else if (pose.carry === 'pot') { const s = -a * 0.5; g.push(arm(-46, -70, -320, -40, -386), arm(46, 64 + s, -200, 58 + s * 1.5, -140)); }
  else { const s = a * 1.6; g.push(arm(-46, -56 - s * 0.5, -200, -50 - s, -140 + Math.abs(s) * 0.3), arm(46, 56 - s * 0.5, -200, 50 - s, -140 + Math.abs(s) * 0.3)); }
  // ---- head ----
  const hy = -318;
  if (p.heads > 1 && !back) for (let i = 4; i >= 1; i--) for (const sd of [-1, 1]) g.push(circ(sd * (30 + i * 26), hy + 8 + i * 3, 28 - i * 2, skin, OL, 3) + S(`M${sd * (30 + i * 26) - 20},${hy - 12 + i * 3} L${sd * (30 + i * 26) - 14},${hy - 40 + i * 3} L${sd * (30 + i * 26) + 14},${hy - 40 + i * 3} L${sd * (30 + i * 26) + 20},${hy - 12 + i * 3} Z`, p.turbanColor || GOLD, 'stroke-width="2"'));
  if (monkey && !back) g.push(circ(0, hy, 46, p.fur || '#c46a2a'));
  g.push(circ(0, hy, 38, back ? hair : skin, OL, 4));
  if (!back) {
    if (monkey) g.push(S(`M-28,${hy + 4} C-30,${hy - 10} 30,${hy - 10} 28,${hy + 4} C30,${hy + 34} -30,${hy + 34} -28,${hy + 4} Z`, p.muzzle || '#f2c79a', 'stroke-width="3"'));
    const md = pose.mood || 'calm';
    g.push(circ(-13, hy - 4, md === 'scared' ? 5.5 : 4.5, OL, 'none', 0), circ(13, hy - 4, md === 'scared' ? 5.5 : 4.5, OL, 'none', 0));
    const bi = md === 'determined' || md === 'angry' || md === 'fierce' ? 6 : md === 'scared' || md === 'sad' || md === 'crying' || md === 'worried' ? -6 : 0;   // inner brow down (+) / up (-)
    g.push(ln(`M-22,${hy - 17} L-7,${hy - 15 + bi}`, 3.5), ln(`M22,${hy - 17} L7,${hy - 15 + bi}`, 3.5));
    if (md === 'scared') g.push(`<ellipse cx="0" cy="${hy + 18}" rx="7" ry="9" fill="#5a1a14" stroke="${OL}" stroke-width="2"/>`);
    else if (md === 'smile' || md === 'happy' || md === 'proud') g.push(ln(`M-11,${hy + 13} C-4,${hy + 22} 4,${hy + 22} 11,${hy + 13}`, 3));
    else if (md === 'sad' || md === 'crying' || md === 'worried') g.push(ln(`M-9,${hy + 20} C-3,${hy + 14} 3,${hy + 14} 9,${hy + 20}`, 3));
    else g.push(ln(`M-9,${hy + 17} L9,${hy + 17}`, 3));
    if (md === 'crying') for (const s2 of [-1, 1]) g.push(circ(s2 * 14, hy + 6 + ((pose.ph || 0) * 3 % 14), 3, '#9fd8ff', 'none', 0));
    if (md === 'scared' || pose.sweat) g.push(S(`M30,${hy - 22} c-5,8 -5,14 0,15 c5,-1 5,-7 0,-15 Z`, '#9fd8ff', 'stroke-width="1.5"'));
    if (fem) g.push(circ(0, hy - 12, 3.5, '#c8202f', 'none', 0));
    if (!fem && p.moustache !== false && !monkey) g.push(ln(`M-14,${hy + 10} C-6,${hy + 6} 6,${hy + 6} 14,${hy + 10}`, 5));
    if (p.beard && !fem) g.push(S(`M-30,${hy + 12} C-26,${hy + 40} -8,${hy + 56} 0,${hy + 60} C8,${hy + 56} 26,${hy + 40} 30,${hy + 12} C16,${hy + 30} -16,${hy + 30} -30,${hy + 12} Z`, hair, 'stroke-width="3"'));
  }
  // headwear
  const tc = p.turbanColor || '#c8202f';
  if (fem || p.turban === 'veil') g.push(S(`M-46,${hy + 20} C-54,${hy - 40} -30,${hy - 56} 0,${hy - 56} C30,${hy - 56} 54,${hy - 40} 46,${hy + 20} C40,${hy - 18} 26,${hy - 40} 0,${hy - 40} C-26,${hy - 40} -40,${hy - 18} -46,${hy + 20} Z`, p.veil || clothS, 'stroke-width="3"') + (back ? S(`M-44,${hy} C-60,${hy + 60} -50,${hy + 100} -40,${hy + 120} L40,${hy + 120} C50,${hy + 100} 60,${hy + 60} 44,${hy} Z`, p.veil || clothS, 'stroke-width="3"') : ''));
  else if (p.turban === 'mukut' || p.turban === 'helmet') g.push(S(`M-36,${hy - 20} L-30,${hy - 70} L0,${hy - 86} L30,${hy - 70} L36,${hy - 20} Z`, p.turban === 'helmet' ? '#9aa1ac' : (p.turbanColor || GOLD), 'stroke-width="3"'));
  else if (p.turban && p.turban !== 'none' && p.turban !== 'jata') g.push(S(`M-40,${hy - 12} C-46,${hy - 60} 46,${hy - 60} 40,${hy - 12} C20,${hy - 22} -20,${hy - 22} -40,${hy - 12} Z`, tc, 'stroke-width="3"'));
  else if (!monkey) g.push(S(`M-38,${hy - 4} C-40,${hy - 46} 40,${hy - 46} 38,${hy - 4} C20,${hy - 26} -20,${hy - 26} -38,${hy - 4} Z`, hair, 'stroke-width="3"'));
  // carried pot (matka) on the head
  if (pose.carry === 'pot') g.push(potSVG(0, hy - 78, 0.55));
  return `<g transform="translate(${x},${y + bob}) scale(${k})">${lit(g.join(''))}</g>`;
}

/** an earthen milk pot (matka); (x, y) = centre */
function potSVG(x, y, k = 1, milk = true) {
  return `<g transform="translate(${x},${y}) scale(${k})">` + S(`M-70,-40 C-120,-10 -110,90 -50,110 L50,110 C110,90 120,-10 70,-40 Z`, '#b8582a') +
    F(`M-70,-40 C-120,-10 -110,90 -50,110 L-20,110 C-80,80 -90,0 -50,-40 Z`, '#8a3e1c') + S(`M-50,-70 L50,-70 L70,-40 L-70,-40 Z`, '#a04a22') +
    ln(`M-96,20 C-40,40 40,40 96,20`, 5, '#e8c28a') + (milk ? `<ellipse cx="0" cy="-70" rx="48" ry="12" fill="#fbf6ea" stroke="${OL}" stroke-width="3"/>` : '') + '</g>';
}

/** the great fort gate: u 0 = wide open (light beyond), 1 = shut; the bar drops after it shuts. mood night|dusk|dawn */
function gateSet(t, u, mood = 'dusk', barU = 0) {
  const sky = mood === 'night' ? ['#0e1638', '#2a2a5a'] : mood === 'dawn' ? ['#f6a85a', '#ffe0a0'] : ['#3a2a5a', '#e0703a'];
  let o = `<rect width="1080" height="1920" fill="#3a332e"/>`;
  // stone wall blocks
  for (let r = 0; r < 24; r++) for (let c = 0; c < 7; c++) { const x = c * 180 - (r % 2) * 90, y = r * 84; o += `<rect x="${x}" y="${y}" width="176" height="80" rx="6" fill="${(r + c) % 3 ? '#4e463e' : '#5a5046'}" stroke="#221c16" stroke-width="3"/>`; }
  // the opening (arch), sky beyond
  const arch = 'M190,1640 L190,720 C190,420 890,420 890,720 L890,1640 Z';
  o += `<defs><linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><clipPath id="gArch"><path d="${arch}"/></clipPath></defs>`;
  o += `<path d="${arch}" fill="url(#gSky)"/>` + `<g clip-path="url(#gArch)">` + F('M190,1300 C400,1200 700,1220 890,1280 L890,1640 L190,1640 Z', '#2a3a2a') + `</g>`;
  // doors: each swings from its hinge; open = thin (seen edge-on), shut = full width
  const w = 350 * (0.12 + 0.88 * ease(u));
  const door = (x0, dir) => { const x1 = x0 + dir * w; let d = `<path d="M${x0},560 L${x1},${600 - 40 * (1 - u)} L${x1},1640 L${x0},1640 Z" fill="#6a3a1c" stroke="${OL}" stroke-width="6"/>`;
    for (let i = 1; i < 5; i++) { const xx = x0 + dir * w * i / 5; d += ln(`M${xx},${580} L${xx},1640`, 4, '#4a2810'); }
    for (let r = 0; r < 6; r++) for (let i = 0; i < 3; i++) { const xx = x0 + dir * w * (i + 0.5) / 3, yy = 700 + r * 160; d += circ(xx, yy, 10, '#3a3a40', OL, 2); }
    for (let r = 0; r < 3; r++) { const yy = 760 + r * 340; d += ln(`M${x0},${yy} L${x1},${yy}`, 14, '#2e2e34'); }
    for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) { const xx = x0 + dir * w * (i + 0.5) / 3, yy = 860 + r * 170; d += S(`M${xx - 14},${yy} L${xx},${yy - 40} L${xx + 14},${yy} Z`, '#a8aeb8', 'stroke-width="2"'); }   // anti-elephant spikes
    return d; };
  o += `<g clip-path="url(#gArch)">${door(190, 1)}${door(890, -1)}</g>`;
  o += ln(arch.replace(' Z', ''), 16, '#2a221c');
  // the wooden bar (adda) drops into place
  if (barU > 0) { const by = 900 + (1 - ease(barU)) * -500; o += `<rect x="150" y="${by}" width="780" height="70" rx="10" fill="#8a5a2a" stroke="${OL}" stroke-width="6"/>` + circ(190, by + 35, 14, '#3a3a40') + circ(890, by + 35, 14, '#3a3a40'); }
  // torches on both sides
  for (const tx of [100, 980]) { const f = 1 + 0.15 * Math.sin(t * 11 + tx); o += `<rect x="${tx - 12}" y="760" width="24" height="120" fill="#4a2810" stroke="${OL}" stroke-width="4"/>` +
    `<circle cx="${tx}" cy="730" r="${120 * f}" fill="#ffb347" opacity="0.18"/>` + S(`M${tx - 28},760 C${tx - 34},${720 - 30 * f} ${tx - 6},${700 - 50 * f} ${tx},${680 - 60 * f} C${tx + 6},${700 - 50 * f} ${tx + 34},${720 - 30 * f} ${tx + 28},760 Z`, '#ff8a1e', 'stroke-width="3"'); }
  if (mood === 'night') o += `<rect width="1080" height="1920" fill="#0a1030" opacity="0.35"/>`;
  return o;
}

/** a sheer cliff face; a figure goes down (or up) it. u = progress 0..1 along the route */
function cliffSet(t, mood = 'night') {
  const night = mood === 'night';
  let o = `<defs><linearGradient id="cSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? '#0b1232' : '#f39a52'}"/><stop offset="1" stop-color="${night ? '#24305e' : '#ffd99a'}"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#cSky)"/>`;
  if (night) { for (let i = 0; i < 40; i++) o += circ((i * 197) % 1080, (i * 89) % 700, 2 + (i % 3), '#fff6d0', 'none', 0); o += circ(860, 200, 70, '#f6ecc8', 'none', 0) + `<circle cx="860" cy="200" r="130" fill="#f6ecc8" opacity="0.12"/>`; }
  // fort wall at the top edge
  o += S('M0,330 L1080,330 L1080,420 L0,420 Z', '#55504a') + Array.from({ length: 12 }, (_, i) => S(`M${i * 95 + 10},330 l0,-46 l60,0 l0,46 Z`, '#55504a', 'stroke-width="3"')).join('');
  // the rock face: layered slabs with cracks and ledges
  o += S('M-20,420 L1100,420 L1100,1940 L-20,1940 Z', night ? '#4a4038' : '#7a6248');
  for (let i = 0; i < 16; i++) { const y = 470 + i * 95, x0 = (i * 173) % 300; o += F(`M${x0 - 300},${y} L${x0 + 260},${y - 18} L${x0 + 700},${y + 10} L${x0 + 1400},${y - 8} L${x0 + 1400},${y + 26} L${x0 - 300},${y + 34} Z`, night ? '#3a3029' : '#5e4a36', 'opacity="0.8"'); }
  for (let i = 0; i < 14; i++) { const x = (i * 263) % 1080, y = 520 + (i * 151) % 1300; o += ln(`M${x},${y} l${-20 + (i % 5) * 10},${60} l${14},${50} l${-10},${40}`, 4, '#241c16'); }
  for (let i = 0; i < 9; i++) { const x = (i * 331 + 80) % 1000, y = 600 + (i * 167) % 1200; o += S(`M${x - 40},${y} C${x - 30},${y - 50} ${x + 30},${y - 50} ${x + 40},${y} Z`, '#2f5a32', 'stroke-width="3"'); }
  if (night) o += `<rect width="1080" height="1920" fill="#0a1030" opacity="0.3"/>`;
  return o;
}

/** a baby in a hanging cradle (palna), lamp-lit hut. cry = 0..1 */
function babySet(t, cry = 1) {
  const f = 1 + 0.08 * Math.sin(t * 9), sw = Math.sin(t * 1.8) * (cry ? 3 : 6);
  let o = `<rect width="1080" height="1920" fill="#3a2418"/>` + F('M0,1500 L1080,1500 L1080,1920 L0,1920 Z', '#2a1a10');
  for (let i = 0; i < 10; i++) o += ln(`M${i * 120},0 L${i * 120 + 40},1500`, 3, '#2e1c12', 'opacity="0.6"');
  o += `<circle cx="820" cy="1200" r="${380 * f}" fill="#ffb347" opacity="0.16"/>` + `<circle cx="820" cy="1200" r="${180 * f}" fill="#ffcf7a" opacity="0.18"/>`;
  o += S('M760,1260 L880,1260 L860,1300 L780,1300 Z', '#a04a22') + S(`M808,1258 C800,${1225 - 20 * f} 820,${1200 - 30 * f} 820,${1190 - 30 * f} C822,${1210 - 20 * f} 840,1230 832,1258 Z`, '#ffb02a', 'stroke-width="3"');
  // cradle, rocking around the beam
  o += `<g transform="rotate(${sw},440,200)">` + ln('M300,200 L300,980', 6, '#c9a46a') + ln('M580,200 L580,980', 6, '#c9a46a') +
    S('M220,980 C220,1180 660,1180 660,980 Z', '#8a5a2a') + ln('M230,1010 C300,1140 580,1140 650,1010', 6, '#e2b13c') + F('M240,985 L640,985 L640,1000 L240,1000 Z', '#f4e8cc');
  // baby: head peeking out, crying or asleep
  const bx = 440, by = 930;
  o += circ(bx, by, 74, '#e9b07a', OL, 4) + S(`M${bx - 74},${by + 10} C${bx - 70},${by + 70} ${bx + 70},${by + 70} ${bx + 74},${by + 10} L${bx + 90},${by + 70} L${bx - 90},${by + 70} Z`, '#f2e6cc');
  o += ln(`M${bx - 40},${by - 50} C${bx - 10},${by - 70} ${bx + 10},${by - 70} ${bx + 30},${by - 56}`, 6, '#3a2418');
  if (cry) {
    const m = 14 + 10 * Math.abs(Math.sin(t * 8));
    o += ln(`M${bx - 38},${by - 6} C${bx - 30},${by + 4} ${bx - 18},${by + 4} ${bx - 10},${by - 6}`, 5) + ln(`M${bx + 10},${by - 6} C${bx + 18},${by + 4} ${bx + 30},${by + 4} ${bx + 38},${by - 6}`, 5);
    o += `<ellipse cx="${bx}" cy="${by + 34}" rx="${16 + m * 0.3}" ry="${m}" fill="#6a1a14" stroke="${OL}" stroke-width="3"/>`;
    for (let i = 0; i < 2; i++) { const ph = (t * 1.4 + i * 0.5) % 1, s = i ? 1 : -1; o += S(`M${bx + s * 30},${by + 6 + ph * 90} c-8,12 -8,22 0,24 c8,-2 8,-12 0,-24 Z`, '#9fd8ff', `stroke-width="2" opacity="${1 - ph}"`); }
    for (let i = 0; i < 3; i++) { const ph = (t * 2 + i / 3) % 1; o += ln(`M${bx + 110 + ph * 40},${by - 40 - i * 30} l${30},-10`, 6, '#fff4dc', `opacity="${1 - ph}"`) + ln(`M${bx - 110 - ph * 40},${by - 40 - i * 30} l-30,-10`, 6, '#fff4dc', `opacity="${1 - ph}"`); }
  } else o += ln(`M${bx - 36},${by - 2} C${bx - 28},${by + 6} ${bx - 16},${by + 6} ${bx - 10},${by - 2}`, 4) + ln(`M${bx + 10},${by - 2} C${bx + 16},${by + 6} ${bx + 28},${by + 6} ${bx + 36},${by - 2}`, 4) + ln(`M${bx - 8},${by + 32} C${bx},${by + 36} ${bx + 8},${by + 32} ${bx + 8},${by + 32}`, 4);
  o += '</g>' + S('M160,190 L720,190 L720,215 L160,215 Z', '#6a3a1c');
  return o;
}

/** a round bastion (buruj) on the cliff edge, with a stone plaque. mood dawn|day|night */
function towerSet(t, title = '', mood = 'dawn', plaqueU = 1) {
  const night = mood === 'night', sky = night ? ['#0b1232', '#2a3366'] : mood === 'day' ? ['#7cc0e8', '#dff0f8'] : ['#f08a4a', '#ffe0a0'];
  let o = `<defs><linearGradient id="twS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#twS)"/>`;
  if (!night) for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + (i - 7.5) * 0.12 + Math.sin(t * 0.3) * 0.02; o += F(`M540,1100 L${540 + Math.cos(a - 0.03) * 1600},${1100 + Math.sin(a - 0.03) * 1600} L${540 + Math.cos(a + 0.03) * 1600},${1100 + Math.sin(a + 0.03) * 1600} Z`, '#fff4c8', 'opacity="0.18"'); }
  o += F('M0,1300 C300,1240 700,1260 1080,1300 L1080,1920 L0,1920 Z', '#3a5a36') + S('M120,1920 L200,1320 L880,1320 L960,1920 Z', '#6a5a4a');
  // the bastion: a round tower, stone courses, crenellations
  o += S('M260,1340 L260,620 C260,560 820,560 820,620 L820,1340 Z', '#8a8078');
  for (let r = 0; r < 9; r++) { const y = 660 + r * 76; o += ln(`M262,${y} C400,${y + 18} 680,${y + 18} 818,${y}`, 4, '#5e564e'); for (let c = 0; c < 5; c++) o += ln(`M${300 + c * 110 + (r % 2) * 55},${y} l0,${76}`, 3, '#5e564e'); }
  o += F('M260,620 L260,1340 L360,1340 C330,1100 320,800 330,600 Z', '#6a625a', 'opacity="0.7"');
  for (let i = 0; i < 7; i++) o += S(`M${262 + i * 80},600 l0,-70 l54,0 l0,70 Z`, '#8a8078', 'stroke-width="4"');
  o += ln('M540,530 L540,330', 8, '#4a2810') + S(`M540,340 C620,${330 + Math.sin(t * 4) * 10} 700,${360 + Math.sin(t * 4 + 1) * 14} 760,350 L700,400 L760,450 C700,${460 + Math.sin(t * 4 + 2) * 12} 620,${440 + Math.sin(t * 4) * 10} 540,450 Z`, '#ff8a1e');
  // plaque
  if (title && plaqueU > 0) { const k = ease(plaqueU); o += `<g transform="translate(540,1000) scale(${k})"><rect x="-300" y="-90" width="600" height="180" rx="16" fill="#e8dcc0" stroke="${OL}" stroke-width="7"/><rect x="-282" y="-72" width="564" height="144" rx="10" fill="none" stroke="#a08a5a" stroke-width="4"/>${txt(0, 28, title.length > 9 ? 66 : 84, title, '#5a2a10', 0)}</g>`; }
  if (night) o += `<rect width="1080" height="1920" fill="#0a1030" opacity="0.35"/>`;
  return o;
}

/** ground strip that scrolls under a walking / running figure (parallax tufts and stones) */
function groundStrip(t, speed, col = '#6a5a3a', y = 1500) {
  let o = F(`M0,${y} L1080,${y} L1080,1920 L0,1920 Z`, col) + ln(`M0,${y} L1080,${y}`, 6);
  for (let i = 0; i < 14; i++) { const x = ((i * 157 - t * speed) % 1300 + 1300) % 1300 - 110, yy = y + 30 + (i % 4) * 90; o += i % 3 ? S(`M${x},${yy} c10,-30 30,-30 40,0 Z`, '#4a6a32', 'stroke-width="3"') : `<ellipse cx="${x}" cy="${yy}" rx="22" ry="12" fill="#8a7a62" stroke="${OL}" stroke-width="3"/>`; }
  return o;
}

/** a folded cloth gift (sari / shawl) */
function giftSVG(x, y, k = 1, col = '#c8202f') {
  return `<g transform="translate(${x},${y}) scale(${k})">` + S('M-80,-40 L80,-40 L90,40 L-90,40 Z', col) + ln('M-84,-10 L86,-10', 8, GOLD) + ln('M-88,20 L88,20', 8, GOLD) + S('M-20,-40 L20,-40 L14,-70 L-14,-70 Z', GOLD, 'stroke-width="3"') + '</g>';
}

/** POV from the fort wall looking straight down the cliff: parapet in front, a dizzy drop, tiny village lamps far below */
function cliffTopSet(t, mood = 'night') {
  const night = mood !== 'dawn';
  let o = `<rect width="1080" height="1920" fill="${night ? '#1a2244' : '#6a7a8a'}"/>`;
  // the drop: rock walls converging to the valley (perspective)
  o += F('M0,700 L380,1500 L700,1500 L1080,700 L1080,1920 L0,1920 Z', night ? '#3a3a52' : '#4a3e32');
  o += F('M0,700 L380,1500 L380,1920 L0,1920 Z', night ? '#5a5468' : '#6a5644') + F('M1080,700 L700,1500 L700,1920 L1080,1920 Z', night ? '#46425a' : '#5e4c3c') + (night ? F('M0,700 L380,1500 L330,1500 L0,820 Z', '#b8c4e8', 'opacity="0.25"') : '');
  for (let i = 0; i < 9; i++) { const u = i / 9; o += ln(`M${0 + 380 * u},${700 + 800 * u} l${-40 + 20 * (i % 3)},30`, 3, '#120e0a') + ln(`M${1080 - 380 * u},${700 + 800 * u} l${40 - 20 * (i % 3)},30`, 3, '#120e0a'); }
  // valley far below: dark trees + a few lamps (the village)
  o += F('M380,1500 L700,1500 L700,1600 L380,1600 Z', night ? '#0e1a10' : '#2f4a2a');
  for (let i = 0; i < 6; i++) { const f = 0.6 + 0.4 * Math.sin(t * 5 + i * 2); o += circ(410 + i * 52, 1530 + (i % 2) * 22, 4, '#ffcc66', 'none', 0) + `<circle cx="${410 + i * 52}" cy="${1530 + (i % 2) * 22}" r="${14 * f}" fill="#ffcc66" opacity="0.25"/>`; }
  // mist drifting
  for (let i = 0; i < 4; i++) { const x = ((i * 300 + t * 40) % 1500) - 300; o += `<ellipse cx="${x}" cy="${1150 + i * 90}" rx="320" ry="40" fill="#c8d0e0" opacity="0.12"/>`; }
  // parapet in front (top of frame) + her hands gripping it
  o += S('M-20,-20 L1100,-20 L1100,560 L-20,560 Z', '#55504a') + F('M-20,470 L1100,470 L1100,560 L-20,560 Z', '#3e3a36');
  for (let i = 0; i < 7; i++) o += ln(`M${i * 170},0 L${i * 170 + 20},470`, 3, '#3a3632');
  return o;
}
