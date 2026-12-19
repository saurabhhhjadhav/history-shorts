// CAPTIONS: 1-3 words per chunk, Noto Sans Devanagari Bold, cream with a thick dark outline, ONE yellow word, lower third (y≈1590).
// Each line's "caps": "एक *आलिंगन | ज़िंदा *लौटा"  ("|" = next chunk, "*" = the yellow word). Devanagari or Roman both work.
// A chunk appears just before its first word and stays until the next chunk (or shortly after the line ends).
const CAPS = [];
function buildCaptions(script) {
  CAPS.length = 0;
  script.lines.forEach((ln, i) => {
    const chunks = (ln.caps || ln.text).split('|').map((s) => s.trim()).filter(Boolean);
    const ws = lineWords(i); if (!ws.length) return;
    const counts = chunks.map((c) => c.split(/\s+/).length), N = counts.reduce((a, b) => a + b, 0);
    let acc = 0, from = 0;
    chunks.forEach((c, j) => {
      const first = norm(c.replace(/\*/g, '').split(/\s+/)[0]);
      let idx = j === 0 ? 0 : ws.findIndex((w, k) => k > from && first && (norm(w.w) === first || (first.length > 2 && norm(w.w).startsWith(first))));
      if (idx < 0) idx = Math.max(from + (j ? 1 : 0), Math.min(ws.length - 1, Math.round(acc * ws.length / N)));
      idx = Math.min(idx, ws.length - 1); acc += counts[j]; from = idx;
      CAPS.push({ line: i, s: ws[idx].s - 0.05, words: c.split(/\s+/).map((w) => ({ txt: w.replace(/\*/g, ''), hi: w.includes('*') })) });
    });
  });
  CAPS.forEach((c, k) => { const next = CAPS[k + 1], lineEnd = T.lines[c.line].end; c.e = next ? (next.s - lineEnd > 0.7 && next.line !== c.line ? lineEnd + 0.35 : next.s) : T.dur; });
  return CAPS;
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function drawCaption(t) {
  const c = CAPS.find((k) => t >= k.s && t < k.e); if (!c) return '';
  const text = c.words.map((w) => w.txt).join(' ');
  let lines = [c.words];
  if (text.length > 18 && c.words.length > 1) { let best = 1, bd = 1e9; for (let i = 1; i < c.words.length; i++) { const a = c.words.slice(0, i).map((w) => w.txt).join(' ').length, b = c.words.slice(i).map((w) => w.txt).join(' ').length; if (Math.abs(a - b) < bd) { bd = Math.abs(a - b); best = i; } } lines = [c.words.slice(0, best), c.words.slice(best)]; }
  const size = text.length > 26 ? 72 : 88, lt = t - c.s, pop = lt < 0.16 ? 0.8 + 0.2 * ease(lt / 0.16) : 1, y0 = 1590 - (lines.length - 1) * size * 0.55;
  const row = (ws, y) => `<text x="540" y="${y}" text-anchor="middle" font-family="${DEVA}" font-weight="700" font-size="${size}" stroke="#1a0e08" stroke-width="${size * 0.17}" stroke-linejoin="round" paint-order="stroke">` + ws.map((w, i) => `<tspan fill="${w.hi ? '#ffcc33' : '#fff4dc'}">${esc(w.txt)}${i < ws.length - 1 ? ' ' : ''}</tspan>`).join('') + `</text>`;
  return `<g transform="translate(540,${y0}) scale(${pop}) translate(-540,${-y0})">` + lines.map((ws, i) => row(ws, y0 + i * size * 1.12)).join('') + '</g>';
}
/** series badge, top left ("DAY 3 / 100") */
function drawBadge(text, a = 1) {
  if (!text || a <= 0) return '';
  const w = 40 + text.length * 22;
  return `<g opacity="${a}"><rect x="48" y="70" width="${w}" height="64" rx="32" fill="#1a0e08" opacity="0.82" stroke="${GOLD}" stroke-width="3"/><text x="${48 + w / 2}" y="113" text-anchor="middle" font-family="${DEVA}" font-weight="700" font-size="34" fill="#ffcc33" letter-spacing="2">${esc(text)}</text></g>`;
}
