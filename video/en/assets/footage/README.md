# Self-Filmed Footage Directory (`assets/footage/`)

Place your recorded webcam, smartphone, studio camera, and screen-capture clips inside this folder.

## Standard File Naming Convention

| File path | Purpose | Recommended placement (`clay-motion.mjs`) |
| --- | --- | --- |
| `assets/footage/presenter.mp4` | Self-filmed talking-head / host clip | `pipFrame({ src: 'assets/footage/presenter.mp4', shape: 'card' \| 'circle', corner: 'bottom-right', hasAudio: true })` |
| `assets/footage/screen.mp4` | Screen recording (web app, Sheets, slides) | Main `.clay-card-strong` browser frame `<video class="clip">` |
| `assets/footage/broll-01.mp4` | Field / b-roll footage | Full-frame `<video class="clip" muted>` + Clay chapter & caption overlays |
| `assets/footage/narration.mp3` | Optional standalone voiceover audio | Root `index.html` `<audio id="vo" class="clip" data-start="2" ...>` |

## Recording & Privacy Notes

- **Format**: 1920×1080 (or 1080×1080 for circular PiP), 30fps, H.264 MP4 with AAC audio.
- **Privacy**: Never commit private raw recordings containing identifiable personal data to public Git repositories; render locally inside a working project copy.
- See `PIP_GUIDE.md` in the project root for full PiP coordinates and HyperFrames `<video>` rules.
