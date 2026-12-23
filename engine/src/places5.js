// PLACES 5: batch-3 pictures.
//   sets: gajendraLake (+ free) · punjab (mustard fields) · lohri (village bonfire night) · purandar (+Night) · kumbhSleep (+ wake) · peepal
//   helpers for scenes: crocSVG, surasaSVG, mainakSVG

function crocSVG(open = 0) {
  let o = S('M-260,0 C-260,-60 120,-80 200,-40 L320,-30 C340,-26 340,-6 320,-2 L200,10 C120,40 -200,40 -260,0 Z', '#4a6a3a');
  o += S(`M200,-40 L340,${-60 - 60 * open} L350,${-40 - 60 * open} L210,-20 Z`, '#4a6a3a') + circ(230, -54, 6, '#e8d84a', OL, 2);
  for (let i = 0; i < 6; i++) o += S(`M${220 + i * 20},${-28 - 50 * open * (i / 6)} l8,12 l8,-12 Z`, '#fff', 'stroke-width="1.5"');
  for (let i = 0; i < 8; i++) o += S(`M${-220 + i * 50},-40 l14,-18 l14,18 Z`, '#3a5a2a', 'stroke-width="2"');
  return o + S('M-260,0 C-340,10 -400,-20 -440,0 C-400,10 -330,30 -260,20 Z', '#4a6a3a');
}
function surasaSVG(open = 0) {   // the serpent mother rising from the sea, jaws opening
  let o = ln('M0,600 C-120,400 120,200 0,0', 120, OL) + ln('M0,600 C-120,400 120,200 0,0', 104, '#2f6a5a');
  o += S(`M-120,0 C-120,-120 120,-120 120,0 L${120 + 60 * open},${-40 - 200 * open} L0,-60 Z`, '#2f6a5a') + S(`M-120,0 C-60,${80 + 120 * open} 60,${80 + 120 * open} 120,0 Z`, '#2a5a4a');
  o += S(`M-60,-10 C-40,${60 + 140 * open} 40,${60 + 140 * open} 60,-10 Z`, '#5a1a14') + circ(-50, -70, 14, '#ffd35a') + circ(50, -70, 14, '#ffd35a');
  return o;
}
function mainakSVG(rise = 1) {
  return `<g transform="translate(0,${400 * (1 - rise)})">` + S('M-320,200 L-120,-200 L0,-120 L120,-260 L320,200 Z', '#c8a040') + F('M120,-260 L0,-120 L60,-90 L150,-180 Z', '#e8c860') + ln('M-200,60 L-120,-40 M140,40 L200,-60', 5, '#8a6a2a') + '</g>';
}

