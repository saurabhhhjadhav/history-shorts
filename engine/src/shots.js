// SHOTS: turns an episode's `lines[].scenes` into timed shots using the scene library (no hand-coded shots).
// Each scene starts at its `from` word (default: line start). Events inside a scene use `at` words of the same line.
// Sound: each shot adds an ambience bed (by place), a score level (by intensity) and foley; big shocks get a braam/riser.
// Dramatic scenes also get a white flash (scene.flash). `maxShot` (s) adds jump cuts to long shots.
function buildShots(script) {
  const S = [], CUES = [];
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  if (typeof location !== 'undefined' && location.search.includes('cover=1')) {
    const c = SCENES.cover(script.cover || { title: script.title }, { at: () => null }); c.id = 'cover'; c.at = 0;
    return { shots: [c], cues: [] };
  }
  script.lines.forEach((ln, i) => {
    const scenes = ln.scenes && ln.scenes.length ? ln.scenes : [{ type: 'talk', who: 'narrator' }];
    scenes.forEach((sc, k) => {
      const make = SCENES[sc.type];
      if (!make) throw new Error(`line ${i}: unknown scene type "${sc.type}"`);
      let st = sc.from ? Wd(sc.from, i) - 0.08 : (i === 0 && k === 0 ? 0 : L(i) - 0.08);
      if (S.length && st <= S[S.length - 1].at + 0.35) st = S[S.length - 1].at + 0.35;   // never stack cuts
      const at = (w, dflt = null) => (w == null ? dflt : Wd(String(w), i) - st);
      const shot = make(sc, { at, line: i, st, lineEnd: Le(i) });
      shot.id = `L${i}${String.fromCharCode(97 + k)}:${sc.type}`; shot.at = st; shot.sc = sc;
      // film controls on ANY scene: camera move, colour grade, letterbox bars, heartbeat
      if (sc.camera) shot.camera = sc.camera; if (sc.grade) shot.grade = sc.grade; if (sc.letterbox) shot.letterbox = true;
      if (sc.heartbeat) for (let b = 0; st + b * 0.8 < Le(i) + 0.4; b++) cue(st + 0.1 + b * 0.8, 'heartbeat', { gain: 0.8 });
      S.push(shot);
      (shot.cues || []).forEach(([dt, type, o]) => cue(st + dt, type, o));
    });
  });
  // ---- sound design pass: ambience bed, score level, foley, stingers ----
  let lastWhoosh = -99;
  S.forEach((sh, j) => {
    const sc = sh.sc || {}, end = j < S.length - 1 ? S[j + 1].at : T.dur, dur = Math.max(0.2, end - sh.at), set = String(sc.set || ''), ty = sc.type;
    const night = /night/i.test(set) || sc.mood === 'night' || sc.time === 'night' || sc.grade === 'night' || set === 'cliff' || set === 'cliffTop';
    const amb = ty === 'timecard' ? 'void' : /Rain/.test(set) ? 'rain' : ty === 'baby' || ty === 'hold' && night ? 'hut' : sc.overlay === 'rain' ? 'rain' : /fire/i.test(set) || sc.overlay === 'fire' ? 'fire'
      : ['battle', 'charge', 'march', 'reveal'].includes(ty) || set === 'army' || set === 'mughalCourt' && false || set === 'kurukshetra' ? 'army' : set === 'ocean' ? 'sea' : set === 'kailash' ? 'snow'
      : night ? 'night' : /village|forest/.test(set) ? 'village' : set === 'darbar' || set === 'mughalCourt' || /palace|temple|ayodhya/.test(set) ? 'hall' : 'wind';
    const hard = ['strike', 'clash', 'slash', 'attack', 'battle', 'block'].includes(ty) || sc.grade === 'blood' || sc.camera === 'crash';
    const level = ty === 'timecard' ? 0 : ['gift', 'hero', 'endcard', 'divine'].includes(ty) || sc.grade === 'gold' ? 4
      : hard || sc.letterbox ? 3 : sc.heartbeat || ['climb', 'gate', 'bigtext', 'charge', 'reveal'].includes(ty) || sc.camera === 'handheld' || sc.grade === 'night' || ['scared', 'crying', 'shocked', 'fierce'].includes(sc.mood) ? 2 : 1;
    cue(sh.at, 'bed', { dur: +dur.toFixed(3), amb, level, climb: ty === 'climb' ? 1 : 0 });
    if (ty === 'move') { const step = sc.pace === 'run' ? 0.27 : 0.5; for (let x = 0.1; x < dur; x += step) cue(sh.at + x, 'step', { gain: sc.pace === 'run' ? 0.8 : 0.5, pan: Math.sin(x * 9) * 0.2 }); }
    if (ty === 'ride' && sc.pace !== 'stand') for (let x = 0.05; x < dur; x += 0.42) [0, 0.09, 0.2, 0.28].forEach((o2) => cue(sh.at + x + o2, 'step', { gain: 0.7, pan: 0.15 }));
    if (ty === 'climb') for (let x = 0.4; x < dur; x += 0.9) cue(sh.at + x, 'pebble', { gain: 0.5, pan: (x % 1.8 > 0.9 ? -0.3 : 0.3) });
    if (sc.camera === 'crash' || (ty === 'bigtext' && sc.grade === 'blood')) { cue(sh.at - 0.9, 'riser', { gain: 0.6 }); cue(sh.at, 'braam', { gain: 0.9 }); }
    else if (sc.letterbox && !(S[j - 1] && S[j - 1].sc && S[j - 1].sc.letterbox)) cue(sh.at, 'braam', { gain: 0.55 });
    const prev = S[j - 1] && S[j - 1].sc;
    if (j > 0 && prev && prev.set !== sc.set && level >= 2 && !hard && sh.at - lastWhoosh > 5) { cue(sh.at - 0.25, 'whoosh', { gain: 0.3 }); lastWhoosh = sh.at; }
  });
  const MAX = script.maxShot || 0, out = [];
  S.forEach((sh, j) => {
    out.push(sh); if (!MAX) return;
    const end = j < S.length - 1 ? S[j + 1].at : T.dur, len = end - sh.at, n = Math.floor(len / MAX);
    for (let k = 1; k <= n && len - k * (len / (n + 1)) > 0.9; k++) {
      const off = k * (len / (n + 1));
      out.push({ ...sh, id: sh.id + `+${k}`, at: sh.at + off, flash: false, cues: [], note: (sh.note || '') + ' (jump cut)', zoomIn: 1.08 + 0.04 * (k % 2), draw: (lt, d, t) => sh.draw(lt + off, d + off, t) });
    }
  });
  return { shots: out, cues: CUES };
}
