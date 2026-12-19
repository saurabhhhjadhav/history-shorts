// SCENE LIBRARY: every shot type of the Pratapgad reel, reusable and driven by JSON params from the episode.
// SCENES[type](params, { at, line, st, lineEnd }) → { note, red, flash, draw(lt, d, t) → svg, cues: [[dt, type, opts]] }
//   lt = seconds since the scene started, d = scene length, t = film time.  at("word") = seconds from scene start to that
//   spoken word in the same line (null when the param is missing). Keep faces/props between y 200 and 1400 (captions below).
// The full parameter list per type is in episodes/EPISODE_GUIDE.md (the writer reads it from there).

/** a character by name: CAST entry, or an episode "cast" entry ({ base: 'ram', ...overrides } or full params) */
function castOf(name) {
  if (name && typeof name === 'object') return Object.assign({}, CAST[name.base] || {}, name);
  const ep = (window.EP_CAST || {})[name];
  if (ep) return Object.assign({}, CAST[ep.base] || {}, ep);
  return CAST[name] || CAST.narrator;
}
const KIND_OF_SET = { haldighati: 'rajput', lanka: 'vanara', lankaFire: 'vanara', ocean: 'vanara', kurukshetra: 'pandava', devlok: 'devta' };
const kindOf = (p) => p.kind || KIND_OF_SET[p.set] || 'maratha';
const MOODS = {
  calm: { squint: 0.1, smile: 0.3 }, smile: { squint: 0.2, smile: 1 }, sly: { squint: 0.6, smile: 0.5, tilt: 4, mouth: 4 },
  angry: { squint: 0.75 }, shocked: { mouth: 18, squint: 0, tilt: -6 }, determined: { squint: 0.45 }, sad: { squint: 0.3, smile: -1, tilt: 4 },
  divine: { squint: 0.15, smile: 0.6 }, proud: { squint: 0.25, smile: 0.4, tilt: -2 },
  scared: { mouth: 10, squint: 0, smile: -0.8, tilt: -4 }, crying: { squint: 0.55, smile: -1, tilt: 5, tears: 1 }, worried: { squint: 0.2, smile: -0.6, tilt: 2 }, fierce: { squint: 0.85, mouth: 6, tilt: -2 },
};
const SHOTS_FRAME = { wide: [880, 0.64, 1.0, 1.06, 960], medium: [840, 0.86, 1.0, 1.1, 930], close: [800, 1.12, 1.5, 1.8, 790], eyes: [800, 1.12, 3.2, 3.6, 765] };
const ARMS = { down: 72, open: 0, raised: -28, bless: -10 };

/** draws one character with mood/talk/arms/blink for this scene; returns svg (in set coordinates) */
function actor(p, o, lt, d, t, x, y, k) {
  const c = castOf(o.who); const m = MOODS[o.mood || 'calm'] || MOODS.calm;
  const ch = o.arms ? Object.assign({}, c, { armsOpen: true }) : c;
  if (c.heads > 1) k *= 0.8;
  if (ch.armsOpen && k > 0.7 && (o.shot || 'medium') !== 'close' && (o.shot || 'medium') !== 'eyes') k = Math.min(k, 0.64);
  const st = { t, blink: autoBlink(t, x), squint: m.squint || 0, smile: m.smile || 0, tilt: m.tilt || 0, mouth: m.mouth ?? c.mouthOpen ?? 0, breathe: Math.sin(t * 2.1 + x) };
  if (o.squintAt != null) st.squint = Math.max(st.squint, 0.85 * ramp(lt, o.squintAt, o.squintAt + 0.4));
  if (o.talk !== false && lt < (o.talkEnd ?? d)) st.mouth = (st.mouth || 0) * 0.4 + talkMouth(t, o.mood === 'angry' ? 16 : 12);
  if (o.headShake) st.tilt += Math.sin(lt * 7) * 6 * (1 - ramp(lt, 1.4, 2.2));
  if (o.nodAt != null) st.tilt += 4 * ramp(lt, o.nodAt, o.nodAt + 0.4);
  if (o.look) st.look = o.look;
  if (o.arms) { const a = ARMS[o.arms] ?? 72; st.armA = o.arms === 'opening' ? 72 * (1 - ramp(lt, o.armsAt ?? 0.2, (o.armsAt ?? 0.2) + 0.8)) : a + (o.arms === 'raised' ? Math.sin(t * 6) * 4 : 0); }
  st.t = t; st.tears = m.tears || 0;
  return character(ch, x, y, k, st);
}
/** where the right hand is (set coords) for a character drawn at (x, y, k) with arms at angle armA */
function handPos(p, x, y, k, armA, side = 1) {
  const sw = p.broad ? 330 : p.female ? 250 : 280, px = side * (sw - 30), py = 360, dx = side * (sw + 345) - px, dy = 150 - py, a = side * armA * Math.PI / 180;
  return [x + (px + dx * Math.cos(a) - dy * Math.sin(a)) * k, y + (py + dx * Math.sin(a) + dy * Math.cos(a)) * k];
}
const darkBg = (col = '#1c100c') => `<rect width="1080" height="1920" fill="${col}"/><radialGradient id="dbg" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stop-color="#ffb070" stop-opacity="0.38"/><stop offset="1" stop-color="#ffb070" stop-opacity="0"/></radialGradient><rect width="1080" height="1920" fill="url(#dbg)"/>`;
const titleText = (x, y, size, txt, fill = '#fff4dc', sw = 16) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${DEVA}" font-weight="700" font-size="${size}" fill="${fill}" stroke="#120806" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke">${esc(txt)}</text>`;
const fit = (txt, max, base) => Math.min(base, Math.floor(max * 0.86 / Math.max(1, String(txt).length) * 1.6));   // leaves room for a crash zoom