function gajendraLakeSet(t, free = false) {
  let o = skyFor('gjS', 'dawn', t) + ridge(900, 260, '#7a8a6a', 11);
  o += F('M0,980 L1080,980 L1080,1920 L0,1920 Z', '#2f7a8a');
  for (let i = 0; i < 9; i++) { const x = (i * 131) % 1080, y = 1120 + (i * 97) % 600; o += `<ellipse cx="${x}" cy="${y}" rx="60" ry="18" fill="#3a8a4a" stroke="${OL}" stroke-width="3"/>` + (i % 2 ? S(`M${x - 20},${y - 10} C${x - 30},${y - 60} ${x},${y - 70} ${x},${y - 40} C${x},${y - 70} ${x + 30},${y - 60} ${x + 20},${y - 10} Z`, '#f2a0b8', 'stroke-width="3"') : ''); }
  const tug = free ? 0 : Math.sin(t * 3) * 20;
  o += `<g transform="translate(${470 + tug},1330) scale(0.95)">${elephantSVG(t * 2, false, false, '#9a9aa0')}</g>`;
  o += `<rect x="0" y="1300" width="1080" height="140" fill="#2f7a8a" opacity="0.75"/>`;
  if (!free) o += `<g transform="translate(${250 + tug},1360) scale(1.05) rotate(-6)">${crocSVG(0.4)}</g>`;
  if (!free) o += S(`M${540 + tug},1120 C${560 + tug},1080 ${600 + tug},1060 ${640 + tug},1040 C${630 + tug},1070 ${600 + tug},1090 ${580 + tug},1110 Z`, '#f2a0b8', 'stroke-width="3"');   // the lotus held up in his trunk
  for (let i = 0; i < 6; i++) { const ph = (t * 1.5 + i / 6) % 1; o += `<ellipse cx="${450 + i * 40 + tug}" cy="1320" rx="${20 + ph * 50}" ry="${6 + ph * 10}" fill="none" stroke="#d8eef8" stroke-width="3" opacity="${1 - ph}"/>`; }
  return o;
}
function punjabSet(t, mood = 'day') {
  const night = mood === 'night';
  let o = skyFor('pjS', mood, t);
  o += F('M0,1050 L1080,1050 L1080,1920 L0,1920 Z', night ? '#2a2a14' : '#e8c830');
  for (let r = 0; r < 9; r++) for (let i = 0; i < 14; i++) { const x = i * 80 + (r % 2) * 40, y = 1080 + r * 90; o += circ(x, y, 10 + r, night ? '#5a5a20' : '#f8e050', 'none', 0) + ln(`M${x},${y} l0,${20 + r * 2}`, 3, '#5a7a2a'); }
  const hut = (x, y, s) => S(`M${x - 110 * s},${y} L${x - 110 * s},${y - 120 * s} L${x + 110 * s},${y - 120 * s} L${x + 110 * s},${y} Z`, night ? '#4a3424' : '#c8905a') + S(`M${x - 120 * s},${y - 120 * s} L${x + 120 * s},${y - 120 * s} L${x + 110 * s},${y - 150 * s} L${x - 110 * s},${y - 150 * s} Z`, night ? '#3a2a1a' : '#9a6a3a') + S(`M${x - 25 * s},${y} L${x - 25 * s},${y - 70 * s} L${x + 25 * s},${y - 70 * s} L${x + 25 * s},${y} Z`, night ? '#ffb347' : '#3a2414');
  o += hut(200, 1060, 1) + hut(520, 1040, 0.8) + hut(860, 1060, 1.1);
  o += ln('M980,1050 L980,860', 20, '#5a3a1e') + `<ellipse cx="980" cy="820" rx="120" ry="80" fill="${night ? '#14261a' : '#3a7a3a'}" stroke="${OL}" stroke-width="4"/>`;
  return o + nightVeil(mood, 0.25);
}
function lohriSet(t) {
  let o = punjabSet(t, 'night');
  const f = (k, w, h, c) => { let p = ''; for (let i = 0; i < 6; i++) { const x = 420 + i * 48, hh = h * (0.7 + 0.3 * Math.sin(t * (8 + i) + i)); p += S(`M${x - w},1500 C${x - w - 10},${1500 - hh * 0.5} ${x - 6},${1500 - hh * 0.75} ${x},${1500 - hh} C${x + 6},${1500 - hh * 0.75} ${x + w + 10},${1500 - hh * 0.5} ${x + w},1500 Z`, c, `stroke-width="${k}"`); } return p; };
  o += `<circle cx="540" cy="1400" r="${460 + 30 * Math.sin(t * 6)}" fill="#ff9a3a" opacity="0.22"/>` + ln('M420,1520 L660,1480 M430,1480 L650,1520', 18, '#5a3a1e') + f(3, 40, 360, '#ff6a1a') + f(0, 22, 220, '#ffd35a');
  for (let i = 0; i < 14; i++) { const ph = (t * 0.8 + i / 14) % 1; o += circ(440 + (i * 37) % 200, 1420 - ph * 700, 4, '#ffcf6a', 'none', 0); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, x = 540 + Math.cos(a) * 330, y = 1560 + Math.sin(a) * 90; if (Math.sin(a) > -0.2) o += mavla(x, y, 0.6, t * 6 + i, 'sikh').replace(/<g transform/, '<g opacity="0.9" transform'); }
  return o;
}
function purandarSet(t, mood = 'dusk') {
  let o = skyFor('pdS', mood, t) + ridge(1100, 220, mood === 'night' ? '#1a2238' : '#7a8aa0', 12);
  o += hillFort(t, mood, [[80, 960], [300, 900], [520, 880], [760, 920], [1000, 980]], { bast: [0, 1, 2, 3, 4], depth: 200, spread: 120 });
  o += hillFort(t, mood, [[340, 720], [520, 660], [700, 720]], { bast: [0, 1, 2], depth: 160, spread: 70, base: 900 });
  return o + flagAt(520, 660, t) + valley(mood) + trees(1560, 12, mood) + nightVeil(mood, 0.2);
}
/** Kumbhakarna asleep in his cave (wake 0 = snoring, 1 = eyes open, roaring). drums = rakshasas beating drums, elephants walk over him */
function kumbhSleepSet(t, wake = 0) {
  let o = `<rect width="1080" height="1920" fill="#2a1a14"/>` + F('M0,0 L1080,0 L1080,400 C800,500 300,480 0,420 Z', '#1a100c') + F('M0,1500 L1080,1500 L1080,1920 L0,1920 Z', '#3a2418');
  for (let i = 0; i < 6; i++) o += `<circle cx="${100 + i * 180}" cy="${600 + (i % 2) * 120}" r="${200 + 20 * Math.sin(t * 5 + i)}" fill="#ff9a3a" opacity="0.07"/>`;
  // the giant: a huge sleeping head on its side + a rising chest
  const br = Math.sin(t * 1.6) * 30 * (1 - wake);
  o += S(`M-100,1500 C-100,${1100 - br} 700,${1000 - br} 1180,${1150 - br} L1180,1500 Z`, '#6a3a2a');
  o += `<g transform="translate(260,1180) rotate(-8)">` + S('M-240,0 C-250,-260 230,-290 250,-40 C250,120 140,200 0,200 C-150,200 -240,120 -240,0 Z', '#8a5a3a') + S('M-250,-60 C-260,-300 240,-330 260,-80 C200,-200 -200,-200 -250,-60 Z', '#1a120c');
  if (wake < 0.5) o += ln('M-130,-20 C-100,0 -60,0 -40,-20', 8) + ln('M40,-20 C60,0 100,0 130,-20', 8) + `<ellipse cx="0" cy="110" rx="${40 + 20 * Math.abs(Math.sin(t * 1.6))}" ry="26" fill="#3a1a12" stroke="${OL}" stroke-width="4"/>`;
  else o += circ(-85, -20, 38, '#fff4dc') + circ(-85, -20, 18, '#8a1010', OL, 0) + circ(85, -20, 38, '#fff4dc') + circ(85, -20, 18, '#8a1010', OL, 0) + `<ellipse cx="0" cy="110" rx="90" ry="60" fill="#3a1a12" stroke="${OL}" stroke-width="4"/>`;
  o += S('M-60,40 C-40,70 40,70 60,40 C40,20 -40,20 -60,40 Z', '#7a4a2e') + '</g>';
  if (wake < 0.5) for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; o += txt(520 + ph * 180, 1000 - ph * 300, 60 + ph * 40, 'Z', '#fff4dc', 6).replace('<text', `<text opacity="${1 - ph}"`); }
  return o;
}
function peepalSet(t, mood = 'day') {
  let o = skyFor('ppS', mood, t) + F('M0,1350 L1080,1350 L1080,1920 L0,1920 Z', '#7a8a4a');
  o += ln('M540,1400 L520,900', 110, '#5a3a1e') + ln('M520,1000 L300,760 M520,980 L760,740 M520,920 L520,640', 50, '#5a3a1e');
  for (let i = 0; i < 70; i++) { const a = (i * 137.5) * Math.PI / 180, r = 40 + (i * 7) % 380, x = 530 + Math.cos(a) * r * 1.2, y = 640 + Math.sin(a) * r * 0.65; o += S(`M${x},${y} C${x - 22},${y - 10} ${x - 22},${y - 40} ${x},${y - 56} C${x + 22},${y - 40} ${x + 22},${y - 10} ${x},${y} Z`, i % 3 ? '#3a7a3a' : '#4a8a42', 'stroke-width="2"'); }
  return o + nightVeil(mood, 0.2);
}

