// render a 3D camera move as JPEG frames: node seq.mjs <scene> <frames> <outdir> [w h]
import { spawn } from 'node:child_process'; import fs from 'node:fs';
const [scene, nf, out, w = 810, h = 1440] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const port = 9300 + Math.floor(Math.random() * 500);
const ch = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', `--remote-debugging-port=${port}`, `--window-size=${w},${h}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws; for (let i = 0; i < 100; i++) { try { const j = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); const pg = j.find((x) => x.type === 'page'); if (pg) { ws = new WebSocket(pg.webSocketDebuggerUrl); break; } } catch {} await sleep(200); }
await new Promise((r) => ws.onopen = r); let id = 0; const pend = {};
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result?.result?.value;
await send('Page.navigate', { url: `http://localhost:8765/plate.html?s=${scene}&w=${w}&h=${h}` });
for (let i = 0; i < 600; i++) { if (await ev('window.READY === true')) break; await sleep(200); }
const t0 = Date.now();
for (let i = 0; i < +nf; i++) { const b64 = await ev(`renderAt(${i / (nf - 1)})`); fs.writeFileSync(`${out}/f${String(i).padStart(3, '0')}.jpg`, Buffer.from(b64, 'base64')); }
console.log(scene, nf, 'frames', ((Date.now() - t0) / nf / 1000).toFixed(2), 's/frame'); ws.close(); ch.kill('SIGKILL'); process.exit(0);
