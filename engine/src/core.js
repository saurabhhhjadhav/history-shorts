// CORE: maths helpers, the camera, and narration timing (data/lines.json + data/words.json from pipeline/run_day.py).
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (u) => { u = cl(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const ramp = (t, a, b) => ease((t - a) / ((b - a) || 1e-6));
const blinkAt = (t, times) => times.reduce((m, b) => Math.max(m, 1 - Math.abs(t - b) / 0.07), 0);
const autoBlink = (t, seed = 0) => { const p = (t + seed * 1.37) % 3.1; return p < 0.14 ? 1 - Math.abs(p - 0.07) / 0.07 : 0; };
/** camera: zoom z on focus (fx, fy); clamped so the view never leaves the 1080x1920 set (no black edges) */
const cam = (z, fx, fy, inner) => { z = Math.max(1, z); fx = cl(fx, 540 / z, 1080 - 540 / z); fy = cl(fy, 960 / z, 1920 - 960 / z); return `<g transform="translate(540,960) scale(${z}) translate(${-fx},${-fy})">${inner}</g>`; };
/** screen shake that decays over 0.5 s after t0 */
const shake = (t, t0, amp = 22) => { const u = t - t0; if (u < 0 || u > 0.5) return [0, 0]; const k = (1 - u / 0.5) ** 2; return [Math.sin(u * 90) * amp * k, Math.cos(u * 70) * amp * 0.7 * k]; };
const shaken = (t, times, amp, inner) => { let sx = 0, sy = 0; for (const t0 of times) { if (t0 == null) continue; const [a, b] = shake(t, t0, amp); sx += a; sy += b; } return sx || sy ? `<g transform="translate(${sx},${sy}) scale(1.04) translate(-21.6,-38.4)">${inner}</g>` : inner; };
const talkMouth = (t, amt = 14) => Math.abs(Math.sin(t * 13)) * amt * (0.6 + 0.4 * Math.abs(Math.sin(t * 3.1)));

const T = { dur: 0, lines: [], words: [] };
const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');
async function loadTiming() {
  const get = async (f) => { const r = await fetch(f, { cache: 'no-store' }); if (!r.ok) throw new Error(`missing ${f}`); return r.json(); };
  const lines = await get('data/lines.json'), words = await get('data/words.json');
  T.lines = lines.lines; T.words = words; T.dur = lines.duration;
}
const L = (i) => { const l = T.lines[i]; if (!l) throw new Error(`no line ${i}`); return l.start; };
const Le = (i) => { const l = T.lines[i]; if (!l) throw new Error(`no line ${i}`); return l.end; };
/** start time of the first word in `line` that starts with `word` (case/punctuation ignored); throws if missing */
function Wd(word, line, which = 's') {
  const n = norm(word);
  const hit = T.words.find((w) => (line == null || w.line === line) && n && norm(w.w).startsWith(n));
  if (!hit) throw new Error(`word "${word}" not found${line != null ? ` in line ${line}` : ''}`);
  return hit[which];
}
const lineWords = (i) => T.words.filter((w) => w.line === i);
