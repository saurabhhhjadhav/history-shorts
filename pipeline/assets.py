"""Automatic new-asset step: before an episode is written, make sure the engine can DRAW what the story needs.

1. Claude (the planner) reads today's topic + the library catalogue and lists up to 3 real places / objects the story shows
   that the library lacks (a specific fort, temple, river city, ship, weapon...), researched with web search, each with
   drawing code in the engine's flat ink style.
2. Each drawing is rendered to test frames (day + night for places) by the real engine.
3. Claude looks at the frames (vision): does it look like the real thing, in the same style, nothing broken? Score 1-10.
   Below 7 it returns fixed code; up to 2 fix rounds.
4. Accepted drawings are appended to engine/src/custom.js (committed by the workflow, so the library keeps growing).
   Rejected ones are dropped and the episode uses the closest existing set; a bad drawing is never posted.

Env: WRITER_ASSETS=0 turns this step off.
"""
import base64, json, os, re, shutil, subprocess, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ENGINE = ROOT / 'engine'
CUSTOM = ENGINE / 'src' / 'custom.js'
FORBID = ('http', '<image', 'fetch', 'import', 'XMLHttpRequest', 'document', 'window', 'Math.random', 'eval', 'Function(', 'localStorage', '<script')


def custom_catalog():
    """[(kind, name, description)] of the drawings made so far"""
    if not CUSTOM.exists(): return []
    return re.findall(r'^// (SET|PROP) (\w+): (.*)$', CUSTOM.read_text(), re.M)


def _style_examples():
    p2 = (ENGINE / 'src' / 'places2.js').read_text()
    a = p2[p2.index('function hillFort'):p2.index('function sinhagadSet')]          # helpers
    b = p2[p2.index('function ayodhyaSet'):p2.index('function mughalCourtSet')]    # a full place
    act = (ENGINE / 'src' / 'actions.js').read_text()
    c = act[act.index('function potSVG'):act.index('/** the great fort gate')]       # a prop
    return a + '\n' + b + '\n' + c


PLAN = """You are the ART DIRECTOR of an automatic cartoon history channel (Hindi shorts: Shivaji Maharaj, Maharana Pratap, Ramayana,
Mahabharata, gods, Indian heroes). Every picture is drawn by code (SVG strings) in one flat, cel-shaded, thick-ink-outline style.

TODAY'S STORY: {topic}

THE LIBRARY ALREADY HAS these places (set names): {sets}
and these objects (prop kinds): katar chainmail steelcap baghnakh chains sword bow chakra trishul gada conch flute crown pot{cprops}
and scenes for people doing things (talk, climb, walk/run, ride a horse, battle, charge, gate, tower, gift, reveal of an army ...).

Which REAL places or objects does this story clearly need on screen (for several seconds) that the library cannot show?
Only specific, recognisable things (a named fort, temple, river city, palace, battlefield, a ship, a special weapon...),
never something an existing set already covers well. At most 3, often 0. Use web search to check what each really looks like.

For each, write the drawing code:
- a PLACE: `function (t, mood) {{ ... return svg; }}` drawing the FULL 1080x1920 portrait frame (sky to ground), mood is
  'dawn' | 'day' | 'dusk' | 'night' (night must be dark blue with moonlight). The subject fills the upper/middle frame;
  keep y 1250-1650 calm (captions sit there).
- an OBJECT: `function (t) {{ ... return svg; }}` drawn centred on (0, 0), about 700 px wide, no background.
- Helpers you may use (already defined): S(d, fill, extra) outlined path · F(d, fill, extra) fill only · ln(d, width, colour) line ·
  circ(x, y, r, fill, stroke, w) · OL (ink colour) · GOLD · skyFor(id, mood, t) · ridge(y, amp, colour, seed) · nightVeil(mood, a) ·
  mist(t, y, n, a) · trees(y0, n, mood, s) · hillFort(t, mood, capPoints, opt) · flagAt(x, y, t, k) · shikhara(x, y, h, colour) ·
  txt(x, y, size, text, fill, stroke) · ease(u) · cl(v, a, b) · rnd(i) (deterministic 0..1) · Math.
  t = seconds: use it only for gentle motion (flags, water, smoke).
- Rules: return a string of SVG elements (no <svg> wrapper); no images, no URLs, no fonts other than txt(); no Math.random
  (use rnd(i)); no loops over 400 iterations; under 9000 characters; real proportions and landmarks; warm flat colours with
  dark ink outlines like the examples; recognisable at phone size.

STYLE EXAMPLES (copy this look):
```js
{examples}
```

Reply with ONE ```json block: {{"assets": [{{"kind": "set" | "prop", "name": "camelCaseNewName", "describe": "one line: what it is and
its key real features", "code": "function (t, mood) {{ ... }}"}}]}} (an empty list if nothing is needed)."""

