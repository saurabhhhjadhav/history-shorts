# How every episode is written (the automatic writer follows this file exactly)

One story per video, told like the Pratapgad reel ("गले मिलने आया था... या मारने?"): a dramatic Hindi narration,
a new picture every 1.5–3.5 s, word-synced captions, flashes and shakes on the big moments. 60–85 s after the 1.12x
voice speed-up = **about 150–190 spoken words in 13–18 lines**. Never over 88 s.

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
   About every third episode, end with a follow line instead ("ऐसी कहानियों के लिए फ़ॉलो करो!") using the `endcard` scene.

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
  "music": "none" | "tension",               (default none, like the Pratapgad reel)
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
· `nightForest` (moonlit, fireflies) · `temple` (dawn, bells, diyas).
`overlay` on most scenes: leaves | dust | petals | snow | arrows | fire | diyas.

## Places (`map`)
ayodhya lanka rameshwaram chitrakoot panchavati kishkindha mithila kurukshetra hastinapur mathura dwarka indraprastha delhi agra
chittor udaipur haldighati kumbhalgarh raigad pratapgad pune sinhagad bijapur shivneri panhala surat kashi kailash ujjain prayag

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
| `prop` | close-up object + glint | `kind` (katar/chainmail/steelcap/baghnakh/chains/sword/bow/chakra/trishul/gada/conch/flute/crown), `glintAt` word |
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
