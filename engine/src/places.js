// PLACES: real locations drawn to resemble the real thing (same flat ink style). Used through setByName():
//   raigad / raigadDawn / raigadDusk / raigadNight   Raigad: a huge flat-topped basalt mesa ("Gibraltar of the East"),
//        sheer cliffs with horizontal Deccan-trap bands, walls + round buruj along the rim, Nagarkhana + temple on top.
//   mahaDarwaja (+ mood)   the main gate: two massive round bastions (~20 m) flanking an arched gate with anti-elephant spikes.
//   village / villageDusk / villageNight   a Konkan village at the foot of the fort (Pachad / Hirkaniwadi): mud huts with
//        thatched roofs, paddy terraces, tulsi vrindavan, a cow, chulha smoke, Raigad looming behind.

const MOOD_SKY = { dawn: ['#f39a6a', '#ffe2a8'], day: ['#7cc0e8', '#e6f4fa'], dusk: ['#4a3468', '#f08a4a'], night: ['#0b1232', '#2a3366'] };
const nightVeil = (mood, a = 0.35) => (mood === 'night' ? `<rect width="1080" height="1920" fill="#0a1030" opacity="${a}"/>` : '');
function skyFor(id, mood, t) {
  const c = MOOD_SKY[mood] || MOOD_SKY.dawn;
  let o = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#${id})"/>`;
  if (mood === 'night') { for (let i = 0; i < 50; i++) o += circ((i * 197) % 1080, (i * 83) % 760, 1.5 + (i % 3), '#fff6d0', 'none', 0); o += circ(820, 220, 62, '#f6ecc8', 'none', 0) + `<circle cx="820" cy="220" r="120" fill="#f6ecc8" opacity="0.12"/>`; }
  else if (mood === 'dawn') o += `<circle cx="300" cy="1000" r="120" fill="#fff1c0" opacity="0.9"/><circle cx="300" cy="1000" r="260" fill="#fff1c0" opacity="0.2"/>`;
  else if (mood === 'dusk') o += `<circle cx="820" cy="1020" r="110" fill="#ffb060" opacity="0.9"/><circle cx="820" cy="1020" r="240" fill="#ffb060" opacity="0.2"/>`;
  return o;
}
const ridge = (y, amp, col, seed) => { let d = `M0,${y}`; for (let x = 0; x <= 1080; x += 30) { const v = Math.sin(x * 0.006 + seed) * 0.6 + Math.sin(x * 0.017 + seed * 3) * 0.4; d += ` L${x},${y - amp * Math.max(0.35, Math.min(1, 0.6 + v))}`; } return F(d + ' L1080,1920 L0,1920 Z', col); };

