// PLACES 4: animals, the sky, Samudra Manthan, more forts.
//   animals (profile, facing right, feet at (0,0)): deerSVG (golden deer) · boarSVG · elephantSVG (war elephant, howdah) · vultureSVG (Jatayu) · pushpakSVG
//   sets: sky / skyDusk / skyNight · manthan / manthanPoison (Samudra Manthan) · vishalgad · panhala / panhalaNight
//   props: chhatraSVG (royal umbrella of Mewar)

function deerSVG(ph = 0, run = false, gold = true) {
  const c = gold ? '#f0b830' : '#b8804a', cd = gold ? '#c88a18' : '#8a5a2a', a = run ? Math.sin(ph) * 28 : 0;
  const leg = (x, ang) => ln(`M${x},-120 L${x + Math.sin(ang * Math.PI / 180) * 60},-60 L${x + Math.sin(ang * 1.4 * Math.PI / 180) * 70},0`, 12, OL) + ln(`M${x},-120 L${x + Math.sin(ang * Math.PI / 180) * 60},-60 L${x + Math.sin(ang * 1.4 * Math.PI / 180) * 70},0`, 7, cd);
  let o = leg(-70, a) + leg(-50, -a) + leg(60, -a) + leg(80, a);
  o += S('M-110,-150 C-110,-200 90,-210 110,-160 C120,-120 90,-110 60,-110 L-80,-110 C-105,-115 -110,-130 -110,-150 Z', c);
  for (const [x, y] of [[-60, -170], [-20, -150], [20, -175], [60, -150], [-40, -130], [30, -135]]) o += circ(x, y, 9, '#fff4c0', 'none', 0);
  o += S('M80,-170 C90,-220 110,-260 130,-270 L160,-250 C150,-230 130,-200 115,-160 Z', c) + S('M125,-272 C150,-290 190,-280 195,-262 C190,-248 165,-246 150,-250 Z', c);
  o += ln('M140,-282 C130,-320 150,-340 140,-360 M145,-282 C165,-310 175,-320 190,-330 M138,-320 L120,-335', 5, '#8a5a2a') + circ(168, -268, 4, OL, 'none', 0) + S('M-110,-150 C-130,-160 -135,-140 -118,-132 Z', '#fff4dc', 'stroke-width="3"');
  return o;
}
function boarSVG(ph = 0, run = false) {
  const a = run ? Math.sin(ph) * 25 : 0;
  const leg = (x, ang) => ln(`M${x},-70 L${x + Math.sin(ang * Math.PI / 180) * 40},0`, 18, OL) + ln(`M${x},-70 L${x + Math.sin(ang * Math.PI / 180) * 40},0`, 11, '#3a2a22');
  let o = leg(-80, a) + leg(-50, -a) + leg(60, -a) + leg(90, a);
  o += S('M-140,-90 C-150,-200 90,-230 150,-140 C170,-100 140,-60 100,-60 L-110,-60 C-140,-65 -140,-80 -140,-90 Z', '#4a3a30');
  for (let i = 0; i < 8; i++) o += ln(`M${-100 + i * 26},-190 l8,-26`, 5, '#2a1e18');
  o += S('M130,-150 C170,-150 210,-120 214,-96 L196,-86 C170,-90 150,-100 130,-110 Z', '#5a4a3e') + S('M196,-110 C214,-130 222,-150 214,-160 C206,-140 196,-128 186,-116 Z', '#f2ece0', 'stroke-width="2"') + circ(160, -136, 5, '#ff4a2a', 'none', 0);
  return o;
}
function elephantSVG(ph = 0, walk = true, howdah = true, col = '#8a8a8e') {
  const a = walk ? Math.sin(ph) * 14 : 0, sw = Math.sin(ph * 0.5) * 10;
  const leg = (x, ang) => S(`M${x - 34},-200 L${x + 34},-200 L${x + 30 + ang},0 L${x - 30 + ang},0 Z`, col);
  let o = leg(-150, a) + leg(-70, -a) + leg(90, -a) + leg(170, a);
  o += S('M-230,-250 C-240,-470 230,-500 260,-300 C270,-220 220,-180 180,-180 L-190,-180 C-225,-190 -230,-220 -230,-250 Z', col);
  o += S(`M230,-380 C320,-420 360,-340 340,-260 C330,-200 ${320 + sw},-120 ${300 + sw},-40 C${290 + sw},-20 ${270 + sw},-24 ${272 + sw},-44 C${290 + sw},-120 300,-200 290,-260 Z`, col);
  o += S('M200,-400 C150,-460 120,-380 150,-300 C170,-280 200,-300 210,-330 Z', '#7a7a80') + circ(290, -360, 7, OL, 'none', 0) + S('M310,-270 C340,-260 360,-230 352,-214 C330,-230 316,-244 300,-250 Z', '#f2ece0', 'stroke-width="3"');
  o += S('M-150,-470 L120,-470 L140,-360 L-170,-360 Z', '#8a1f2a') + ln('M-170,-380 L140,-380', 8, GOLD);
  if (howdah) o += S('M-120,-470 L-120,-600 C-60,-660 60,-660 100,-600 L100,-470 Z', GOLD) + S('M-100,-470 L-100,-580 L80,-580 L80,-470 Z', '#c8202f', 'stroke-width="3"');
  return o;
}
function vultureSVG(flap = 0, col = '#5a4030') {
  const w = Math.sin(flap) * 60;
  let o = S(`M-20,-40 C-200,${-120 - w} -420,${-60 - w * 1.4} -520,${20 - w * 1.6} C-380,${10 - w} -260,40 -60,10 Z`, col) + S(`M20,-40 C200,${-120 - w} 420,${-60 - w * 1.4} 520,${20 - w * 1.6} C380,${10 - w} 260,40 60,10 Z`, col);
  for (let i = 1; i < 6; i++) o += ln(`M${-90 * i},${-20 - (i * w) / 4} l-30,${40 + i * 6}`, 4, '#3a2818') + ln(`M${90 * i},${-20 - (i * w) / 4} l30,${40 + i * 6}`, 4, '#3a2818');
  o += S('M-70,-30 C-80,-110 80,-110 70,-30 C60,30 -60,30 -70,-30 Z', '#6a4a36') + S('M-30,-90 C-30,-150 40,-150 40,-100 Z', '#f2e6d0') + S('M30,-120 C70,-120 90,-100 80,-86 C70,-96 50,-100 36,-100 Z', GOLD) + circ(20, -118, 5, OL, 'none', 0);
  o += S('M-30,-100 C-50,-90 -40,-60 -20,-70 Z', '#f2e6d0', 'stroke-width="2"');   // white ruff
  return o;
}
function pushpakSVG(t) {
  let o = S('M-280,40 C-200,120 200,120 300,30 L240,-10 L-230,-10 Z', GOLD) + ln('M-230,20 L240,20', 6, '#b8862a');
  for (let i = 0; i < 5; i++) o += S(`M${-200 + i * 100},-10 L${-200 + i * 100},-140 L${-150 + i * 100},-140 L${-150 + i * 100},-10 Z`, '#f2d27a', 'stroke-width="3"');
  o += S('M-220,-140 C-120,-260 120,-260 240,-140 Z', GOLD) + circ(10, -240, 18, '#c8202f');
  for (let i = 0; i < 6; i++) { const ph = (t * 2 + i / 6) % 1; o += `<ellipse cx="${-260 - ph * 220}" cy="${60 + Math.sin(i) * 20}" rx="${50 + ph * 40}" ry="20" fill="#fff6e6" opacity="${0.6 * (1 - ph)}"/>`; }
  return o;
}
function chhatraSVG(k = 1) {
  return `<g transform="scale(${k})">` + ln('M0,-300 L0,500', 14, '#5a3a1e') + S('M-330,-160 C-300,-380 300,-380 330,-160 C220,-200 110,-200 0,-170 C-110,-200 -220,-200 -330,-160 Z', '#c8202f') +
    F('M-330,-160 C-300,-380 -100,-380 0,-370 C-120,-330 -220,-250 -330,-160 Z', '#e8403f', 'opacity="0.6"') + ln('M-330,-160 C-220,-200 -110,-200 0,-170 C110,-200 220,-200 330,-160', 12, GOLD) +
    [-300, -200, -100, 0, 100, 200, 300].map((x) => ln(`M${x},${-170 + Math.abs(x) * 0.03} l0,40`, 5, GOLD) + circ(x, -126 + Math.abs(x) * 0.03, 8, GOLD)).join('') + circ(0, -372, 22, GOLD) + '</g>';
}