/** a wide river between low banks (Ganga / any plains river). basket = a woven basket with a baby drifting on it; mood dawn/day/dusk/night */
function riverSet(t, mood = 'dusk', basket = false) {
  const night = mood === 'night';
  let o = skyFor('rvS', mood, t) + ridge(980, 140, night ? '#1a2238' : '#6a7a6a', 7);
  o += F('M0,1000 C300,980 700,990 1080,1000 L1080,1080 L0,1080 Z', night ? '#1c2a22' : '#4a6a3a') + trees(1010, 9, mood);
  o += F('M0,1060 L1080,1060 L1080,1700 L0,1700 Z', night ? '#1a2a44' : mood === 'dusk' ? '#5a6a8a' : '#4a7a9a');
  o += `<rect x="0" y="1060" width="1080" height="640" fill="${mood === 'dusk' ? '#ff9a5a' : '#bfe4ff'}" opacity="0.18"/>`;
  for (let i = 0; i < 26; i++) { const y = 1080 + (i * 37) % 600, x = ((i * 173) + t * (20 + i % 5 * 8)) % 1240 - 80; o += ln(`M${x.toFixed(0)},${y} l${60 + (i % 4) * 30},0`, 3, '#e8f4ff', `opacity="${0.18 + (i % 3) * 0.08}"`); }
  o += F('M0,1700 C300,1660 700,1680 1080,1690 L1080,1920 L0,1920 Z', night ? '#2a2418' : '#8a7a4a');
  for (let i = 0; i < 14; i++) { const x = i * 80 + 20; o += ln(`M${x},1720 l${-8 + (i % 3) * 8},-70`, 5, '#5a6a2a'); }
  if (basket) {
    const bx = 160 + ((t * 28) % 900), by = 1330 + Math.sin(t * 1.6) * 10, r = Math.sin(t * 1.2) * 3;
    o += `<g transform="translate(${bx.toFixed(1)},${by.toFixed(1)}) rotate(${r.toFixed(2)})">`;
    o += `<ellipse cx="0" cy="40" rx="150" ry="22" fill="#000" opacity="0.18"/>`;
    o += S('M-130,-10 C-120,50 120,50 130,-10 Z', '#b8823a') + S('M-130,-10 C-80,-30 80,-30 130,-10 C80,8 -80,8 -130,-10 Z', '#8a5a24');
    for (let i = -5; i <= 5; i++) o += ln(`M${i * 22},${-4} C${i * 22},18 ${i * 20},30 ${i * 18},38`, 3, '#7a4a1a');
    o += S('M-60,-16 C-60,-60 50,-62 60,-18 Z', '#f6ecd6') + circ(-30, -34, 22, '#e2a86f', OL, 3) + ln('M-38,-36 l6,0 M-24,-36 l6,0', 3);
    o += `<circle cx="-30" cy="-34" r="70" fill="#ffd35a" opacity="0.18"/>`;   // the glow of the divine armour
    o += S('M-6,-30 C10,-44 36,-40 44,-22 C30,-26 12,-24 -6,-18 Z', '#ffd35a');
    o += '</g>';
  }
  return o + nightVeil(mood, 0.25);
}

