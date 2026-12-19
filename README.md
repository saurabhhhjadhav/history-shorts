# History Shorts: daily toon2d Hindi history reels, fully automatic

Every day at **9:00 AM IST** GitHub Actions:

1. **Picks today's topic** on its own.
   - **Festival or anniversary coming up?** It makes 1–3 videos in the days before, each with a different story. Examples: Shiv Jayanti, Ram Navami, Hanuman Jayanti, Janmashtami, Ganesh Chaturthi, Dussehra, Diwali, Maha Shivratri, Holi, Shivrajyabhishek, Haldighati… (see `episodes/CALENDAR.json`).
   - **Otherwise** it rotates through the series: Shivaji Maharaj → Ramayana → Maharana Pratap → Mahabharata → Gods & Devotion → … It takes the next topic not made yet from `episodes/TOPICS.md`, which has over 100 topics.
   - **About 60% are niche stories** most people have never heard, like Umberkhind, Hirkani, Hakim Khan Sur, Bhim and Hanuman, or Rani Naiki Devi. The rest are the famous ones. Change the share with `niche_share` in `episodes/SERIES.json`.
2. **Writes and directs the episode like a film** with Claude Opus 5.5 at medium effort (`pipeline/write_episode.py`).
   - Covers the Hindi narration, captions, scenes timed to spoken words, cover, sources, post title and description.
   - 25–40 shots that show what is said (climb, run, gate, reveal of an army…), with camera moves, colour grades, heartbeat and time cards. Scripts with too many talking heads are rejected automatically.
   - It follows `episodes/EPISODE_GUIDE.md` and the reference `episodes/examples/pratapgad.json`.
   - It is checked and test-rendered. Any error goes back to Claude to fix (up to 3 rounds).
   - **Draws what the story needs:** if the story needs a real place or object the engine can't draw yet (a fort, temple, ship…), Opus draws it in the same style. The pipeline renders a test frame, Opus checks the image and fixes it, and only good drawings are kept (`engine/src/custom.js`; the library grows every day).
3. **Voices it** with your ElevenLabs voice (word timestamps), sped up ×1.12.
4. **Renders the video with cinematic sound:** ambience for each place (night wind and crickets, village birds, rain, armies), a score that follows the story (tanpura drone, tension strings, dhol at the climax, a warm ending), braams and risers on shocks, footsteps and hooves. Same toon2d style as the Pratapgad reel.
   - Same characters, sets, flashes, captions, sound and pacing.
   - Engine: `engine/`, SVG drawn in code, captured with headless Chrome.
5. **Uploads to Google Drive.** Your Zapier zaps post it to YouTube Shorts and Instagram Reels.
   - The upload includes the video, a thumbnail, and the title and description in the file description.
6. **Commits** the episode script and `state/progress.json`, so tomorrow continues from there.

Nothing to do by hand. To check on it: **Actions** tab → latest run → `renders-N` artifact (video, thumbnail, contact sheet).

## One-time setup

