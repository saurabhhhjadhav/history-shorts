// PLACES 3: places and story pictures for the episode batches (same flat ink style).
//   tapasya / tapasyaNight   a forest clearing with a blazing yagna fire (penance, boons)
//   chamkaur / chamkaurNight a small mud-brick garhi on a mound in the Punjab plains, a saffron Nishan Sahib, enemy tents all round
//   thandaBurj               Sirhind's cold tower on a winter night: tall stone tower, mist, bare trees
//   gurdwara                 a white gurdwara with gold domes at dawn (Fatehgarh Sahib)
//   tailPath                 a forest path blocked by a huge old monkey's tail (Bhim and Hanuman)
// helpers used by scenes: bowSnap(), kailashMass()

function tapasyaSet(t, mood = 'night') {
  const night = mood === 'night';
  let o = skyFor('tpS', night ? 'night' : 'dusk', t) + ridge(1100, 200, night ? '#141c30' : '#5a4a6a', 4);
  o += F('M0,1150 L1080,1150 L1080,1920 L0,1920 Z', night ? '#1a1a14' : '#4a3a2a');
  for (let i = 0; i < 7; i++) { const x = i * 180 - 40; o += ln(`M${x},1200 L${x + 10},${800 + (i % 3) * 60}`, 26, '#2a1a10') + `<ellipse cx="${x + 10}" cy="${760 + (i % 3) * 60}" rx="140" ry="90" fill="${night ? '#0e1a10' : '#1e3a20'}" stroke="${OL}" stroke-width="4"/>`; }
  // the yagna kund: a stepped square pit with a roaring fire
  o += S('M300,1420 L780,1420 L740,1340 L340,1340 Z', '#8a5a3a') + S('M340,1340 L740,1340 L710,1290 L370,1290 Z', '#a06a42');
  const f = (k, w, h, c) => { let p = ''; for (let i = 0; i < 7; i++) { const x = 400 + i * 47, hh = h * (0.7 + 0.3 * Math.sin(t * (9 + i) + i * 2)); p += S(`M${x - w},1300 C${x - w - 10},${1300 - hh * 0.5} ${x - 6},${1300 - hh * 0.75} ${x},${1300 - hh} C${x + 6},${1300 - hh * 0.75} ${x + w + 10},${1300 - hh * 0.5} ${x + w},1300 Z`, c, `stroke-width="${k}"`); } return p; };
  o += `<circle cx="540" cy="1180" r="${420 + 30 * Math.sin(t * 7)}" fill="#ff9a3a" opacity="0.18"/>` + f(3, 40, 380, '#ff6a1a') + f(0, 22, 240, '#ffd35a');
  for (let i = 0; i < 12; i++) { const ph = (t * 0.7 + i / 12) % 1; o += circ(420 + (i * 47) % 260, 1250 - ph * 700, 5, '#ffcf6a', 'none', 0); }
  for (let i = 0; i < 4; i++) { const ph = (t * 0.15 + i / 4) % 1; o += `<circle cx="${540 + Math.sin(ph * 5 + i) * 60}" cy="${900 - ph * 600}" r="${60 + ph * 90}" fill="#6a6a6a" opacity="${0.35 * (1 - ph)}"/>`; }
  return o + F('M0,1420 L1080,1420 L1080,1920 L0,1920 Z', night ? '#141410' : '#3a2e22');
}

