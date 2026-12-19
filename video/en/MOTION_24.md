# 24 Essential Motion Graphics Techniques · Park Juim Clay Prompt Pack

A 5-chapter, 24-technique reference for directing AI video tools with exact motion-graphics vocabulary instead of vague requests. Every technique is implemented in `clay-motion.mjs` and demonstrated live in the 32-second `example-video.mp4`.

## Ch 1. Motion Foundations (01–04)
- **01 Keyframe**: Explicit `tl.fromTo(sel, from, to, at)` states for position, scale, rotation, and opacity.
- **02 Easing**: Tension-rich velocity curves (`EASE.out / inOut / spring`) instead of flat motion.
- **03 Mickey Mousing**: Synced pitch-varied SFX (`sfx-pop-lo/mid/hi`, `sfx-click`, `sfx-whoosh`, `sfx-type`, `sfx-punch`, `sfx-chime`) on visible actions via `audioMixMarkup()`.
- **04 Audio Ducking**: Automated `#bgm-bed` volume lane (`data-automation`: `0.36 → 0.16 → 0.34`) so beats, SFX, and voiceover stay crystal clear.

## Ch 2. Speed & Easing Curves (05–11)
- **05 Linear**: Constant velocity — **forbidden on entrances/cuts**, reserved only for subtle long slow-drifts (`ease: 'none'`).
- **06 Ease Out**: Fast arrival, gentle settle (`power4.out`) — default for entrances.
- **07 Ease In**: Smooth departure, crisp exit (`power3.in`) — default for exits.
- **08 Ease In-Out**: S-curve acceleration/deceleration (`power3.inOut`) — **primary default for moves, cursors, and transitions**.
- **09 Spring**: Tactile clay overshoot (`back.out(1.55)`) for cards, pills, and badges.
- **10 Bounce**: Decaying impact landing (`bounce.out`) for pins and toast banners.
- **11 Speed Ramp**: Fast launch → brief slow-motion hold → crisp snap (`speedRampScale()`, used sparingly once per film).

## Ch 3. Animation Principles (12–15)
- **12 Disney's 12 Principles**: Anticipation crouch → squash & stretch → follow-through settle (`disneySquashPop()`).
- **13 Stagger & Cascade (+ Blur)**: Sequenced entrances releasing from Gaussian blur (`staggerBlurIn()`).
- **14 Ken Burns**: Subtle zoom + pan on stills/captures (`slowDrift()`).
- **15 Parallax**: 3-plane depth motion (`0.35×` bg, `0.75×` mid, `1.45×` fg via `parallaxDrift()`).

## Ch 4. Camera Moves & Cuts (16–20)
- **16 Slow Drift**: Subtle 3–5% breathing camera motion (`slowDrift()`).
- **17 Hard Cut / Punch-In**: Instant `0.10s` focal zoom on key moments (`hardCutPunch()` + `sfx-punch.mp3`).
- **18 Dolly Zoom (Vertigo)**: Opposite background/foreground scaling (`dollyZoom()` in the Night Clay Finale).
- **19 Match Cut**: Continuous shared-shape anchor cut (Scene 04 circular hub → Scene 05 circular donut ring).
- **20 Typewriter**: Seek-safe character reveal with blinking cursor & soft key tap (`typewriterCue()`).

## Ch 5. Tactile Visual FX (21–24)
- **21 Motion Blur**: Velocity-synced horizontal SVG `feGaussianBlur` streak resolving cleanly to `0` (`motionBlurEntry()`).
- **22 Vignette**: Subtle radial edge framing (`.bg-vignette`, auto-applied on every scene).
- **23 Stop Motion**: Handmade tactile clay cadence via stepped timing (`stopMotionStep()`, `steps(4)`).
- **24 Frame Drop (Posterize Time)**: Intentional 8–10fps stepped cadence on clay stickers/accents inside a smooth 30fps video.

## 3D Clay Motion Layer (Real-Time 3D Objects + CSS 3D Perspective Camera)

Built directly on top of all 24 techniques:
- **Zero-WebGL 3D Clay Engine (`assets/clay-3d.js`)**: Deterministic perspective-projected 3D matte clay torus rings, beveled clay cubes, volumetric clay spheres, 3D dotted bounce arcs, Scene 04 orbiting 3D hub satellites, and Scene 06 true 3D camera Dolly Zoom — runs reliably on any OS with zero WebGL crashes.
- **CSS 3D Perspective Stage (`clay-motion.mjs`)**: `perspective: 1480px` + `transform-style: preserve-3d` helpers (`card3dEnter`, `flip3dPop`, `camera3dOrbit`, `hardCutPunch3d`, `dollyZoom3d`) and `.z-pop`/`.z-front` depth layers so cards, characters, and chips separate geometrically in 3D space.