const SCENES = {
  /** one character speaking in a set. who, set, shot (wide|medium|close|eyes), mood, arms (down|open|opening|raised|bless), armsAt, squintAt, nodAt, headShake, overlay, red */
  talk(p, c) {
    const [y, k, z0, z1, fy] = SHOTS_FRAME[p.shot || 'medium'] || SHOTS_FRAME.medium;
    const o = { ...p, squintAt: c.at(p.squintAt), nodAt: c.at(p.nodAt), armsAt: c.at(p.armsAt), talkEnd: c.lineEnd - c.st };
    return { note: `talk ${p.who} ${p.shot || 'medium'} in ${p.set || 'forest'}`, red: p.red ?? (p.shot === 'eyes' ? 0.3 : 0), flash: p.flash,
      draw: (lt, d, t) => cam(z0 + (z1 - z0) * ease(lt / d), 540, fy, setByName(p.set || 'forest', t, p) + actor(null, o, lt, d, t, 540, y, k)) + overlay(p.overlay, t),
      cues: o.armsAt != null ? [[o.armsAt, 'whip', { gain: 0.3 }]] : [] };
  },
  /** two characters side by side. left, right, set, leftMood, rightMood, talker (left|right|both|none) */
  duo(p, c) {
    const te = c.lineEnd - c.st;
    return { note: `duo ${p.left} + ${p.right}`, flash: p.flash,
      draw: (lt, d, t) => cam(1 + 0.12 * ease(lt / d), 540, 960, setByName(p.set || 'forest', t, p) +
        actor(null, { who: p.left, mood: p.leftMood || 'calm', talk: ['left', 'both'].includes(p.talker), talkEnd: te }, lt, d, t, 300, 860, 0.62) +
        actor(null, { who: p.right, mood: p.rightMood || 'calm', talk: ['right', 'both'].includes(p.talker ?? 'right'), talkEnd: te }, lt, d, t, 770, 800, 0.72)) + overlay(p.overlay, t), cues: [] };
  },
  /** split-screen face-off with a lightning split: left (villain, red), right (hero). leftSet, rightSet, leftMood, rightMood */
  faceoff(p, c) {
    return { note: `faceoff ${p.left} vs ${p.right}`, flash: true,
      draw: (lt, d, t) => { const z = 1 + 0.06 * ease(lt / d), bolt = '640,-10 600,420 660,520 560,960 620,1080 500,1500 540,1600 430,1930';
        return `<defs><clipPath id="cL"><polygon points="0,0 640,0 440,1920 0,1920"/></clipPath><clipPath id="cR"><polygon points="640,0 1080,0 1080,1920 440,1920"/></clipPath></defs>` +
          `<g clip-path="url(#cL)"><g transform="translate(-250,40)">${cam(2.2 * z, 540, 860, setByName(p.leftSet || 'shamiana', t, p) + actor(null, { who: p.left, mood: p.leftMood || 'sly', talk: false }, lt, d, t, 540, 860, 0.64))}</g><rect width="1080" height="1920" fill="#8a0a0a" opacity="0.32" style="mix-blend-mode:multiply"/></g>` +
          `<g clip-path="url(#cR)"><g transform="translate(270,60)">${cam(1.6 * z, 540, 790, setByName(p.rightSet || 'forest', t, p) + actor(null, { who: p.right, mood: p.rightMood || 'determined', talk: false, shot: 'close' }, lt, d, t, 540, 800, 1.12))}</g></g>` +
          `<polyline points="${bolt}" fill="none" stroke="#120806" stroke-width="30" stroke-linejoin="round"/><polyline points="${bolt}" fill="none" stroke="#fff6dc" stroke-width="14" stroke-linejoin="round"/>`; },
      cues: [[0.05, 'boom', { gain: 0.5 }]] };
  },
  /** an army on the march. dense ("grow" = forest closes in), dark (0..1), armyColor, flagColor */
  march(p, c) {
    return { note: 'army march', flash: p.flash,
      draw: (lt, d, t) => { const u = lt / d, dense = p.dense === 'grow' ? ramp(lt, 0, d - 0.3) : +(p.dense || 0); return cam(1.22 - 0.1 * ease(u), 480 + 120 * u, 1300, army(t, dense, p.dark || 0, p.armyColor || '#2f5a3c', p.flagColor || '#2f6a4a')) + overlay(p.overlay, t); },
      cues: [[0.05, 'tank', { gain: 0.45 }]] };
  },
  /** warriors charging. kind (maratha|rajput|pandava|kaurava|vanara|devta), flee (enemies running), enemy colour */
  charge(p, c) {
    return { note: `charge ${kindOf(p)}`, flash: p.flash ?? true,
      draw: (lt, d, t) => cam(1.15 - 0.08 * ease(lt / d), 600 - 100 * (lt / d), 1400, charge(t, p.flee ? 1 : 0, kindOf(p), p.enemy || '#2f5a3c')) + overlay(p.overlay, t),
      cues: [[0.05, 'tank', { gain: 0.5 }], [0.1, 'whip', { gain: 0.3 }]] };
  },
  /** the fort on its hill. mood (dusk|dawn|night), cannonAt (word: cannon fires + shake), flag */
  fort(p, c) {
    const fire = c.at(p.cannonAt);
    return { note: `fort ${p.mood || 'dusk'}`, flash: p.flash ?? true,
      draw: (lt, d, t) => shaken(lt, [fire], 26, cam(1.02 + 0.08 * ease(lt / d), 540, 960, fortWide(lt, fire == null ? -1 : fire, p.mood || 'dusk'))) + overlay(p.overlay, t),
      cues: fire != null ? [[fire, 'boom', { gain: 0.9 }], [fire + 0.3, 'burst', { gain: 0.4 }]] : [] };
  },
  /** an establishing shot of any set, slow push. set, mood, build (ocean bridge 0..1 or "grow"), arrows, title, overlay */
  place(p, c) {
    return { note: `place ${p.set}`, flash: p.flash,
      draw: (lt, d, t) => { const q = { ...p }; if (p.build === 'grow') q.build = ramp(lt, 0.2, d - 0.2); return cam(1 + 0.12 * ease(lt / d), 540, p.focusY || 960, setByName(p.set || 'forest', t, q)) + overlay(p.overlay, t) + (p.title ? titleText(540, 430, fit(p.title, 980, 110), p.title, '#ffcc33', 18) : ''); },
      cues: [] };
  },
  /** big gold date / title card over a darkened set. big ("१६५९"), sub, set */
  date(p, c) {
    return { note: `date ${p.big}`, flash: true,
      draw: (lt, d, t) => setByName(p.set || 'darbar', t, p) + dateCard(t, lt / 0.6, p.big || '', p.sub || ''), cues: [[0.1, 'stamp', { gain: 0.5 }]] };
  },
  /** a parchment message unrolling. line1, line2, set */
  letter(p, c) {
    return { note: 'letter', flash: true, draw: (lt, d, t) => setByName(p.set || 'shamiana', t, p) + scroll(t, lt / 0.9, esc(p.line1 || ''), esc(p.line2 || '')), cues: [[0.05, 'paper', { gain: 0.5 }]] };
  },
  /** a close-up object with a glint. kind (katar|chainmail|steelcap|baghnakh|chains|sword|bow|chakra|trishul|gada|conch|flute|crown) */
  prop(p, c) {
    const g = c.at(p.glintAt);
    return { note: `prop ${p.kind}`, flash: true,
      draw: (lt, d, t) => { const u = g != null ? cl((lt - g + 0.9) / 1.0) : lt / Math.min(0.6, d * 0.5);
        switch (p.kind) {
          case 'katar': return katarSleeve(t, u); case 'chainmail': return chainmail(t, u); case 'steelcap': return steelCap(t, u);
          case 'baghnakh': return cam(1 + 0.1 * (lt / d), 540, 960, baghNakh(t, u)); case 'chains': return darkBg() + chains(t);
          default: { const sc = 0.9 + 0.25 * ease(lt / d), gl = u > 0.85 ? star(760, 640, 90 * cl((u - 0.85) * 7), '#fff') : '';
            const body = { sword: `<g transform="translate(0,300) rotate(25) scale(1.6)">${swordSVG()}</g>`, bow: `<g transform="rotate(-20) scale(0.8)">${bowSVG()}</g>`, chakra: chakraSVG(0, 0, 220, t),
              trishul: `<g transform="translate(0,350) scale(0.75)">${trishulSVG()}</g>`, gada: `<g transform="translate(0,200) rotate(20) scale(0.9)">${gadaSVG()}</g>`,
              conch: `<g transform="scale(3)">${S('M-80,0 C-80,-70 60,-90 100,-20 C120,20 80,60 20,60 C-40,60 -80,40 -80,0 Z', '#fbf6ea')}${ln('M-40,0 C0,-30 50,-30 80,-10', 3, '#c9b48a')}</g>`,
              flute: `<g transform="rotate(-20) scale(1.8)">${S('M-260,-12 L260,-12 L260,12 L-260,12 Z', '#8a5a2a')}${[-150, -100, -50, 0, 50].map((x) => circ(x, 0, 5, OL, 'none', 0)).join('')}${S('M180,-30 C200,-70 240,-80 250,-40 C240,-20 210,-10 190,-10 Z', '#1f6aa8')}</g>`,
              crown: `<g transform="translate(0,250) scale(2.2)">${mukut({ hair: '#1c120c', turbanColor: GOLD }, false)}</g>`, pot: potSVG(0, 0, 2.6), chhatra: `<g transform="translate(0,-40) scale(1.1)">${chhatraSVG()}</g>`,
              plough: `<g transform="rotate(-15) scale(1.6)">${ln('M-260,-120 L60,40', 18, '#8a5a2a')}${S('M40,20 L200,40 L240,90 L120,100 L40,60 Z', GOLD)}${S('M120,60 L260,120 L150,110 Z', '#f8e070')}${ln('M-260,-120 L-300,-170', 14, '#8a5a2a')}</g>` }[p.kind] || (typeof CUSTOM_PROPS !== 'undefined' && CUSTOM_PROPS[p.kind] ? (() => { try { return CUSTOM_PROPS[p.kind](t); } catch (e) { return ''; } })() : '');
            return darkBg() + `<g transform="translate(540,900) scale(${sc})">${body}</g>` + gl; } } },
      cues: [[Math.max(0, (g ?? 0.9)), 'flash', { gain: 0.35 }]] };
  },
  /** a weapon thrust across a red screen at a word. weapon (katar|sword|arrow), at */
  strike(p, c) {
    const a = c.at(p.at) ?? 0.5;
    return { note: `strike ${p.weapon || 'katar'}`, red: 0.2, flash: true,
      draw: (lt, d, t) => { const k = ramp(lt, a - 0.6, a); const w = p.weapon === 'sword' ? `<g transform="rotate(90) scale(1.2)">${swordSVG()}</g>` : p.weapon === 'arrow' ? `<g transform="scale(3)">${ln('M-70,0 L70,0', 4, '#3a2a1a')}${S('M70,-9 L92,0 L70,9 Z', '#c9ced6', 'stroke-width="2"')}${S('M-70,0 L-86,-10 L-80,0 L-86,10 Z', '#c8202f', 'stroke-width="2"')}</g>` : katar(0, 0, 1.6);
        return shaken(lt, [a], 30, `<rect width="1080" height="1920" fill="#3a0a0a"/>` + [0, 1, 2, 3].map((i) => ln(`M${-200 + i * 40},${700 + i * 160} L${300 + 500 * k},${720 + i * 150}`, 6, '#ff9a7a', `opacity="${0.5 * k}"`)).join('') + `<g transform="translate(${-500 + 780 * k},980) rotate(-8)">${w}</g>`); },
      cues: [[a - 0.5, 'whip', { gain: 0.45 }], [a, 'burst', { gain: 0.5 }]] };
  },
  /** metal on metal: sparks + shake at each word. at: ["katar", "lohe"], bg (chainmail|dark), weapon */
  clash(p, c) {
    const ts = [].concat(p.at || []).map((w) => c.at(w)).filter((x) => x != null); if (!ts.length) ts.push(0.15);
    return { note: 'clash', flash: true,
      draw: (lt, d, t) => shaken(lt, ts, 32, (p.bg === 'dark' ? darkBg('#140c0a') : chainmail(t, 1)) + `<g transform="translate(-80,900) rotate(-12)">${p.weapon === 'sword' ? `<g transform="rotate(90)">${swordSVG()}</g>` : katar(0, 0, 1.4)}</g>` + ts.map((x, i) => sparks(540 + i * 20, 900 + i * 60, lt - x)).join('')),
      cues: ts.flatMap((x) => [[x, 'burst', { gain: 0.6 }], [x, 'stamp', { gain: 0.45 }]]) };
  },
  /** claw / blade slashes over a shocked face. who (victim), set, at */
  slash(p, c) {
    const a = c.at(p.at) ?? 0.15;
    return { note: `slash ${p.who}`, red: 0.15, flash: true,
      draw: (lt, d, t) => shaken(lt, [a + 0.15], 30, cam(2.4, 540, 850, setByName(p.set || 'shamiana', t, p) + actor(null, { who: p.who || 'afzal', mood: lt > a ? 'shocked' : 'sly', talk: false, arms: castOf(p.who || 'afzal').armsOpen ? 'open' : undefined }, lt, d, t, 540, 860, 0.64)) + slashes((lt - a) / 0.5)),
      cues: [[a, 'whip', { gain: 0.5 }], [a + 0.15, 'burst', { gain: 0.55 }]] };
  },
  /** a warrior charges at the camera with a raised weapon. who, set, weapon (sword|gada|none) */
  attack(p, c) {
    const who = castOf(p.who);
    return { note: `attack ${p.who}`, red: 0.12, flash: p.flash,
      draw: (lt, d, t) => { const z = 0.95 + 0.9 * ease(lt / d), armA = -28 + Math.sin(t * 6) * 4, [hx, hy] = handPos(who, 540, 860, 0.64, armA, 1);
        const wpn = p.weapon === 'none' ? '' : p.weapon === 'gada' ? `<g transform="translate(${hx},${hy}) rotate(20) scale(0.5)">${S('M-12,-200 L12,-200 L14,600 L-14,600 Z', GOLD_D) + S('M0,-520 C150,-520 170,-260 0,-190 C-170,-260 -150,-520 0,-520 Z', GOLD)}</g>` : talwar(hx, hy - 60, 22, 0.8);
        return shaken(lt, [0.2], 16, cam(z, 540, 900, setByName(p.set || 'shamiana', t, p) + actor(null, { who: p.who, mood: 'angry', arms: 'raised', shot: 'wide' }, lt, d, t, 540, 860, 0.64) + wpn)); },
      cues: [[0.1, 'whip', { gain: 0.4 }]] };
  },
  /** a hero blocks with a sword: swing + sparks at a word. who, set, at */
  block(p, c) {
    const a = c.at(p.at) ?? 0.5;
    return { note: `block ${p.who}`, flash: true,
      draw: (lt, d, t) => shaken(lt, [a], 30, cam(1.35, 540, 900, setByName(p.set || 'forest', t, p) + actor(null, { who: p.who, mood: 'determined', shot: 'medium', talk: false }, lt, d, t, 540, 800, 1.0)) + talwar(300, 1250, 35 + 20 * ramp(lt, a - 0.3, a), 1.3) + sparks(620, 760, lt - a)),
      cues: [[a, 'stamp', { gain: 0.55 }], [a, 'burst', { gain: 0.45 }]] };
  },
  /** the story map: a red route between places. route [start, (via), end], places (extra labels), at (route starts on this word) */
  map(p, c) {
    const a = c.at(p.at) ?? 0.2, r = p.route || [], r0 = r[0], r1 = r[r.length - 1], via = r.length > 2 ? r[1] : null;
    return { note: `map ${r.join(' → ')}`, flash: p.flash,
      draw: (lt, d, t) => { const P0 = PLACES[r0] || [540, 900], P1 = PLACES[r1] || P0; const u = ramp(lt, a, a + Math.min(1.6, Math.max(0.8, d - a - 0.2)));
        const fx = P0[0] + (P1[0] - P0[0]) * u, fy = P0[1] + (P1[1] - P0[1]) * u; return cam(1.15 + 0.1 * u, fx, fy, storyMap(t, u, r0, r1, p.places || [], via)); },
      cues: [[a, 'pen', { gain: 0.5 }]] };
  },
  /** quick battle montage (cuts every ~0.6 s with shakes). kind, enemy, set (kurukshetra|haldighati|army) */
  battle(p, c) {
    return { note: `battle ${kindOf(p)}`, flash: true,
      draw: (lt, d, t) => { const seg = Math.floor(lt / 0.6), u = lt - seg * 0.6; let o;
        switch (seg % 4) {
          case 0: o = cam(1.2, 540, 1400, charge(t, 0, kindOf(p), p.enemy || '#2f5a3c')); break;
          case 1: o = darkBg('#140c0a') + `<g transform="translate(540,900)"><g transform="rotate(-40)">${swordSVG()}</g><g transform="rotate(40) scale(-1,1)">${swordSVG()}</g></g>` + sparks(540, 560, u); break;
          case 2: o = cam(1.1, 540, 960, setByName(p.set || 'kurukshetra', t, { arrows: 1 })) + arrows(t, 1); break;
          default: o = cam(1.15, 540, 1400, charge(t, 1, kindOf(p), p.enemy || '#2f5a3c'));
        }
        return shaken(u, [0.02], 20, o) + (u < 0.06 ? `<rect width="1080" height="1920" fill="#fff" opacity="0.5"/>` : ''); },
      cues: Array.from({ length: 8 }, (_, i) => [i * 0.6, i % 2 ? 'burst' : 'whip', { gain: 0.4 }]) };
  },
  /** big text slammed over a darkened set. text, sub, set, color */
  bigtext(p, c) {
    const a = c.at(p.at) ?? 0.1;
    return { note: `bigtext ${p.text}`, flash: true,
      draw: (lt, d, t) => { const k = lt < a ? 0 : Math.min(1, (lt - a) / 0.18), sc = 1.6 - 0.6 * ease(k);
        return setByName(p.set || 'darbar', t, p) + `<rect width="1080" height="1920" fill="#0b0a12" opacity="0.55"/>` + (k > 0 ? `<g transform="translate(540,860) scale(${sc}) translate(-540,-860)" opacity="${k}">${titleText(540, 860, fit(p.text, 1000, 170), p.text || '', p.color === 'white' ? '#fff4dc' : '#ffcc33', 20)}${p.sub ? titleText(540, 990, 64, p.sub, '#fff4dc', 12) : ''}</g>` : ''); },
      cues: [[a, 'stamp', { gain: 0.6 }]] };
  },
  /** the hero shot: a character in glory with a flag. who, set (fortDawn), flag (true), overlay (petals), mood */
  hero(p, c) {
    return { note: `hero ${p.who}`, flash: p.flash ?? true,
      draw: (lt, d, t) => cam(1 + 0.12 * ease(lt / d), 540, 930, setByName(p.set || 'fortDawn', t, p) + (p.flag !== false ? bhagwa(820, 340, t, 1.1) : '') + actor(null, { who: p.who, mood: p.mood || 'proud', talk: p.talk ?? false }, lt, d, t, 540, 820, 1.0)) + overlay(p.overlay, t),
      cues: [[0.1, 'boom', { gain: 0.35 }]] };
  },
  /** a god appears in divine light: halo, rays, petals. who, set (devlok), arms (bless) */
  divine(p, c) {
    return { note: `divine ${p.who}`, flash: true,
      draw: (lt, d, t) => { const k = ease(lt / 0.8); return cam(1 + 0.1 * ease(lt / d), 540, 930, setByName(p.set || 'devlok', t, p) + `<circle cx="540" cy="760" r="${520 * k}" fill="#fff6c8" opacity="0.45"/>` + `<g opacity="${k}">` + actor(null, { who: p.who, mood: p.mood || 'divine', arms: p.arms, talk: p.talk ?? false, shot: 'wide' }, lt, d, t, 540, 820, castOf(p.who).armsOpen || p.arms ? 0.64 : 0.9) + '</g>') + petals(t); },
      cues: [[0.05, 'flash', { gain: 0.4 }]] };
  },
  /** follow card at the end: hero + "Follow करो" button with a bell. who, set, text, sub */
  endcard(p, c) {
    const a = c.at(p.at) ?? 0.3;
    return { note: 'end card', flash: p.flash,
      draw: (lt, d, t) => { const k = ease((lt - a) / 0.3), ring = Math.sin(t * 18) * 14 * (1 - ramp(lt, a + 0.4, a + 1.2));
        return cam(1.05, 540, 930, setByName(p.set || 'fortDawn', t, p) + actor(null, { who: p.who || 'narrator', mood: 'smile', talk: true, talkEnd: c.lineEnd - c.st }, lt, d, t, 540, 820, 0.9)) +
          (k > 0 ? `<g transform="translate(540,1180) scale(${k})"><rect x="-330" y="-70" width="660" height="140" rx="70" fill="#c8202f" stroke="${OL}" stroke-width="6"/>${titleText(-30, 26, 70, p.text || 'फ़ॉलो करो', '#fff4dc', 10)}<g transform="translate(230,0) rotate(${ring})">${S('M-34,30 C-34,-30 -20,-50 0,-50 C20,-50 34,-30 34,30 L44,40 L-44,40 Z', '#ffcc33')}${circ(0, 48, 10, '#ffcc33')}</g></g>` + (p.sub ? titleText(540, 1340, 56, p.sub, '#ffcc33', 12) : '') : ''); },
      cues: [[a, 'pop'], [a + 0.4, 'sparkle', { dur: 0.6 }]] };
  },
  // ---------------- ACTION SHOTS (film language: show what is said) ----------------
  /** the fort gate swings shut (or open). at word = the slam, mood (night/dusk/dawn), view (inside = the doors from the inner side / outside = Maha Darwaja with its two bastions), bar true, open true */
  gate(p, c) {
    const a = c.at(p.at) ?? 0.9, open = !!p.open;
    return { note: `gate ${open ? 'opens' : 'shuts'}`, flash: p.flash,
      draw: (lt, d, t) => { const u = open ? 1 - ramp(lt, a - 0.9, a) : ramp(lt, a - 0.9, a), bar = !open && p.bar !== false ? ramp(lt, a + 0.15, a + 0.55) : 0;
        if (p.view === 'outside') return shaken(lt, [open ? null : a], 18, cam(1.02 + 0.06 * ease(lt / d), 540, 1100, mahaDarwajaSet(t, p.mood || 'dusk', u)));
        return shaken(lt, [open ? null : a, bar ? a + 0.55 : null], 26, cam(1.04 + 0.1 * ease(lt / d), 540, 1080, gateSet(t, u, p.mood || 'dusk', bar))); },
      cues: open ? [[a - 0.8, 'slide', { gain: 0.5 }]] : [[a - 0.8, 'slide', { gain: 0.4 }], [a, 'slam', { gain: 0.9 }], [a + 0.55, 'thud', { gain: 0.7 }]] };
  },
  /** someone climbs down (or up) a sheer cliff. who, mood (night/dawn), dir (down/up), shot (follow = camera tracks them / wide = tiny on the huge rock), slipAt word */
  climb(p, c) {
    const s = c.at(p.slipAt), ch = castOf(p.who), up = p.dir === 'up', wide = p.shot === 'wide', LIGHT = ['night', 'dawn', 'day', 'dusk'];
    const time = LIGHT.includes(p.mood) ? p.mood : (p.time || 'night'), feel = LIGHT.includes(p.mood) ? (p.face || 'scared') : (p.mood || 'scared');
    return { note: `climb ${p.who} ${up ? 'up' : 'down'}`, flash: p.flash,
      draw: (lt, d, t) => { const u = lt / Math.max(d, 0.5), slip = s != null ? ramp(lt, s, s + 0.25) * (1 - ramp(lt, s + 0.6, s + 1.4)) : 0;
        const y0 = wide ? 560 : 760, y1 = wide ? 1500 : 1500, fy = (up ? y1 + (y0 - y1) * u : y0 + (y1 - y0) * u) + slip * 70, fx = 540 + Math.sin(u * 5) * (wide ? 120 : 40);
        let o = cliffSet(t, time) + figure(ch, fx, fy, wide ? 0.42 : 0.9, { kind: 'climb', ph: t * 5, mood: slip > 0.1 ? 'scared' : feel });
        for (let i = 0; i < 4; i++) { const ph = (t * 1.3 + i / 4) % 1; o += circ(fx + (i - 1.5) * 26, fy + ph * 520, 5 + (i % 2) * 3, '#8a7a62', OL, 2); }
        if (slip) o += circ(fx, fy - 150, 90 * slip, 'none', '#ff6a3a', 6);
        return shaken(lt, [s], 22, wide ? cam(1.02, 540, 960, o) : cam(1.5, fx, fy - 120, o)); },
      cues: [[0.2, 'slide', { gain: 0.25, dur: 0.8 }], ...(s != null ? [[s, 'thud', { gain: 0.8 }]] : [])] };
  },
  /** someone walks or runs. who, pace (walk/run), carry (pot), set (background), shot (follow = camera tracks / wide = crosses the frame / feet = close-up of running feet), dir (1 = to the right, -1 = left) */
  move(p, c) {
    const ch = castOf(p.who), run = p.pace === 'run', shot = p.shot || 'follow', dir = p.dir === -1 || p.dir === 'left' ? -1 : 1;
    return { note: `${run ? 'run' : 'walk'} ${p.who}${shot !== 'follow' ? ' ' + shot : ''}`, flash: p.flash,
      draw: (lt, d, t) => { const sp = run ? 900 : 380, ph = t * (run ? 14 : 8);
        const x = shot === 'wide' ? (dir > 0 ? -150 + (1230 * lt) / Math.max(d, 1) : 1230 - (1230 * lt) / Math.max(d, 1)) : 540;
        let o = cam(1.08, 540 + dir * 40 * Math.sin(t * 0.3), 900, setByName(p.set || 'forest', t, p)) + groundStrip(t * dir, sp, p.ground || '#6a5a3a', 1460);
        if (run) for (let i = 0; i < 3; i++) { const q = (t * 3 + i / 3) % 1; o += `<circle cx="${x - dir * (60 + q * 160)}" cy="${1440 - q * 30}" r="${20 + q * 40}" fill="#e0c89a" opacity="${0.5 * (1 - q)}"/>`; }
        o += `<g transform="translate(${x},0) scale(${dir},1) translate(${-x},0)">${figure(ch, x, 1470, 1.25, { kind: run ? 'run' : 'walk', ph, carry: p.carry, mood: p.mood || (run ? 'scared' : 'calm') })}</g>`;
        return shot === 'feet' ? cam(2.6, 540, 1380, o) : o; },
      cues: run ? [[0.05, 'whoosh', { gain: 0.4 }]] : [] };
  },
  /** a baby in a cradle in a lamp-lit hut. cry (true/false) */
  baby(p, c) {
    const cry = p.cry !== false;
    return { note: `baby ${cry ? 'crying' : 'asleep'}`, flash: p.flash,
      draw: (lt, d, t) => cam(1.05 + 0.3 * ease(lt / d), 470, 980, babySet(t, cry ? 1 : 0)), cues: [] };
  },
  /** a bastion / tower: the camera tilts up from its base, the name plaque appears. title (≤ 14 chars), mood (dawn/day/night), at word = plaque appears */
  tower(p, c) {
    const a = c.at(p.at) ?? 0.5;
    return { note: `tower ${p.title || ''}`, flash: p.flash ?? true,
      draw: (lt, d, t) => { const u = ease(lt / Math.max(d, 0.8)); return cam(1.35 - 0.3 * u, 540, 1350 - 450 * u, towerSet(t, p.title || '', p.mood || 'dawn', ramp(lt, a, a + 0.35))); },
      cues: [[a, 'stamp', { gain: 0.6 }]] };
  },
  /** an honour: giver hands a gift to receiver. giver, receiver, set, item colour, at word = the hand-over */
  gift(p, c) {
    const a = c.at(p.at) ?? 0.6;
    return { note: `gift ${p.giver} → ${p.receiver}`, flash: p.flash,
      draw: (lt, d, t) => { const u = ramp(lt, a - 0.2, a + 0.6), gx = 760 + (300 - 760) * u, gy = 1180 - Math.sin(u * Math.PI) * 220;
        return cam(1 + 0.1 * ease(lt / d), 540, 960, setByName(p.set || 'darbar', t, p) +
          actor(null, { who: p.receiver, mood: u > 0.9 ? 'smile' : 'calm', talk: false }, lt, d, t, 300, 860, 0.62) +
          actor(null, { who: p.giver, mood: 'proud', talk: false }, lt, d, t, 770, 800, 0.72) +
          giftSVG(gx, gy, 1.1, p.item || '#c8202f') + (u > 0.95 ? star(gx + 60, gy - 50, 60 * ramp(lt, a + 0.6, a + 0.9), '#fff6c8') : '')) + petals(t); },
      cues: [[a + 0.6, 'sparkle', { gain: 0.5 }]] };
  },
  /** REVEAL: start tight on a face (eyes), pull back to show what they face: a whole army, a fort, a city.
   *  who, set (backdrop), army (enemy colour, e.g. "#2f5a3c" Mughal green) or kind (maratha/rajput/pandava/kaurava/vanara),
   *  view ("face" = zoom out from the eyes / "back" = over the shoulder), count (rows 3-6), mood */
  reveal(p, c) {
    const rows = Math.max(2, Math.min(6, p.count || 5)), back = p.view === 'back';
    return { note: `reveal ${p.who} → army`, flash: p.flash ?? true,
      draw: (lt, d, t) => {
        let w = setByName(p.set || 'fortDusk', t, p);
        // the host, row by row (further = smaller), slight sway
        for (let r = 0; r < rows; r++) { const y = 1080 + r * 150, k = 0.45 + r * 0.22, n = 9 - r;
          for (let i = 0; i < n + 2; i++) { const x = (i + (r % 2) * 0.5) * (1180 / n) - 60, sway = Math.sin(t * 2 + i + r) * 3;
            w += p.army ? soldier(x, y + sway, k, p.army, i + r * 7, 1, 0) : mavla(x, y + sway, k, 0.3 + i, p.kind || 'maratha'); } }
        if (back) {   // over the shoulder: the hero's back fills the foreground
          const u = ease(lt / Math.max(d, 0.8));
          w += figure(castOf(p.who), 260 - 60 * u, 2350, 3.2, { kind: 'stand', back: true });
          return cam(1.25 - 0.2 * u, 560, 1000, w);
        }
        // from the eyes: hero stands on the ridge above the host
        w += actor(null, { who: p.who, mood: p.mood || 'determined', talk: false }, lt, d, t, 540, 470, 0.34);
        const u = ease(cl((lt - 0.35) / Math.max(0.6, d * 0.75))), z = 5.5 - 4.5 * u;
        return cam(z, 540, 455 + (960 - 455) * u, w);
      },
      cues: [[0.3, 'whoosh', { gain: 0.5 }], [Math.max(0.6, (c.lineEnd - c.st) * 0.6), 'boom', { gain: 0.4 }]] };
  },
  /** a time card on black, Nolan-style: "तीन घंटे पहले..." words appear one by one. text, sub */
  timecard(p, c) {
    const words = String(p.text || '').split(' ');
    return { note: `timecard ${p.text}`, flash: false,
      draw: (lt, d, t) => { const n = Math.min(words.length, Math.floor(lt / 0.22) + 1);
        return `<rect width="1080" height="1920" fill="#07070a"/>` + txt(540, 900, 92, words.slice(0, n).join(' '), '#f2ecdc', 0) +
          (p.sub ? `<g opacity="${ramp(lt, 0.6, 1.0)}">${txt(540, 1000, 48, p.sub, '#e2b13c', 0)}</g>` : '') + ln(`M340,1050 L${340 + 400 * ramp(lt, 0.2, 1.2)},1050`, 3, '#e2b13c'); },
      cues: words.map((_, i) => [i * 0.22, 'tock', { gain: 0.5 }]) };
  },
  /** a parent holds a baby (bundle) to the chest. who, set, mood (smile/crying/calm), shot (medium/close) */
  hold(p, c) {
    const close = p.shot === 'close';
    return { note: `hold ${p.who} + baby`, flash: p.flash,
      draw: (lt, d, t) => { const k = close ? 1.25 : 0.95, y = close ? 760 : 820, rock = Math.sin(t * 2) * 4;
        return cam(1 + 0.12 * ease(lt / d), 540, close ? 900 : 960, setByName(p.set || 'fortDawn', t, p) + actor(null, { who: p.who, mood: p.mood || 'smile', talk: false }, lt, d, t, 540, y, k) +
          `<g transform="translate(540,${y + 560 * k}) rotate(${rock}) scale(${k})">` + S('M-200,-40 C-180,-130 160,-140 210,-50 C240,40 140,110 0,110 C-150,110 -230,50 -200,-40 Z', '#f2e6cc') +
          circ(120, -70, 70, '#e9b07a', OL, 4) + ln('M92,-74 C100,-66 110,-66 116,-74', 4) + ln('M128,-74 C134,-66 144,-66 150,-74', 4) + ln('M112,-40 C120,-34 128,-34 134,-40', 4) +
          ln('M-150,20 C-60,60 60,60 170,10', 5, '#d8c8a0') + '</g>'); },
      cues: [] };
  },
  /** a rider on a galloping horse (or a riderless horse). who (rider, or none), horse (coat colour: "#9aa4b4" Chetak blue-grey, "#f2ece0" white, "#6a3a1e" brown, "#2a2420" black),
   *  set, shot (follow = camera tracks / wide = crosses the frame), pace (gallop/stand), dir (right/left), jumpAt word (leaps, e.g. Chetak over the stream) */
  ride(p, c) {
    const run = p.pace !== 'stand', shot = p.shot || 'follow', dir = p.dir === -1 || p.dir === 'left' ? -1 : 1, J = c.at(p.jumpAt), rider = p.who && p.who !== 'none' ? castOf(p.who) : null;
    return { note: `ride ${p.who || 'horse'}${J != null ? ' (jump)' : ''}`, flash: p.flash,
      draw: (lt, d, t) => { const x = shot === 'wide' ? (dir > 0 ? -300 + (1680 * lt) / Math.max(d, 1) : 1380 - (1680 * lt) / Math.max(d, 1)) : 520;
        const jy = J != null ? -Math.sin(Math.PI * cl((lt - J) / 0.8)) * 260 : 0;
        let o = cam(1.08, 540, 900, setByName(p.set || 'haldighati', t, p)) + groundStrip(run ? t * dir : 0, 1100, p.ground || '#7a6a4a', 1500);
        if (run) for (let i = 0; i < 4; i++) { const q = (t * 3 + i / 4) % 1; o += `<circle cx="${x - dir * (200 + q * 220)}" cy="${1480 - q * 40}" r="${26 + q * 50}" fill="#e0c89a" opacity="${0.5 * (1 - q)}"/>`; }
        o += `<g transform="translate(${x},0) scale(${dir},1) translate(${-x},0)">${horseSVG(x, 1500 + jy, 1.05, t * 11, p.horse || '#9aa4b4', run, rider)}</g>`;
        return o + overlay(p.overlay, t); },
      cues: [[0.05, 'whoosh', { gain: 0.3 }], ...(J != null ? [[J, 'whoosh', { gain: 0.6 }], [J + 0.8, 'thud', { gain: 0.8 }]] : [])] };
  },
  /** a great bow on its stand snaps in two. at word = the snap, set (darbar/palace), who (optional: the one who lifts it, seen small behind) */
  snap(p, c) {
    const a = c.at(p.at) ?? 1.0;
    return { note: 'bow snaps', flash: p.flash ?? true,
      draw: (lt, d, t) => shaken(lt, [a], 30, cam(1.05 + 0.08 * ease(lt / d), 540, 960, setByName(p.set || 'darbar', t, p) + `<rect width="1080" height="1920" fill="#000" opacity="0.25"/>` + bowSnap(t, lt - a))),
      cues: [[a - 0.6, 'riser', { gain: 0.5 }], [a, 'braam', { gain: 1.0 }], [a + 0.05, 'boom', { gain: 0.8 }]] };
  },
  /** someone strains to lift a mountain (Ravana under Kailash), and it is pressed back down. who, pressAt word */
  lift(p, c) {
    const P = c.at(p.pressAt);
    return { note: `${p.who} lifts Kailash`, flash: p.flash,
      draw: (lt, d, t) => { const lift = ramp(lt, 0, 0.8), press = P != null ? ramp(lt, P, P + 0.5) : 0;
        return shaken(lt, [P], 34, skyFor('lfS', 'night', t) + kailashMass(t, lift, press) +
          actor(null, { who: p.who || 'ravana', mood: press > 0.3 ? 'shocked' : 'fierce', arms: 'raised', talk: false }, lt, d, t, 540, 1250 + 120 * press, 0.62) + snow(t)); },
      cues: [[0.2, 'slide', { gain: 0.6, dur: 1.2 }], ...(P != null ? [[P, 'braam', { gain: 0.9 }], [P + 0.1, 'thud', { gain: 1.0 }]] : [])] };
  },
  /** bricks rise row by row in front of someone (Sirhind). who (left), right (second person, optional), set, at word = the wall starts */
  wall(p, c) {
    const a = c.at(p.at) ?? 0.2;
    return { note: 'wall rises', flash: p.flash,
      draw: (lt, d, t) => { const rows = Math.floor(cl((lt - a) / Math.max(0.6, d - a - 0.3)) * 9);
        let o = setByName(p.set || 'thandaBurj', t, p) + actor(null, { who: p.left, mood: p.mood || 'proud', talk: false }, lt, d, t, 360, 860, 0.62) + (p.right ? actor(null, { who: p.right, mood: p.mood || 'proud', talk: false }, lt, d, t, 720, 880, 0.58) : '');
        for (let r = 0; r < rows; r++) for (let i = 0; i < 9; i++) { const y = 1900 - r * 80, x = i * 130 - (r % 2) * 65; o += `<rect x="${x}" y="${y - 76}" width="126" height="74" rx="4" fill="#a0583a" stroke="${OL}" stroke-width="4"/>`; }
        return cam(1.04, 540, 960, o); },
      cues: [[a, 'thud', { gain: 0.4 }], [a + 0.8, 'thud', { gain: 0.4 }], [a + 1.6, 'thud', { gain: 0.4 }]] };
  },
  /** an animal in a place. kind (deer = golden deer / boar / elephant / vulture), set, action (stand/run/fly/charge), dir (right/left), shot (wide/close),
   *  rider (a cast name, on an elephant), hitAt word (an arrow strikes it), mood ignored */
  animal(p, c) {
    const H = c.at(p.hitAt), dir = p.dir === 'left' || p.dir === -1 ? -1 : 1, act = p.action || 'stand', close = p.shot === 'close';
    return { note: `animal ${p.kind} ${act}`, flash: p.flash,
      draw: (lt, d, t) => { const moving = act === 'run' || act === 'charge', u = lt / Math.max(d, 0.8);
        const x = moving && !close ? (dir > 0 ? -250 + 1580 * u : 1330 - 1580 * u) : 540, k = close ? 1.9 : p.kind === 'elephant' ? 0.95 : p.kind === 'vulture' ? 1 : 1.5;
        let body = p.kind === 'deer' ? deerSVG(t * 12, moving) : p.kind === 'boar' ? boarSVG(t * 14, moving) : p.kind === 'elephant' ? elephantSVG(t * 5, moving || act === 'walk', p.howdah !== false) : vultureSVG(t * 6, p.color);
        const y = p.kind === 'vulture' ? 760 + Math.sin(t * 2) * 30 : 1500;
        if (H != null && lt > H) { body += `<g transform="translate(-40,-150) rotate(-20)">${ln('M-160,0 L40,0', 6, '#5a3a1e')}${S('M40,-10 L70,0 L40,10 Z', '#cfd3da', 'stroke-width="2"')}</g>`; }
        let o = setByName(p.set || 'forest', t, p) + (p.kind === 'vulture' ? '' : groundStrip(moving ? t * dir : 0, act === 'charge' ? 700 : 500, p.ground || '#6a5a3a', 1500));
        o += `<g transform="translate(${x},${y}) scale(${dir * k},${k})">${body}</g>`;
        if (p.rider && p.kind === 'elephant') o += `<g transform="translate(${x - dir * 20},${y - 580 * k})">${figure(castOf(p.rider), 0, 0, 0.8 * k, { kind: 'stand' })}</g>`;
        return shaken(lt, [H, act === 'charge' ? 0.05 : null], 20, close ? cam(1.3, x, y - 200, o) : o); },
      cues: [...(act === 'charge' ? [[0.05, 'thud', { gain: 0.7 }], [0.6, 'thud', { gain: 0.7 }]] : []), ...(H != null ? [[H - 0.15, 'whoosh', { gain: 0.6 }], [H, 'thud', { gain: 0.8 }]] : [])] };
  },
  /** a fight in the sky: Ravana's Pushpak flies across with Sita; Jatayu attacks; at cutAt his wing is cut and he falls. set (sky/skyDusk) */
  aerial(p, c) {
    const C = c.at(p.cutAt);
    return { note: `aerial fight${C != null ? ' (wing cut)' : ''}`, flash: p.flash ?? true,
      draw: (lt, d, t) => { const u = lt / Math.max(d, 1);
        let o = setByName(p.set || 'skyDusk', t, p);
        o += `<g transform="translate(${720 - 140 * u},${640 + Math.sin(t * 2) * 20}) scale(0.9)">${pushpakSVG(t)}<g transform="translate(-60,-150)">${figure(castOf('sita'), 0, 0, 0.45, { kind: 'stand', mood: 'scared' })}</g><g transform="translate(70,-150)">${figure(castOf('ravana'), 0, 0, 0.5, { kind: 'stand', mood: 'angry' })}</g></g>`;
        const fall = C != null && lt > C ? ease(cl((lt - C) / 1.2)) : 0, bx = 320 + 220 * Math.sin(lt * 1.6) * (1 - fall), by = 1100 - 300 * Math.abs(Math.sin(lt * 1.3)) * (1 - fall) + 700 * fall;
        o += `<g transform="translate(${bx},${by}) rotate(${fall * 70}) scale(${0.8 - 0.2 * fall})">${vultureSVG(t * (fall ? 2 : 8), p.color)}</g>`;
        if (C != null && lt > C && lt < C + 0.5) o += sparks(bx + 120, by - 40, (lt - C) * 2);
        return shaken(lt, [C], 26, o); },
      cues: [[0.1, 'whoosh', { gain: 0.6 }], ...(C != null ? [[C, 'braam', { gain: 0.8 }], [C + 0.05, 'stamp', { gain: 0.6 }]] : [])] };
  },
  /** someone flies / leaps across the sky (Hanuman over the ocean). who, set (ocean/sky), obstacle (mainak = a mountain rises / surasa = serpent jaws / none), at word = the obstacle */
  leap(p, c) {
    const a = c.at(p.at) ?? 0.4, ch = castOf(p.who || 'hanuman');
    return { note: `leap ${p.who || 'hanuman'}${p.obstacle ? ' + ' + p.obstacle : ''}`, flash: p.flash,
      draw: (lt, d, t) => { const u = lt / Math.max(d, 0.8), x = -200 + 1480 * u, y = 760 - Math.sin(u * Math.PI) * 220;
        let o = setByName(p.set || 'ocean', t, p);
        if (p.obstacle === 'mainak') o += `<g transform="translate(560,1420)">${mainakSVG(ramp(lt, a, a + 0.8))}</g>`;
        if (p.obstacle === 'surasa') o += `<g transform="translate(600,1250) scale(1.2)">${surasaSVG(ramp(lt, a, a + 0.6))}</g>`;
        for (let i = 0; i < 4; i++) { const q = (t * 3 + i / 4) % 1; o += ln(`M${x - 200 - q * 200},${y - 150 + i * 30} l-120,0`, 6, '#fff6e6', `opacity="${0.7 * (1 - q)}"`); }
        o += `<g transform="translate(${x},${y}) rotate(80)">${figure(ch, 0, 0, 0.9, { kind: 'fly', mood: p.mood || 'determined' })}</g>`;
        return o + overlay(p.overlay, t); },
      cues: [[0.05, 'whoosh', { gain: 0.7 }], ...(p.obstacle ? [[a, 'boom', { gain: 0.6 }]] : [])] };
  },
  /** someone lies on a bed of arrows (Bhishma). who, set (kurukshetra), springAt word = a stream of water bursts from the earth */
  arrowbed(p, c) {
    const W = c.at(p.springAt);
    return { note: `${p.who} on the arrow bed`, flash: p.flash,
      draw: (lt, d, t) => { let o = setByName(p.set || 'kurukshetra', t, p) + `<rect width="1080" height="1920" fill="#3a1a0a" opacity="0.25"/>`;
        for (let i = 0; i < 26; i++) { const x = 160 + i * 30; o += ln(`M${x},1560 L${x + 8},1330`, 5, '#5a3a1e') + S(`M${x + 2},1330 l12,-10 l-2,20 Z`, '#e8e0c8', 'stroke-width="1.5"'); }
        o += `<g transform="translate(170,1250) rotate(90)">${figure(castOf(p.who || 'bhishma'), 0, 0, 1.6, { kind: 'stand', mood: p.mood || 'calm' })}</g>`;
        if (W != null && lt > W) { const k = ramp(lt, W, W + 0.5); for (let i = 0; i < 10; i++) { const ph = (t * 2 + i / 10) % 1; o += circ(230 + Math.sin(i) * 20, 1320 - ph * 260 * k, 8 - ph * 4, '#9fd8ff', 'none', 0); } o += ln(`M230,1330 L230,${1330 - 260 * k}`, 10, '#9fd8ff', 'opacity="0.6"'); }
        return cam(1.4 + 0.08 * ease(lt / d), 420, 1380, o); },
      cues: W != null ? [[W, 'whoosh', { gain: 0.5 }], [W + 0.1, 'sparkle', { gain: 0.5 }]] : [] };
  },
  /** the thumbnail (rendered with ?cover=1). title, sub, left + right (face-off) or who (hero), set */
  cover(p) {
    return { note: 'cover', draw: (lt, d, t) => {
      let o = p.left && p.right ? SCENES.faceoff({ left: p.left, right: p.right, leftSet: p.leftSet, rightSet: p.rightSet }, { at: () => null }).draw(0.01, 1, 2) : cam(1.25, 540, 860, setByName(p.set || 'fortDawn', 2, p) + (p.flag ? bhagwa(820, 340, 2, 1.1) : '') + actor(null, { who: p.who || 'shivaji', mood: p.mood || 'determined', talk: false }, 0, 1, 2, 540, 820, 1.0));
      o += `<defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0604" stop-opacity="0.95"/><stop offset="1" stop-color="#0a0604" stop-opacity="0"/></linearGradient><linearGradient id="bg2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#0a0604" stop-opacity="0.95"/><stop offset="1" stop-color="#0a0604" stop-opacity="0"/></linearGradient></defs><rect width="1080" height="560" fill="url(#tg)"/><rect y="1400" width="1080" height="520" fill="url(#bg2)"/>`;
      const [t1, t2] = String(p.title || '').split('|');
      o += titleText(540, 200, fit(t1, 1000, 120), t1 || '', '#fff4dc', 18) + (t2 ? titleText(540, 350, fit(t2, 1000, 134), t2, '#ffcc33', 20) : '');
      if (p.sub) o += titleText(540, 1760, fit(p.sub, 1000, 72), p.sub, '#ff8a1e', 14);
      return o; }, cues: [] };
  },
};
const SCENE_TYPES = Object.keys(SCENES);