function skySet(t, mood = 'day') {
  let o = skyFor('skS', mood, t);
  for (let i = 0; i < 7; i++) { const x = ((i * 260 + t * 40) % 1500) - 250, y = 300 + (i * 211) % 1300; o += cloud(x, y, 1 + (i % 3) * 0.4, mood === 'night' ? '#3a4466' : mood === 'dusk' ? '#f2b8a0' : '#fff6e6'); }
  return o + F('M0,1700 C300,1660 760,1680 1080,1700 L1080,1920 L0,1920 Z', mood === 'night' ? '#141c2a' : '#4a6a8a', 'opacity="0.6"');
}

/** Samudra Manthan: Mandara mountain on Kurma, Vasuki wound round it, devas pull one side, asuras the other. poison = the halahal rises */
function manthanSet(t, poison = false) {
  let o = skyFor('mnS', poison ? 'night' : 'dusk', t);
  o += F('M0,1150 L1080,1150 L1080,1920 L0,1920 Z', poison ? '#14283a' : '#2a6a9a');
  for (let i = 0; i < 10; i++) { const ph = (t * 0.6 + i / 10) * Math.PI * 2; o += `<ellipse cx="${540 + Math.cos(ph) * (180 + i * 30)}" cy="${1280 + Math.sin(ph) * (40 + i * 6)}" rx="70" ry="14" fill="#d8eef8" opacity="0.5"/>`; }
  // Kurma, the great turtle, under the mountain
  o += S('M330,1320 C330,1220 750,1220 750,1320 C700,1370 380,1370 330,1320 Z', '#5a7a4a') + S('M740,1300 C790,1280 820,1300 810,1320 C790,1330 760,1325 740,1315 Z', '#7a9a5a');
  // Mandara mountain, turning
  const r = Math.sin(t * 3) * 3;
  o += `<g transform="rotate(${r},540,1240)">` + S('M380,1260 L470,700 L540,560 L610,700 L700,1260 Z', '#7a6a5a') + F('M540,560 L610,700 L700,1260 L600,1260 Z', '#5a4c40', 'opacity="0.7"') + ln('M540,560 L540,480', 6) + '</g>';
  // Vasuki: wound round the mountain, stretched out to both sides
  for (let i = 0; i < 4; i++) { const y = 800 + i * 110; o += ln(`M420,${y + 30} C480,${y - 10} 600,${y - 10} 660,${y + 30}`, 34, OL) + ln(`M420,${y + 30} C480,${y - 10} 600,${y - 10} 660,${y + 30}`, 24, '#3a7a5a'); }
  const pull = Math.sin(t * 3) * 30;
  o += ln(`M420,1130 C300,1100 140,${1080 + pull} -40,${1060 + pull}`, 34, OL) + ln(`M420,1130 C300,1100 140,${1080 + pull} -40,${1060 + pull}`, 24, '#3a7a5a');
  o += ln(`M660,1130 C780,1100 940,${1080 - pull} 1120,${1060 - pull}`, 34, OL) + ln(`M660,1130 C780,1100 940,${1080 - pull} 1120,${1060 - pull}`, 24, '#3a7a5a') + S(`M1040,${1030 - pull} C1080,${1010 - pull} 1110,${1040 - pull} 1100,${1070 - pull} L1060,${1080 - pull} Z`, '#3a7a5a');
  // devas (gold) on the left, asuras (dark) on the right, pulling
  for (let i = 0; i < 4; i++) { o += mavla(60 + i * 80, 1120 + pull * 0.3, 0.7, t * 3 + i, 'devta'); o += mavla(1020 - i * 80, 1120 - pull * 0.3, 0.7, t * 3 + i, 'kaurava'); }
  if (poison) { for (let i = 0; i < 8; i++) { const ph = (t * 0.25 + i / 8) % 1; o += `<circle cx="${540 + Math.sin(i * 2 + ph * 4) * 160}" cy="${1200 - ph * 1100}" r="${80 + ph * 180}" fill="#1a4a2a" opacity="${0.55 * (1 - ph)}"/>`; } o += `<rect width="1080" height="1920" fill="#0a2a14" opacity="0.25"/>`; }
  return o;
}

