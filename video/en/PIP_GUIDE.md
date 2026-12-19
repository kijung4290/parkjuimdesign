# Self-Filmed Footage · Clay PiP (Picture-in-Picture) Guide

Standard rules for combining your own webcam, smartphone, or studio camera recordings with Park Juim Clay Motion Graphics. See `references/pip-example.png` for the target visual and `compositions/pip-demo.html` (`build-pip.mjs`) for the editable template.

## 1. Standard Drop-In Directory (`assets/footage/`)

Place self-filmed recordings in **`assets/footage/`** inside your video project:

| File path | Purpose | Screen placement |
| --- | --- | --- |
| `assets/footage/presenter.mp4` | Self-filmed host / webcam clip | Bottom-right PiP (`right: 96px; bottom: 58px`) or Left Split (`left: 112px; width: 680px`) |
| `assets/footage/screen.mp4` | App / Sheets / slide screen capture | Inside the main `.clay-card-strong` browser window |
| `assets/footage/broll-01.mp4` | Field / b-roll clip | Full-screen `1920×1080` + Clay chapter & caption overlays |

## 2. Four Built-in PiP Layouts & Exact Coordinates

| Preset | 1920 × 1080 Coordinates | Helper / Class |
| --- | --- | --- |
| **Rounded Clay Card (`card`)** | Bottom-right `right: 96px; bottom: 58px; 468×276px (16:9)` | `pipFrame({ shape: 'card', corner: 'bottom-right' })` |
| **Circular Webcam Bubble (`circle`)** | Bottom-right `right: 96px; bottom: 58px; 296×296px (1:1)` | `pipFrame({ shape: 'circle', corner: 'bottom-right' })` |
| **Split Presenter (`pip-split-box`)** | Left presenter `left: 112px; 680×734px` + Right demo `left: 836px; 972×734px` | `.pip-shell.pip-split-box` |
| **Full-Frame + Clay Overlays** | `1920×1080` base + Top `top: 64px` & Caption `bottom: 56px` | `<video class="clip">` + `topbar()` + `captionPill()` |

## 3. Plugging In Your Recording (3 Steps)

1. Copy your recorded clip (`MP4`, H.264/AAC recommended) to **`assets/footage/presenter.mp4`**.
2. Call `pipFrame()` from `clay-motion.mjs`:

```js
import { pipFrame, pipCaptionPill, pipEnterMotion } from './clay-motion.mjs';

const pipHtml = pipFrame({
  id: 'pip-host',
  src: 'assets/footage/presenter.mp4',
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

3. Pair with **`pipCaptionPill()`** instead of `captionPill()` when PiP sits at `bottom-right` so captions clear the camera bezel (`left: 112px; right: 620px`) automatically.

## 4. HyperFrames `<video>` Contract Rules

- **Separate ownership**: Put `data-start`, `data-duration`, `data-media-start`, and `data-track-index` on the inner `<video>` ONLY; animate position, scale, and entrance (`pipEnterMotion`) on the outer `.pip-shell` wrapper.
- **Keep original audio**: Set `data-has-audio="true"` (`hasAudio: true`) when keeping your spoken voice; set `muted` (`hasAudio: false`) when replacing audio with voiceover/BGM.
- **No manual playback calls**: Never call `play()`, `pause()`, or seek `<video>` in JS — HyperFrames seeks frames deterministically.
- **Privacy**: Review recorded footage to ensure no private personal data is exposed, and keep private raw recordings out of public git commits.