/** Raigad, seen from the valley. scale k (1 = fills the frame), cx = centre x, top = y of the plateau */
function raigadMesa(t, mood, k = 1, cx = 540, top = 560, flag = true) {
  const night = mood === 'night', rock = night ? '#2e2824' : '#5e4a3c', rockL = night ? '#3a322c' : '#7a604c', band = night ? '#241e1a' : '#4a3a2e';
  const w = 430 * k, h = 680 * k, base = top + h;
  let o = '';
  // talus: forested slopes spreading from the cliff foot
  o += F(`M${cx - w - 260 * k},${base + 260 * k} C${cx - w - 120 * k},${base + 40 * k} ${cx - w},${base - 40 * k} ${cx - w + 20 * k},${base - 60 * k} L${cx + w - 20 * k},${base - 60 * k} C${cx + w},${base - 40 * k} ${cx + w + 120 * k},${base + 40 * k} ${cx + w + 260 * k},${base + 260 * k} Z`, night ? '#16241a' : '#3e6a3a');
  for (let i = 0; i < 18; i++) { const x = cx - w - 180 * k + i * ((2 * w + 360 * k) / 17), y = base + 60 * k + Math.abs(i - 8.5) * 14 * k; o += `<ellipse cx="${x}" cy="${y}" rx="${46 * k}" ry="${34 * k}" fill="${night ? '#1c2e20' : i % 2 ? '#2f5a32' : '#3a6a3a'}" stroke="${OL}" stroke-width="${3 * k}"/>`; }
  // the cliff: sheer, slightly irregular sides, flat top
  const L = cx - w, R = cx + w;
  const cliff = `M${L + 30 * k},${top} L${R - 30 * k},${top} L${R - 10 * k},${top + 120 * k} L${R + 10 * k},${top + 300 * k} L${R},${top + 480 * k} L${R - 20 * k},${base - 60 * k} L${L + 20 * k},${base - 60 * k} L${L},${top + 470 * k} L${L + 14 * k},${top + 280 * k} L${L + 4 * k},${top + 110 * k} Z`;
  o += S(cliff, rock, `stroke-width="${5 * k}"`);
  o += F(`M${L + 30 * k},${top} L${cx - w * 0.55},${top} L${cx - w * 0.62},${base - 60 * k} L${L + 20 * k},${base - 60 * k} L${L},${top + 470 * k} L${L + 14 * k},${top + 280 * k} L${L + 4 * k},${top + 110 * k} Z`, rockL, 'opacity="0.55"');
  // horizontal Deccan-trap bands + vertical cracks
  for (let i = 1; i < 7; i++) { const y = top + i * (h - 60 * k) / 7; o += ln(`M${L + 10 * k},${y} C${cx - w * 0.3},${y + 8 * k} ${cx + w * 0.3},${y - 6 * k} ${R - 10 * k},${y + 4 * k}`, 5 * k, band, 'opacity="0.8"'); }
  for (let i = 0; i < 12; i++) { const x = L + 40 * k + i * (2 * w - 80 * k) / 11; o += ln(`M${x},${top + 20 * k + (i % 3) * 40 * k} l${(i % 2 ? 8 : -8) * k},${120 * k} l${(i % 2 ? -6 : 6) * k},${110 * k}`, 3 * k, band, 'opacity="0.7"'); }
  // green crown of the plateau
  o += S(`M${L + 20 * k},${top + 6 * k} C${L + 30 * k},${top - 26 * k} ${R - 30 * k},${top - 26 * k} ${R - 20 * k},${top + 6 * k} Z`, night ? '#1e3020' : '#4f7a3e', `stroke-width="${4 * k}"`);
  // rampart along the rim with round bastions (buruj)
  const wall = night ? '#3a3430' : '#6e6258';
  o += S(`M${L + 24 * k},${top + 4 * k} L${R - 24 * k},${top + 4 * k} L${R - 24 * k},${top - 18 * k} L${L + 24 * k},${top - 18 * k} Z`, wall, `stroke-width="${3 * k}"`);
  for (let i = 0; i < 6; i++) { const bx = L + 60 * k + i * (2 * w - 120 * k) / 5; o += S(`M${bx - 26 * k},${top + 6 * k} L${bx - 26 * k},${top - 30 * k} C${bx - 26 * k},${top - 48 * k} ${bx + 26 * k},${top - 48 * k} ${bx + 26 * k},${top - 30 * k} L${bx + 26 * k},${top + 6 * k} Z`, wall, `stroke-width="${3 * k}"`); }
  // Nagarkhana gateway + Jagdishwar temple shikhara + palace ruins
  o += S(`M${cx - 60 * k},${top - 18 * k} L${cx - 60 * k},${top - 120 * k} L${cx + 60 * k},${top - 120 * k} L${cx + 60 * k},${top - 18 * k} Z`, wall, `stroke-width="${3 * k}"`) + S(`M${cx - 24 * k},${top - 18 * k} L${cx - 24 * k},${top - 70 * k} C${cx - 24 * k},${top - 96 * k} ${cx + 24 * k},${top - 96 * k} ${cx + 24 * k},${top - 70 * k} L${cx + 24 * k},${top - 18 * k} Z`, '#2a221c', `stroke-width="${2 * k}"`);
  o += S(`M${cx + 190 * k},${top - 18 * k} L${cx + 190 * k},${top - 60 * k} L${cx + 210 * k},${top - 130 * k} L${cx + 230 * k},${top - 60 * k} L${cx + 230 * k},${top - 18 * k} Z`, wall, `stroke-width="${3 * k}"`);
  o += S(`M${cx - 250 * k},${top - 18 * k} L${cx - 250 * k},${top - 64 * k} L${cx - 150 * k},${top - 64 * k} L${cx - 150 * k},${top - 18 * k} Z`, wall, `stroke-width="${3 * k}"`);
  if (flag) o += ln(`M${cx},${top - 120 * k} L${cx},${top - 260 * k}`, 5 * k, '#3a2414') + S(`M${cx},${top - 256 * k} C${cx + 60 * k},${top - 250 * k + Math.sin(t * 4) * 8 * k} ${cx + 110 * k},${top - 236 * k} ${cx + 150 * k},${top - 232 * k} L${cx + 106 * k},${top - 208 * k} L${cx + 150 * k},${top - 184 * k} C${cx + 100 * k},${top - 188 * k} ${cx + 50 * k},${top - 196 * k} ${cx},${top - 196 * k} Z`, '#ff8a1e', `stroke-width="${3 * k}"`);
  // night: torches along the rim
  if (night) for (let i = 0; i < 6; i++) { const bx = L + 60 * k + i * (2 * w - 120 * k) / 5, f = 1 + 0.2 * Math.sin(t * 9 + i); o += `<circle cx="${bx}" cy="${top - 40 * k}" r="${22 * k * f}" fill="#ffb347" opacity="0.35"/>` + circ(bx, top - 40 * k, 5 * k, '#ffd27a', 'none', 0); }
  // the winding path and the two round bastions of the Maha Darwaja, half way up the right slope
  o += ln(`M${cx + w + 200 * k},${base + 240 * k} C${cx + w + 60 * k},${base + 120 * k} ${cx + w + 120 * k},${base} ${cx + w - 10 * k},${base - 80 * k}`, 6 * k, night ? '#3a3428' : '#c8a878', 'stroke-dasharray="14 10"');
  return o;
}

