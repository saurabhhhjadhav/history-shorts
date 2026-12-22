"""Writes tomorrow's episode automatically: picks the topic, writes script + scenes with the Claude API, checks it, retries.

Topic choice (every day, no human needed):
  1. episodes/CALENDAR.json: if a festival / jayanti / anniversary is 0..lead days away and it has had fewer than `max`
     episodes, today's episode is about it (a different angle each time: 2-3 videos before Shiv Jayanti, Ram Navami...).
  2. otherwise the next series in SERIES.json "rotation" (Shivaji Maharaj → Ramayana → Maharana Pratap → ...) and its first
     topics in episodes/TOPICS.md that were not made yet. The writer may also use web search to spot a trending angle
     (an upcoming festival missing from the calendar, a famous anniversary today) within these themes.
Then: Claude writes the episode JSON (rules: episodes/EPISODE_GUIDE.md, reference: episodes/examples/pratapgad.json),
check_episode() validates it, run_day.test_render() renders it once with estimated timing; any error goes back to Claude
(up to 3 rounds). The result is saved as episodes/day-XXX.json (committed by the workflow).

Env: ANTHROPIC_API_KEY (required) · ANTHROPIC_MODEL (default claude-opus-5-5) · ANTHROPIC_EFFORT (default medium) · WRITER_WEB_SEARCH (1 = allowed, default)
Manual: python pipeline/write_episode.py --day 7 [--topic "Tanaji at Sinhagad"] [--dry] (print the chosen topic only)
"""
import argparse, datetime as dt, json, os, re, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EP_DIR, ENGINE = ROOT / 'episodes', ROOT / 'engine' / 'src'
IST = dt.timezone(dt.timedelta(hours=5, minutes=30))
norm = lambda w: re.sub(r"[^a-z0-9']+", '', str(w).lower())
def log(*a): print('[writer]', *a, flush=True)


# ---------- what the engine knows (read from the engine source so this never goes stale) ----------
def _keys(file, pattern): return set(re.findall(pattern, (ENGINE / file).read_text(), re.M))
SCENE_TYPES = _keys('scenes.js', r'^  (\w+)\(p(?:, c)?\) \{')
CAST_NAMES = _keys('characters.js', r'^  (\w+): \{')
def _set_names():
    names = set(re.search(r'const SET_NAMES = \[(.*?)\]', (ENGINE / 'sets2.js').read_text(), re.S).group(1).replace("'", '').replace(' ', '').replace('\n', '').split(','))
    cj = ENGINE / 'custom.js'
    if cj.exists(): names |= set(re.findall(r"CUSTOM_SETS\['(\w+)'\]", cj.read_text()))
    return names
SET_NAMES = _set_names()
PLACE_NAMES = _keys('sets2.js', r'^  (?:\s*)?(\w+): \[\d+, \d+, \'') | set(re.findall(r"(\w+): \[\d+, \d+, '", (ENGINE / 'sets2.js').read_text()))
WORD_KEYS = ('from', 'at', 'armsAt', 'squintAt', 'nodAt', 'glintAt', 'cannonAt', 'slipAt')


