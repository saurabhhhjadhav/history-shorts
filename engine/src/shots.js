// SHOTS: turns an episode's `lines[].scenes` into timed shots using the scene library (no hand-coded shots).
// Each scene starts at its `from` word (default: line start). Events inside a scene use `at` words of the same line.
// Every cut gets a whoosh; dramatic scenes also get a white flash (scene.flash). `maxShot` (s) adds jump cuts to long shots.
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
      shot.id = `L${i}${String.fromCharCode(97 + k)}:${sc.type}`; shot.at = st;
      // film controls on ANY scene: camera move, colour grade, letterbox bars, heartbeat
      if (sc.camera) shot.camera = sc.camera; if (sc.grade) shot.grade = sc.grade; if (sc.letterbox) shot.letterbox = true;
      if (sc.heartbeat) for (let b = 0; st + b * 0.8 < Le(i) + 0.4; b++) cue(st + 0.1 + b * 0.8, 'heartbeat', { gain: 0.8 });
      S.push(shot);
      if (!(i === 0 && k === 0)) cue(st - 0.1, 'whip', { gain: 0.32 });
      (shot.cues || []).forEach(([dt, type, o]) => cue(st + dt, type, o));
    });
  });
  const MAX = script.maxShot || 0, out = [];
  S.forEach((sh, j) => {
    out.push(sh); if (!MAX) return;
    const end = j < S.length - 1 ? S[j + 1].at : T.dur, len = end - sh.at, n = Math.floor(len / MAX);
    for (let k = 1; k <= n && len - k * (len / (n + 1)) > 0.9; k++) {
      const off = k * (len / (n + 1));
      out.push({ ...sh, id: sh.id + `+${k}`, at: sh.at + off, flash: false, cues: [], note: (sh.note || '') + ' (jump cut)', zoomIn: 1.08 + 0.04 * (k % 2), draw: (lt, d, t) => sh.draw(lt + off, d + off, t) });
      cue(sh.at + off, 'whip', { gain: 0.25 });
    }
  });
  return { shots: out, cues: CUES };
}