/** Surya: a huge blazing sun with slowly turning rays and a golden halo, over a warm sky (Surya dev, sunrise of a god) */
function sunSet(t) {
  let o = `<defs><radialGradient id="sunG" cx="0.5" cy="0.38" r="0.7"><stop offset="0" stop-color="#fff2c0"/><stop offset="0.35" stop-color="#ffc34a"/><stop offset="0.75" stop-color="#e8762a"/><stop offset="1" stop-color="#7a2a1a"/></radialGradient>
  <radialGradient id="sunC"><stop offset="0" stop-color="#fffbe8"/><stop offset="0.7" stop-color="#ffd860"/><stop offset="1" stop-color="#ffb030"/></radialGradient>
  <radialGradient id="sunH"><stop offset="0.45" stop-color="#fff0b0" stop-opacity="0.75"/><stop offset="1" stop-color="#fff0b0" stop-opacity="0"/></radialGradient></defs>`;
  o += `<rect width="1080" height="1920" fill="url(#sunG)"/>`;
  const cx = 540, cy = 720;
  let rays = ''; for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2 + t * 0.08, w = i % 2 ? 0.035 : 0.06, L = i % 2 ? 900 : 1300;
    rays += `<path d="M${cx},${cy} L${(cx + Math.cos(a - w) * L).toFixed(0)},${(cy + Math.sin(a - w) * L).toFixed(0)} L${(cx + Math.cos(a + w) * L).toFixed(0)},${(cy + Math.sin(a + w) * L).toFixed(0)} Z"/>`; }
  o += `<g fill="#fff3c8" opacity="0.16" style="mix-blend-mode:screen">${rays}</g>`;
  o += `<circle cx="${cx}" cy="${cy}" r="${420 + Math.sin(t * 2) * 10}" fill="url(#sunH)"/>`;
  let flares = ''; for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2 - t * 0.2, r1 = 236, r2 = 262 + (i % 3) * 14 + Math.sin(t * 3 + i) * 6;
    flares += `<path d="M${(cx + Math.cos(a - 0.05) * r1).toFixed(0)},${(cy + Math.sin(a - 0.05) * r1).toFixed(0)} L${(cx + Math.cos(a) * r2).toFixed(0)},${(cy + Math.sin(a) * r2).toFixed(0)} L${(cx + Math.cos(a + 0.05) * r1).toFixed(0)},${(cy + Math.sin(a + 0.05) * r1).toFixed(0)} Z"/>`; }
  o += `<g fill="#ffd860" stroke="${OL}" stroke-width="3">${flares}</g>`;
  o += `<circle cx="${cx}" cy="${cy}" r="240" fill="url(#sunC)" stroke="${OL}" stroke-width="5"/>`;
  o += `<path d="M${cx - 150},${cy - 120} C${cx - 90},${cy - 190} ${cx + 10},${cy - 200} ${cx + 70},${cy - 170}" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round" opacity="0.5"/>`;
  o += F('M0,1560 C200,1500 420,1540 560,1500 C720,1460 900,1520 1080,1490 L1080,1920 L0,1920 Z', '#6a2a1e') + F('M0,1700 C300,1650 700,1690 1080,1660 L1080,1920 L0,1920 Z', '#3a1612');
  return o;
}

