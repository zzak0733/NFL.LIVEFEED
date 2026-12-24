# Blocky night-town animation kit

The look to reuse for every new story: blocky characters, foggy lamp-lit town,
glowing footprints, dark forest, red horror scenes, one-word yellow captions.

- `world.js`: the sets (town, forest, bedroom), footprints, characters, outfits and faces
- `main.js`: camera shots, lighting, captions. The shot list `S` is specific to
  "Don't Wave Back"; replace it for a new story and keep the helpers above it
- `timingF.json`: caption word times and shot timing for the current narration
- `render.js`: renders frames with Playwright's Chromium and ffmpeg

Setup: `npm install` (Playwright and ffmpeg must also be available).

    node render.js stills 432 stills 1,10,30      # quick test frames
    node render.js video 1080 out.mp4 0 300 30    # width, file, first frame, end frame, fps

## Feedback so far
- Keep: the animation style.
- Rejected: the "Don't Wave Back" story and its narration (stock voices, including George).
- Pace preferred when tested: 1.2x. 1.5x and 2x were too fast.

`outfit.ttf` is the Outfit font from Google Fonts (SIL Open Font License).

## the-masks/
Source for `video/the-masks.mp4`. Its `world.js` is the newest version of the kit: it adds
masks, blank faces, noses, a larger cast, and dining room, classroom, stairs, bathroom,
hallway and baby sets. Run `npm install` in that folder, then use `render.js` as above.
`say.py` made the narration (Kokoro, voice "Heart", played at 1.2x) and `mix.py` the soundtrack.
The user liked this story and picked this voice and speed.
