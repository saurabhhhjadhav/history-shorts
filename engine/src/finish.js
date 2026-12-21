// FINISH: the "premium 3D toy" look on top of the flat drawings (see docs/REFERENCE_NOTES.md).
// Rounded light on characters (soft shading + glossy highlight from the top-left), blush, floating dust motes,
// a soft top light. Nothing is redrawn: the same shapes get light. Off with "finish": false in script.json.
const FINISH = { on: true, light: false };   // light: the silhouette shading filter (looked hazy in tests, off)
const FINISH_DEFS = `<defs>
<filter id="toon3d" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
  <feComponentTransfer in="SourceAlpha" result="inv"><feFuncA type="table" tableValues="1 0"/></feComponentTransfer>
  <feOffset in="inv" dx="-26" dy="-30" result="invTL"/><feGaussianBlur in="invTL" stdDeviation="22" result="shTL"/>
  <feFlood flood-color="#2a1208" flood-opacity="0.55"/><feComposite in2="shTL" operator="in"/><feComposite in2="SourceAlpha" operator="in" result="shade"/>
  <feOffset in="inv" dx="14" dy="16" result="invBR"/><feGaussianBlur in="invBR" stdDeviation="10" result="hlBR"/>
  <feFlood flood-color="#fff6e0" flood-opacity="0.5"/><feComposite in2="hlBR" operator="in"/><feComposite in2="SourceAlpha" operator="in" result="light"/>
  <feBlend in="shade" in2="SourceGraphic" mode="multiply" result="a"/>
  <feBlend in="light" in2="a" mode="screen" result="b"/>
  <feComposite in="b" in2="SourceAlpha" operator="in"/>
</filter>
<radialGradient id="mote"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="toplight" cx="0.3" cy="0" r="0.9"><stop offset="0" stop-color="#fff6dc" stop-opacity="0.22"/><stop offset="0.6" stop-color="#fff6dc" stop-opacity="0"/></radialGradient>
</defs>`;
function lit(svg) { return FINISH.on && FINISH.light ? `<g filter="url(#toon3d)">${svg}</g>` : svg; }
/** floating dust / firefly motes, warm in the day, cool at night, a few per frame, drifting slowly */
function motes(t, grade) {
  if (!FINISH.on) return '';
  const col = grade === 'night' || grade === 'cold' ? '#cfe2ff' : grade === 'blood' ? '#ffb08a' : '#ffe3a0';
  let o = `<g style="mix-blend-mode:screen" fill="${col}">`;
  for (let i = 0; i < 34; i++) {
    const sx = (i * 197.3) % 1080, sy = (i * 331.7) % 1920, sp = 12 + (i % 7) * 5;
    const x = (sx + Math.sin(t * 0.6 + i) * 40 + 1080) % 1080, y = (sy - t * sp + 1920 * 4) % 1920;
    const r = 3 + (i % 5) * 1.6, a = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.7 + i * 2.1));
    o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * 2.4).toFixed(1)}" fill="url(#mote)" opacity="${(a * 0.6).toFixed(2)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * 0.55).toFixed(1)}" opacity="${a.toFixed(2)}"/>`;
  }
  return o + '</g>';
}
function topLight() { return FINISH.on ? `<rect width="1080" height="1920" fill="url(#toplight)" style="mix-blend-mode:screen"/>` : ''; }
