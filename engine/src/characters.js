// CHARACTERS: one builder for every person or god. A character = a parameter object -> SVG, front view, half body.
// character(p, x, y, scale, state): (x, y) = centre of the face (body reaches ~1700 px below at scale 1).
// state (animate from time): { blink 0..1, squint 0..1, mouth 0..20, tilt deg, armA deg (0 = arms wide, 72 = down, -30 = raised;
//   only when p.armsOpen), look px (pupils), breathe -1..1, smile 0..1 }
// Parameters (all optional except skin/cloth): see CAST below for complete examples and docs/CHARACTERS in EPISODE_GUIDE.md.
//   skin skinShade cloth clothShade trim hair iris browUp beard('pointed'|'full'|null) moustache(true/false)
//   turban('maratha'|'rajput'|'round'|'mukut'|'peacock'|'jata'|'helmet'|'none'|'veil') turbanColor turbanShade plume(false hides kalgi)
//   female bare(bare chest) armor sash sashShade pearls earring mark('tilak'|'urdhva'|'tripundra'|'bindi'|null) tilak(legacy)
//   face('human'|'monkey'|'elephant') heads(10 = Ravana) halo prop('bow'|'gada'|'trishul'|'flute'|'snake'|'garland'|'chakra'|'sword'|'conch')
//   broad armsOpen mouthOpen look veil(colour) hairLong
const OL = '#2a1a10';                    // outline ink
const S = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const F = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;   // no outline (shading)
const ln = (d, w = 4, c = OL, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const circ = (x, y, r, fill, stroke = OL, w = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const GOLD = '#e2b13c', GOLD_D = '#b8862a';

function pearls(cx, cy, rx, ry, n, r, a0 = 0.12, a1 = 0.88) {
  let o = ''; for (let i = 0; i < n; i++) { const a = Math.PI * (a0 + (a1 - a0) * i / (n - 1)); o += circ(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, r, '#fbf6ea', '#9c8a6a', 1.5) + circ(cx + Math.cos(a) * rx - r * 0.3, cy + Math.sin(a) * ry - r * 0.3, r * 0.35, '#fff', 'none', 0); }
  return o;
}

/** character bust/half body, front view */
function character(p, x, y, k = 1, st = {}) {
  p = Object.assign({ skin: '#e2a86f', skinShade: '#c48551', cloth: '#f4e8cc', clothShade: '#dccaa4', trim: GOLD, hair: '#1c120c', iris: '#5a3a1e', browUp: 0, look: 0, mouthOpen: 0 }, p);
  const g = []; const A = Object.assign({ blink: 0, squint: 0, mouth: p.mouthOpen, tilt: 0, armA: 0, look: p.look, breathe: 0, smile: 0 }, st);
  const skin = p.skin, skinS = p.skinShade;
  const cloth = p.bare ? skin : p.cloth, clothS = p.bare ? skinS : p.clothShade, trim = p.trim;
  const sw = p.broad ? 330 : p.female ? 250 : 280;
  // ---- behind the body: halo, long hair, big props ----
  if (p.halo) g.push(`<circle cx="0" cy="-60" r="330" fill="#fff3b0" opacity="0.35"/><circle cx="0" cy="-60" r="250" fill="none" stroke="${GOLD}" stroke-width="14" opacity="0.9"/><circle cx="0" cy="-60" r="230" fill="#fff8d6" opacity="0.35"/>`);
  if (p.prop === 'bow') g.push(`<g transform="translate(-200,200) rotate(-18)">${bowSVG()}</g>`);
  if (p.prop === 'trishul') g.push(`<g transform="translate(300,-80) rotate(8)">${trishulSVG()}</g>`);
  if (p.prop === 'gada') g.push(`<g transform="translate(250,180) rotate(28)">${gadaSVG()}</g>`);
  if (p.female || p.hairLong) g.push(S(`M-150,-80 C-200,100 -230,400 -200,760 L200,760 C230,400 200,100 150,-80 Z`, p.hair));
  if (p.face === 'monkey' && p.tail !== false) { const w = Math.sin((A.t || 0) * 2.2) * 25;   // vanara tail curling up behind
    g.push(`<path d="M${-sw + 40},900 C${-sw - 160},760 ${-sw - 200},380 ${-sw - 90 + w},120 C${-sw - 40 + w},20 ${-sw + 60 + w},30 ${-sw + 40 + w},110" fill="none" stroke="${OL}" stroke-width="58" stroke-linecap="round"/><path d="M${-sw + 40},900 C${-sw - 160},760 ${-sw - 200},380 ${-sw - 90 + w},120 C${-sw - 40 + w},20 ${-sw + 60 + w},30 ${-sw + 40 + w},110" fill="none" stroke="${p.fur || '#c46a2a'}" stroke-width="44" stroke-linecap="round"/>`); }
  if (p.heads > 1) for (let h = p.heads - 1; h >= 1; h--) { const side = h % 2 ? 1 : -1, n = Math.ceil(h / 2), dx = side * (150 + n * 135), dy = 30 + n * 18, sc = 0.78 - n * 0.06; g.push(`<g transform="translate(${dx},${dy}) scale(${sc})">${head(p, { ...A, look: -side * 4 }, skin, skinS, true)}</g>`); }
  // ---- body ----
  g.push(S(`M${-sw},${420} C${-sw + 10},${300} ${-180},${245} ${-70},${235} L70,235 C180,245 ${sw - 10},300 ${sw},420 L${sw + 60},1700 L${-sw - 60},1700 Z`, cloth));
  g.push(F(`M${-sw},420 C${-sw + 10},300 -180,245 -70,235 L-40,235 C-120,300 -150,600 -130,1700 L${-sw - 60},1700 Z`, clothS, 'opacity="0.9"'));
  if (p.bare) {   // bare chest: muscle shading, dhoti band, angavastra
    g.push(ln(`M-150,560 C-90,600 -30,600 -8,560`, 5, skinS) + ln(`M150,560 C90,600 30,600 8,560`, 5, skinS) + ln(`M0,600 L0,900`, 4, skinS, 'opacity="0.7"'));
    g.push(S(`M${-sw - 40},1050 L${sw + 40},1050 L${sw + 60},1700 L${-sw - 60},1700 Z`, p.cloth) + S(`M${-sw - 40},1030 L${sw + 40},1030 L${sw + 40},1080 L${-sw - 40},1080 Z`, trim));
  }
  if (p.armor) {  // chainmail over the chest (Rajput / warrior)
    let r = ''; for (let yy = 300; yy < 1000; yy += 26) for (let xx = -sw + 40; xx < sw - 30; xx += 30) r += `<ellipse cx="${xx + ((yy / 26) % 2) * 15}" cy="${yy}" rx="12" ry="10" fill="none" stroke="#5a606a" stroke-width="3"/>`;
    g.push(`<g opacity="0.55">${r}</g>`) + g.push(S(`M-120,250 C-60,300 60,300 120,250 L140,320 C60,370 -60,370 -140,320 Z`, '#9aa1ac'));
  }
  if (p.kavach) {   // Karna's golden kavach: sun-plated breastplate that glows
    g.push(`<ellipse cx="0" cy="560" rx="${sw + 40}" ry="420" fill="#ffd35a" opacity="0.18"/>`);
    g.push(S(`M${-sw + 30},430 C${-sw + 40},330 -170,270 -70,250 L70,250 C170,270 ${sw - 40},330 ${sw - 30},430 L${sw - 40},1050 C200,1110 -200,1110 ${-sw + 40},1050 Z`, '#e8b23a'));
    g.push(F(`M${-sw + 30},430 C${-sw + 40},330 -170,270 -70,250 L-40,250 C-120,320 -150,600 -140,1080 C-200,1070 ${-sw + 60},1060 ${-sw + 40},1050 Z`, '#c8902a', 'opacity="0.85"'));
    for (let r = 0; r < 5; r++) g.push(ln(`M${-sw + 50},${560 + r * 110} C-100,${600 + r * 110} 100,${600 + r * 110} ${sw - 50},${560 + r * 110}`, 4, '#a8741c'));
    g.push(circ(0, 560, 92, '#ffe9a0', OL, 5));
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.push(S(`M${(Math.cos(a - 0.12) * 92).toFixed(0)},${(560 + Math.sin(a - 0.12) * 92).toFixed(0)} L${(Math.cos(a) * 128).toFixed(0)},${(560 + Math.sin(a) * 128).toFixed(0)} L${(Math.cos(a + 0.12) * 92).toFixed(0)},${(560 + Math.sin(a + 0.12) * 92).toFixed(0)} Z`, '#ffd35a', 'stroke-width="3"')); }
    g.push(circ(0, 560, 52, '#fff6d0', OL, 3));
    g.push(`<path d="M${-sw + 70},420 C-150,330 -80,300 0,300" fill="none" stroke="#fff6d8" stroke-width="16" stroke-linecap="round" opacity="0.55"/>`);
  }
  if (p.armsOpen) {
    for (const s of [-1, 1]) {
      g.push(`<g transform="rotate(${s * A.armA} ${s * (sw - 30)} 360)">`);
      g.push(S(`M${s * (sw - 30)},340 C${s * (sw + 120)},330 ${s * (sw + 230)},260 ${s * (sw + 300)},170 L${s * (sw + 340)},230 C${s * (sw + 260)},360 ${s * (sw + 120)},450 ${s * (sw - 10)},480 Z`, cloth));
      g.push(F(`M${s * (sw - 10)},470 C${s * (sw + 120)},440 ${s * (sw + 250)},350 ${s * (sw + 330)},235 L${s * (sw + 340)},230 C${s * (sw + 260)},360 ${s * (sw + 120)},450 ${s * (sw - 10)},480 Z`, clothS));
      g.push(S(`M${s * (sw + 300)},${170} l${s * 26},-14 l${s * 40},34 l${s * -24},30 Z`, trim));
      const hx = s * (sw + 345), hy = 150;
      g.push(S(`M${hx - s * 30},${hy + 40} C${hx - s * 40},${hy} ${hx},${hy - 30} ${hx + s * 30},${hy - 20} L${hx + s * 70},${hy - 70} C${hx + s * 82},${hy - 74} ${hx + s * 88},${hy - 62} ${hx + s * 80},${hy - 52} L${hx + s * 52},${hy - 10} L${hx + s * 92},${hy - 30} C${hx + s * 104},${hy - 32} ${hx + s * 106},${hy - 18} ${hx + s * 96},${hy - 12} L${hx + s * 56},${hy + 12} L${hx + s * 88},${hy + 14} C${hx + s * 100},${hy + 18} ${hx + s * 96},${hy + 32} ${hx + s * 84},${hy + 32} L${hx + s * 40},${hy + 40} C${hx + s * 20},${hy + 70} ${hx - s * 10},${hy + 70} ${hx - s * 30},${hy + 40} Z`, skin));
      if (p.prop === 'chakra' && s === 1) g.push(chakraSVG(hx + 60, hy - 150, 70, (st.t || 0)));
      if (p.prop === 'sword' && s === 1) g.push(`<g transform="translate(${hx + 40},${hy - 30}) rotate(20) scale(0.9)">${swordSVG()}</g>`);
      g.push('</g>');
    }
  } else {
    for (const s of [-1, 1]) { g.push(S(`M${s * (sw - 20)},360 C${s * (sw + 30)},500 ${s * (sw + 40)},800 ${s * (sw + 30)},1300 L${s * (sw - 90)},1300 C${s * (sw - 80)},900 ${s * (sw - 80)},600 ${s * (sw - 60)},420 Z`, p.bareArms ? skin : cloth)); g.push(F(`M${s * (sw - 60)},420 C${s * (sw - 80)},600 ${s * (sw - 80)},900 ${s * (sw - 90)},1300 L${s * (sw - 40)},1300 C${s * (sw - 30)},900 ${s * (sw - 20)},600 ${s * (sw - 10)},460 Z`, p.bareArms ? skinS : clothS, 'opacity="0.8"')); }
    if (p.bareArms) for (const s of [-1, 1]) {   // muscular bare arms: shoulder cap, biceps, forearm line, gold armlet (bajuband)
      g.push(S(`M${s * (sw - 30)},360 C${s * (sw + 50)},360 ${s * (sw + 70)},470 ${s * (sw + 40)},540 C${s * sw},500 ${s * (sw - 40)},450 ${s * (sw - 50)},420 Z`, skin, 'stroke-width="3"'));
      g.push(ln(`M${s * (sw + 30)},600 C${s * (sw + 48)},680 ${s * (sw + 44)},760 ${s * (sw + 22)},820`, 4, skinS));
      g.push(ln(`M${s * (sw - 62)},640 C${s * (sw - 40)},700 ${s * (sw - 36)},760 ${s * (sw - 52)},820`, 3, skinS));
      g.push(S(`M${s * (sw - 78)},560 C${s * (sw - 20)},590 ${s * (sw + 30)},590 ${s * (sw + 42)},560 L${s * (sw + 44)},600 C${s * (sw + 30)},630 ${s * (sw - 20)},630 ${s * (sw - 80)},600 Z`, GOLD));
      g.push(circ(s * (sw - 18), 600, 12, '#c8202f', OL, 3));
    }
    if (p.bare) for (const s of [-1, 1]) g.push(circ(s * (sw - 25), 520, 0, 'none') + S(`M${s * (sw - 70)},560 l${s * 80},0 l0,36 l${s * -80},0 Z`, GOLD));   // armlets
  }
  // angarkha / jama crossover with gold border (not on bare chests or saris)
  if (!p.bare && !p.female) {
    g.push(S(`M-70,235 C-40,330 40,420 150,560 L150,1700 L120,1700 L120,590 C30,470 -40,360 -90,250 Z`, trim));
    g.push(ln(`M-70,240 C-30,340 50,440 135,575 L135,1700`, 3, '#8a6420'));
    g.push(ln(`M110,1700 L110,620`, 2, '#8a6420', 'stroke-dasharray="6 8"'));
  }
  if (p.female) {   // sari: border along the neckline + pallu over the shoulder
    g.push(S(`M-90,240 C-30,320 30,320 90,240 L110,262 C40,350 -40,350 -110,262 Z`, trim));
    g.push(S(`M-${sw - 10},330 C-150,300 -60,380 40,560 C120,720 180,1000 230,1700 L130,1700 C90,1000 20,760 -60,600 C-140,450 -200,420 -${sw + 10},420 Z`, p.veil || p.clothShade) + ln(`M-60,600 C20,760 90,1000 130,1700`, 10, trim));
  }
  // neck
  g.push(S(`M-58,140 L-62,250 C-30,285 30,285 62,250 L58,140 Z`, skin));
  g.push(F(`M-58,150 L-60,240 C-40,262 -10,270 10,268 C-10,230 -30,190 -40,150 Z`, skinS));
  if (p.prop === 'snake') g.push(`<g>${S('M-90,250 C-60,330 60,330 90,250 C110,230 130,250 120,280 C80,380 -80,380 -120,280 C-130,250 -110,230 -90,250 Z', '#3f7a54')}${S('M90,250 C110,200 150,180 170,200 C190,220 170,250 150,250 C130,250 120,240 110,250 Z', '#3f7a54')}${circ(160, 212, 4, '#ffd35a', 'none', 0)}</g>`);
  if (p.sash) { g.push(S(`M-210,270 C-120,250 -60,300 0,380 C80,500 170,700 250,1300 L150,1300 C90,800 20,560 -60,440 C-110,380 -170,340 -230,330 Z`, p.sash)); g.push(F(`M-60,440 C20,560 90,800 150,1300 L190,1300 C120,800 40,560 -30,430 Z`, p.sashShade || p.sash)); for (let i = 0; i < 5; i++) g.push(ln(`M${-180 + i * 40},${300 + i * 25} C${-100 + i * 40},${330 + i * 30} ${-20 + i * 50},${420 + i * 60} ${40 + i * 50},${560 + i * 80}`, 2, p.sashShade || p.sash, 'opacity="0.6"')); }
  if (p.pearls) { g.push(pearls(0, 250, 120, 120, 17, 9)); g.push(pearls(0, 250, 150, 180, 21, 10)); g.push(circ(0, 440, 22, '#c8202f', '#7a5a18', 5) + circ(0, 440, 9, '#ff8c8c', 'none', 0)); }
  if (p.prop === 'garland' || p.garland) { for (let i = 0; i < 26; i++) { const a = Math.PI * (0.08 + 0.84 * i / 25); g.push(circ(Math.cos(a) * 170, 250 + Math.sin(a) * 330, 16, i % 3 ? '#ff9f1c' : '#ffd35a', OL, 2)); } }
  if (p.prop === 'flute') g.push(`<g transform="translate(-40,520) rotate(-14)">${S('M-260,-12 L260,-12 L260,12 L-260,12 Z', '#8a5a2a')}${[-150, -100, -50, 0, 50].map((x) => circ(x, 0, 5, OL, 'none', 0)).join('')}${S('M-260,-14 L-230,-14 L-230,14 L-260,14 Z', GOLD)}${S('M180,-30 C200,-70 240,-80 250,-40 C240,-20 210,-10 190,-10 Z', '#1f6aa8')}</g>`);
  if (p.prop === 'conch') g.push(`<g transform="translate(0,560)">${S('M-80,0 C-80,-70 60,-90 100,-20 C120,20 80,60 20,60 C-40,60 -80,40 -80,0 Z', '#fbf6ea')}${ln('M-40,0 C0,-30 50,-30 80,-10', 3, '#c9b48a')}</g>`);
  const headStr = head(p, A, skin, skinS, false);
  return `<g transform="translate(${x},${y - A.breathe * 4}) scale(${k})">${lit(g.join('') + `<g transform="rotate(${A.tilt} 0 170)">${headStr}</g>`)}</g>`;
}

/** the head (ears, face, marks, brows, eyes, nose, mouth, beard, moustache, headwear) */
function head(p, A, skin, skinS, extra) {
  const g = [];
  const elephant = p.face === 'elephant', monkey = p.face === 'monkey';
  if (p.turban === 'jata' && !extra) g.push(S(`M-140,-60 C-190,120 -200,320 -170,520 L-110,520 C-120,300 -110,120 -90,0 Z`, p.hair) + S(`M140,-60 C190,120 200,320 170,520 L110,520 C120,300 110,120 90,0 Z`, p.hair));
  // ears
  if (elephant) { for (const s of [-1, 1]) { const flap = Math.sin((A.t || 0) * 3 + s) * 6; g.push(S(`M${s * 100},-120 C${s * 330},${-220 + flap} ${s * 360},${120 + flap} ${s * 150},${150} C${s * 130},60 ${s * 120},-40 ${s * 100},-120 Z`, skin) + F(`M${s * 130},-90 C${s * 290},${-160 + flap} ${s * 310},${90 + flap} ${s * 160},${110} C${s * 150},40 ${s * 140},-30 ${s * 130},-90 Z`, '#f2b6a8', 'opacity="0.6"')); } }
  else for (const s of [-1, 1]) { g.push(S(`M${s * 120},-10 C${s * 150},-30 ${s * 160},20 ${s * 150},50 C${s * 145},75 ${s * 130},80 ${s * 118},70 Z`, skin)); g.push(ln(`M${s * 130},5 C${s * 142},15 ${s * 140},45 ${s * 128},55`, 3, skinS)); if (p.earring || p.female) g.push(p.female ? circ(s * 134, 88, 14, GOLD, '#7a5a18', 2) + circ(s * 134, 110, 7, '#c8202f', 'none', 0) : circ(s * 132, 92, 11, '#fbf6ea', '#9c8a6a', 2) + circ(s * 132, 76, 5, '#d9a23a', '#7a5a18', 2)); }
  if (monkey) for (const s of [-1, 1]) g.push(S(`M${s * 110},-60 C${s * 170},-40 ${s * 175},60 ${s * 135},120 C${s * 150},60 ${s * 140},0 ${s * 110},-20 Z`, p.fur || '#c46a2a'));
  if (monkey) g.push(S(`M-150,-30 C-170,-190 170,-190 150,-30 C165,60 140,170 70,205 C30,222 -30,222 -70,205 C-140,170 -165,60 -150,-30 Z`, p.fur || '#c46a2a'));
  // face
  g.push(S(`M-125,-40 C-128,-150 128,-150 125,-40 C124,50 105,120 60,160 C35,178 -35,178 -60,160 C-105,120 -124,50 -125,-40 Z`, skin));
  g.push(F(`M-125,-40 C-126,-100 -110,-130 -80,-140 C-105,-80 -100,40 -60,160 C-105,120 -124,50 -125,-40 Z`, skinS));
  if (monkey) g.push(S(`M-108,20 C-125,-30 -50,-30 0,-12 C50,-30 125,-30 108,20 C128,120 80,200 0,205 C-80,200 -128,120 -108,20 Z`, p.muzzle || '#f2c79a'));
  // forehead marks
  const mark = p.mark || (p.tilak ? 'tilak' : null);
  if (mark === 'tilak') { g.push(F(`M-6,-118 L6,-118 L5,-70 C4,-64 -4,-64 -5,-70 Z`, '#d0262e')); g.push(circ(0, -60, 5, '#f2a33a', 'none', 0)); }
  if (mark === 'urdhva') { g.push(ln(`M-16,-125 L-14,-78 C-12,-62 12,-62 14,-78 L16,-125`, 7, '#fff6e0')); g.push(ln(`M0,-122 L0,-76`, 6, '#d0262e')); }
  if (mark === 'tripundra') { for (let i = 0; i < 3; i++) g.push(ln(`M-62,${-118 + i * 15} L62,${-118 + i * 15}`, 7, '#f4f1ea')); g.push(circ(0, -104, 8, '#d0262e', 'none', 0)); if (!extra) g.push(F(`M-12,-92 C-12,-72 12,-72 12,-92 C6,-84 -6,-84 -12,-92 Z`, '#e8f0ff', `stroke="${OL}" stroke-width="2"`)); }
  if (mark === 'bindi' || (p.female && mark == null)) g.push(circ(0, -64, 10, '#c8202f', 'none', 0));
  // eyebrows
  const bw = p.female ? 0.55 : 1;
  for (const s of [-1, 1]) g.push(F(`M${s * 18},-58 C${s * 40},${-62 - p.browUp + A.squint * 14} ${s * 80},${-72 - p.browUp + A.squint * 8} ${s * 108},${-58 - p.browUp * 0.5 + A.squint * 4} C${s * 80},${-60 - p.browUp + A.squint * 12 * bw + (1 - bw) * 6} ${s * 45},${-50 - (1 - bw) * 4} ${s * 20},-46 Z`, p.hair, `stroke="${OL}" stroke-width="2"`));
  // tears (crying mood)
  if (A.tears) for (const s2 of [-1, 1]) for (let i = 0; i < 2; i++) { const ph = ((A.t || 0) * 0.9 + i * 0.5 + (s2 > 0 ? 0.25 : 0)) % 1; g.push(S(`M${s2 * 62},${-4 + ph * 120} c-9,13 -9,24 0,26 c9,-2 9,-13 0,-26 Z`, '#9fd8ff', `stroke-width="2" opacity="${(1 - ph) * 0.95}"`)); }
  // eyes
  for (const s of [-1, 1]) {
    const ex = s * 55, ey = -22; const sy = Math.max(0.07, (1 - A.blink) * (1 - 0.5 * A.squint));
    g.push(`<g transform="translate(0,${ey}) scale(1,${sy}) translate(0,${-ey})">`);
    g.push(S(`M${ex - 36},${ey} C${ex - 20},${ey - 20} ${ex + 20},${ey - 20} ${ex + 36},${ey - 2} C${ex + 18},${ey + 14} ${ex - 18},${ey + 14} ${ex - 36},${ey} Z`, '#fffaf0', 'stroke-width="2"'));
    g.push(circ(ex + s * -2 + A.look, ey - 1, 13, p.iris, OL, 2) + circ(ex + s * -2 + A.look, ey - 1, 6, '#120a06', 'none', 0) + circ(ex + s * -2 + A.look - 4, ey - 5, 3.5, '#fff', 'none', 0));
    g.push(ln(`M${ex - 38},${ey + 1} C${ex - 20},${ey - 22} ${ex + 20},${ey - 22} ${ex + 38},${ey - 3}`, p.female ? 7 : 6));
    g.push(ln(`M${ex + s * 38},${ey - 3} l${s * 8},-5`, 3));
    if (p.female) g.push(ln(`M${ex + s * 30},${ey - 12} l${s * 12},-10 M${ex + s * 18},${ey - 16} l${s * 8},-12`, 2.5));
    g.push('</g>');
    g.push(ln(`M${ex - 22},${ey + 18} C${ex - 8},${ey + 24} ${ex + 10},${ey + 24} ${ex + 24},${ey + 16}`, 2, skinS));
  }
  if (p.glowEyes) for (const s of [-1, 1]) {   // horror: glowing yellow eyes
    g.push(`<circle cx="${s * 55}" cy="-22" r="46" fill="#ffd23a" opacity="0.22"/>`);
    g.push(`<circle cx="${s * 55}" cy="-22" r="15" fill="#ffe46a" stroke="${OL}" stroke-width="2"/><circle cx="${s * 55}" cy="-22" r="5" fill="#2a1a00"/>`);
  }
  if (p.gem) {   // Ashwatthama's mani: a glowing jewel in the forehead
    g.push(`<circle cx="0" cy="-92" r="38" fill="#9fe8ff" opacity="0.28"/>`);
    g.push(S('M0,-114 L16,-92 L0,-70 L-16,-92 Z', '#bff4ff', 'stroke-width="3"') + S('M0,-110 L8,-94 L0,-84 Z', '#ffffff', 'stroke-width="0"'));
  }
  if (p.wound) {   // the wound left when the mani was cut out: raw, bleeding
    g.push(S('M-20,-108 C-10,-118 12,-118 22,-106 C14,-84 -12,-82 -20,-108 Z', '#7a0e10', 'stroke-width="3"'));
    g.push(F('M-12,-102 C-4,-108 8,-108 14,-100 C8,-92 -6,-92 -12,-102 Z', '#c0262a'));
    const ph = ((A.t || 0) * 0.35) % 1;
    for (const dx of [-6, 8]) g.push(S(`M${dx},-88 c-5,${14 + ph * 40} -5,${30 + ph * 60} 0,${34 + ph * 60} c5,-4 5,${-20 - ph * 60} 0,${-34 - ph * 60} Z`, '#9a1216', 'stroke-width="1.5"'));
  }
  if (FINISH.on && !elephant && !monkey && !p.glowEyes && !p.wound) {   // blush + soft sheen on the forehead (premium toy look)
    for (const s of [-1, 1]) g.push(`<ellipse cx="${s * 78}" cy="44" rx="30" ry="15" fill="#ff7a6a" opacity="${p.female ? 0.32 : 0.2}"/>`);
    g.push(`<path d="M-96,-96 C-60,-128 10,-132 56,-118 C10,-112 -50,-96 -88,-58 Z" fill="#fff" opacity="0.16"/>`);
  }
  if (elephant) {   // trunk instead of nose and mouth, one tusk
    const sw2 = Math.sin((A.t || 0) * 2) * 12;
    g.push(S(`M50,90 C90,110 100,140 80,150 C70,120 55,110 40,108 Z`, '#fbf6ea'));
    g.push(S(`M-45,0 C-40,60 -60,140 -40,220 C-20,300 40,330 ${70 + sw2},300 C${95 + sw2},285 ${90 + sw2},255 ${65 + sw2},258 C40,262 20,250 15,210 C8,150 40,70 45,0 C20,-15 -20,-15 -45,0 Z`, skin));
    for (let i = 0; i < 6; i++) g.push(ln(`M${-38 + i * 2},${50 + i * 35} C${-15},${58 + i * 35} ${15},${58 + i * 35} ${32 - i * 3},${48 + i * 35}`, 2.5, skinS));
  } else if (monkey) {   // vanara: two nostrils, wide grin across the muzzle
    g.push(F(`M-20,40 C-30,30 -12,24 -6,38 Z`, '#5a2a14') + F(`M20,40 C30,30 12,24 6,38 Z`, '#5a2a14'));
    g.push(ln(`M0,44 L0,${90 + A.mouth * 0.3}`, 3, '#8a4a24'));
    const sm = A.smile * 10;
    g.push(ln(`M-62,${92 - sm} C-30,${118 + A.mouth + sm} 30,${118 + A.mouth + sm} 62,${92 - sm}`, 4));
    if (A.mouth > 6) g.push(F(`M-50,100 C-25,${118 + A.mouth * 1.4} 25,${118 + A.mouth * 1.4} 50,100 C25,108 -25,108 -50,100 Z`, '#5a1a14'));
  } else {
    // nose
    g.push(ln(`M-6,-10 C-10,20 -22,45 -18,58 C-10,66 8,66 18,58`, 3.5));
    g.push(F(`M-16,40 C-24,52 -18,62 -6,62 C-12,56 -14,48 -16,40 Z`, skinS));
    if (p.female && p.nath !== false) g.push(`<circle cx="22" cy="56" r="14" fill="none" stroke="${GOLD}" stroke-width="4"/>` + circ(34, 64, 4, '#fbf6ea', 'none', 0));
    // mouth
    const sm = A.smile * 8;
    g.push(ln(`M-26,${100 + A.mouth * 0.2 - sm} C-10,${106 + A.mouth + sm * 0.5} 10,${106 + A.mouth + sm * 0.5} 26,${100 + A.mouth * 0.2 - sm}`, 3.5, p.female ? '#8a2a2a' : OL));
    if (p.female) g.push(F(`M-22,100 C-10,94 10,94 22,100 C10,104 -10,104 -22,100 Z`, '#c0504a'));
    if (A.mouth > 6) g.push(F(`M-24,101 C-10,${106 + A.mouth} 10,${106 + A.mouth} 24,101 C10,104 -10,104 -24,101 Z`, '#5a1a14'));
    // beard
    if (p.beard === 'pointed') {
      g.push(S(`M-122,10 C-118,70 -98,120 -64,150 C-40,170 -20,176 -16,182 C-12,210 -4,240 0,262 C4,240 12,210 16,182 C20,176 40,170 64,150 C98,120 118,70 122,10 C112,60 92,104 58,128 C36,140 18,118 0,118 C-18,118 -36,140 -58,128 C-92,104 -112,60 -122,10 Z`, p.hair));
      for (let i = -3; i <= 3; i++) g.push(ln(`M${i * 14},140 C${i * 10},170 ${i * 6},200 ${i * 2},235`, 1.6, '#4a3424', 'opacity="0.7"'));
    } else if (p.beard === 'full') {
      g.push(S(`M-126,0 C-130,90 -110,170 -70,220 C-40,258 -16,270 0,292 C16,270 40,258 70,220 C110,170 130,90 126,0 C118,60 100,104 64,124 C40,136 20,118 0,118 C-20,118 -40,136 -64,124 C-100,104 -118,60 -126,0 Z`, p.hair));
      for (let i = -5; i <= 5; i++) g.push(ln(`M${i * 18},135 C${i * 16},180 ${i * 12},220 ${i * 6},265`, 1.6, '#4a3424', 'opacity="0.6"'));
    } else if (p.beard === 'side') {   // Rajput side-whiskers
      for (const s of [-1, 1]) g.push(S(`M${s * 122},0 C${s * 126},70 ${s * 110},120 ${s * 70},150 C${s * 90},110 ${s * 100},60 ${s * 98},10 Z`, p.hair));
    }
    // moustache (men, unless moustache:false)
    if (!p.female && p.moustache !== false && !monkey) {
      const up = p.beard === 'pointed' || p.beard === 'side' ? 1 : -0.3;
      g.push(S(`M0,72 C-20,66 -50,70 -72,${84 - 18 * up} C-86,${80 - 30 * up} -98,${76 - 26 * up} -104,${66 - 30 * up} C-96,${86 - 20 * up} -80,${98 - 10 * up} -60,96 C-36,94 -14,86 0,86 C14,86 36,94 60,96 C80,${98 - 10 * up} 96,${86 - 20 * up} 104,${66 - 30 * up} C98,${76 - 26 * up} 86,${80 - 30 * up} 72,${84 - 18 * up} C50,70 20,66 0,72 Z`, p.hair, 'stroke-width="3"'));
    }
  }
  g.push(headwear(p, A));
  return g.join('');
}

function headwear(p, A) {
  switch (p.turban) {
    case 'maratha': return marathaPagdi(p);
    case 'rajput': return rajputPagdi(p);
    case 'round': return roundTurban(p);
    case 'mukut': return mukut(p, false);
    case 'peacock': return mukut(p, true);
    case 'jata': return jata(p);
    case 'helmet': return helmet(p);
    case 'veil': return hairTop(p) + S(`M-170,-40 C-200,-200 -120,-280 0,-285 C120,-280 200,-200 170,-40 C150,-110 100,-180 0,-185 C-100,-180 -150,-110 -170,-40 Z`, p.veil || p.clothShade) + ln(`M-170,-40 C-150,-110 -100,-180 0,-185 C100,-180 150,-110 170,-40`, 8, p.trim || GOLD);
    case 'none': default: return hairTop(p);
  }
}
function hairTop(p) {
  return S(`M-130,-40 C-150,-170 -80,-230 0,-232 C80,-230 150,-170 130,-40 C110,-100 60,-140 0,-140 C-60,-140 -110,-100 -130,-40 Z`, p.hair) + (p.female ? ln(`M0,-230 L0,-145`, 4, '#c8202f') : '');
}
function marathaPagdi(p) {
  const c = p.turbanColor, sh = p.turbanShade, gold = GOLD;
  let o = '';
  o += S(`M-150,-70 C-170,-170 -120,-250 0,-262 C120,-258 175,-190 160,-80 C110,-110 -100,-110 -150,-70 Z`, c);
  o += F(`M-150,-70 C-170,-170 -120,-250 -40,-258 C-110,-210 -120,-140 -110,-92 C-125,-86 -140,-78 -150,-70 Z`, sh);
  for (let i = 0; i < 5; i++) { const y0 = -100 - i * 30; o += ln(`M${-150 + i * 8},${y0 + 30} C-60,${y0 - 30} 70,${y0 - 34} ${158 - i * 10},${y0 - 6}`, 9, i % 2 ? gold : sh, 'opacity="0.9"'); }
  o += S(`M-150,-70 C-100,-112 110,-112 160,-80 L156,-60 C100,-92 -96,-92 -146,-50 Z`, gold, 'stroke-width="3"');
  o += S(`M150,-150 C200,-160 230,-120 214,-70 C200,-40 175,-30 160,-40 C180,-70 180,-110 150,-150 Z`, c);
  if (p.plume === false) return o;
  o += S(`M40,-176 C64,-196 92,-188 96,-164 C98,-140 74,-128 52,-138 C40,-146 34,-162 40,-176 Z`, gold);
  o += circ(68, -162, 11, '#c8202f', '#7a4a10', 3);
  for (let i = 0; i < 5; i++) o += circ(46 + i * 12, -122 + Math.abs(i - 2) * -3, 5, '#fbf6ea', '#9c8a6a', 1.5);
  o += S(`M78,-188 C96,-250 140,-292 168,-300 C150,-270 122,-232 96,-182 Z`, '#fff5e2', 'stroke-width="3"');
  o += ln(`M90,-196 C110,-240 140,-276 162,-294`, 2, '#c9b48a');
  return o;
}
function rajputPagdi(p) {   // tall Rajput safa with bands, sarpech, kalgi and a hanging tail
  const c = p.turbanColor, sh = p.turbanShade;
  let o = S(`M160,-120 C230,-60 240,120 200,300 C185,220 175,100 150,-40 Z`, c);
  o += S(`M-155,-60 C-175,-200 -110,-300 10,-305 C130,-300 180,-210 165,-60 C110,-105 -100,-105 -155,-60 Z`, c);
  o += F(`M-155,-60 C-175,-200 -110,-300 -30,-303 C-110,-240 -125,-150 -118,-90 C-135,-82 -148,-70 -155,-60 Z`, sh);
  for (let i = 0; i < 6; i++) o += ln(`M${-158 + i * 5},${-85 - i * 34} C-50,${-150 - i * 32} 80,${-118 - i * 36} ${165 - i * 10},${-80 - i * 34}`, 8, i % 2 ? GOLD : sh, 'opacity="0.85"');
  o += S(`M30,-200 C54,-220 82,-212 86,-188 C88,-164 64,-152 42,-162 C30,-170 24,-186 30,-200 Z`, GOLD) + circ(58, -186, 10, '#2f7a52', '#7a4a10', 3);
  if (p.plume !== false) o += S(`M66,-212 C80,-270 120,-320 150,-332 C130,-300 104,-256 82,-206 Z`, '#fff5e2', 'stroke-width="3"');
  return o;
}
function roundTurban(p) {
  const c = p.turbanColor, sh = p.turbanShade;
  let o = S(`M-160,-60 C-190,-180 -110,-290 0,-292 C110,-290 190,-180 160,-60 C100,-100 -100,-100 -160,-60 Z`, c);
  o += F(`M-160,-60 C-190,-180 -110,-290 -30,-292 C-120,-230 -130,-130 -118,-86 C-135,-78 -150,-70 -160,-60 Z`, sh);
  for (let i = 0; i < 6; i++) o += ln(`M${-162 + i * 6},${-80 - i * 32} C-70,${-150 - i * 30} 80,${-120 - i * 36} ${165 - i * 12},${-70 - i * 34}`, 6, sh, 'opacity="0.7"');
  o += S(`M150,-110 C200,-90 210,-10 186,60 C176,40 170,0 150,-40 Z`, c) + S(`M-30,-200 C-10,-214 16,-210 22,-190 C26,-172 6,-160 -14,-168 C-28,-174 -36,-190 -30,-200 Z`, '#2f7a52');
  o += circ(-4, -188, 8, GOLD, '#7a5a18', 2);
  return o;
}
function mukut(p, peacock) {   // tall golden crown (Ram, Vishnu, kings) or Krishna's crown with a peacock feather
  const c = p.turbanColor || GOLD, h = peacock ? 150 : 260;
  let o = hairTop(p);
  o += S(`M-140,-70 L-150,-150 L-110,-${h - 40} L-60,-${h - 10} L0,-${h + 40} L60,-${h - 10} L110,-${h - 40} L150,-150 L140,-70 C80,-100 -80,-100 -140,-70 Z`, c);
  o += F(`M-140,-70 L-150,-150 L-110,-${h - 40} L-60,-${h - 10} L-40,-${h - 30} L-80,-150 L-90,-86 C-110,-80 -125,-76 -140,-70 Z`, GOLD_D, 'opacity="0.6"');
  o += S(`M-145,-75 C-80,-108 80,-108 145,-75 L140,-50 C80,-82 -80,-82 -140,-50 Z`, GOLD_D, 'stroke-width="3"');
  for (const [x, y, col] of [[0, -150, '#c8202f'], [-70, -130, '#2f7a52'], [70, -130, '#2f7a52'], [0, -h + 10, '#1f6aa8']]) o += circ(x, y, 14, col, OL, 3);
  for (let i = 0; i < 7; i++) o += circ(-90 + i * 30, -90, 6, '#fbf6ea', '#9c8a6a', 1.5);
  if (peacock) o += `<g transform="translate(70,-${h + 20}) rotate(25)">${S('M0,0 C-40,-60 -30,-160 0,-200 C30,-160 40,-60 0,0 Z', '#2f8a5a')}<ellipse cx="0" cy="-150" rx="24" ry="32" fill="#1f6aa8" stroke="${OL}" stroke-width="3"/><ellipse cx="0" cy="-150" rx="12" ry="16" fill="#ffd35a"/><circle cx="0" cy="-150" r="7" fill="#123a6a"/></g>`;
  return o;
}
function jata(p) {   // Shiva: matted hair piled high, rudraksha band, crescent moon, Ganga
  let o = S(`M-135,-50 C-150,-160 -90,-200 0,-205 C90,-200 150,-160 135,-50 C100,-100 -100,-100 -135,-50 Z`, p.hair);
  o += S(`M-80,-190 C-110,-300 -40,-380 0,-385 C40,-380 110,-300 80,-190 Z`, p.hair);
  for (let i = 0; i < 5; i++) o += ln(`M${-70 + i * 35},-200 C${-80 + i * 35},-260 ${-50 + i * 30},-330 ${-20 + i * 15},-370`, 4, '#3a2a20');
  for (let i = 0; i < 9; i++) o += circ(-80 + i * 20, -205 - Math.sin(i / 8 * Math.PI) * 10, 9, '#7a3a1a', OL, 2);
  o += S(`M30,-330 C80,-330 110,-290 100,-250 C85,-285 60,-300 30,-300 C45,-310 45,-322 30,-330 Z`, '#f4f1ea');
  o += ln(`M-10,-385 C-30,-420 -10,-450 20,-470`, 8, '#9fd8f0', 'opacity="0.9"');
  return o;
}
function helmet(p) {   // Rajput / warrior steel helmet with a nose guard, mail neck-guard and plume
  let o = S(`M-160,40 C-180,-40 -170,-90 -150,-90 L150,-90 C170,-90 180,-40 160,40 C120,10 90,-20 90,-60 L-90,-60 C-90,-20 -120,10 -160,40 Z`, '#8a8f98');
  let r = ''; for (let yy = -70; yy < 30; yy += 18) for (const s of [-1, 1]) for (let xx = 110; xx < 170; xx += 18) r += `<circle cx="${s * xx}" cy="${yy}" r="6" fill="none" stroke="#5a606a" stroke-width="2.5"/>`;
  o += r;
  o += S(`M-160,-80 C-170,-230 -100,-290 0,-295 C100,-290 170,-230 160,-80 C100,-110 -100,-110 -160,-80 Z`, '#b8bec8');
  o += F(`M-160,-80 C-170,-230 -100,-290 -30,-294 C-100,-240 -118,-150 -112,-96 C-130,-90 -150,-86 -160,-80 Z`, '#7d838e');
  o += S(`M-165,-90 C-100,-120 100,-120 165,-90 L160,-62 C100,-92 -100,-92 -160,-62 Z`, GOLD, 'stroke-width="3"');
  o += S(`M-9,-100 L9,-100 L7,30 L-7,30 Z`, '#b8bec8', 'stroke-width="3"');
  o += S(`M-10,-300 L10,-300 L8,-340 L-8,-340 Z`, GOLD) + S(`M0,-338 C-50,-420 30,-470 70,-480 C40,-430 30,-390 10,-336 Z`, p.plume || '#c8202f');
  return o;
}
function bowSVG() { return ln(`M0,-620 C190,-380 190,380 0,620`, 22, OL) + ln(`M0,-620 C190,-380 190,380 0,620`, 13, '#8a5a2a') + ln(`M0,-620 L0,620`, 3, '#f3ead6') + circ(0, -620, 12, GOLD) + circ(0, 620, 12, GOLD); }
function trishulSVG() { return S(`M-10,-520 L10,-520 L12,1500 L-12,1500 Z`, '#9a8a6a') + S(`M0,-700 L22,-560 L0,-520 L-22,-560 Z`, '#d8dde5') + S(`M-26,-520 C-120,-540 -130,-640 -110,-700 C-95,-620 -60,-570 -10,-560 Z`, '#d8dde5') + S(`M26,-520 C120,-540 130,-640 110,-700 C95,-620 60,-570 10,-560 Z`, '#d8dde5') + S(`M-60,-500 L60,-500 L50,-470 L-50,-470 Z`, GOLD) + `<g transform="translate(-60,-430)"><ellipse rx="40" ry="26" fill="#a0522d" stroke="${OL}" stroke-width="4"/>${ln('M-40,0 L40,0', 3)}</g>`; }
function gadaSVG() { return S(`M-12,-200 L12,-200 L14,600 L-14,600 Z`, GOLD_D) + S(`M0,-520 C150,-520 170,-260 0,-190 C-170,-260 -150,-520 0,-520 Z`, GOLD) + F(`M-90,-420 C-60,-480 -20,-500 0,-505 C-40,-460 -60,-380 -50,-300 Z`, '#fff2b0', 'opacity="0.6"') + ln(`M-140,-360 L140,-360`, 6, GOLD_D) + circ(0, -540, 20, GOLD); }
function swordSVG() {
  return S(`M-8,0 C-10,-200 30,-420 90,-560 C50,-410 20,-200 12,0 Z`, '#d8dde5') + S(`M-50,0 L50,0 L50,18 L-50,18 Z`, GOLD, 'stroke-width="3"') + S(`M-12,18 L12,18 L10,110 L-10,110 Z`, '#5a2e18', 'stroke-width="3"') + circ(0, 122, 16, GOLD);
}
function chakraSVG(x, y, r, t) {
  let o = `<g transform="translate(${x},${y}) rotate(${t * 400})"><circle r="${r * 1.5}" fill="#ffe27a" opacity="0.35"/>`;
  for (let i = 0; i < 12; i++) o += S(`M0,${-r} L${r * 0.18},${-r * 1.25} L${r * 0.32},${-r * 0.9} Z`, '#ffd35a', `transform="rotate(${i * 30})" stroke-width="2"`);
  o += circ(0, 0, r, GOLD, OL, 3) + circ(0, 0, r * 0.55, '#fff3b0', OL, 2) + circ(0, 0, r * 0.15, '#c8202f', OL, 2);
  return o + '</g>';
}

// ---------- CAST: ready-made characters (an episode can add its own in "cast": {...}) ----------
const SKIN = { wheat: ['#e2a86f', '#c48551'], tan: ['#d09060', '#ad7046'], brown: ['#c58656', '#a26a40'], fair: ['#eab68a', '#cf9468'], blue: ['#5f95d8', '#4677b8'], ash: ['#9fbcd8', '#7f9cbb'], green: ['#4f8a5a', '#3a6a44'], red: ['#d0603a', '#aa4a2a'], grey: ['#b9b2a8', '#968f86'] };
const sk = (n) => ({ skin: SKIN[n][0], skinShade: SKIN[n][1] });
const CAST = {
  // Maratha history
  shivaji: { skin: '#e2a86f', skinShade: '#c48551', cloth: '#f4e8cc', clothShade: '#dccaa4', trim: GOLD, hair: '#1c120c', iris: '#5a3a1e', browUp: 4, look: 0, mouthOpen: 0, beard: 'pointed', turban: 'maratha', turbanColor: '#f07a1a', turbanShade: '#c45a0e', sash: '#e8641a', sashShade: '#b8460c', pearls: true, earring: true, tilak: true, broad: false },
  afzal: { skin: '#d09060', skinShade: '#ad7046', cloth: '#2f6a4a', clothShade: '#1f4a33', trim: '#d9a23a', hair: '#15100c', iris: '#3a2412', browUp: -4, look: 0, mouthOpen: 10, beard: 'full', turban: 'round', turbanColor: '#f2ede0', turbanShade: '#cfc6b0', sash: null, pearls: false, earring: false, tilak: false, broad: true, armsOpen: true },
  sayyid: { skin: '#c58656', skinShade: '#a26a40', cloth: '#5a1f2a', clothShade: '#3c121b', trim: '#b9bcc6', hair: '#120d0a', iris: '#2a1a0e', browUp: -9, mouthOpen: 6, beard: 'full', turban: 'round', turbanColor: '#3b3350', turbanShade: '#28223a', broad: true, armsOpen: true },
  jiva: { skin: '#c98a58', skinShade: '#a86d3f', cloth: '#efe2c4', clothShade: '#d6c49e', trim: '#c8202f', hair: '#160f0a', iris: '#3a2412', browUp: -3, beard: null, turban: 'maratha', turbanColor: '#c8202f', turbanShade: '#951722', plume: false, sash: '#c8202f', sashShade: '#951722', earring: true, tilak: true, broad: true },
  tanaji: { ...sk('tan'), cloth: '#e9dcc0', clothShade: '#cdbb94', trim: '#c8202f', hair: '#140e0a', iris: '#3a2412', browUp: -2, beard: null, turban: 'maratha', turbanColor: '#a8202a', turbanShade: '#7a1720', plume: false, sash: '#f07a1a', sashShade: '#c45a0e', earring: true, tilak: true, broad: true, armor: true },
  sambhaji: { ...sk('wheat'), cloth: '#f4e8cc', clothShade: '#dccaa4', trim: GOLD, hair: '#1c120c', browUp: 2, beard: 'pointed', turban: 'maratha', turbanColor: '#c8202f', turbanShade: '#951722', sash: '#f07a1a', sashShade: '#c45a0e', pearls: true, earring: true, tilak: true },
  jijabai: { ...sk('wheat'), female: true, cloth: '#2f7a52', clothShade: '#1f5a3a', trim: GOLD, hair: '#1a120c', browUp: 3, turban: 'veil', veil: '#c8202f', mark: 'bindi', earring: true },
  aurangzeb: { ...sk('fair'), cloth: '#f2ede0', clothShade: '#cfc6b0', trim: '#2f7a52', hair: '#e8e4dc', iris: '#3a2412', browUp: -6, beard: 'full', turban: 'round', turbanColor: '#f2ede0', turbanShade: '#cfc6b0', broad: false },
  mavla: { ...sk('tan'), cloth: '#efe2c4', clothShade: '#d6c49e', trim: '#e8641a', hair: '#140e0a', browUp: 0, beard: null, turban: 'maratha', turbanColor: '#c8202f', turbanShade: '#951722', plume: false, earring: true },
  // Rajput / Mewar
  pratap: { ...sk('wheat'), cloth: '#8a1f2a', clothShade: '#5e1219', trim: GOLD, hair: '#160f0a', iris: '#3a2412', browUp: 2, beard: 'side', turban: 'helmet', plume: '#ff8a1e', armor: true, pearls: true, earring: true, mark: 'tilak', broad: true },
  pratapSafa: { ...sk('wheat'), cloth: '#f4e8cc', clothShade: '#dccaa4', trim: GOLD, hair: '#160f0a', browUp: 2, beard: 'side', turban: 'rajput', turbanColor: '#ff8a1e', turbanShade: '#d0661a', pearls: true, earring: true, mark: 'tilak', broad: true },
  akbar: { ...sk('fair'), cloth: '#f2ede0', clothShade: '#cfc6b0', trim: GOLD, hair: '#1a120c', browUp: -3, beard: null, turban: 'round', turbanColor: '#f4d8a0', turbanShade: '#d0b070', pearls: true, broad: true },
  rajputWarrior: { ...sk('tan'), cloth: '#c8202f', clothShade: '#951722', trim: GOLD, hair: '#140e0a', browUp: -2, beard: 'side', turban: 'rajput', turbanColor: '#ffb02a', turbanShade: '#d08a1a', armor: true, earring: true, broad: true },
  // Ramayana
  ram: { ...sk('blue'), cloth: '#ffd35a', clothShade: '#e0a82a', trim: '#c8202f', hair: '#101820', iris: '#2a1a10', browUp: 4, beard: null, moustache: false, turban: 'mukut', mark: 'urdhva', pearls: true, earring: true, prop: 'bow', garland: true, sash: '#c8202f', sashShade: '#951722' },
  sita: { ...sk('fair'), female: true, cloth: '#c8202f', clothShade: '#951722', trim: GOLD, hair: '#1a120c', browUp: 4, turban: 'veil', veil: '#e8641a', pearls: true },
  lakshman: { ...sk('fair'), cloth: '#ffd35a', clothShade: '#e0a82a', trim: '#2f7a52', hair: '#101820', browUp: 0, beard: null, moustache: false, turban: 'mukut', mark: 'urdhva', earring: true, prop: 'bow', sash: '#2f7a52', sashShade: '#1f5a3a' },
  hanuman: { skin: '#d0602a', skinShade: '#a84a1e', face: 'monkey', fur: '#c46a2a', muzzle: '#f2c79a', bare: true, cloth: '#c8202f', clothShade: '#951722', trim: GOLD, hair: '#7a3a1a', iris: '#3a2412', browUp: 2, beard: null, turban: 'mukut', mark: 'urdhva', earring: true, prop: 'gada', sash: '#ff8a1e', sashShade: '#c45a0e', broad: true },
  ravana: { ...sk('brown'), cloth: '#2a2a4a', clothShade: '#1a1a30', trim: GOLD, hair: '#0e0a08', iris: '#7a1010', browUp: -9, beard: null, turban: 'mukut', turbanColor: '#d0a030', pearls: true, earring: true, heads: 10, broad: true },
  vibhishan: { ...sk('brown'), cloth: '#5a3a7a', clothShade: '#3a2450', trim: GOLD, hair: '#0e0a08', browUp: 2, beard: 'pointed', turban: 'mukut', earring: true, mark: 'urdhva' },
  // Mahabharata
  krishna: { ...sk('blue'), cloth: '#ffd35a', clothShade: '#e0a82a', trim: '#c8202f', hair: '#101820', iris: '#2a1a10', browUp: 4, beard: null, moustache: false, turban: 'peacock', mark: 'urdhva', pearls: true, earring: true, garland: true, prop: 'flute' },
  arjun: { ...sk('wheat'), cloth: '#f4e8cc', clothShade: '#dccaa4', trim: GOLD, hair: '#101010', browUp: 0, beard: null, turban: 'mukut', mark: 'tilak', earring: true, prop: 'bow', armor: true },
  bhishma: { ...sk('fair'), cloth: '#f4f1ea', clothShade: '#d8d2c4', trim: GOLD, hair: '#eceae4', browUp: 0, beard: 'full', turban: 'mukut', mark: 'tripundra', earring: true },
  duryodhan: { ...sk('tan'), cloth: '#6a1f2a', clothShade: '#4a1219', trim: GOLD, hair: '#101010', browUp: -8, beard: null, turban: 'mukut', earring: true, prop: 'gada', broad: true },
  karna: { ...sk('wheat'), cloth: '#ffb02a', clothShade: '#d08a1a', trim: GOLD, hair: '#101010', browUp: 0, beard: null, turban: 'mukut', earring: true, armor: true, prop: 'bow' },
  bhim: { ...sk('tan'), cloth: '#2f5a8a', clothShade: '#1f3f66', trim: GOLD, hair: '#101010', browUp: -2, beard: null, turban: 'mukut', bare: true, prop: 'gada', broad: true },
  draupadi: { ...sk('tan'), female: true, cloth: '#7a1f6a', clothShade: '#561450', trim: GOLD, hair: '#101010', browUp: 2, turban: 'none', hairLong: true, pearls: true },
  // Gods
  shiva: { ...sk('ash'), bare: true, cloth: '#7a4a2a', clothShade: '#5a3520', trim: '#7a3a1a', hair: '#1a1410', iris: '#2a1a10', browUp: 2, beard: null, moustache: false, turban: 'jata', mark: 'tripundra', prop: 'trishul', halo: true },
  shivaSnake: { ...sk('ash'), bare: true, cloth: '#7a4a2a', clothShade: '#5a3520', trim: '#7a3a1a', hair: '#1a1410', browUp: 2, beard: null, moustache: false, turban: 'jata', mark: 'tripundra', prop: 'snake', halo: true },
  parvati: { ...sk('fair'), female: true, cloth: '#c8202f', clothShade: '#951722', trim: GOLD, hair: '#1a120c', browUp: 4, turban: 'mukut', pearls: true, halo: true },
  ganesha: { skin: '#f0a090', skinShade: '#d07c6c', face: 'elephant', cloth: '#ffd35a', clothShade: '#e0a82a', trim: '#c8202f', hair: '#1a120c', iris: '#2a1a10', browUp: 2, beard: null, moustache: false, turban: 'mukut', bare: true, mark: 'tripundra', sash: '#c8202f', sashShade: '#951722', broad: true, halo: true },
  vishnu: { ...sk('blue'), cloth: '#ffd35a', clothShade: '#e0a82a', trim: '#c8202f', hair: '#101820', browUp: 4, beard: null, moustache: false, turban: 'mukut', mark: 'urdhva', pearls: true, earring: true, garland: true, armsOpen: true, prop: 'chakra', halo: true },
  durga: { ...sk('fair'), female: true, cloth: '#c8202f', clothShade: '#951722', trim: GOLD, hair: '#1a120c', browUp: -2, turban: 'mukut', pearls: true, halo: true, armsOpen: true, prop: 'sword' },
  narrator: { ...sk('wheat'), cloth: '#f4e8cc', clothShade: '#dccaa4', trim: GOLD, hair: '#1c120c', browUp: 2, beard: 'full', turban: 'maratha', turbanColor: '#f07a1a', turbanShade: '#c45a0e', plume: false, earring: true, mark: 'tilak' },
};