def check_episode(ep):
    """Every rule the engine relies on. Returns a list of problems (empty = OK)."""
    errs, lines = [], ep.get('lines') or []
    demo = ep.get('demo_seconds')
    if demo and not 3 <= len(lines) <= 8: errs.append(f'this {demo}-second demo needs 3-8 lines (has {len(lines)})')
    if not demo and not 8 <= len(lines) <= 28: errs.append(f'needs 8-28 lines (has {len(lines)})')
    cast = set(CAST_NAMES) | set((ep.get('cast') or {}).keys())
    for name, c in (ep.get('cast') or {}).items():
        if isinstance(c, dict) and c.get('base') and c['base'] not in CAST_NAMES: errs.append(f'cast "{name}": unknown base "{c["base"]}"')
    chars = 0
    for i, ln in enumerate(lines):
        for k in ('text', 'tts', 'caps'):
            if not ln.get(k): errs.append(f'line {i} missing "{k}"')
        if not ln.get('text'): continue
        chars += len(ln.get('tts', ''))
        if re.search(r'[\u0900-\u097F]', ln['text']): errs.append(f'line {i}: "text" must be Roman Hindi (no Devanagari)')
        if re.search(r'\d', ln.get('tts', '')): errs.append(f'line {i}: "tts" has digits; write numbers as words')
        for chunk in (ln.get('caps') or '').split('|'):
            n = chunk.count('*')
            if n != 1: errs.append(f'line {i} caption chunk "{chunk.strip()}" needs exactly one *yellow word (has {n})')
            if len(chunk.split()) > 4: errs.append(f'line {i} caption chunk "{chunk.strip()}" is longer than 3 words')
        words = [norm(w) for w in ln['text'].split() if norm(w)]
        scenes = ln.get('scenes') or []
        if not scenes: errs.append(f'line {i} has no scenes')
        for j, sc in enumerate(scenes):
            ty = sc.get('type')
            if ty not in SCENE_TYPES: errs.append(f'line {i} scene {j}: unknown type "{ty}" (use one of {sorted(SCENE_TYPES)})'); continue
            for key in ('who', 'left', 'right'):
                if key in sc and sc[key] not in cast: errs.append(f'line {i} scene {j}: unknown character "{sc[key]}" (add it to "cast")')
            for key in ('set', 'leftSet', 'rightSet'):
                if key in sc and sc[key] not in SET_NAMES: errs.append(f'line {i} scene {j}: unknown set "{sc[key]}"')
            if ty == 'map':
                r = sc.get('route') or []
                if len(r) < 2: errs.append(f'line {i} map: "route" needs at least [start, end]')
                for pl in list(r) + list(sc.get('places') or []):
                    if pl not in PLACE_NAMES: errs.append(f'line {i} map: unknown place "{pl}"')
            for key in WORD_KEYS:
                if key not in sc or sc[key] is None: continue
                for w in ([sc[key]] if isinstance(sc[key], str) else sc[key]):
                    n = norm(w)
                    if not n or not any(x.startswith(n) for x in words): errs.append(f'line {i} scene {j}: "{key}": "{w}" is not a word of this line\'s text')
    secs = chars / 14.0 / 1.12
    if demo:
        if lines and not demo * 0.6 <= secs <= demo * 1.4: errs.append(f'narration is about {secs:.0f} s; this demo must be about {demo} s (change the amount of text)')
    elif lines and not 45 <= secs <= (140 if ep.get('style') == 'emotional' else 92): errs.append(f'narration is about {secs:.0f} s after speed-up; aim for 60-85 s (change the amount of text)')
    # FILM RULES: enough shots, few talking heads, no repeated shot back to back, real variety
    shots = [sc for ln in lines for sc in (ln.get('scenes') or [])]
    if shots and not demo:
        if len(shots) < max(22, int(len(lines) * 1.6)): errs.append(f'only {len(shots)} shots: a film needs 25-40 (2-3 scenes per line, one for every action/place/object said)')
        talk = sum(1 for x in shots if x.get('type') in ('talk', 'duo'))
        if talk > 0.32 * len(shots): errs.append(f'{talk} of {len(shots)} shots are talking heads (max 30%): replace them with shots that SHOW the action (climb, move, gate, reveal, prop, battle...)')
        if len({x.get('type') for x in shots}) < 8: errs.append('use at least 8 different scene types')
        cams = [x.get('camera') for x in shots if x.get('camera')]
        if len(cams) > 0.25 * len(shots): errs.append(f'{len(cams)} of {len(shots)} shots have a camera move: too many. Keep camera moves only where the moment needs it (max 1 in 4)')
        if cams.count('crash') > 2: errs.append('max 2 crash zooms per episode')
        if cams.count('dutch') > 1: errs.append('max 1 dutch angle per episode')
    for j in range(1, len(shots)):
        a_, b_ = shots[j - 1], shots[j]
        if a_.get('type') == b_.get('type') and a_.get('who') == b_.get('who') and a_.get('shot') == b_.get('shot') and a_.get('camera') == b_.get('camera') and a_.get('set') == b_.get('set') and a_.get('type') not in ('climb', 'move', 'battle', 'charge'):
            errs.append(f'shots {j - 1} and {j} are the same ({b_.get("type")} {b_.get("who") or ""}): change the shot (size, camera, or a different scene)')
    cov = ep.get('cover') or {}
    if not cov.get('title'): errs.append('cover.title missing')
    for key in ('who', 'left', 'right'):
        if key in cov and cov[key] not in cast: errs.append(f'cover: unknown character "{cov[key]}"')
    post = ep.get('post') or {}
    if not post.get('title') or len(post['title']) > 100: errs.append('post.title missing or longer than 100 characters')
    if not ep.get('sources'): errs.append('sources missing')
    return errs


