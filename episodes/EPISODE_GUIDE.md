# How every episode is written (the automatic writer follows this file exactly)

One story per video, told like a **film, not a book reading** (reference: episodes/examples/hirkani.json): a dramatic Hindi
narration over a NEW SHOT every 1.5–3 s that SHOWS what is being said, with camera moves, colour grades and sound. 60–85 s after the 1.12x
voice speed-up = **about 150–190 spoken words in 13–18 lines**. Never over 88 s.

## FILM RULES (most important: an episode that breaks these is rejected)
Think like a film director (Christopher Nolan, in this cartoon style), not a narrator.
1. **Show what is said.** Every concrete action, place or object in a line gets a shot of exactly that: she climbs → `climb`;
   the gate shuts → `gate`; he runs → `move` (pace run); a baby cries → `baby`; "बुरुज" / tower → `tower`; an army → `reveal`/`march`/`charge`;
   a gift or honour → `gift`; an object → `prop`. A `talk` shot only when the character's face/emotion IS the point.
2. **A new shot every 1.5–3 s:** 2–3 scenes per line (use `from` words), **25–40 shots** per episode. Never the same type + character twice in a row.
3. **`talk` ≤ 30% of all shots.** Vary shot sizes: wide → medium → close → eyes; inserts (prop, feet) between faces.
4. **Structure like a film:** cold open on the most intense moment (often the climax) → `timecard` ("तीन घंटे पहले...", "उसी सुबह...")
   → setup → rising tension → cross-cutting between two places (e.g. mother on the cliff ↔ crying baby) → climax → payoff.
5. **Camera only with a reason**, like a good film or anime, never decoration. Every scene already has a gentle built-in drift,
   so most shots need NO `camera` param. Use one only when the moment asks for it, at most ~1 shot in 5:
   `pushin` (slow, growing tension or a decision), `pullout` (reveal / loneliness), `tiltup` (grandeur), `tiltdown` (looking down a drop),
   `low` (heroic final shot), `handheld` (only during real danger or a chase), `crash` (one big shock, max 2 per episode),
   `dutch` (max 1, real unease), `panleft`/`panright` (follow something). The `reveal` scene = tight on a face, pull out to the army / fort.
6. **Mood:** `grade` on any scene: `night`, `cold`, `warm`, `blood` (violence/shock), `gold` (glory/ending), `flashback`.
   `letterbox: true` for the most intense shots; `heartbeat: true` for suspense (adds heartbeats under that line).

7. **Real, consistent places.** (also for forts: Sinhagad → `sinhagad…`, Pratapgad → `pratapgad…`, Chittor → `chittor…`, Ayodhya → `ayodhya…`)
    Use the set that looks like the real place, and the SAME set every time the story is there:
   Raigad → `raigad` / `raigadNight` (the flat-topped basalt mountain), people inside it → `raigadWall…`, its main gate → `mahaDarwaja` or `gate` (view outside/inside),
   its cliffs → `cliff` / `cliffTop`, the village at its foot → `village` / `villageNight`, a home → `baby`/`hold` with set `village`.
   Never use a generic set when a real one exists, and never put a village scene in a forest.
8. **Shot = the words under it.** A shot shows exactly what is said WHILE it is on screen: no spoilers (no climbing before
   the narration says she climbs), and "she looked at X" = her eyes (`talk` shot eyes) then X as she sees it (`place` set cliffTop / cliff…).
9. **Expression = the feeling of the words.** Set `mood` on every face: scared, crying, worried, determined, fierce, angry, shocked, sad,
   smile, proud, calm. Full-body shots (`climb`, `move`) take `mood` too (climb lighting = `time`: night/dawn).
10. **Simple, intense Hindi:** everyday spoken words, sentences under 10 words, concrete details (काँटे, ठंडी हवा, रोता बच्चा). No heavy Sanskrit/Urdu.
   An editor pass checks every shot against its words and the expressions, and fixes mismatches.

