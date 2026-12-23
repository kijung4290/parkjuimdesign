# Park Juim Clay Motion Graphics — How to Build

This 32-second silent starter demonstrates Community Organizing with a 2-second Clay Bento cover and six 5-second scenes (five Day Clay beats plus a Night Clay finale). Adjust scenes and durations to fit your topic.

## Edit and export

Extract the ZIP into a new folder. Node.js (18+), FFmpeg, and FFprobe are required. From the project folder run:

```sh
npm run build
npm run check
npm run dev
```

- Edit shared Clay tokens and helpers in `clay-motion.mjs`.
- Edit the six scenes in `build-editorial.mjs` and the cover/timings in `build-thumbnail.mjs`.
- `npm run build` regenerates `index.html`, `compositions/*.html`, `SCRIPT.md`, and `index.motion.json`.
- Preview in the browser with `npm run dev`, then run `npm run render` to create `renders/video.mp4` and `renders/thumbnail.png`.

[Example](https://kijung4290.github.io/parkjuimdesign/video/en/references/example-video.mp4) · [Assets & Credits](ASSETS.md) · [Style](STYLE.md) · [Motion](MOTION.md)