# ---------- topic choice ----------
def today_ist(): return dt.datetime.now(IST).date()

def upcoming(cal, today, days=12):
    out = []
    for e in cal:
        d = e['date']
        if len(d) == 5:   # MM-DD every year
            for y in (today.year, today.year + 1):
                x = dt.date.fromisoformat(f'{y}-{d}');
                if x >= today: break
        else: x = dt.date.fromisoformat(d)
        delta = (x - today).days
        if 0 <= delta <= days: out.append({**e, 'on': x.isoformat(), 'in_days': delta, 'key': f"{e['name']} {x.year}"})
    return sorted(out, key=lambda e: e['in_days'])

def pick_topic(day, state, today):
    cal = json.loads((EP_DIR / 'CALENDAR.json').read_text())['events']
    series = json.loads((EP_DIR / 'SERIES.json').read_text())
    log_ = state.get('log', [])
    made = {}
    for e in log_:
        if e.get('event'): made[e['event']] = made.get(e['event'], 0) + 1
    soon = upcoming(cal, today)
    for e in soon:
        if e['in_days'] <= e.get('lead', 2) and made.get(e['key'], 0) < e.get('max', 1):
            return {'kind': 'event', 'event': e['key'], 'series': e.get('series'), 'name': e['name'], 'on': e['on'], 'in_days': e['in_days'],
                    'nth': made.get(e['key'], 0) + 1, 'of': e.get('max', 1), 'angles': e.get('angles', []), 'upcoming': soon}
    done = {norm(e.get('topic', '')) for e in log_}
    pool = parse_topics()
    rot = series['rotation']; ever = [e for e in log_ if not e.get('event')]
    share = float(series.get('niche_share', 0.6))
    # niche if the share of niche episodes so far is below the target (60% → roughly 3 of every 5 days)
    want_niche = sum(1 for e in ever if e.get('niche')) < share * (len(ever) + 1)
    for kinds in ((['niche', 'famous'] if want_niche else ['famous', 'niche'])[:1], ['niche', 'famous']):
        for k in range(len(rot)):
            s_ = rot[(len(ever) + k) % len(rot)]
            for kind in kinds:
                cands = [t for t in pool.get(s_, {}).get(kind, []) if norm(topic_name(t)) not in done]
                if cands: return {'kind': 'pool', 'series': s_, 'niche': kind == 'niche', 'candidates': cands[:6], 'upcoming': soon}
    return {'kind': 'free', 'series': rot[len(ever) % len(rot)], 'niche': want_niche, 'candidates': [], 'upcoming': soon}

def parse_topics():
    """{series: {'famous': [...], 'niche': [...]}}; an entry keeps its writer note after ' — '."""
    pool, cur, kind = {}, None, 'famous'
    for line in (EP_DIR / 'TOPICS.md').read_text().splitlines():
        if line.startswith('## '):
            h = line[3:].strip(); kind = 'niche' if h.lower().endswith('(niche)') else 'famous'
            cur = h[:-len('(niche)')].strip() if kind == 'niche' else h
            pool.setdefault(cur, {'famous': [], 'niche': []})
        elif cur and line.strip().startswith('- '): pool[cur][kind].append(line.strip()[2:].strip())
    return pool

topic_name = lambda t: t.split(' — ')[0].strip()


# ---------- Claude ----------
def call_claude(messages, system, web=True):
    import requests
    key = os.environ.get('ANTHROPIC_API_KEY')
    if not key: raise SystemExit('ANTHROPIC_API_KEY is not set (GitHub secret): the writer cannot write the episode')
    body = {'model': os.environ.get('ANTHROPIC_MODEL') or 'claude-opus-5-5', 'max_tokens': 16000, 'system': system, 'messages': messages}
    eff = os.environ.get('ANTHROPIC_EFFORT') or 'medium'
    if eff != 'none': body['output_config'] = {'effort': eff}
    if web and os.environ.get('WRITER_WEB_SEARCH', '1') == '1': body['tools'] = [{'type': 'web_search_20250305', 'name': 'web_search', 'max_uses': 5}]
    for attempt in range(4):
        r = requests.post('https://api.anthropic.com/v1/messages', headers={'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json'}, json=body, timeout=600)
        if r.ok: break
        log(f'Claude API {r.status_code}: {r.text[:300]}')
        if r.status_code == 400 and 'tools' in body and 'web_search' in r.text: body.pop('tools'); continue
        if r.status_code == 400 and 'output_config' in body and 'effort' in r.text: body.pop('output_config'); continue
        if r.status_code in (401, 403, 404): raise SystemExit(f'Claude API refused the request ({r.status_code}): check ANTHROPIC_API_KEY / ANTHROPIC_MODEL')
        time.sleep(15 * (attempt + 1))
    else: raise SystemExit('Claude API failed 4 times')
    j = r.json()
    return ''.join(b.get('text', '') for b in j['content'] if b.get('type') == 'text'), j['content']

