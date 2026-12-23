"""Make (and optionally publish) one episode of the toon2d history shorts. Fully automatic:
if episodes/day-XXX.json does not exist yet, pipeline/write_episode.py writes it first (topic from the festival calendar +
the topic pool, script + scenes by the Claude API), then it is test-rendered; a broken episode is sent back to the writer.

  python pipeline/run_day.py                    next day from state/progress.json, ElevenLabs voice, upload to Drive
  python pipeline/run_day.py --day 3            a specific day
  python pipeline/run_day.py --day 1 --audio my.mp3   use a recorded voice instead of ElevenLabs (word times estimated)
  python pipeline/run_day.py --day 1 --estimate       no voice at all (silent test render, word times estimated)
  python pipeline/run_day.py --no-upload        render only (renders/day-XXX.mp4)

Env (GitHub secrets): ANTHROPIC_API_KEY (episode writer) · ELEVENLABS_API_KEY · ELEVENLABS_VOICE_ID · ELEVENLABS_MODEL (default eleven_multilingual_v2)
                      GOOGLE_CLIENT_ID · GOOGLE_CLIENT_SECRET · GOOGLE_REFRESH_TOKEN (Drive upload, see README)
"""
import argparse, base64, json, os, re, shutil, subprocess, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ENGINE, BUILD, RENDERS, STATE = ROOT / 'engine', ROOT / 'build', ROOT / 'renders', ROOT / 'state' / 'progress.json'
OUTRO = 0.9
LEAD = 0.0      # seconds of silence before the voice
norm = lambda w: re.sub(r"[^a-z0-9']+", '', w.lower())


def log(*a): print('[run_day]', *a, flush=True)
def sh(*cmd, cwd=None):
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True)
    out = (r.stdout or '') + (r.stderr or '')
    if r.returncode: raise SystemExit(f'FAILED: {" ".join(map(str, cmd))}\n{out[-3000:]}')
    return out
def duration(f): return float(sh('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)).strip())


SERIES = json.loads((ROOT / 'episodes' / 'SERIES.json').read_text())
WELCOMES = [tuple(w) for w in SERIES.get('welcomes', [])]


def add_outro(ep):
    """Every episode ends with a 'follow the channel' line + end card (SERIES.json "outros", rotated by day)."""
    outs = SERIES.get('outros') or []
    if not SERIES.get('outro') or not outs or ep.get('outro') is False or any(l.get('auto') == 'outro' for l in ep['lines']): return ep
    text, tts, caps = outs[int(ep.get('day') or 0) % len(outs)]
    who, st = (SERIES.get('series_hero') or {}).get(ep.get('series'), ['narrator', 'fortDawn'])
    for ln in ep['lines']:   # prefer the episode's own hero (last hero scene)
        for sc in ln.get('scenes', []):
            if sc.get('type') == 'hero' and sc.get('who'): who = sc['who']; st = sc.get('set', st)
    ep['lines'] = ep['lines'] + [{'text': text, 'tts': tts, 'caps': caps, 'auto': 'outro',
                                  'scenes': [{'type': 'endcard', 'who': who, 'set': st, 'text': 'फ़ॉलो करें', 'sub': 'रोज़ नई कहानी', 'flash': True}]}]
    return ep


def add_welcome(ep):
    """Insert the series welcome line right after the hook, if the series has one (SERIES.json "welcome": true)."""
    ep = add_outro(ep)
    if not SERIES.get('welcome') or not WELCOMES or ep.get('welcome') is False or not ep.get('day'): return ep
    n = ep['day']; text, tts, caps = WELCOMES[n % len(WELCOMES)]
    line = {'text': text.format(n=n), 'tts': tts.format(n=n), 'caps': caps.format(n=n),
            'scenes': [{'type': 'welcome', 'day': n}], 'auto': 'welcome'}
    k = int(ep.get('welcomeAfter', 0)) + 1
    ep['lines'] = ep['lines'][:k] + [line] + ep['lines'][k:]
    return ep


def validate(ep):
    from write_episode import check_episode
    errs = check_episode(ep)
    if errs: raise SystemExit('episode is invalid:\n- ' + '\n- '.join(errs))


# ---------- voice ----------
SR_V = 44100

def _decode(mp3_bytes):
    import numpy as np
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'pipe:0', '-ac', '1', '-ar', str(SR_V), '-f', 'f32le', 'pipe:1'], input=mp3_bytes, capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32).copy()


