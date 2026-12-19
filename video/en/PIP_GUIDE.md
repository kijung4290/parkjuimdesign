# Self-Filmed Footage · Clay PiP (Picture-in-Picture) Guide

Standard rules for combining your own webcam, smartphone, or studio camera recordings with Park Juim Clay Motion Graphics. See `references/pip-example.png` for the target visual and `compositions/pip-demo.html` (`build-pip.mjs`) for the editable template.

## 1. Four Built-in PiP Layouts

| Preset | Best for | Helper / Class |
| --- | --- | --- |
| **Rounded Clay Card (`card`)** | Screen demos & slides with a 16:9 corner presenter bezel | `pipFrame({ shape: 'card', corner: 'bottom-right' })` |
| **Circular Webcam Bubble (`circle`)** | Compact 1:1 round presenter bubble with speaking blue ring | `pipFrame({ shape: 'circle', corner: 'bottom-right' })` |
| **Split Presenter (`pip-split-box`)** | Side-by-side filmed presenter (42%) + Clay points/demo (58%) | `.pip-shell.pip-split-box` |
| **Full-Frame + Clay Overlays** | Fullscreen filmed video + top chapter pill, bottom caption pill & info card | `<video class="clip">` + `topbar()` + `captionPill()` |

## 2. Plugging In Your Recording (3 Steps)

1. Copy your recorded clip (`MP4`, H.264/AAC recommended) into `assets/` (e.g. `assets/my-talk.mp4`).
2. Call `pipFrame()` from `clay-motion.mjs`:

```js
import { pipFrame, pipCaptionPill, pipEnterMotion } from './clay-motion.mjs';

const pipHtml = pipFrame({
  id: 'pip-host',
  src: 'assets/my-talk.mp4',
  label: 'Self-Filmed · Park Juim',
  camBadge: 'REC · 1080p',
  shape: 'card',               // 'card' (16:9) or 'circle' (1:1)
  corner: 'bottom-right',      // 'bottom-right' | 'bottom-left' | 'top-right'
  start: 0,
  duration: 12,
  mediaStart: 0,               // trim offset in seconds
  hasAudio: true,              // keep recorded voice (false -> muted)
  speaking: true               // Clay Blue active speaker halo
});
```

3. Pair with **`pipCaptionPill()`** instead of `captionPill()` when PiP sits at `bottom-right` so captions clear the camera bezel automatically.

## 3. HyperFrames `<video>` Contract Rules

- **Separate ownership**: Put `data-start`, `data-duration`, `data-media-start`, and `data-track-index` on the inner `<video>` ONLY; animate position, scale, and entrance (`pipEnterMotion`) on the outer `.pip-shell` wrapper.
- **Keep original audio**: Set `data-has-audio="true"` (`hasAudio: true`) when keeping your spoken voice; set `muted` (`hasAudio: false`) when replacing audio with voiceover/BGM.
- **No manual playback calls**: Never call `play()`, `pause()`, or seek `<video>` in JS — HyperFrames seeks frames deterministically.
- **Privacy**: Review recorded footage to ensure no private personal data is exposed, and keep private raw recordings out of public git commits.