function raigadSet(t, mood = 'dawn') {
  let o = skyFor('rgS', mood, t);
  o += ridge(1180, 260, mood === 'night' ? '#1e2440' : '#8a92b0', 1) + ridge(1280, 200, mood === 'night' ? '#182030' : '#6a7a8a', 4);
  o += raigadMesa(t, mood, 1, 540, 560);
  // valley floor + drifting mist
  o += F('M0,1560 C300,1520 760,1530 1080,1560 L1080,1920 L0,1920 Z', mood === 'night' ? '#121c14' : '#3a5a30');
  for (let i = 0; i < 4; i++) { const x = ((i * 380 + t * 30) % 1600) - 300; o += `<ellipse cx="${x}" cy="${1420 + i * 60}" rx="360" ry="46" fill="#e8eef6" opacity="${mood === 'night' ? 0.06 : 0.22}"/>`; }
  return o + nightVeil(mood, 0.2);
}

/** the Maha Darwaja from outside: two massive round bastions, arched gate, anti-elephant spikes. shut 0 = open, 1 = shut */
function mahaDarwajaSet(t, mood = 'dusk', shut = 0) {
  const night = mood === 'night', st = night ? '#3a342e' : '#6a5e52', stL = night ? '#463e36' : '#7e7064', stD = night ? '#2a2420' : '#4e443a';
  let o = skyFor('mdS', mood, t) + ridge(900, 200, night ? '#1a2036' : '#7a8aa0', 2);
  o += F('M0,1500 L1080,1500 L1080,1920 L0,1920 Z', night ? '#1a1814' : '#5a4e40');
  // the wall behind
  o += S('M0,640 L1080,640 L1080,1500 L0,1500 Z', stD);
  for (let r = 0; r < 11; r++) for (let c = 0; c < 9; c++) o += `<rect x="${c * 130 - (r % 2) * 65}" y="${650 + r * 78}" width="126" height="74" rx="8" fill="none" stroke="${night ? '#1e1a16' : '#3e352c'}" stroke-width="3"/>`;
  // the arched gateway, set back
  const arch = 'M400,1500 L400,1060 C400,900 680,900 680,1060 L680,1500 Z';
  o += `<path d="${arch}" fill="${night ? '#0e0c0a' : '#1e1814'}"/>`;
  const w = 140 * (0.1 + 0.9 * ease(shut));
  const door = (x0, dir) => { const x1 = x0 + dir * w; let d = `<path d="M${x0},960 L${x1},960 L${x1},1500 L${x0},1500 Z" fill="#5a3418" stroke="${OL}" stroke-width="5"/>`;
    for (let r = 0; r < 5; r++) for (let i = 0; i < 2; i++) { const xx = x0 + dir * w * (i + 0.5) / 2, yy = 1040 + r * 95; d += S(`M${xx - 10},${yy} L${xx},${yy - 26} L${xx + 10},${yy} Z`, '#9aa1ac', 'stroke-width="2"'); }
    return d; };
  o += `<clipPath id="mdA"><path d="${arch}"/></clipPath><g clip-path="url(#mdA)">${door(400, 1)}${door(680, -1)}</g>` + ln('M400,1500 L400,1060 C400,900 680,900 680,1060 L680,1500', 12, OL);
  // lotus rosettes on the spandrels
  for (const x of [370, 710]) o += circ(x, 930, 26, stL) + circ(x, 930, 10, '#c9a46a');
  // two massive round bastions
  for (const [bx, s] of [[200, -1], [880, 1]]) {
    o += S(`M${bx - 190},1500 L${bx - 190},620 C${bx - 190},560 ${bx + 190},560 ${bx + 190},620 L${bx + 190},1500 Z`, st);
    o += F(`M${bx - 190},620 L${bx - 190},1500 L${bx - 100},1500 C${bx - 130},1200 ${bx - 130},800 ${bx - 110},590 Z`, stD, 'opacity="0.6"');
    for (let r = 0; r < 11; r++) { const y = 650 + r * 78; o += ln(`M${bx - 188},${y} C${bx - 80},${y + 22} ${bx + 80},${y + 22} ${bx + 188},${y}`, 3, night ? '#1e1a16' : '#4a4036'); }
    for (let i = 0; i < 6; i++) o += S(`M${bx - 180 + i * 66},590 l0,-50 l46,0 l0,50 Z`, st, 'stroke-width="3"');
  }
  // stone steps
  for (let i = 0; i < 6; i++) o += S(`M${330 - i * 30},${1500 + i * 70} L${750 + i * 30},${1500 + i * 70} L${750 + i * 30},${1570 + i * 70} L${330 - i * 30},${1570 + i * 70} Z`, night ? '#2a2620' : '#7a6c5c', 'stroke-width="3"');
  // torches at night / dusk
  if (mood !== 'day' && mood !== 'dawn') for (const tx of [330, 750]) { const f = 1 + 0.15 * Math.sin(t * 11 + tx); o += `<circle cx="${tx}" cy="1060" r="${110 * f}" fill="#ffb347" opacity="0.2"/>` + `<rect x="${tx - 8}" y="1060" width="16" height="80" fill="#4a2810" stroke="${OL}" stroke-width="3"/>` + S(`M${tx - 18},1062 C${tx - 22},${1030 - 20 * f} ${tx - 4},${1016 - 30 * f} ${tx},${1004 - 36 * f} C${tx + 4},${1016 - 30 * f} ${tx + 22},${1030 - 20 * f} ${tx + 18},1062 Z`, '#ff8a1e', 'stroke-width="3"'); }
  o += ln('M540,560 L540,380', 6, '#3a2414') + S(`M540,384 C600,${380 + Math.sin(t * 4) * 8} 660,396 700,400 L664,428 L700,456 C660,456 600,448 540,448 Z`, '#ff8a1e', 'stroke-width="3"');
  return o + nightVeil(mood, 0.3);
}

