# Motion and timing

- Move complete ink drawings with translation, scale, or a small tilt. An illustrated person or object usually lands in 0.6–0.8 seconds with `power3.out`.
- Give each scene one purposeful motion. Let a visual reaction, such as a brief tilt of a clipboard, follow the action it describes. Use one short move out, around 0.2–0.3 seconds, when it helps the cut.
- Hold titles and explanations still. Keep motion bounded in time and choose a different entrance when the next action calls for it.
- In a software walkthrough, move the cursor to the relevant control, show the click, and show the actual result. Hold the view long enough to read the active control or dialog.
- With voiceover, cue the click around the spoken control name. Keep the music and click effects low enough for the line to stay clear. [ElevenLabs narration](ELEVENLABS_NARRATION.md)

The matching thumbnail is static from 0 to 2 seconds in the starter. Keep the opening duration consistent across the root composition, motion assertions, and scene script when you adjust the timeline.

Set gestures in `detailMotion` in `build-editorial.mjs`. Preserve SVG group classes for the head tilt, blink, speech bubble, checks, water drop and heart pulse.
