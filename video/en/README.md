# Park Juim Clay Motion Graphics

The light cover shows a clay village and heart pin on cream. The dark cover shows a slate-blue evening village with a heart of small bulbs. Use muted colors instead of primaries or neon. Keep both covers free of characters and statistics.

Light example `references/thumbnail.png` · Dark example `references/thumbnail-dark.png`

White cover example `references/thumbnail-white.png`. Run `npm run build:white` for a white cover with the daytime body and `npm run thumbnail` to export the PNG.

A 32-second Community Organizing video starter combining Park Juim Clay Kit tactile surfaces, 3D clay characters & icons, and modern kinetic bento motion graphics. It opens with a 2-second static cover followed by six 5-second scenes (five Day Clay beats + one Night Clay finale).

[Eight YouTube styles and six classic captions](PIP_GUIDE.md)

## Edit and export

Extract the ZIP into a new folder. Install Node.js (18+), FFmpeg, and FFprobe. From the project folder run:

```sh
npm run build
npm run check
npm run dev
```

- Shared Clay tokens & UI helpers live in `clay-motion.mjs`.
- Edit the six body scenes in `build-editorial.mjs` and the opening cover & timings in `build-thumbnail.mjs`.
- Running `npm run build` regenerates `index.html`, `compositions/*.html`, `SCRIPT.md`, and `index.motion.json`.
- Run `npm run render` to generate `renders/video.mp4` and `renders/thumbnail.png`. The `references/` folder holds finished examples.
- To add voiceover, read `ELEVENLABS_NARRATION.md` and attach the audio track starting after the 2-second opening card.

[Example](https://kijung4290.github.io/parkjuimdesign/video/en/references/example-video.mp4) · [24 Motion Techniques Pack](MOTION_24.md) · [Self-Filmed PiP Guide](PIP_GUIDE.md) · [Assets & Credits](ASSETS.md) · [Style](STYLE.md) · [Motion](MOTION.md)

## Bundled Clay Assets (`assets/art/`)

- 14 neighbor clay character SVGs (`neighbor-1.svg` – `neighbor-14.svg`)
- 24 clay work icon SVGs (`home.svg`, `people.svg`, `chat.svg`, `list.svg`, `heart.svg`, etc.)
- Pretendard Variable font (`assets/fonts/PretendardVariable.woff2`)
- Local GSAP 3.14.2 (`assets/gsap.min.js`)