1. **Create a GitHub repo** (e.g. `history-shorts`) and push this folder to it.
2. **Add these secrets.** Repo → Settings → Secrets and variables → Actions → *New repository secret*:

   | Secret | What |
   |---|---|
   | `ANTHROPIC_API_KEY` | Claude API key (console.anthropic.com). Writes the daily script. |
   | `ELEVENLABS_API_KEY` | ElevenLabs API key (same as ai-100-days) |
   | `ELEVENLABS_VOICE_ID` | The voice you used for the Pratapgad reel |
   | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` | Same Google OAuth values as ai-100-days |

   Optional *variables*:
   - `ANTHROPIC_MODEL` (default `claude-opus-5-5`)
   - `ANTHROPIC_EFFORT` (default `medium`; `low`, `high` also work)
   - `VOICE_SPEED` (default `1.12`)
   - `DRIVE_FOLDER_NAME` (default `Shorts Channels/Itihaas ki Kahaniyan/Ready to post`)
   - `ELEVENLABS_MODEL`
3. **Zapier**: a new, separate account for the new channels. See *Posting to your new YouTube + Instagram channels* below.
4. **First test.** Actions → *Daily history short* → *Run workflow* with **upload = off**. Download the artifact and watch it. When happy, leave it: the 9 AM schedule takes over.

## Posting to your new YouTube + Instagram channels (new Zapier account)

Zapier does **not** need GitHub. The repo only drops each finished video into one Google Drive folder, and Zapier watches that folder.

**Before you start**
- **YouTube:** a new channel. A Brand Account channel is fine; you pick which channel when connecting YouTube in Zapier.
- **Instagram:** a new account switched to a **Business** account and linked to a Facebook Page. Zapier's "Publish Video" works only with Business accounts, not Creator ones.
- **Google account:** the Drive folder belongs to whichever Google account made `GOOGLE_REFRESH_TOKEN`.
  - You can reuse the token from ai-100-days, or create a new one for a new Gmail. The steps are the same as in ai-100-days.
  - Connect **that same Google account** in the new Zapier account.
- **The Drive folder:** the first run creates **Shorts Channels/Itihaas ki Kahaniyan/Ready to post**.
  - Thumbnails go to a separate folder (**History Series - Thumbnails**), so they never get posted by mistake.
  - Do one run with upload ON first, so the folder exists when you build the zaps.

**Free plan limits:** 100 tasks/month, two-step Zaps, new files checked every 15 min.
- The trigger costs nothing. Each post is 1 task, so one video a day to both platforms is about 60 tasks a month, which fits.
- If you later post more than about 1.5 videos a day, you'll need a paid plan.

**Zap 1: YouTube**
1. Trigger: **Google Drive → New File in Folder**. Pick the folder *Shorts Channels/Itihaas ki Kahaniyan/Ready to post*.
2. Action: **YouTube → Upload Video**, connected to the NEW channel. Map the fields:
   - Video = *File (exists but not shown)*
   - Title = *Name* (the file name is the YouTube title)
   - Description = *Description*
   - Privacy = Public, Made for kids = No, Category = Education
3. Test, then turn it on.

**Zap 2: Instagram**
1. Trigger: the same Drive folder trigger.
2. Action: **Instagram for Business → Publish Video**, connected to the NEW account. Map the fields:
   - Video = *File*
   - Caption = *Description* (it already holds hashtags and the follow line)
3. Test, then turn it on.

Every video ends with "इतिहास से जुड़ी और रोमांचक स्टोरी के लिए फ़ॉलो करें" and an end card. Every description ends with the same follow line.

## When something fails (ElevenLabs credit over, API down…)
- That day's run stops before anything is uploaded, so **nothing is posted**. GitHub emails you about the failed run.
- The day counter does not move and the written script is saved. The **next morning it retries the same episode** without paying Claude again, and so on every day until it works, e.g. when your ElevenLabs credits refresh. Day numbers stay continuous: no gaps.
- If the saved script was for a festival that has passed while it was failing, it is moved to `episodes/stale/` and a fresh topic is written.

## Manual controls (Actions → Run workflow)
- **day**: remake a given day (reuses its saved script).
- **topic**: force a topic for a new day, e.g. `Tanaji Malusare at Sinhagad`.
- **upload**: off = render only, don't post.

## Change what gets made
- **New festival dates**: lunar festivals move every year, so add next year's dates to `episodes/CALENDAR.json`. The writer also uses web search to catch any big festival within 3 days that is missing from the calendar.
- **More topics**: add `- topic` lines under a `## Series` heading in `episodes/TOPICS.md`.
- **Series order**: edit `rotation` in `episodes/SERIES.json`. The badge text is set there too.
- **Edit a script before it posts**: run the workflow with upload off, edit `episodes/day-XXX.json`, then run with upload on.

## Run on your computer
```
pip install -r requirements.txt          # + Node 22, ffmpeg, Google Chrome
python pipeline/run_day.py --day 5 --estimate --no-upload        # no keys needed if day-005.json exists
python pipeline/run_day.py --day 5 --audio my.mp3 --no-upload    # your own recording
python pipeline/write_episode.py --dry                           # which topic would be picked today
```
Output: `renders/day-005.mp4`, `-thumbnail.jpg`, `-sheet.jpg`.