function chamkaurSet(t, mood = 'dusk') {
  const night = mood === 'night';
  let o = skyFor('ckS', mood, t);
  o += F('M0,1100 C300,1080 760,1090 1080,1100 L1080,1920 L0,1920 Z', night ? '#1a2016' : '#9a9060');   // Punjab plains
  // enemy tents and fires all around
  for (let i = 0; i < 16; i++) { const x = (i * 71) % 1080, y = 1140 + (i % 4) * 40, s = 0.6 + (i % 4) * 0.15; o += S(`M${x - 40 * s},${y} L${x},${y - 50 * s} L${x + 40 * s},${y} Z`, night ? '#3a3a30' : '#e8e0c8', 'stroke-width="2"'); if (night) o += `<circle cx="${x + 30}" cy="${y}" r="12" fill="#ff9a3a" opacity="0.6"/>`; }
  // the mound and the small garhi (mud-brick haveli fort)
  o += S('M180,1500 C300,1280 780,1280 900,1500 Z', night ? '#2a2418' : '#8a7a4a');
  const mud = night ? '#5a4030' : '#b07a4a', mudD = night ? '#3a2a1e' : '#8a5a34';
  o += S('M330,1330 L330,1060 L750,1060 L750,1330 Z', mud) + F('M330,1060 L400,1060 L400,1330 L330,1330 Z', mudD, 'opacity="0.6"');
  for (let i = 0; i < 8; i++) o += S(`M${336 + i * 52},1060 l0,-30 l36,0 l0,30 Z`, mud, 'stroke-width="3"');
  for (const x of [310, 770]) o += S(`M${x - 50},1340 L${x - 50},1010 C${x - 50},980 ${x + 50},980 ${x + 50},1010 L${x + 50},1340 Z`, mud);
  o += S('M510,1330 L510,1220 C510,1190 570,1190 570,1220 L570,1330 Z', '#2a1a10');
  for (const [x, y] of [[420, 1140], [660, 1140]]) o += `<rect x="${x}" y="${y}" width="24" height="34" fill="${night ? '#ffb347' : '#2a1a10'}" stroke="${OL}" stroke-width="3"/>`;
  // the Nishan Sahib: a tall pole with a saffron triangular flag
  o += ln('M540,1060 L540,700', 8, '#3a2414') + S(`M540,706 C600,${716 + Math.sin(t * 4) * 8} 650,${736 + Math.sin(t * 4 + 1) * 8} 700,760 L540,830 Z`, '#ff8a1e', 'stroke-width="3"') + circ(540, 696, 10, GOLD);
  return o + nightVeil(mood, 0.25);
}

function thandaBurjSet(t, mood = 'night') {
  let o = skyFor('tbS', 'night', t) + `<rect width="1080" height="1920" fill="#3a4a7a" opacity="0.25"/>`;
  o += F('M0,1400 L1080,1400 L1080,1920 L0,1920 Z', '#1a1e26');
  for (let i = 0; i < 5; i++) { const x = 80 + i * 240; o += ln(`M${x},1400 L${x},1060`, 10, '#1a140e') + ln(`M${x},1200 l-60,-90 M${x},1150 l50,-80 M${x},1100 l-40,-70`, 5, '#1a140e'); }
  // the cold tower: tall, round, stone, one small barred window high up
  o += S('M330,1420 L360,560 L720,560 L750,1420 Z', '#4a4e58');
  for (let r = 0; r < 10; r++) o += ln(`M${340 + r * 3},${620 + r * 80} L${740 - r * 3},${620 + r * 80}`, 3, '#2e3038');
  for (let i = 0; i < 6; i++) o += S(`M${362 + i * 60},560 l0,-50 l40,0 l0,50 Z`, '#4a4e58', 'stroke-width="3"');
  o += S('M510,760 L570,760 L570,860 L510,860 Z', '#0e1016') + ln('M530,760 L530,860 M550,760 L550,860', 4, '#7a808a');
  // freezing mist and wind
  for (let i = 0; i < 5; i++) { const x = ((i * 300 + t * 60) % 1500) - 300; o += `<ellipse cx="${x}" cy="${1250 + i * 50}" rx="380" ry="40" fill="#cfd8ea" opacity="0.14"/>`; }
  for (let i = 0; i < 40; i++) { const ph = (t * 0.3 + i * 0.07) % 1; o += circ((i * 131 + t * 40) % 1080, ph * 1500, 2.5, '#e8eef8', 'none', 0); }
  return o;
}

function gurdwaraSet(t, mood = 'dawn') {
  let o = skyFor('gdS', mood, t);
  o += F('M0,1240 L1080,1240 L1080,1920 L0,1920 Z', '#d8d0c0');
  const w = '#f6f2ea', wd = '#dcd4c6';
  o += S('M200,1240 L200,880 L880,880 L880,1240 Z', w) + F('M200,880 L260,880 L260,1240 L200,1240 Z', wd);
  for (let i = 0; i < 5; i++) o += S(`M${250 + i * 125},1240 L${250 + i * 125},1060 C${250 + i * 125},1010 ${330 + i * 125},1010 ${330 + i * 125},1060 L${330 + i * 125},1240 Z`, '#e8c070');
  // gold domes with finials
  const dome = (x, y, r) => S(`M${x - r},${y} C${x - r},${y - r * 1.3} ${x - r * 0.2},${y - r * 1.6} ${x},${y - r * 1.9} C${x + r * 0.2},${y - r * 1.6} ${x + r},${y - r * 1.3} ${x + r},${y} Z`, GOLD) + ln(`M${x},${y - r * 1.9} L${x},${y - r * 2.3}`, 4) + circ(x, y - r * 2.3, r * 0.08, GOLD);
  o += S('M380,880 L380,780 L700,780 L700,880 Z', w) + dome(540, 780, 130) + dome(260, 880, 50) + dome(820, 880, 50);
  // the sarovar reflecting
  o += F('M120,1380 L960,1380 L960,1560 L120,1560 Z', '#7ab0d0') + ln('M200,1450 L420,1450 M620,1480 L860,1480', 4, '#e8f4fa', 'opacity="0.7"');
  o += ln('M940,1240 L940,880', 7, '#3a2414') + S(`M940,886 C990,${896 + Math.sin(t * 4) * 6} 1030,912 1070,930 L940,990 Z`, '#ff8a1e', 'stroke-width="3"');
  return o;
}