def extract_json(text):
    m = re.search(r'```json\s*(\{.*\})\s*```', text, re.S) or re.search(r'(\{.*\})', text, re.S)
    if not m: raise ValueError('no JSON object in the reply')
    return json.loads(m.group(1))

SYSTEM = """You are the head writer and director of a daily Hindi YouTube Shorts / Instagram Reels channel of animated
Indian history and mythology stories (Shivaji Maharaj, Maharana Pratap, Ramayana, Mahabharata, gods and festivals).
You direct each episode like a film (think Christopher Nolan, in this cartoon style): a cold open on the most intense moment,
time cards, cross-cutting, reveals, a new shot every 1.5-3 s that SHOWS what the narration says, camera moves and colour grades.
Never a slideshow of talking faces.
Every episode is rendered automatically by a code-drawn 2D cartoon engine from the JSON you write, so you must follow
the episode guide exactly: only the scene types, characters, sets, places and params it lists, and every from/at word must
be a word of that line's Roman "text". Write gripping, accurate, respectful stories that keep viewers watching to the end.
Work like a top short-form scriptwriter (SCRIPT METHOD in the guide): silently draft 10 hooks in different styles and use
the strongest; re-hook the viewer every 5-8 seconds with a question, twist or reveal; end on one specific comment prompt;
then run the 3-pass fact check (list claims, check sources, skeptic pass) and fix anything a commenter could correct.
Reply with ONE ```json block containing the complete episode and nothing after it."""

NICHE = """
THIS IS A NICHE EPISODE: a story most viewers have NEVER heard. Make that the hook (e.g. "99% लोग ये नहीं जानते...",
"इतिहास की किताबों में ये कहानी नहीं मिलेगी...", or open straight on the surprising moment) and pay it off.
Accuracy matters even more here: verify the key facts with web search; name specific sources (book/author, sarga/parva, chronicle).
If a story is a later or folk tradition (not in the main source), say so in the narration ("कहते हैं", "लोककथा है") — never present legend as recorded fact.
Do not invent names, numbers or dialogue that the sources do not support."""


def custom_list():
    try:
        import assets
        cat = assets.custom_catalog()
    except Exception: cat = []
    if not cat: return ''
    return '\nEXTRA PLACES / OBJECTS drawn for this channel (use like the library: places as `set`, objects as prop `kind`):\n' + '\n'.join(f'- {k.lower()} `{n}`: {d}' for k, n, d in cat)