def tts_text(t):
    """What ElevenLabs reads: ellipses become full stops (they cause hesitations), spaces tidied."""
    t = t.replace('…', '.').replace('...', '.')
    return re.sub(r'\s+', ' ', t).strip()


def _tts_line(text, prev, nxt, key, voice, model, vs):
    import requests
    body = {'text': text, 'model_id': model, 'voice_settings': vs}
    if prev: body['previous_text'] = prev
    if nxt: body['next_text'] = nxt
    for attempt in range(3):
        r = requests.post(f'https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128',
                          headers={'xi-api-key': key, 'Content-Type': 'application/json'}, json=body, timeout=120)
        if r.ok: break
        log(f'ElevenLabs error {r.status_code}: {r.text[:300]}')
        if r.status_code in (400, 401, 402, 403, 404, 422): raise SystemExit(f'ElevenLabs refused the request ({r.status_code}); fix the key, voice or plan, then re-run')
        time.sleep(5 * (attempt + 1))
    else: raise SystemExit('ElevenLabs failed 3 times')
    j = r.json(); audio = _decode(base64.b64decode(j['audio_base64']))
    al = j['alignment']; cs, ce, ch = al['character_start_times_seconds'], al['character_end_times_seconds'], al['characters']
    words, cur = [], None
    for i, c in enumerate(ch):
        if c.strip():
            if cur is None: cur = [cs[i], ce[i]]
            else: cur[1] = ce[i]
        elif cur is not None: words.append(tuple(cur)); cur = None
    if cur is not None: words.append(tuple(cur))
    return audio, words


def _clean_line(audio, words, text):
    """Premium polish: silence breaths/noise between words, shorten hesitation pauses, trim the ends.
    Returns new audio + remapped word times."""
    import numpy as np
    if not words: return audio, words
    pad = 0.035
    keep_gap = []            # max pause allowed after word k
    toks = text.split()
    for k in range(len(words)):
        w = toks[k] if k < len(toks) else ''
        keep_gap.append(0.30 if re.search(r'[.?!।]$', w) else 0.16 if w.endswith(',') or w.endswith(':') else 0.07)
    segs = []                # (src_start, src_end) pieces to keep, in order
    t0 = max(0.0, words[0][0] - 0.03)
    newtimes, out_t = [], 0.0
    for k, (s, e) in enumerate(words):
        if k == 0: seg_s = t0
        else: seg_s = s - pad
        nxt = words[k + 1][0] if k + 1 < len(words) else e + 0.05
        gap = max(0.0, nxt - e - 2 * pad)
        seg_e = e + pad + min(gap, keep_gap[k]) if k + 1 < len(words) else e + 0.06
        if k + 1 < len(words): seg_e = min(seg_e, nxt - pad)
        newtimes.append((out_t + (s - seg_s), out_t + (s - seg_s) + (e - s)))
        segs.append((seg_s, seg_e, e + pad)); out_t += max(0.0, seg_e - seg_s)
    pieces = []
    for seg_s, seg_e, speech_end in segs:
        a, b = int(max(0, seg_s) * SR_V), int(min(len(audio) / SR_V, seg_e) * SR_V)
        x = audio[a:b].copy()
        se = int((speech_end - seg_s) * SR_V)             # after the word: only silence (breaths gone)
        if 0 < se < len(x):
            f = min(int(0.012 * SR_V), len(x) - se)
            x[se:se + f] *= np.linspace(1, 0, f); x[se + f:] = 0
        pieces.append(x)
    return np.concatenate(pieces), newtimes