function vishalgadSet(t, mood = 'dusk') {
  let o = skyFor('vgS2', mood, t) + ridge(1150, 220, mood === 'night' ? '#1a2238' : '#7a8aa0', 8);
  o += hillFort(t, mood, [[180, 880], [380, 800], [600, 790], [820, 860]], { bast: [0, 1, 2, 3], depth: 230, spread: 260 });
  o += flagAt(520, 790, t) + valley(mood) + trees(1560, 12, mood) + mist(t, 1380, 4, mood === 'night' ? 0.06 : 0.22);
  return o + nightVeil(mood, 0.2);
}
function panhalaSet(t, mood = 'dusk') {
  const night = mood === 'night';
  let o = skyFor('phS', mood, t) + ridge(1100, 200, night ? '#1a2238' : '#7a8aa0', 9);
  o += hillFort(t, mood, [[60, 900], [300, 840], [560, 820], [820, 850], [1040, 920]], { bast: [0, 1, 2, 3, 4], depth: 200, spread: 120 });
  o += flagAt(560, 820, t);
  // Siddi Jauhar's siege camp all around the foot of the hill
  for (let i = 0; i < 18; i++) { const x = (i * 63) % 1080, y = 1420 + (i % 4) * 50, s = 0.6 + (i % 3) * 0.2; o += S(`M${x - 40 * s},${y} L${x},${y - 50 * s} L${x + 40 * s},${y} Z`, night ? '#3a3a30' : '#e8e0c8', 'stroke-width="2"'); if (night) o += `<circle cx="${x + 30}" cy="${y}" r="12" fill="#ff9a3a" opacity="0.6"/>`; }
  return o + valley(mood, 1600) + nightVeil(mood, 0.25);
}