## The 6 beats
1. **Hook (line 0, ≤ 3 s):** a shocking line that makes people stop scrolling. Rotate styles, never the same twice in a row:
   - Betrayal / twist: "एक आदमी गले मिलने आया... और उसकी आस्तीन में मौत छिपी थी।"
   - Impossible feat: "एक छलांग... और समुद्र पार।"
   - Question: "रावण के दस सिर क्यों थे?"
   - Number: "सिर्फ़ 350 मावले... और 3000 की फ़ौज।"
   - Myth vs truth: "सब कहते हैं... पर असली कहानी कुछ और है।"
   - Second person: "सोचो, तुम्हारे सामने पूरी मुग़ल फ़ौज खड़ी है..."
   Never start with "आज हम जानेंगे" / "Namaskar". The opening scene must already be dramatic (close-up, faceoff, strike, prop).
2. **Setup (2–3 lines):** when, where, who: year or yug, place, the enemy or the problem. Show a `date`, `map` or `faceoff`.
3. **Rising tension (3–5 lines):** the plan, the trap, the odds. One concrete detail per line (a weapon, a number, a name).
4. **Climax (3–5 short lines):** the turn. Short punchy lines ("कटार टकराई... लोहे से।"), each with `strike`/`clash`/`slash`/`battle`/`attack`.
5. **Payoff (1–2 lines):** the result + a famous saying, verse or name if one exists ("होता जीवा, म्हणून वाचला शिवा").
6. **Ending (last line):** a punchy moral that loops back to the hook ("याद रखना... शेर से गले मिलना, आसान नहीं होता।").

## Writing rules
- Simple, dramatic **Hindi** as a storyteller speaks (Marathi only for famous sayings). Short sentences. `...` for a dramatic pause.
- `text` = the same line in **Roman Hindi (Hinglish spelling)**, word for word in the same order as `tts`. Timing and every
  `from` / `at` word come from `text`, so those words MUST appear in `text` (first letters are enough: "aalingan" matches "aalingan...").
- `tts` = Devanagari (what the voice reads). Write numbers as words ("सोलह सौ उनसठ"), no digits, no symbols.
- `caps` = 1–3 Devanagari words per chunk, chunks split with `|`, **exactly one `*` (yellow word) per chunk**, the key word.
  Each chunk starts with a word that is spoken in that order.
- Every line gets at least one scene; the picture should change every 1.5–3.5 s (use 2 scenes with `from` on long lines).
  Never the same scene type twice in a row. Use `flash`/`red` only on dramatic moments.
- **Accuracy:** history must be correct (dates, names, places, numbers). Where sources disagree, tell the widely accepted version
  and never invent quotes. Put 2–4 real `sources` (book, encyclopedia or reputable site) in the episode.
  Mythology: follow Valmiki Ramayana / Vyasa Mahabharata / well-known Puranic versions; say "कथा के अनुसार" for legends.
- **Respect:** gods and saints are shown with devotion (calm, divine, never comic, never harmed on screen).
  Never insult any religion, caste or community today; a historical villain is one person, not a group. No gore: action = flashes,
  sparks, shakes, slashes; nobody is shown dying.

## Episode JSON
```json
{
  "day": 12, "topic": "Hanuman leaps to Lanka", "series": "Ramayana", "event": "Hanuman Jayanti 2027" (or null),
  "badge": "DAY 12",                         (optional; default from SERIES.json)
  "cast": { "sugriv": { "base": "hanuman", "turbanColor": "#c8962a" } },   (optional: new characters, see Characters)
  "cover": { "title": "एक छलांग...|और समुद्र पार!", "sub": "हनुमान जी की लंका यात्रा", "who": "hanuman", "set": "ocean" }
           or { "title": "...|...", "sub": "...", "left": "afzal", "right": "shivaji", "leftSet": "shamiana", "rightSet": "forest" },
  "sources": ["Valmiki Ramayana, Sundara Kanda", "..."],
  "lines": [ { "text": "...", "tts": "...", "caps": "...", "scenes": [ { "type": "...", ... } ] } ],
  "post": { "title": "≤ 90 chars, Hindi + #shorts", "description": "2–3 lines + hashtags", "tags": ["5–10 tags"] }
}
```
Cover title: two parts split by `|`: first white, second yellow, max ~14 characters each. It is the thumbnail.