def brief(day, pick, today, recent, state_log=()):
    g = (EP_DIR / 'EPISODE_GUIDE.md').read_text(); ex = (EP_DIR / 'examples' / 'hirkani.json').read_text()
    up = '\n'.join(f"- {e['name']} on {e['on']} (in {e['in_days']} days)" for e in pick.get('upcoming', [])) or '- none in the next 12 days'
    allt = '; '.join(sorted({str(e.get('topic')) for e in state_log if e.get('topic')})) or '(none yet)'
    rec = '\n'.join(f"- day {e.get('day')}: {e.get('topic')} [{e.get('series') or ''}]" for e in recent) or '- (first episode)'
    if pick['kind'] == 'event':
        task = (f"TODAY'S EPISODE is for **{pick['name']}** on {pick['on']} ({pick['in_days']} days from today). It is video {pick['nth']} of "
                f"{pick['of']} for this occasion: pick a different story/angle than earlier ones (ideas: {', '.join(pick['angles']) or 'your choice'}). "
                f"Set \"event\": \"{pick['event']}\" and \"series\": \"{pick.get('series') or pick['name']}\".")
    elif pick['kind'] == 'pool':
        task = (f"TODAY'S EPISODE is from the series **{pick['series']}**. Choose the most gripping of these not-yet-made topics "
                f"(normally the first): {'; '.join(pick['candidates'])}. Use the exact topic name before ' — ' as \"topic\" (the part after it is a note for you). "
                f"Set \"series\": \"{pick['series']}\", \"event\": null, \"niche\": {'true' if pick.get('niche') else 'false'}.")
    else:
        task = (f"The topic list is used up, so RESEARCH a new topic yourself (use web search). TODAY'S EPISODE is from the series **{pick['series']}**: choose a new gripping, well-documented story that is NOT in the 'ALL stories already made' list"
                + (" that MOST viewers have never heard (a lesser-known incident, person or detail)" if pick.get('niche') else "") + f". \"event\": null, \"niche\": {'true' if pick.get('niche') else 'false'}.")
    if pick.get('niche'): task += NICHE
    elif pick['kind'] == 'event' and pick.get('nth', 1) > 1: task += " Prefer a lesser-known angle of this occasion that most viewers have not heard."
    return f"""Today is {today.isoformat()} (India). This is DAY {day}.

{task}
You may use web search (max 5) to check facts, and to see if a major Hindu festival, jayanti or historic anniversary
related to these themes is within 3 days but missing below; if so you may make the episode about it instead (set "event").

Upcoming occasions:
{up}

Recent episodes (do not repeat a story or an opening style):
{rec}

ALL stories already made (never repeat any of these, even under another name or angle):
{allt}

=== EPISODE GUIDE (follow exactly) ===
{g}
{custom_list()}

=== REFERENCE EPISODE (format + FILM quality bar: shot density, camera, grades, structure; do not copy its story) ===
{ex}

Write day {day} now: "day": {day}, 13-18 lines, 150-190 spoken words, with cover, sources, post. Reply with one ```json block."""

def shot_table(ep):
    """Every shot next to the exact words spoken while it is on screen (from its start word to the next shot's start)."""
    rows = []
    for i, ln in enumerate(ep.get('lines', [])):
        words = ln['text'].split(); nw = [norm(w) for w in words]; scs = ln.get('scenes') or []
        starts = []
        for k, sc in enumerate(scs):
            f = norm(sc.get('from', '')) if k else ''
            starts.append(next((j for j, w in enumerate(nw) if f and w.startswith(f)), 0) if f else 0)
        for k, sc in enumerate(scs):
            seg = ' '.join(words[starts[k]:(starts[k + 1] if k + 1 < len(scs) else len(words))])
            desc = ', '.join(f'{a}={sc[a]}' for a in sc if a not in ('from',) and sc[a] not in (None, False))
            rows.append(f'L{i}.{k} | says: "{seg}" | shows: {desc}')
    return '\n'.join(rows)

REVIEW = """You are the film EDITOR. Below, every shot of the episode is listed with the exact words spoken while it is on screen.
Check each shot strictly:
1. It shows exactly THAT moment of the story: no event before the narration reaches it (no spoilers: nobody climbs before the
   narration says she climbs), nothing different from what is said ("she looked at the cliff" = her eyes, then the cliff she sees,
   e.g. set cliffTop / cliff, NOT her already climbing).
2. The PLACE is the real one and stays consistent (Raigad = raigad / mahaDarwaja / cliff sets, the village = village sets, not a forest).
3. Camera moves only where the moment needs them (no decoration).
4. The expression matches the words: mood on talk/duo/hero/hold, and mood on climb/move (scared/determined/crying/sad/smile/proud/worried/fierce/shocked).
5. The time of day matches (night vs dawn).
6. The narration is simple everyday Hindi (short sentences, common words) but intense.
If anything is wrong, fix it (change/add/split scenes with "from" words, fix moods, simplify words; keep every other rule of the guide)
and reply with the COMPLETE corrected episode in one ```json block. If everything matches, reply exactly: ALL GOOD"""

def review(ep, msgs_base):
    """One editor pass; returns a corrected episode or None."""
    q = REVIEW + '\n\n' + shot_table(ep) + '\n\nThe episode JSON:\n```json\n' + json.dumps(ep, ensure_ascii=False) + '\n```'
    text, _ = call_claude([{'role': 'user', 'content': q}], SYSTEM, web=False)
    if 'ALL GOOD' in text and '```json' not in text: log('editor: every shot matches'); return None
    try: return extract_json(text)
    except Exception as e: log('editor reply not usable:', e); return None