def elevenlabs(ep, out_mp3):
    import numpy as np
    key, voice = os.environ['ELEVENLABS_API_KEY'], os.environ.get('ELEVENLABS_VOICE_ID')
    if not voice: raise SystemExit('ELEVENLABS_VOICE_ID is not set')
    model = os.environ.get('ELEVENLABS_MODEL', 'eleven_multilingual_v2')
    # steady, clean narrator: high stability, no style exaggeration (stops random breaths / wobbles)
    vs = ep.get('voice_settings', {'stability': 0.62, 'similarity_boost': 0.8, 'style': 0.1, 'use_speaker_boost': True})
    texts = [tts_text(ln['tts']) for ln in ep['lines']]
    audio_parts, lines, t = [], [], 0.0
    # a line may name its own voice (a character speaking); an episode may name its narrator; else the channel voice
    vids = [ln.get('voice_id') or ep.get('voice_id') or voice for ln in ep['lines']]
    for i, tx in enumerate(texts):
        same = [j for j in range(len(texts)) if vids[j] == vids[i]]
        prev = ' '.join(texts[j] for j in same if i - 2 <= j < i); nxt = next((texts[j] for j in same if j > i), '')
        try: a, w = _tts_line(tx, prev, nxt, key, vids[i], model, vs)
        except SystemExit:
            if vids[i] == voice: raise
            log(f'  voice {vids[i]} refused for line {i}; using the channel voice instead')
            vids = [voice if v == vids[i] else v for v in vids]
            a, w = _tts_line(tx, prev, nxt, key, voice, model, vs)
        a, w = _clean_line(a, w, tx)
        lines.append([(s + t, e + t) for s, e in w])
        gap = 0.30 if re.search(r'[.?!।]$', tx) else 0.12
        audio_parts += [a, np.zeros(int(gap * SR_V), np.float32)]; t += len(a) / SR_V + gap
        log(f'  line {i}: {len(a) / SR_V:.1f}s')
    full = np.concatenate(audio_parts)
    raw = out_mp3.with_suffix('.raw.f32'); raw.write_bytes(full.astype(np.float32).tobytes())
    # broadcast polish: rumble cut, gentle compression, loudness to -16 LUFS
    sh('ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR_V), '-ac', '1', '-i', str(raw),
       '-af', 'highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=90,loudnorm=I=-16:TP=-1.5:LRA=7',
       '-ar', str(SR_V), '-b:a', '192k', str(out_mp3))
    raw.unlink()
    return lines


def map_words(ep, tts_times):
    """Roman caption words get times from the tts words at the same relative position in the line."""
    words, out_lines = [], []
    for i, (ln, tw) in enumerate(zip(ep['lines'], tts_times)):
        rw = [w for w in ln['text'].split() if norm(w)]
        lens = [len(w) for w in rw]; tot = sum(lens); c = 0
        for w, L in zip(rw, lens):
            pos = (c + L * 0.15) / tot; c += L
            k = min(len(tw) - 1, int(pos * len(tw)))
            s, e = tw[k]
            words.append({'w': w, 'line': i, 's': round(s, 3), 'e': round(e, 3)})
        lw = [w for w in words if w['line'] == i]
        for a, b in zip(lw, lw[1:]):
            if b['s'] <= a['s']: b['s'] = round(a['s'] + 0.06, 3)   # keep starts increasing
        out_lines.append({'i': i, 'text': ln['text'], 'start': lw[0]['s'], 'end': max(tw[-1][1], lw[-1]['s'] + 0.1)})
    return words, out_lines


def estimate(ep, wps=2.6, gap=0.35, t0=0.3):
    t, res = t0, []
    for ln in ep['lines']:
        tw = []
        for w in ln['tts'].split():
            d = 0.12 + len(w) * 0.045; tw.append((t, t + d * 0.9)); t += d + (0.18 if w.endswith(',') else 0)
        res.append(tw); t += gap
    return res, t


def test_render(ep):
    """Dry run of the engine with estimated timing: returns a list of error strings (empty = renders fine)."""
    try: validate(ep)
    except SystemExit as e: return [str(e)]
    tb = ROOT / 'build-test'
    if tb.exists(): shutil.rmtree(tb)
    shutil.copytree(ENGINE, tb); (tb / 'data').mkdir(exist_ok=True)
    tts_times, end = estimate(ep); words, lines = map_words(ep, tts_times)
    (tb / 'data' / 'words.json').write_text(json.dumps(words)); (tb / 'data' / 'lines.json').write_text(json.dumps({'duration': round(end + OUTRO, 3), 'lines': lines}))
    sc = {k: ep[k] for k in ('badge', 'music', 'day', 'cast', 'maxShot') if k in ep}; sc['lines'] = ep['lines']; sc['cover'] = ep.get('cover') or {}
    (tb / 'script.json').write_text(json.dumps(sc, ensure_ascii=False))
    r = subprocess.run(['node', 'tools/capture.mjs', 'check'], cwd=tb, capture_output=True, text=True)
    out = (r.stdout or '') + (r.stderr or ''); shutil.rmtree(tb, ignore_errors=True)
    if 'CHECK OK' in out: return []
    errs = [l for l in out.splitlines() if l.startswith(('ERROR', 'EXCEPTION', 'boot failed', 'Error')) or 'not found' in l]
    return sorted(set(errs))[:12] or [out[-1500:]]