function tailPathSet(t, mood = 'day') {
  let o = skyFor('tpaS', mood, t);
  o += F('M0,900 L1080,900 L1080,1920 L0,1920 Z', '#2f5a32');
  for (let i = 0; i < 9; i++) { const x = (i * 137) % 1080, s = 0.8 + (i % 3) * 0.3; o += ln(`M${x},1100 L${x},${760 - s * 60}`, 30 * s, '#4a2e1a') + `<ellipse cx="${x}" cy="${700 - s * 60}" rx="${150 * s}" ry="${110 * s}" fill="${i % 2 ? '#2a5a2e' : '#3a6a34'}" stroke="${OL}" stroke-width="4"/>`; }
  o += F('M380,1920 C420,1500 480,1200 500,1000 L580,1000 C600,1200 660,1500 700,1920 Z', '#a08a5a');
  // the huge old tail lying across the path, its tip twitching
  const tw = Math.sin(t * 2) * 14;
  o += ln(`M-40,1420 C200,1380 420,1460 640,1400 C820,1350 960,${1300 + tw} 1040,${1220 + tw}`, 70, OL) + ln(`M-40,1420 C200,1380 420,1460 640,1400 C820,1350 960,${1300 + tw} 1040,${1220 + tw}`, 56, '#9a8a7a');
  for (let i = 0; i < 12; i++) { const x = 20 + i * 85; o += ln(`M${x},${1405 + Math.sin(i) * 10} l12,-18`, 3, '#6a5e52'); }
  return o + nightVeil(mood, 0.25);
}

/** Shiva's great bow on its stand, snapping in two at u > 0 (u = time since the snap) */
function bowSnap(t, u) {
  let o = '';
  const half = (dir) => { const a = u > 0 ? dir * (20 * ease(Math.min(1, u * 2))) : 0, dy = u > 0 ? 60 * ease(Math.min(1, u * 1.5)) : 0;
    return `<g transform="translate(540,${900 + dy}) rotate(${a}) scale(1.1,0.9)">` + (dir < 0 ? ln('M0,0 C-200,-60 -380,-140 -480,-60', 30, OL) + ln('M0,0 C-200,-60 -380,-140 -480,-60', 18, '#8a5a2a') + circ(-480, -60, 16, GOLD) : ln('M0,0 C200,-60 380,-140 480,-60', 30, OL) + ln('M0,0 C200,-60 380,-140 480,-60', 18, '#8a5a2a') + circ(480, -60, 16, GOLD)) + '</g>'; };
  o += S('M300,1060 L780,1060 L740,1000 L340,1000 Z', GOLD_D) + S('M340,1000 L740,1000 L720,960 L360,960 Z', GOLD);
  o += half(-1) + half(1);
  if (u <= 0) o += ln('M68,840 L1012,840', 3, '#f3ead6');
  else if (u < 0.6) o += `<circle cx="540" cy="900" r="${400 * u}" fill="#fff6c8" opacity="${0.8 * (1 - u / 0.6)}"/>` + star(540, 900, 160 * (1 - u), '#fff');
  return o;
}

