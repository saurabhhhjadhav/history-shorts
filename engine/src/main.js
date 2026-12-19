// Boot: font → script + timing → cast → captions → shots. draw(t) renders film time t (pure function of t) into the SVG.
// window.OP is the API tools/capture.mjs drives: ready, bootError, duration(), draw(t), label(text), cues(), shots(), captions().
const OP = (window.OP = { ready: false });
const root = document.getElementById('root');
function draw(t) {
  t = cl(t, 0, T.dur - 1e-4);
  const S = OP._shots; let i = S.length - 1; while (i > 0 && S[i].at > t) i--;
  const sh = S[i], end = i < S.length - 1 ? S[i + 1].at : T.dur, d = Math.max(0.2, end - sh.at), lt = t - sh.at;
  let out = sh.draw(lt, d, t);
  if (sh.zoomIn) out = `<g transform="translate(540,900) scale(${sh.zoomIn}) translate(-540,-900)">${out}</g>`;
  if (sh.red) out += `<rect width="1080" height="1920" fill="#8a0a0a" opacity="${sh.red}" style="mix-blend-mode:multiply"/>`;
  out += `<defs><radialGradient id="vig" cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#vig)"/>`;
  const cover = location.search.includes('cover=1');
  if (!cover) {
    if (i > 0 && sh.flash && lt < 0.09) out += `<rect width="1080" height="1920" fill="#fff" opacity="${0.8 * (1 - lt / 0.09)}"/>`;
    out += drawBadge(OP.script?.badge || '', cl((t - 0.15) / 0.2));
    out += drawCaption(t);
    const fade = Math.min(cl(t / 0.2), cl((T.dur - t) / 0.5));
    if (fade < 1) out += `<rect width="1080" height="1920" fill="#000" opacity="${1 - fade}"/>`;
  }
  root.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920" style="overflow:hidden;display:block">${out}</svg>`;
}
(async () => {
  try {
    await document.fonts.load('700 80px NotoDeva', 'कख'); await document.fonts.ready;
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadTiming();
    window.EP_CAST = script.cast || {};
    buildCaptions(script);
    const { shots, cues } = buildShots(script);
    shots.sort((a, b) => a.at - b.at);
    OP._shots = shots; OP.script = script;
    OP.duration = () => T.dur;
    OP.draw = draw;
    OP.label = (txt) => { const el = document.getElementById('lbl'); el.textContent = txt || ''; el.style.display = txt ? 'block' : 'none'; };
    OP.shots = () => shots.map((s, i) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3), note: s.note || '' }));
    OP.captions = () => CAPS.map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.words.map((w) => (w.hi ? '*' : '') + w.txt).join(' ') }));
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.ready = true;
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) draw(+q.get('t'));
      else {
        const audio = new Audio('data/mix.wav'); let t0 = null; const btn = document.getElementById('play'); btn.hidden = false;
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = (now) => { const t = t0 == null ? 0 : (now - t0) / 1000; draw(t0 == null ? 0 : t); if (t0 != null && t > T.dur) { t0 = null; btn.hidden = false; } requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