REVIEW = """You are the ART DIRECTOR reviewing a drawing made by code for the cartoon history channel.
It should be: {kind} "{name}" = {describe}
Image 1-{n}: the drawing as rendered ({views}). The last image: a reference frame of the channel's style.
Score it 1-10 for: looks like the REAL thing (shape, landmarks, proportions), same flat ink style as the reference, nothing
broken (no stray shapes, gaps, things floating, text errors), readable on a phone.
Reply with ONE ```json block: {{"score": n, "problems": ["..."], "code": "the full FIXED function if score < 8, else empty"}}"""


def _call_json(call_claude, content, system, web=False):
    text, _ = call_claude([{'role': 'user', 'content': content}], system, web=web)
    m = re.search(r'```json\s*(\{.*\})\s*```', text, re.S) or re.search(r'(\{.*\})', text, re.S)
    return json.loads(m.group(1)) if m else None


def _safe(code):
    if not code or len(code) > 12000: return 'missing or too long'
    if not re.match(r'^\s*function\s*\(', code): return 'must start with function ('
    bad = [f for f in FORBID if f in code]
    return f'forbidden: {bad}' if bad else None


def _entry(kind, name, describe, code):
    reg = 'CUSTOM_SETS' if kind == 'set' else 'CUSTOM_PROPS'
    return f"\n// {kind.upper()} {name}: {describe.replace(chr(10), ' ')[:200]}\n{reg}['{name}'] = ({code.strip()});\n"


def render(kind, name, code, describe=''):
    """Render test frames of one drawing with the real engine. Returns (list of jpg bytes, error or None)."""
    import run_day as R
    tmp = Path(tempfile.mkdtemp(prefix='asset-')); b = tmp / 'b'
    try:
        shutil.copytree(ENGINE, b); (b / 'data').mkdir(exist_ok=True)
        with open(b / 'src' / 'custom.js', 'a') as f: f.write(_entry(kind, name, describe, code))
        chk = subprocess.run(['node', '--check', str(b / 'src' / 'custom.js')], capture_output=True, text=True)
        if chk.returncode: return [], 'syntax error: ' + chk.stderr[-400:]
        moods = ['day', 'night'] if kind == 'set' else ['day']
        line = lambda sc: {'text': 'aa bb cc dd ee', 'tts': 'एक दो तीन चार पाँच', 'caps': 'एक *दो', 'scenes': [sc]}
        scs = [{'type': 'place', 'set': name, 'mood': m} for m in moods] if kind == 'set' else [{'type': 'prop', 'kind': name}]
        ep = {'day': 1, 'lines': [line(sc) for sc in scs], 'cover': {'title': name}, 'music': 'none'}
        tts_times, end = R.estimate(ep); words, lines = R.map_words(ep, tts_times)
        (b / 'data' / 'words.json').write_text(json.dumps(words)); (b / 'data' / 'lines.json').write_text(json.dumps({'duration': round(end + 0.5, 3), 'lines': lines}))
        (b / 'script.json').write_text(json.dumps({'lines': ep['lines'], 'cover': ep['cover'], 'badge': ''}, ensure_ascii=False))
        times = ','.join(f"{l['start'] + 0.9:.2f}" for l in lines)
        r = subprocess.run(['node', 'tools/capture.mjs', 'frames', str(tmp / 'f'), times], cwd=b, capture_output=True, text=True, timeout=240)
        out = (r.stdout or '') + (r.stderr or '')
        errs = [l for l in out.splitlines() if 'ERROR' in l or 'EXCEPTION' in l or 'custom' in l.lower() and 'error' in l.lower()]
        jpgs = sorted((tmp / 'f').glob('*.jpg')) if (tmp / 'f').exists() else []
        if errs or not jpgs: return [], ('; '.join(errs) or out[-400:])
        return [j.read_bytes() for j in jpgs], None
    except subprocess.TimeoutExpired: return [], 'render timed out (too slow / endless loop)'
    except Exception as e: return [], f'render failed: {e}'
    finally: shutil.rmtree(tmp, ignore_errors=True)