/** Mount Kailash shaking, lifted from below. lift 0..1 = how far it is raised, press 0..1 = Shiva's toe pressing it back */
function kailashMass(t, lift, press) {
  const a = (Math.sin(t * 13) * 2 + Math.sin(t * 7) * 1.5) * lift * (1 - press), dy = -60 * lift * (1 - press) + 80 * press;
  let o = `<g transform="translate(540,${900 + dy}) rotate(${a})">` + S('M-560,300 L-220,-420 L-60,-300 L80,-620 L260,-330 L560,300 Z', '#dfe6f2') + F('M80,-620 L-60,-300 L40,-260 L120,-420 Z', '#b8c4d8') + F('M-220,-420 L-560,300 L-300,300 L-160,-200 Z', '#c4cee0');
  o += S('M-140,-300 L-60,-300 L-40,-250 L-160,-250 Z', '#fff') + S('M60,-560 L110,-560 L130,-500 L40,-500 Z', '#fff') + '</g>';
  if (press > 0) o += `<g transform="translate(560,${290 - 120 * (1 - press)})">` + S('M-40,0 C-40,-60 40,-60 40,0 Z', '#9fbcd8') + '</g>';   // Shiva's toe from above
  return o;
}

/** Surat, 1664: the Mughal port on the Tapti: riverside castle with round bastions, merchants' havelis, domes, ships */
function suratSet(t, mood = 'day') {
  const night = mood === 'night', st = night ? '#5a4e44' : '#d8c4a0', stD = night ? '#3a322c' : '#b89c74';
  let o = skyFor('srS', mood, t);
  // town skyline: flat-roofed havelis, domes, a minaret
  for (let i = 0; i < 9; i++) { const x = i * 125 - 20, h = 160 + (i * 53) % 120; o += S(`M${x},1060 L${x},${1060 - h} L${x + 110},${1060 - h} L${x + 110},1060 Z`, i % 2 ? st : stD, 'stroke-width="3"'); for (let w = 0; w < 2; w++) o += `<rect x="${x + 20 + w * 46}" y="${1060 - h + 30}" width="24" height="34" rx="10" fill="${night ? '#ffb347' : '#5a3a24'}" stroke="${OL}" stroke-width="2"/>`; }
  for (const [x, r] of [[260, 60], [700, 50]]) o += S(`M${x - r},${880} C${x - r},${880 - r * 1.3} ${x + r},${880 - r * 1.3} ${x + r},880 Z`, night ? '#6a6a5a' : '#f2ece0', 'stroke-width="3"');
  o += S('M880,1060 L880,720 L910,720 L910,1060 Z', st, 'stroke-width="3"') + S('M872,720 C872,690 918,690 918,720 Z', st, 'stroke-width="3"');
  // the castle by the river: walls and four round bastions
  o += S('M120,1200 L120,1040 L620,1040 L620,1200 Z', night ? '#4a4038' : '#9a8670');
  for (const x of [120, 290, 450, 620]) o += S(`M${x - 46},1210 L${x - 46},1000 C${x - 46},976 ${x + 46},976 ${x + 46},1000 L${x + 46},1210 Z`, night ? '#4a4038' : '#9a8670');
  for (let i = 0; i < 12; i++) o += S(`M${100 + i * 44},1040 l0,-24 l28,0 l0,24 Z`, night ? '#4a4038' : '#9a8670', 'stroke-width="2"');
  o += ln('M370,1040 L370,880', 5, '#3a2414') + S(`M370,884 C410,${890 + Math.sin(t * 4) * 6} 440,900 470,910 L370,950 Z`, '#2f6a4a', 'stroke-width="3"');
  // the Tapti river and ships
  o += F('M0,1210 L1080,1210 L1080,1920 L0,1920 Z', night ? '#1a2a4a' : '#5a9ac0');
  for (let i = 0; i < 7; i++) o += ln(`M${(i * 173 + t * 25) % 1200 - 60},${1290 + i * 70} l140,0`, 4, '#d8eef8', 'opacity="0.6"');
  for (const [x, y, s] of [[760, 1330, 1.1], [180, 1460, 0.9], [920, 1520, 0.8]]) { const b = Math.sin(t * 2 + x) * 6 * s;
    o += S(`M${x - 140 * s},${y + b} C${x - 110 * s},${y + 60 * s + b} ${x + 110 * s},${y + 60 * s + b} ${x + 150 * s},${y - 10 * s + b} Z`, '#6a3a1e') + ln(`M${x},${y + b} L${x},${y - 220 * s + b}`, 5 * s, '#4a2a14') + S(`M${x + 6 * s},${y - 210 * s + b} C${x + 90 * s},${y - 170 * s + b} ${x + 90 * s},${y - 70 * s + b} ${x + 6 * s},${y - 40 * s + b} Z`, '#f2ece0', 'stroke-width="3"'); }
  return o + nightVeil(mood, 0.25);
}