/** a Konkan village at the foot of Raigad: huts, paddy, tulsi, cow, smoke; Raigad looming behind */
function villageSet(t, mood = 'dawn') {
  const night = mood === 'night';
  let o = skyFor('vgS', mood, t);
  o += `<g opacity="${night ? 0.9 : 0.85}">${raigadMesa(t, mood, 0.62, 560, 470, true)}</g>`;
  o += ridge(1180, 120, night ? '#152018' : '#4a7a40', 5);
  // paddy terraces
  for (let i = 0; i < 5; i++) { const y = 1180 + i * 70; o += F(`M0,${y} C300,${y - 20} 700,${y + 10} 1080,${y - 10} L1080,${y + 70} L0,${y + 70} Z`, night ? (i % 2 ? '#182a1a' : '#1c301e') : (i % 2 ? '#7aa84a' : '#8ab85a')) + ln(`M0,${y} C300,${y - 20} 700,${y + 10} 1080,${y - 10}`, 3, night ? '#0e1a10' : '#5a7a34'); }
  o += F('M0,1530 L1080,1530 L1080,1920 L0,1920 Z', night ? '#2a2018' : '#a8805a');
  o += F(`M420,1920 C460,1760 520,1640 600,1530 L700,1530 C640,1640 620,1780 640,1920 Z`, night ? '#3a2e22' : '#c8a070');
  // huts: mud walls, thatched roofs
  const hut = (x, y, s) => { let h = S(`M${x - 120 * s},${y} L${x - 120 * s},${y - 130 * s} L${x + 120 * s},${y - 130 * s} L${x + 120 * s},${y} Z`, night ? '#4a3424' : '#b07a4a');
    h += S(`M${x - 160 * s},${y - 120 * s} L${x},${y - 250 * s} L${x + 160 * s},${y - 120 * s} Z`, night ? '#5a4a2a' : '#c8a050');
    for (let i = 1; i < 6; i++) h += ln(`M${x - 160 * s + i * 27 * s},${y - 120 * s - i * 22 * s} L${x - 150 * s + i * 30 * s},${y - 120 * s}`, 3 * s, night ? '#3a2e1a' : '#9a7a3a');
    h += S(`M${x - 30 * s},${y} L${x - 30 * s},${y - 80 * s} L${x + 30 * s},${y - 80 * s} L${x + 30 * s},${y} Z`, night ? '#ffb347' : '#3a2414', `stroke-width="${3 * s}"`);
    if (night) h += `<circle cx="${x}" cy="${y - 40 * s}" r="${90 * s}" fill="#ffb347" opacity="0.18"/>`;
    return h; };
  o += hut(190, 1560, 0.9) + hut(860, 1600, 1.0) + hut(560, 1500, 0.6);
  // chulha smoke
  if (!night) for (let i = 0; i < 5; i++) { const ph = (t * 0.25 + i / 5) % 1; o += `<circle cx="${860 + Math.sin(ph * 6 + i) * 20}" cy="${1340 - ph * 300}" r="${18 + ph * 30}" fill="#e8e4dc" opacity="${0.5 * (1 - ph)}"/>`; }
  // tulsi vrindavan
  o += S('M330,1720 L330,1620 L410,1620 L410,1720 Z', night ? '#6a5a4a' : '#e8d8c0') + S('M320,1620 L420,1620 L410,1600 L330,1600 Z', night ? '#5a4a3a' : '#c84a2a') + S('M370,1600 C340,1560 350,1520 370,1500 C390,1520 400,1560 370,1600 Z', '#3a7a3a', 'stroke-width="3"');
  // a cow resting near the right hut
  o += `<g transform="translate(700,1760)">` + S('M-90,0 C-100,-60 60,-70 80,-20 L90,10 L-80,12 Z', night ? '#8a8070' : '#f2ece0') + S('M70,-40 C90,-70 130,-60 130,-30 C130,-10 100,-6 86,-14 Z', night ? '#8a8070' : '#f2ece0') + ln('M96,-60 l-6,-24', 4) + ln('M116,-60 l8,-22', 4) + circ(-30, -30, 14, night ? '#5a4a3a' : '#7a5a3a', 'none', 0) + '</g>';
  // mango tree
  o += ln('M1010,1520 L1000,1300', 22, '#5a3a1e') + `<ellipse cx="1000" cy="1240" rx="140" ry="110" fill="${night ? '#14261a' : '#2f6232'}" stroke="${OL}" stroke-width="4"/>`;
  return o + nightVeil(mood, 0.25);
}

