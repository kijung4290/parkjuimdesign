# Park Juim Monochrome Motion Graphics

This silent, 32-second community organizing example opens on a two-second cover and continues through six five-second scenes. Adjust the duration to suit your subject.

## Edit and export

Extract the entire ZIP to a new folder. Install Node.js, FFmpeg and FFprobe. The first run may fetch Node 22 and HyperFrames 0.9.35 from npm. From the project folder run

```sh
npm run build
npm run check
npm run dev
```

Edit the main scenes in build-editorial.mjs and the opening and timing in build-thumbnail.mjs. A build regenerates index.html, compositions, SCRIPT.md and index.motion.json. Save any manual HTML edits before rebuilding. Check the script, scene timings and the cut at two seconds in the preview.

Run `npm run render` to create renders/video.mp4 and renders/thumbnail.png. The references folder holds finished examples and is left intact. To add voiceover, read ELEVENLABS_NARRATION.md and include the audio in the timeline before exporting.

[Example](references/example-video.mp4) · [Credits](ASSETS.md) · [Style](STYLE.md) · [Motion](MOTION.md)

Edit the vector drawings in `round-art.mjs`, then run `npm run build` for the cover and scenes. The guide and neighbors share `person()`. Use a face width of 120, an eye spacing of 46 and a base stroke of 4.5 units. Keep white interiors, rounded joins and round line caps. The PNGs are separate still exports.