/** 3D-rendered background plates (engine/assets/plates/*.jpg, made with three.js, 15% larger than the frame).
 *  The plate drifts slowly (parallax-like), with live fog and fire flicker on top. names: camp, banyan, fort, burning */
function plateSet(name, t, o = {}) {
  const dx = Math.sin(t * 0.13) * 40 - 81, dy = Math.cos(t * 0.11) * 26 - 144, k = 1 + 0.03 * Math.sin(t * 0.07);
  const SQ = typeof PLATE_SEQ !== 'undefined' && PLATE_SEQ[name];
  if (SQ) {   // a real 3D camera move: one rendered frame per video frame, the move spread over the shot (up to 6 s)
    const lt = globalThis.SHOT_LT || 0, d = Math.max(1, Math.min(6, globalThis.SHOT_D || 3)), off = o.seqStart != null ? o.seqStart : 0;
    const u = Math.min(1, off + (lt / d) * (1 - off) * Math.min(1, d / 6) * 1.0);
    const idx = Math.min(SQ - 1, Math.max(0, Math.round(u * (SQ - 1))));
    let out = `<image href="assets/seq/${name}/f${String(idx).padStart(3, '0')}.jpg" x="0" y="0" width="1080" height="1920" preserveAspectRatio="none"/>`;
    if (name === 'burning' || name === 'camp') out += `<rect width="1080" height="1920" fill="#ff6a1a" opacity="${(0.03 + 0.03 * Math.abs(Math.sin(t * 7.3) * Math.sin(t * 3.1))).toFixed(3)}" style="mix-blend-mode:screen"/>`;
    return out;
  }
  let out = `<rect width="1080" height="1920" fill="#05060c"/><g transform="translate(540,960) scale(${k.toFixed(4)}) translate(-540,-960)"><image href="assets/plates/${name}.jpg" x="${dx.toFixed(1)}" y="${dy.toFixed(1)}" width="1242" height="2208" preserveAspectRatio="none"/></g>`;
  if (name === 'burning' || name === 'camp') out += `<rect width="1080" height="1920" fill="#ff6a1a" opacity="${(0.04 + 0.04 * Math.abs(Math.sin(t * 7.3) * Math.sin(t * 3.1))).toFixed(3)}" style="mix-blend-mode:screen"/>`;
  for (let i = 0; i < 4; i++) { const x = ((t * (18 + i * 7) + i * 300) % 1600) - 260; out += `<ellipse cx="${x.toFixed(0)}" cy="${1350 + i * 110}" rx="420" ry="70" fill="${name === 'burning' ? '#3a1a10' : '#8a96c0'}" opacity="0.09"/>`; }
  return out;
}