## Characters (`who`, `left`, `right`)
Ready: `shivaji` `afzal` `sayyid` `jiva` `tanaji` `sambhaji` `jijabai` `aurangzeb` `mavla` · `pratap` (helmet, armour) `pratapSafa`
`akbar` `rajputWarrior` · `ram` `sita` `lakshman` `hanuman` `ravana` `vibhishan` · `krishna` `arjun` `bhishma` `duryodhan` `karna`
`bhim` `draupadi` · `shiva` `shivaSnake` `parvati` `ganesha` `vishnu` `durga` · `narrator` (storyteller in a pagdi).
New people go in `"cast"`: `{ "base": "<ready one>", ...overrides }`. Overridable: `skin skinShade` (or pick: wheat #e2a86f/#c48551,
tan #d09060/#ad7046, blue #5f95d8/#4677b8 for Ram/Krishna/Vishnu, ash #9fbcd8/#7f9cbb for Shiva), `cloth clothShade trim hair`,
`beard` (pointed|full|side|null), `moustache` (false), `turban` (maratha|rajput|round|mukut|peacock|jata|helmet|none|veil),
`turbanColor turbanShade plume`, `female`, `bare` (bare chest), `armor`, `sash sashShade`, `pearls`, `earring`,
`mark` (tilak|urdhva|tripundra|bindi), `face` (human|monkey|elephant), `heads` (10), `halo`,
`prop` (bow|gada|trishul|flute|snake|garland|chakra|sword|conch), `broad`, `armsOpen`, `veil`, `hairLong`, `browUp` (+calm, −stern).

## Sets (`set`)
`forest` (Sahyadri dawn, Pratapgad) · `shamiana` (red-gold tent) · `darbar` (royal court) · `army` · `fortDusk` `fortDawn` `fortNight`
· `palace` (Ayodhya/Hastinapur; `mood`: day|dusk|night) `palaceNight` (diyas) · `lanka` `lankaFire` · `kurukshetra` (chariots)
· `kailash` (snow, moon) · `haldighati` (Aravalli hills, fort) · `ocean` (Ram Setu; `build` 0..1 or "grow") · `devlok` (divine sky)
· `nightForest` (moonlit, fireflies) · `temple` (dawn, bells, diyas) · `raigad` `raigadDawn` `raigadDusk` `raigadNight` (REAL Raigad: flat-topped basalt mesa, walls + buruj on the rim) · `mahaDarwaja` `mahaDarwajaNight` (Raigad's main gate: two massive round bastions, spiked doors) · `raigadWall` `raigadWallNight` `raigadWallDawn` (INSIDE Raigad on the rampart: for people inside the fort) · `village` `villageDusk` `villageNight` (Konkan village at the fort's foot: huts, paddy, tulsi, cow) · `sinhagad` · `pratapgad` (upper + lower fort above the Javli forest, Bhavani temple) · `shivneri` (tall rock, zig-zag path: Shivaji Maharaj's birthplace)
· `torna` (long ridge) · `chittor` (long mesa in the Rajasthan plains, Vijay Stambh) · `ghat` `ghatRain` (narrow Sahyadri pass: Pavan Khind, Umberkhind)
· `panchavati` (hut under five banyans by the Godavari) · `ayodhya` (palaces on the Sarayu ghats) · `mughalCourt` (Agra, red sandstone arches, throne).
  Any of sinhagad/pratapgad/shivneri/torna/chittor/ghat/panchavati/ayodhya takes a suffix `Dawn` `Dusk` `Night` `Day` (e.g. `sinhagadNight`).
· `cliff` `cliffDawn` (empty sheer cliff face) · `cliffTop` (POV looking straight down from a fort wall: the drop, village lamps far below).
· `oceanOpen` (open sea, NO bridge: use before Ram Setu is built) · `sky` `skyDusk` `skyNight` (open sky, for flights) · `manthan` `manthanPoison` (Samudra Manthan: Mandara, Vasuki, devas and asuras; poison cloud)
· `vishalgad` `vishalgadNight` · `panhala` `panhalaNight` (siege camp below) · `surat` `suratNight` (Mughal port city) · `chamkaur` `chamkaurNight` · `thandaBurj` · `gurdwara` · `tailPath`
· `gajendraLake` (elephant held by a crocodile in a lotus lake) `gajendraFree` · `punjab` `punjabNight` (mustard fields, village) · `lohri` (bonfire night) · `purandar` `purandarNight`
· `kumbhSleep` `kumbhAwake` (Kumbhakarna's cave) · `peepal` (one big peepal tree) · `tapasya` (meditation spot)
`overlay` on most scenes: leaves | dust | petals | snow | arrows | fire | diyas | rain.
If the story needs a place that is NOT in this list, the pipeline draws it first (automatic asset step) and adds it to this list for you.

## Places (`map`)
ayodhya lanka rameshwaram chitrakoot panchavati kishkindha mithila kurukshetra hastinapur mathura dwarka indraprastha delhi agra
chittor udaipur haldighati kumbhalgarh raigad pratapgad pune sinhagad bijapur shivneri panhala surat kashi kailash ujjain prayag
sindkhed tarain lahore ghazni purandar khatu

## Scene types (params; words = words from this line's `text`)
| type | what it shows | params |
|---|---|---|
| `talk` | one character, talking | `who`, `set`, `shot` (wide/medium/close/eyes), `mood` (calm/smile/sly/angry/shocked/determined/sad/divine/proud), `arms` (down/open/opening/raised/bless), `armsAt` word, `squintAt` word, `nodAt` word, `headShake` true, `talk` false, `overlay`, `red` 0..0.3 |
| `duo` | two side by side | `left`, `right`, `set`, `leftMood`, `rightMood`, `talker` (left/right/both/none) |
| `faceoff` | split screen, lightning | `left` (villain, red tint), `right` (hero), `leftSet`, `rightSet`, `leftMood`, `rightMood` |
| `march` | an army marching | `dense` (0..1 or "grow" = forest closes in), `dark` 0..1, `armyColor`, `flagColor` |
| `charge` | warriors running at the enemy | `kind` (maratha/rajput/pandava/kaurava/vanara/devta), `flee` true (enemy runs), `enemy` colour |
| `fort` | the fort on its hill | `mood` (dusk/dawn/night), `cannonAt` word |
| `place` | establishing shot of a set | `set`, `mood`, `build`, `title` (short text), `overlay` |
| `date` | big gold date/title card | `big` ("१६५९", "त्रेता युग"), `sub`, `set` |
| `letter` | a scroll unrolls | `line1`, `line2`, `set` |
| `prop` | close-up object + glint | `kind` (katar/chainmail/steelcap/baghnakh/chains/sword/bow/chakra/trishul/gada/conch/flute/crown/pot/chhatra/plough), `glintAt` word |
| `strike` | weapon thrust on red | `weapon` (katar/sword/arrow), `at` word (impact) |
| `clash` | metal hits metal, sparks | `at` word or [words], `bg` (chainmail/dark), `weapon` (katar/sword) |
| `slash` | claw/blade marks over a shocked face | `who` (victim), `set`, `at` word |
| `attack` | warrior charges at camera, weapon raised | `who`, `set`, `weapon` (sword/gada/none) |
| `block` | hero blocks, sparks | `who`, `set`, `at` word |
| `map` | parchment India, red route | `route` [start, (via), end] place names, `places` [extra labels], `at` word |
| `battle` | fast battle montage | `kind`, `enemy`, `set` (kurukshetra/haldighati/army) |
| `bigtext` | text slammed on screen | `text` (≤ 14 chars), `sub`, `set`, `at` word, `color` (white) |
| `hero` | hero in glory with a flag | `who`, `set` (fortDawn), `flag` (false to hide), `overlay` (petals), `mood` |
| `divine` | a god appears in light | `who`, `set` (devlok/kailash/ocean), `arms` (bless/open) |
| `endcard` | follow button with bell | `who`, `set`, `text` ("फ़ॉलो करो"), `sub` (tomorrow's topic), `at` word |
| `gate` | fort gate swings shut with a slam | `mood` (dusk/night/dawn), `at` word = slam, `view` (inside = doors + beam / outside = Maha Darwaja), `open` true (opens instead) |
| `climb` | full body climbing a sheer cliff, pebbles fall | `who`, `time` (night/dawn), `mood` (expression), `dir` (down/up), `shot` (follow/wide), `slipAt` word |
| `move` | full body walking / running, ground scrolls | `who`, `pace` (walk/run), `carry` (pot), `set`, `shot` (follow/wide/feet), `dir` (right/left), `mood` |
| `ride` | a rider on a galloping horse (or a riderless horse) | `who` (rider or "none"), `horse` (coat: "#9aa4b4" Chetak blue-grey, "#f2ece0" white, "#6a3a1e" brown, "#2a2420" black), `set`, `shot` (follow/wide), `pace` (gallop/stand), `dir`, `jumpAt` word (leaps) |
| `hold` | a parent holds a baby to the chest | `who`, `set`, `mood` (smile/crying/calm), `shot` (medium/close) |
| `baby` | baby in a rocking cradle, lamp-lit hut | `cry` (true/false) |
| `tower` | a bastion/tower, camera tilts up, name plaque | `title` (≤ 14 chars), `mood` (dawn/day/night), `at` word = plaque |
| `gift` | an honour: giver hands a gift to receiver | `giver`, `receiver`, `set`, `item` (colour), `at` word |
| `reveal` | tight on a face → pull out to the whole army | `who`, `set`, `kind` (maratha/rajput/...) or `army` (enemy colour "#2f5a3c"), `view` (face/back), `count` 3-6 |
| `timecard` | black card, words appear one by one | `text` ("तीन घंटे पहले..."), `sub` |
| `animal` | an animal | `kind` (deer/boar/elephant/vulture), `action` (stand/walk/run/charge/fly), `set`, `shot` (close), `hitAt` word (arrow hits), `rider` (who rides the elephant), `howdah` false |
| `aerial` | Pushpak vimana with Ravana and Sita, Jatayu attacking | `set` (skyDusk), `cutAt` word (wings cut, Jatayu falls) |
| `leap` | someone flies across the sky | `who` (hanuman), `set` (oceanOpen/sky), `obstacle` (mainak/surasa), `at` word |
| `arrowbed` | Bhishma lying on a bed of arrows | `who`, `set` (kurukshetra), `springAt` word (water bursts from the earth) |
| `snap` / `lift` / `wall` | a bow breaks / Ravana lifts Kailash / defenders on a rampart | see examples in batches/ |
| *any scene* | film controls | `camera` (pushin/pullout/crash/panleft/panright/tiltup/tiltdown/low/dutch/handheld), `grade` (night/cold/warm/blood/gold/flashback), `letterbox` true, `heartbeat` true |
Every scene also takes `from` (the word where it starts; default = line start) and `flash` true/false.

## Example line
```json
{ "text": "Khan ne baahen phailaai... gale lagaaya... aur agle hi pal, kataar chala di!",
  "tts": "ख़ान ने बाँहें फैलाईं... गले लगाया... और अगले ही पल, कटार चला दी!",
  "caps": "बाँहें *फैलाईं | *गले लगाया | अगले ही *पल | कटार *चला दी!",
  "scenes": [ { "type": "talk", "who": "afzal", "set": "shamiana", "shot": "wide", "arms": "opening", "mood": "sly" },
              { "type": "talk", "from": "agle", "who": "afzal", "set": "shamiana", "shot": "eyes", "mood": "sly", "red": 0.3 },
              { "type": "strike", "from": "kataar", "weapon": "katar", "at": "chala" } ] }
```
A full reference episode: `episodes/examples/pratapgad.json` (the original reel).


## Ending and niche episodes
- **Do not write a "follow the channel" line.** The pipeline adds it automatically at the end of every episode, with an end card. Your last line is the story's punchline.
- Field `"niche": true|false`: niche = a lesser-known story most viewers have never heard. Hook on the surprise, verify facts, name sources, and mark folk traditions as such ("कहते हैं").


## EMOTIONAL STORY DESIGN (learned from a 1.2M-like reel; see docs/REFERENCE_NOTES.md; examples: day-003, day-004)
Use it for stories with a human heart (a parent, a sacrifice, an outcast, a feared figure with a painful past).
1. Hook = a paradox about ONE person: "जिस पिता ने पूरे देश को लड़ना सिखाया... उसी को अपने दोनों बेटे विदा करने पड़े".
   First shot: extreme close-up of their eyes (talk shot='eyes'), then pull out (camera='pullout'), then their NAME as a bigtext label.
2. Tell it through that person's feelings and relationships (father/son, wife, sister, guru), not only tactics.
3. One-word bigtext labels at each emotional turn: बिछड़ना, आशीर्वाद, विदा, समर्पण, सम्मान.
4. Hold the emotional beats: eyes shots with letterbox, fewer cuts there; keep action fast.
5. End with the meaning viewers want to believe ("दुख को हिम्मत बना लेना"), then a COMMENT PROMPT line:
   devotional ("कमेंट में लिखिए... वाहेगुरु / जय श्री राम / हर हर महादेव") or a question ("रायबाग़न सही थी या ग़लत? कमेंट करें").
   The follow line is still added after it automatically.


## SCRIPT METHOD (hooks, retention, fact check, tracking; from FXJ Studio's "SCRIPT Method")
**Hook (first 2-3 s):** before writing, draft 10 hooks (under 12 Hindi words each), one per style, and use the strongest:
contrast ("सारथी के घर पला... और बना महाभारत का सबसे बड़ा योद्धा"), shock number ("३०० मावले, हज़ारों की फ़ौज"),
secret ("ये बात इतिहास की किताबों में नहीं मिलेगी"), open loop (start the story, hold back the ending), paradox about one person
(see EMOTIONAL STORY DESIGN), myth-buster ("लक्ष्मण रेखा... वाल्मीकि में है ही नहीं"). Never promise what the video doesn't deliver.
The hook's key words also go on screen (bigtext or the first caption), because many people scroll with the sound off.
Set "hook_style" in the episode JSON (contrast / number / secret / open_loop / paradox / myth) so results can be compared later.

**Shape (short form):** hook 2-3 s, setup ~15%, tension ~30%, payoff ~40%, CTA last 3-5 s.

**Re-hook every 5-8 seconds** (roughly every 2-3 lines) with a spoken pattern interrupt, not only a new shot:
a question ("तो फिर सबने उसे खलनायक क्यों कहा?"), a twist ("पर असली कहानी यहाँ से शुरू होती है..."), a number reveal
(bigtext "१७ वाँ दिन"), "और फिर जो हुआ...", "पर एक बात कोई नहीं जानता था...". Read the script as a bored viewer: wherever you
would scroll away, add one.

**CTA:** one clear line before the follow outro: a specific question ("कर्ण सही था या ग़लत? कमेंट करें") or a devotional word
to comment ("कमेंट में लिखिए... जय श्री राम").

**3-pass fact check (every episode, before it is final):**
1. List every claim: names, dates, ages, numbers, "first/only", quotes, in the hook and in the on-screen text too.
2. Check each against the original source (Valmiki/Vyasa parva or sarga, Ramcharitmanas, Jadunath Sarkar, Sabhasad Bakhar,
   government notes); anything that is later tradition gets "कहते हैं" / "लोककथा है".
3. Skeptic pass: read it like the most annoying commenter ("well, actually..."). Fix exaggerations, popular-but-wrong
   versions (TV serial scenes that are not in the text), round numbers, misattributed quotes. Keep it punchy but defensible.
Red flags: "सबसे बड़ा/पहला/इकलौता" (say who says so, or soften), exact ages and army sizes (use the source's number or
"हज़ारों"), dialogue in quotes (only if the source has it, otherwise reported speech), anything from a TV serial.

**Test & track:** before each new batch, collect the stats of the posted videos (views, average watch time / retention at
3 s, likes, comments, shares) with their hook_style and topic, and write the next batch toward what worked. Keep the best
hooks in docs/REFERENCE_NOTES.md as a swipe file.
