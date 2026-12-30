# Park Juim Clay Motion Graphics — Visual Style

## Reference frames

`references/thumbnail.png`, `references/scene.png`, and `references/storyboard.png` define the target look. `references/example-video.mp4` is the rendered 32-second output. If you installed the skill and the file is missing, [watch it online](https://kijung4290.github.io/parkjuimdesign/video/en/references/example-video.mp4).

## Color & Tactile Clay Depth

`clay-motion.mjs` brings the exact Clay Kit (`dist/clay.css`) Day & Night tokens and matte 3D clay surfaces to 1920 × 1080 video:

| Role | Day Mode (default) | Night Mode (finale / impact beat) |
| --- | --- | --- |
| Studio canvas | `#ECEEF2` + warm top-left glow & subtle dot grid | `#1B1F27` + warm lamp glow & blue bloom |
| Elevated clay card | `#F8F9FB` / `#FFFFFF` (3-layer directional shadow) | `#262B36` / `#2E3544` |
| Sunken clay well | `#E5E8EE` (inset shadow) | `#1F242E` |
| Clay Blue | `#3B86F7` (dark `#2568CF`, soft `#DCE9FE`) | `#4A90F8` (dark `#2862BA`) |
| Accent colors | Green `#22B573` · Yellow `#F5B82E` · Red `#EE5864` | Green `#2CC27E` · Yellow `#EAB338` · Red `#E85D68` |
| Ink | `#191F28` (secondary `#4E5968`, muted `#8B95A1`) | `#F2F4F8` (secondary `#B4BDCB`) |

## Clay Character & Icon Library (`assets/art/`)

38 razor-sharp Clay Kit vector SVGs are bundled in `assets/art/`:
- **14 neighbor characters**: `neighbor-1.svg` through `neighbor-14.svg` (6 portraits + 8 work poses)
- **24 clay icons**: `home`, `people`, `chat`, `list`, `calendar`, `heart`, `gift`, `approve`, `idea`, `location`, `chart`, `document`, etc.

## Typography (Pretendard Variable)

Bundled at `assets/fonts/PretendardVariable.woff2` (weights 100–900):
- **Thumbnail headline**: 900 weight, 149 px by day, 143 px at night, up to 2 lines
- **Scene kinetic headline**: 900 weight, 70–80 px, masked slide-up reveal
- **Top chrome**: chapter pill + `tabular-nums` progress bar
- **Captions** use one of eight scene styles. See PIP_GUIDE.md for dialogue, interview, Shorts and five more options, plus the six classic Clay styles.

## YouTube Thumbnail & Product Walkthroughs

Use `npm run build:white` for the white cover with navy and blue type and `assets/neighborhood-white.webp`.

The light cover shows a clay village and heart pin on cream. The dark cover shows a slate-blue evening village with a heart of small bulbs. Use muted colors instead of primaries or neon. Keep both covers free of characters and statistics.

Vary body layouts per beat: asymmetric split bento, live chat feed, interactive cursor checklist, ecosystem hub, tilted 3D dashboard, and a Night Clay finale. For software tutorials and self-filmed PiP clips, see `PRODUCT_SCREENS.md` and `PIP_GUIDE.md` (`assets/footage/`).
