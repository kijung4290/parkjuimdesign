# Motion and Choreography

Every scene runs on a single paused GSAP timeline (`window.__timelines[id] = tl`) that is 100% deterministic and seek-safe in both directions.

## Modern Motion Vocabulary

1. **Kinetic Masked Headlines**: Headline lines rise out of `.k-mask` (`y: 110% → 0`, `0.62s`, `power4.out`).
2. **Bento Clay Spring Pop**: Tactile clay cards, chat bubbles, and chips spring in (`y: 30, scale: 0.92 → 1`, `back.out(1.45)`) with `0.1–0.14s` staggers.
3. **Driven Cursor & Click Ripple**: Interactive UI beats move a soft cursor actor across targets, depress on click (`scale: 0.94`), emit an expanding Clay Blue ripple, and spring checkmarks green while updating live progress bars.
4. **Data-in-Motion**: Seek-safe numeric count-ups (`tabular-nums`), staggered vertical clay bars (`scaleY`), SVG stroke-draw connectors and donut rings, and pulsing audio-wave equalizers.
5. **Ambient Studio Life**: Dual breathing glow orbs (`sine.inOut`) + advancing top-right chapter progress bar (`scaleX`).

## Pacing & Contract

- **Opening thumbnail (0–2 s)**: Static Clay Bento cover matching `renders/thumbnail.png`.
- **Crisp scene exits (4.72 s)**: Fast `0.26s`, `power2.in` exit on the world layer.
- **Night Clay Finale**: Final scene switches to `#1B1F27` dark clay mode for visual contrast.
- Never use `Math.random()`, `Date.now()`, `repeat: -1`, CSS `transition`, or `width`/`height`/`left`/`top` tweens. Always verify with `npm run build && npm run check`.