/** inside Raigad, on the rampart: basalt parapet with a round buruj, the Sahyadri ranges beyond. For people inside the fort. */
function raigadWallSet(t, mood = 'dusk') {
  const night = mood === 'night', st = night ? '#3a342e' : '#6a5e52', stD = night ? '#2a2420' : '#4e443a';
  let o = skyFor('rwS', mood, t) + ridge(1050, 240, night ? '#1a2036' : '#8a92b0', 3) + ridge(1150, 160, night ? '#141a28' : '#6a7a8a', 6);
  // a round buruj on the left, rampart walkway across
  o += S('M-40,1500 L-40,900 C-40,850 300,850 300,900 L300,1500 Z', st);
  for (let r = 0; r < 7; r++) o += ln(`M-38,${930 + r * 80} C60,${950 + r * 80} 200,${950 + r * 80} 298,${930 + r * 80}`, 3, stD);
  for (let i = 0; i < 4; i++) o += S(`M${-20 + i * 82},880 l0,-46 l56,0 l0,46 Z`, st, 'stroke-width="3"');
  o += S('M300,1230 L1120,1230 L1120,1500 L300,1500 Z', st);
  for (let i = 0; i < 6; i++) o += S(`M${320 + i * 140},1230 l0,-56 l90,0 l0,56 Z`, st, 'stroke-width="3"');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) o += `<rect x="${300 + c * 120 - (r % 2) * 60}" y="${1240 + r * 86}" width="116" height="82" rx="6" fill="none" stroke="${stD}" stroke-width="3"/>`;
  o += F('M-40,1500 L1120,1500 L1120,1920 L-40,1920 Z', night ? '#24201c' : '#5a5046');
  if (night || mood === 'dusk') { const f = 1 + 0.15 * Math.sin(t * 10); o += `<circle cx="140" cy="820" r="${120 * f}" fill="#ffb347" opacity="0.22"/>` + `<rect x="132" y="800" width="16" height="70" fill="#4a2810" stroke="${OL}" stroke-width="3"/>` + S(`M122,802 C118,${776 - 16 * f} 136,${762 - 24 * f} 140,${752 - 28 * f} C144,${762 - 24 * f} 162,${776 - 16 * f} 158,802 Z`, '#ff8a1e', 'stroke-width="3"'); }
  return o + nightVeil(mood, 0.25);
}