def posted_today(state):
    """True when the scheduled episode (day next_day-1) was uploaded earlier today, by the Indian date.
    Manual runs with a chosen day (tests) never count."""
    import datetime as _dt
    ist = _dt.timezone(_dt.timedelta(hours=5, minutes=30))
    today = _dt.datetime.now(ist).date()
    for e in reversed(state.get('log', [])):
        if e.get('day') != state.get('next_day', 1) - 1: continue
        try: at = _dt.datetime.strptime(e['at'], '%Y-%m-%d %H:%M UTC').replace(tzinfo=_dt.timezone.utc)
        except (KeyError, ValueError): continue
        if at.astimezone(ist).date() == today: return True
    return False


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--day', type=int); ap.add_argument('--audio'); ap.add_argument('--estimate', action='store_true')
    ap.add_argument('--no-upload', action='store_true'); ap.add_argument('--draft', action='store_true')
    ap.add_argument('--no-write', action='store_true', help='fail instead of writing a missing episode')
    ap.add_argument('--episode', help='render this episode JSON file (demo/test): never uploads, never changes progress')
    a = ap.parse_args()
    state = json.loads(STATE.read_text()) if STATE.exists() else {'next_day': 1, 'log': []}
    if not a.day and not a.episode and not a.no_upload and not a.estimate and posted_today(state):
        print(f"[run_day] Day {state['next_day'] - 1} was already posted today (IST). Nothing to do: this is the 10 AM retry or a repeat run.")
        return
    day = a.day or state['next_day']
    epf = ROOT / 'episodes' / f'day-{day:03d}.json'
    if a.episode:
        epf = Path(a.episode).resolve(); a.no_upload = True; a.no_write = True; day = json.loads(epf.read_text()).get('day') or day
    name = epf.stem if a.episode else f'day-{day:03d}'
    if epf.exists() and not a.day and not a.episode:   # a festival script that waited (failed days) until after its festival is dropped and rewritten
        old_ep = json.loads(epf.read_text()); ed = old_ep.get('event_date')
        from write_episode import today_ist
        if ed and today_ist().isoformat() > ed:
            stale = ROOT / 'episodes' / 'stale'; stale.mkdir(exist_ok=True)
            epf.rename(stale / f'{epf.stem}-{ed}.json'); log(f'day {day}: "{old_ep.get("topic")}" was for {ed}, which has passed; writing a new episode')
    if not epf.exists():
        if a.no_write: raise SystemExit(f'No episode file for day {day}: {epf.name}')
        from write_episode import write
        write(day, state, test=lambda e: test_render(add_welcome(json.loads(json.dumps(e)))))
    ep = add_welcome(json.loads(epf.read_text())); validate(ep)
    # variety check: today's opening must not start like any of the previous 6 episodes
    first = lambda e: ' '.join(norm(w) for w in e['lines'][0]['text'].split()[:2])
    for back in (range(1, 7) if not a.episode else []):
        pf = ROOT / 'episodes' / f'day-{day - back:03d}.json'
        if pf.exists() and first(json.loads(pf.read_text())) == first(ep):
            raise SystemExit(f'opening of day {day} starts like day {day - back} ("{first(ep)}"): write a different hook')
    log(f'day {day}: {ep.get("topic")}')

    if BUILD.exists(): shutil.rmtree(BUILD)
    shutil.copytree(ENGINE, BUILD); (BUILD / 'data').mkdir(exist_ok=True)
    mp3 = BUILD / 'data' / 'voice.mp3'

    if a.estimate:
        tts_times, end = estimate(ep); audio_dur = end
    elif a.audio:
        shutil.copy(a.audio, mp3); audio_dur = duration(mp3)
        tts_times, end = estimate(ep); f = (audio_dur - 0.3) / end
        tts_times = [[(s * f, e * f) for s, e in tw] for tw in tts_times]
    else:
        tts_times = elevenlabs(ep, mp3); audio_dur = duration(mp3)
    speed = float(ep.get('speed', os.environ.get('VOICE_SPEED', '1.12')))
    if not a.estimate and abs(speed - 1) > 0.01:
        fast = BUILD / 'data' / 'voice_fast.mp3'
        sh('ffmpeg', '-v', 'error', '-y', '-i', str(mp3), '-filter:a', f'atempo={speed}', '-b:a', '160k', str(fast))
        fast.replace(mp3); audio_dur = duration(mp3)
        tts_times = [[(s0 / speed, e0 / speed) for s0, e0 in tw] for tw in tts_times]
        log(f'voice sped up x{speed}')
    if not a.estimate:
        chars = sum(len(l['tts']) for l in ep['lines']); exp = chars / 14.0 / speed
        log(f'voice {audio_dur:.1f}s (expected ~{exp:.0f}s)')
        if not (0.45 * exp < audio_dur < 2.2 * exp): raise SystemExit('voice length looks wrong: refusing to publish')
        sh('ffmpeg', '-v', 'error', '-y', '-i', str(mp3), '-af', f'adelay={int(LEAD * 1000)}:all=1', '-ar', '48000', '-ac', '2', str(BUILD / 'data' / 'narration.wav'))

    tts_times = [[(s0 + LEAD, e0 + LEAD) for s0, e0 in tw] for tw in tts_times]
    audio_dur += LEAD
    words, lines = map_words(ep, tts_times)
    dur = round(max(audio_dur, lines[-1]['end']) + OUTRO, 3)
    (BUILD / 'data' / 'words.json').write_text(json.dumps(words, indent=1))
    (BUILD / 'data' / 'lines.json').write_text(json.dumps({'duration': dur, 'lines': lines}, indent=1))
    script = {k: ep[k] for k in ('badge', 'music', 'day', 'speed', 'flash', 'cast', 'maxShot', 'genre', 'finish') if k in ep}; script['title'] = ep.get('topic', ''); script['lines'] = ep['lines']; script['music'] = 'score'
    script['cover'] = ep.get('cover') or {'title': ep.get('topic', ''), 'sub': ep.get('badge', '')}
    if not script.get('badge') and SERIES.get('badge'): script['badge'] = SERIES['badge'].format(n=day)
    (BUILD / 'script.json').write_text(json.dumps(script, ensure_ascii=False, indent=1))

    chk = sh('node', 'tools/capture.mjs', 'check', cwd=BUILD)
    if 'CHECK OK' not in chk: raise SystemExit('engine check failed:\n' + chk[-3000:])
    sh('node', 'tools/capture.mjs', 'cues', cwd=BUILD)
    sh(sys.executable, 'tools/mix.py', '.', cwd=BUILD)
    RENDERS.mkdir(exist_ok=True)
    out = RENDERS / f'{name}.mp4'
    sh('node', 'tools/capture.mjs', 'video', str(out), *(['--draft'] if a.draft else []), cwd=BUILD)
    thumb_dir = BUILD / 'thumb'
    r = subprocess.run(['node', 'tools/capture.mjs', 'frames', str(thumb_dir), '1.0'], cwd=BUILD, capture_output=True, text=True, env={**os.environ, 'QS': '&cover=1'})
    thumb = RENDERS / f'{name}-thumbnail.jpg'
    if r.returncode == 0 and list(thumb_dir.glob('*.jpg')): shutil.copy(sorted(thumb_dir.glob('*.jpg'))[0], thumb)
    else: log('thumbnail failed (video still fine):', (r.stderr or '')[-300:]); thumb = None
    sh('node', 'tools/capture.mjs', 'sheet', str(RENDERS / f'{name}-sheet.jpg'), '1', '10', cwd=BUILD)
    vd = duration(out); log(f'rendered {out.name} ({vd:.1f}s, {out.stat().st_size / 1e6:.1f} MB)')
    if abs(vd - dur) > 1.0: raise SystemExit('rendered length does not match the timeline')

    link = None
    if not a.no_upload and not a.estimate:
        from upload_drive import upload
        post = ep.get('post', {})
        desc = post.get('description', '') + (SERIES.get('outro_post', '') if SERIES.get('outro') else '')
        link = upload(out, f'Day {day:02d} - {ep.get("topic", "")}.mp4', post.get('title', ''), desc, post.get('tags', []))
        log('uploaded:', link)
        if thumb:
            from upload_drive import upload_thumbnail
            try: log('thumbnail:', upload_thumbnail(thumb, f'Day {day:02d} - {ep.get("topic", "")} - thumbnail.jpg'))
            except Exception as ex: log('thumbnail upload failed (video already posted):', ex)
        if not a.day or a.day == state['next_day']:
            state['next_day'] = day + 1
        state.setdefault('log', []).append({'day': day, 'topic': ep.get('topic'), 'event': ep.get('event'), 'series': ep.get('series'), 'niche': bool(ep.get('niche')), 'at': time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime()), 'drive': link})
        STATE.parent.mkdir(exist_ok=True); STATE.write_text(json.dumps(state, indent=1, ensure_ascii=False))
    print(json.dumps({'day': day, 'video': str(out), 'drive': link}))


if __name__ == '__main__':
    sys.path.insert(0, str(Path(__file__).parent))
    main()
