# Talking Park Juim Avatar · Filmed PiP & 6 Caption FX Guide

Standard specification for combining **(1) Voice-reactive Talking Park Juim Avatar PiP (all 14 rigged web-app characters)**, **(2) Self-filmed webcam/camera footage PiP**, and **(3) 6 Trendy Clay Caption Designs × 6 Kinetic Caption Effects** in Park Juim Clay Motion Graphics. See `references/pip-example.png` and `compositions/pip-demo.html` (`build-pip.mjs`).

## 1. Talking Park Juim Avatar PiP (`talkingParkPip` · 14 Characters)

Even without turning on a camera, all **14 Park Juim characters** (`park-1`..`park-6` portraits + `park-7`..`park-14` work poses) animate with **4 clay mouth visemes (`rest`, `sm`, `open`, `oh`)**, natural eye blinks, head nods, prop gestures, and a 5-bar live voice equalizer synced deterministically to your script or voiceover envelope.

- **6 Expressions**: `park-1` (Smile), `park-2` (Glasses), `park-3` (Wink), `park-4` (Big Laugh), `park-5` (Focused), `park-6` (Surprised)
- **8 Action Poses**: `park-7` (Laptop), `park-8` (Presenting), `park-9` (Thinking), `park-10` (Checklist), `park-11` (Searching), `park-12` (Thumbs Up), `park-13` (Guiding), `park-14` (Coffee)

```js
import { talkingParkPip, talkingParkMotion, captionBar, captionMotion } from './clay-motion.mjs';

const pipHtml = talkingParkPip({
  id: 'pip-host',
  character: 'park-8',          // park-1 .. park-14
  label: 'Presenter · Park Juim',
  camBadge: 'VOICE · LIVE',
  shape: 'card',                // 'card' (16:9) | 'circle' (1:1)
  corner: 'bottom-right',       // 'bottom-right' | 'bottom-left' | 'top-right'
});

const motion = `
  ${talkingParkMotion('pip-host', {
    script: 'Residents pick a first step and move it forward together',
    poses: [{ at: 0, pose: 'park-8' }, { at: 2.2, pose: 'park-12' }], // Presenting -> Thumbs Up!
    talkStart: 0.36,
    talkDuration: 3.85,
  })}
`;
```

> Include `<script src="assets/park-rig.js"></script>` in root `index.html` (included automatically by `build-editorial.mjs`).

## 2. 6 Trendy Clay Caption Designs × 6 Kinetic Effects

Pair `captionBar(id, text, options)` with `captionMotion(id, options)`. Pass `pipSafe: true` (clears bottom-right PiP) or `pipSafe: 'left'` (clears bottom-left PiP) for automatic collision prevention.

| Caption Design (`style`) | Visual Style | Recommended Effect (`effect`) |
| --- | --- | --- |
| `clay-dark` | High-contrast dark clay pill (light pill in Night mode) + pulse dot | `bounce-stamp` · `mask-slide` |
| `karaoke-pill` | YouTube/Reels word-by-word Clay Blue highlight pill | `word-karaoke` |
| `clay-glass` | Frosted soft-clay bezel + bold blue speaker badge (`speaker`) | `blur-reveal` · `word-pop` |
| `highlight-slab` | Tilted warm-yellow clay highlight slab behind key word | `word-pop` · `bounce-stamp` |
| `editorial-bar` | Broadcast lower-third with vertical accent bar + `kicker` label | `typewriter` · `mask-slide` |
| `speech-bubble` | Tactile 3D clay speech bubble next to Talking Park Juim PiP | `word-karaoke` · `mask-slide` |

- **6 Motion Effects (`effect`)**: `word-karaoke` · `word-pop` · `blur-reveal` · `typewriter` · `mask-slide` · `bounce-stamp`

## 3. Self-Filmed Footage (`assets/footage/` + `pipFrame`)

Drop self-recorded video at **`assets/footage/presenter.mp4`** (`screen.mp4` for app demos, `broll-01.mp4` for full-screen b-roll) and call `pipFrame()`. Put `data-start` / `data-duration` on `<video>` only, use `hasAudio: true` to preserve spoken audio, never call `play()`/`pause()` manually, and keep private personal data out of git commits.