_REF = None
def _reference():
    """a style reference frame (real Raigad), rendered once"""
    global _REF
    if _REF is None:
        imgs, err = render('set', 'refRaigad', 'function (t, mood) { return raigadSet(t, "dawn"); }', 'reference')
        _REF = imgs[0] if imgs else b''
    return _REF


def _img(b): return {'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/jpeg', 'data': base64.b64encode(b).decode()}}


def ensure_assets(topic, call_claude, system, log, sets):
    """Plan, draw, check and save the places/objects today's story needs. Returns the names added."""
    if os.environ.get('WRITER_ASSETS', '1') == '0': return []
    cprops = ''.join(f' {n}' for k, n, _ in custom_catalog() if k == 'PROP')
    try:
        plan = _call_json(call_claude, PLAN.format(topic=topic, sets=' '.join(sorted(sets)), cprops=cprops, examples=_style_examples()), system, web=True)
    except Exception as e:
        log('assets: planner failed, using the library as is:', e); return []
    added = []
    for a in (plan or {}).get('assets', [])[:3]:
        kind, name, desc, code = a.get('kind'), a.get('name', ''), a.get('describe', ''), a.get('code', '')
        if kind not in ('set', 'prop') or not re.match(r'^[a-z][A-Za-z0-9]{2,30}$', name) or name in sets: log(f'assets: skip "{name}" (bad or existing name)'); continue
        ok = False
        for rnd_ in range(3):
            err = _safe(code)
            imgs, rerr = ([], err) if err else render(kind, name, code, desc)
            if rerr:
                log(f'assets: {name} round {rnd_ + 1}: {rerr[:200]}')
                fix = _call_json(call_claude, f'This drawing code for {kind} "{name}" ({desc}) failed: {rerr}\nFix it and reply with ONE ```json block {{"code": "function ..."}}.\n```js\n{code}\n```', system)
                code = (fix or {}).get('code') or code; continue
            ref = _reference()
            views = 'day, night' if kind == 'set' else 'the object'
            content = [_img(i) for i in imgs] + ([_img(ref)] if ref else []) + [{'type': 'text', 'text': REVIEW.format(kind=kind, name=name, describe=desc, n=len(imgs), views=views) + f'\n\nThe code:\n```js\n{code}\n```'}]
            rev = _call_json(call_claude, content, system) or {}
            score = float(rev.get('score') or 0); log(f'assets: {name} round {rnd_ + 1}: score {score} {rev.get("problems", [])[:3]}')
            if score >= 7: ok = True; break
            if rev.get('code'): code = rev['code']
        if ok:
            with open(CUSTOM, 'a') as f: f.write(_entry(kind, name, desc, code))
            added.append(name); log(f'assets: added {kind} "{name}" to the library')
        else: log(f'assets: "{name}" not good enough, dropped (the episode uses the closest existing set)')
    return added
