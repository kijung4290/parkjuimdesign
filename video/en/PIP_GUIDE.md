# Talking Avatar · Filmed PiP & Scene Caption Guide

Standard specification for combining **(1) Voice-reactive Talking Avatar PiP (all 14 rigged web-app characters)**, **(2) Self-filmed webcam/camera footage PiP**, and **(3) 8 YouTube styles, 6 classic Clay styles and 7 effects including still captions** in Park Juim Clay Motion Graphics. See `references/pip-example.png` and `compositions/pip-demo.html` (`build-pip.mjs`).

## 1. Talking Avatar PiP (`talkingPip` · 14 Characters)

Even without turning on a camera, all **14 neighbor characters** (`neighbor-1`..`neighbor-6` portraits + `neighbor-7`..`neighbor-14` work poses) animate with **4 clay mouth visemes (`rest`, `sm`, `open`, `oh`)**, natural eye blinks, head nods, prop gestures, and a 5-bar live voice equalizer synced deterministically to your script or voiceover envelope.

- **6 Neighbors**: `neighbor-1` (Bob Haircut), `neighbor-2` (Curly-Haired Elder), `neighbor-3` (Shopkeeper), `neighbor-4` (Top Knot), `neighbor-5` (Short Hair), `neighbor-6` (Pigtails)
- **8 Action Poses**: `neighbor-7` (Laptop), `neighbor-8` (Presenting), `neighbor-9` (Thinking), `neighbor-10` (Checklist), `neighbor-11` (Searching), `neighbor-12` (Thumbs Up), `neighbor-13` (Guiding), `neighbor-14` (Coffee)
- **Pose swaps**: keep the same person. 1↔7, 2↔14, 3↔10, 4·8↔12, 5·9↔13, 6↔11 (`swap` in `talk-rig.js`).

```js
import { talkingPip, talkingMotion, captionBar, captionMotion } from './clay-motion.mjs';

const pipHtml = talkingPip({
  id: 'pip-host',
  character: 'neighbor-8',          // neighbor-1 .. neighbor-14
  label: 'Presenter · Resident',
  camBadge: 'VOICE · LIVE',
  shape: 'card',                // 'card' (16:9) | 'circle' (1:1)
  corner: 'bottom-right',       // 'bottom-right' | 'bottom-left' | 'top-right'
});

const motion = `
  ${talkingMotion('pip-host', {
    script: 'Residents pick a first step and move it forward together',
    poses: [{ at: 0, pose: 'neighbor-8' }, { at: 2.2, pose: 'neighbor-12' }], // Presenting -> Thumbs Up!
    talkStart: 0.36,
    talkDuration: 3.85,
  })}
`;
```

> Include `<script src="assets/talk-rig.js"></script>` in root `index.html` (included automatically by `build-editorial.mjs`).

## 2. YouTube captions by scene

| Scene | Style | Suggested effect | Treatment |
| --- | --- | --- | --- |
| Dialogue | `yt-dialogue` | `still` | White text with a dark outline |
| Narration | `yt-narration` | `still` | Translucent black strip over busy footage |
| Interview | `yt-interview` | `mask-slide` | Mint name tag set with `speaker` |
| Shorts | `yt-shorts` | `word-karaoke` | Yellow word focus timed evenly over `talkDuration` from `talkStart` |
| Reaction | `yt-variety` | `bounce-stamp` | Slanted lettering with a red shadow. Use `highlightIdx: 0` for the first word. |
| Aside | `yt-aside` | `word-pop` | Automatic parentheses for a quiet punchline |
| Tutorial | `yt-guide` | `mask-slide` | Set the step number or action with `kicker` |
| Vlog | `yt-vlog` | `blur-reveal` | Serif type on warm paper |

Use a steady line for speech and a brief accent for a reveal. The web preview and the project share styles from `assets/yt-captions.js`. The preview pairs each scene with a suggested effect. In code, pass both the style to `captionBar` and the effect to `captionMotion`.

### Classic Clay styles

Pair `captionBar(id, text, options)` with `captionMotion(id, options)`. Pass `pipSafe: true` (clears bottom-right PiP) or `pipSafe: 'left'` (clears bottom-left PiP) for automatic collision prevention.

| Caption Design (`style`) | Visual Style | Recommended Effect (`effect`) |
| --- | --- | --- |
| `clay-dark` | High-contrast dark clay pill (light pill in Night mode) + pulse dot | `bounce-stamp` · `mask-slide` |
| `karaoke-pill` | YouTube/Reels word-by-word Clay Blue highlight pill | `word-karaoke` |
| `clay-glass` | Frosted soft-clay bezel + bold blue speaker badge (`speaker`) | `blur-reveal` · `word-pop` |
| `highlight-slab` | Tilted warm-yellow clay highlight slab behind key word | `word-pop` · `bounce-stamp` |
| `editorial-bar` | Broadcast lower-third with vertical accent bar + `kicker` label | `typewriter` · `mask-slide` |
| `speech-bubble` | Tactile 3D clay speech bubble next to Talking Avatar PiP | `word-karaoke` · `mask-slide` |

- **7 Effects (`effect`)**: `still` · `word-karaoke` · `word-pop` · `blur-reveal` · `typewriter` · `mask-slide` · `bounce-stamp`

## 3. Self-Filmed Footage (`assets/footage/` + `pipFrame`)

Drop self-recorded video at **`assets/footage/presenter.mp4`** (`screen.mp4` for app demos, `broll-01.mp4` for full-screen b-roll) and call `pipFrame()`. Put `data-start` / `data-duration` on `<video>` only, use `hasAudio: true` to preserve spoken audio, never call `play()`/`pause()` manually, and keep private personal data out of git commits.