def write(day, state, topic=None, test=None, demo=None, out=None):
    today = today_ist() + dt.timedelta(days=0 if dt.datetime.now(IST).hour < 12 else 1)
    pick = {'kind': 'pool', 'series': 'Custom', 'candidates': [topic], 'upcoming': []} if topic else pick_topic(day, state, today)
    log('topic plan:', json.dumps({k: v for k, v in pick.items() if k != 'upcoming'}, ensure_ascii=False))
    # automatic asset step: draw any real place / object the story needs that the engine cannot show yet
    global SET_NAMES
    try:
        import assets
        story = topic or (f"{pick['name']} ({', '.join(pick.get('angles', []))})" if pick['kind'] == 'event' else (pick.get('candidates') or [pick['series']])[0])
        if assets.ensure_assets(story, call_claude, SYSTEM, log, SET_NAMES): SET_NAMES = _set_names()
    except Exception as e: log('assets step skipped:', e)
    recent = state.get('log', [])[-14:]
    b = brief(day, pick, today, recent, state.get('log', []))
    if demo:
        b += (f"\n\nDEMO OVERRIDE: this is a {demo}-second demo, not a full episode. Write 4-5 lines, about {int(demo * 2.6)} spoken words in total: "
              f"one complete mini-story with a strong hook and a punchline. Ignore the 13-18 line / 150-190 word rule. Set \"demo_seconds\": {demo}.")
    msgs = [{'role': 'user', 'content': b}]
    ep, last = None, []
    for rnd in range(4):
        text, content = call_claude(msgs, SYSTEM, web=(rnd == 0))
        try:
            ep = extract_json(text); ep['day'] = day
            if demo: ep['demo_seconds'] = demo
            errs = check_episode(ep)
            if not errs and test: errs = test(ep)
        except Exception as e: errs = [f'could not read your JSON: {e}']
        if not errs: break
        log(f'round {rnd + 1}: {len(errs)} problems:', *errs[:8])
        last = errs
        msgs += [{'role': 'assistant', 'content': [b for b in content if b.get('type') == 'text'] or text},
                 {'role': 'user', 'content': 'The engine rejected the episode. Fix ALL of these and reply with the complete corrected JSON:\n- ' + '\n- '.join(errs)}]
    else: raise SystemExit('writer could not produce a valid episode:\n- ' + '\n- '.join(last))
    if os.environ.get('WRITER_REVIEW', '1') != '0':   # editor pass: every shot must match its words and feeling
        for _ in range(2):
            fixed = review(ep, msgs)
            if not fixed: break
            fixed['day'] = day
            if demo: fixed['demo_seconds'] = demo
            errs = check_episode(fixed) or (test(fixed) if test else [])
            if errs: log('editor fix rejected:', *errs[:5]); break
            ep = fixed; log('editor: applied fixes')
    if pick['kind'] == 'event' and not ep.get('event'): ep['event'] = pick['event']
    if pick['kind'] == 'event': ep['event_date'] = pick['on']
    if 'niche' not in ep: ep['niche'] = bool(pick.get('niche'))
    out = Path(out) if out else EP_DIR / f'day-{day:03d}.json'
    if demo: ep['writer'] = {'model': os.environ.get('ANTHROPIC_MODEL') or 'claude-opus-5-5', 'effort': os.environ.get('ANTHROPIC_EFFORT') or 'medium'}
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(ep, ensure_ascii=False, indent=1)); log(f'wrote {out.name}: {ep.get("topic")}')
    return ep


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--day', type=int); ap.add_argument('--topic'); ap.add_argument('--dry', action='store_true'); ap.add_argument('--date')
    ap.add_argument('--demo', type=int, help='write a short demo of this many seconds'); ap.add_argument('--out', help='where to save the episode JSON')
    a = ap.parse_args()
    st = json.loads((ROOT / 'state' / 'progress.json').read_text())
    d = a.day or st['next_day']
    if a.dry:
        t = dt.date.fromisoformat(a.date) if a.date else today_ist()
        print(json.dumps(pick_topic(d, st, t), ensure_ascii=False, indent=1)); sys.exit()
    sys.path.insert(0, str(Path(__file__).parent))
    from run_day import test_render, add_welcome
    write(d, st, a.topic, test=lambda e: test_render(add_welcome(json.loads(json.dumps(e)))), demo=a.demo, out=a.out)
