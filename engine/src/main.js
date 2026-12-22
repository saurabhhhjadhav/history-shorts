// Boot: font → script + timing → cast → captions → shots. draw(t) renders film time t (pure function of t) into the SVG.
// window.OP is the API tools/capture.mjs drives: ready, bootError, duration(), draw(t), label(text), cues(), shots(), captions().
const OP = (window.OP = { ready: false });
const root = document.getElementById('root');
function draw(t) {
  t = cl(t, 0, T.dur - 1e-4);
  const S = OP._shots; let i = S.length - 1; while (i > 0 && S[i].at > t) i--;
  const sh = S[i], end = i < S.length - 1 ? S[i + 1].at : T.dur, d = Math.max(0.2, end - sh.at), lt = t - sh.at;
  globalThis.SHOT_LT = lt; globalThis.SHOT_D = d;
  let out = sh.draw(lt, d, t);
  if (sh.camera) { const u = ease(cl(lt / d)), C = sh.camera;
    const tf = C === 'pushin' ? `translate(540,960) scale(${1 + 0.28 * u}) translate(-540,-960)`
      : C === 'pullout' ? `translate(540,960) scale(${1.32 - 0.32 * u}) translate(-540,-960)`
      : C === 'crash' ? `translate(540,900) scale(${1 + 0.6 * ease(cl(lt / 0.3))}) translate(-540,-900)`
      : C === 'panleft' ? `translate(${90 - 180 * u},0) translate(540,960) scale(1.2) translate(-540,-960)`
      : C === 'panright' ? `translate(${-90 + 180 * u},0) translate(540,960) scale(1.2) translate(-540,-960)`
      : C === 'tiltup' ? `translate(0,${-160 + 320 * u}) translate(540,960) scale(1.22) translate(-540,-960)`
      : C === 'tiltdown' ? `translate(0,${160 - 320 * u}) translate(540,960) scale(1.22) translate(-540,-960)`
      : C === 'low' ? `translate(540,1900) scale(${1.25 + 0.08 * u}) translate(-540,-1900)`
      : C === 'dutch' ? `translate(540,960) rotate(${-6 + 2 * u}) scale(1.22) translate(-540,-960)`
      : C === 'handheld' ? `translate(${Math.sin(t * 7.3) * 7 + Math.sin(t * 2.1) * 9},${Math.sin(t * 5.7) * 6}) translate(540,960) scale(1.06) translate(-540,-960)` : '';
    if (tf) out = `<g transform="${tf}">${out}</g>`; }
  if (sh.grade) { const G = { night: ['#2a3a7a', 0.45, 'multiply'], cold: ['#5a86b8', 0.3, 'multiply'], warm: ['#ffb060', 0.22, 'overlay'], blood: ['#a00a0a', 0.35, 'multiply'],
      gold: ['#ffcc66', 0.25, 'overlay'], flashback: ['#c8a070', 0.5, 'color'] }[sh.grade];
    if (G) out += `<rect width="1080" height="1920" fill="${G[0]}" opacity="${G[1]}" style="mix-blend-mode:${G[2]}"/>`; }
  if (sh.letterbox) { const h = 170 * ease(cl(lt / 0.4)); out += `<rect width="1080" height="${h}" fill="#000"/><rect y="${1920 - h}" width="1080" height="${h}" fill="#000"/>`; }
  if (sh.zoomIn) out = `<g transform="translate(540,900) scale(${sh.zoomIn}) translate(-540,-900)">${out}</g>`;
  if (sh.red) out += `<rect width="1080" height="1920" fill="#8a0a0a" opacity="${sh.red}" style="mix-blend-mode:multiply"/>`;
  out = FINISH_DEFS + out + topLight() + motes(t, sh.grade);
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
    OP.imgs = async () => { const C = (OP._ic = OP._ic || {}); await Promise.all([...document.querySelectorAll('image')].map((im) => { const u = im.getAttribute('href'); return C[u] || (C[u] = new Promise((r) => { const I = new Image(); I.onload = I.onerror = () => r(); I.src = u; })); })); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); };
    OP._shots = shots; OP.script = script; if (script.finish === false) FINISH.on = false;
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
