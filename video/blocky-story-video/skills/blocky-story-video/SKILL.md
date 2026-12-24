---
name: blocky-story-video
description: Make a vertical (TikTok-style) blocky-character story video like "The Masks" - "In this town..." script, Heart narration at 1.2x, one-word yellow captions, glowing night-town animation and soundtrack. Use when the user asks for another story video, "a video like The Masks", "same voice/animation as last time", or a new "in this town" story.
---

# Blocky story video

`kit/` holds everything that made "The Masks" (54 s, 1080x1920, 30 fps), the version the user
approved step by step. Reuse the look and voice; write a new story each time.

## Settings the user chose
- **Voice:** Heart (Kokoro) at **1.2x**, normal pitch. Keep these unless asked.
- **Look:** blocky characters, foggy lamp-lit night town, glow, warm interiors, dark forest.
- **Captions:** one yellow word at a time (#e4ff1c, black outline, Outfit 800), timed to the voice.
- **Story:** opens with "In this town, ...". Finishes in one video: no part 2, no cliffhanger.
- **Length:** about 50-60 seconds.

## Story formula that worked
1. A strange town rule you can *see*, in the first sentence.
2. The kid asks a parent why, and gets a dodge or a promise.
3. The rule breaks in an ordinary moment (dinner, bedtime).
4. The kid finds out something about themselves, then runs.
5. The whole town is waiting.
6. A twist about family that anyone gets in one or two plain sentences. "The Masks" turned scary into loving.

Use short, plain sentences and a few characters. Stories rejected so far: a doppelganger swap explained
through a flashback ("Don't Wave Back", confusing) and an over-clever knocking story. When ideas
miss, offer several one-line ideas instead of another full script.

## Steps
1. Pitch 5-10 one-line ideas. Write the full script for the one picked and get a yes.
2. Copy `kit/` to a working folder and run `bash setup.sh` (about a minute; downloads the voice model from GitHub).
3. Put the script in `script.txt`, one beat per line as `text|pause seconds`. Run `python3 say.py heart 1.2`.
   Fix any "unknown word" warning: those words are silently skipped. Send the audio and get a yes before animating.
4. Edit `main.js`: replace the shot list `S`. Each entry is `[start, () => {...}]`; `W_(line, word)` gives a
   word's start time so cuts land on words. `C(from, to, lookFrom, lookTo, fov)` moves the camera and
   `P.<name>.pose({...})` places a character. Keep the last entry as the black end frame.
5. Add any new sets, props or characters to `world.js`.
6. Check a still of every shot with `bash stills.sh 1,3.5,...` and fix framing before rendering.
7. Rework `mix.py` for the new story: its cues are tied to The Masks' line and word numbers, length and hug moment.
8. `bash render_all.sh <seconds> out.mp4` (roughly 6 minutes for 54 s on 4 cores). Run it in the background.
9. Check frames across the finished file and transcribe the audio, then send it.

## Lessons
- Generate each line whole, with misaki pronunciation. Word-by-word dictionary lookup sounded like someone struggling to read.
- Do not trim the voice's own pauses.
- Bright faces and masks near point lights wash out: keep point lights under about 20 within 5 units of a face.
- In dinner shots, put the camera high and to the side so heads don't block the table.
- Change the speed with `atempo` after generating, and time captions to the result.
- Do not clone another creator's voice. Use the stock voices or audio the user supplies.
- The user wants short replies and quick turnarounds. Send audio previews while video renders.

## The Masks: how each part was made
- **Cast** (`P` in `world.js`): kid (orange jacket, the only one with a nose), sis (yellow coat, buns), mom (green, purple scarf, bun),
  dad (navy), townsfolk a1-a6, kids k1-k3. Each has a mask colour. `face:'blank'` removes the face; `mask:1` wears the mask;
  `hands` and `mo` (0-1) take it off.
- **Sets:** town, forest, bedroom (`room`), dining, school, hall (stairs), bath (mirror and door), landing.
- **Sound:** made from scratch in `mix.py`: low drone and minor music box, impact and stinger on reveals, mask clatter,
  knocks, footsteps, heartbeat. At the hug the drone stops and the tune turns major with soft chords.
- **Final narration:** `reference/the-masks-narration.mp3`. Regenerating gives the same voice with tiny timing differences.

## Daytime version: "The Last Word" (second video)
The user asked for daytime and for **no more mask stories: each script needs its own idea**.
`examples/the-last-word/` holds its `world.js`, `main.js`, `mix.py`, script and timing. Copy those over the
kit's files to start from the daytime look (blue sky, clouds, sun, truck, tapes, tape player, baby scene,
ghost, glowing numbers over heads). The `kit/` files are the night look. Ask which one if it isn't clear.
- Numbers hover over each character's head and move with them (the user rejected fixed on-screen numbers and wrist numbers). `num:` sets one, `ns:` its size, `no:0` hides it. Leave headroom in the framing.
- Scenes, fade and music scale with the speed saved in `timing.json`, so changing narration speed needs no re-timing.
- After any jump or fall, bring `lean` back to 0. A leftover tilt looked broken. Check action shots as a frame-by-frame strip.
- The user compared 1.3x, 1.4x and 1.5x again and stayed with Heart at 1.2x. Other stock voices were rejected.
- The `neutral` face is a slight smile. Use `scared` or `sad` in tense moments.
- Keep the music about 9-10 dB under the voice.

For longer videos (about 400 words) read `reference/long-format.md`.

See `reference/prompts.md` for the user's requests in order.
