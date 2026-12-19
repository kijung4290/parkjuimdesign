# Park Juim Clay Motion Graphics — Visual Style

## Reference frames

`references/thumbnail.png`, `references/scene.png`, and `references/storyboard.png` define the target look. `references/example-video.mp4` is the rendered 32-second output.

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
- **14 Park Juim characters**: `park-1.svg` through `park-14.svg` (6 expressions + 8 work poses)
- **24 clay icons**: `home`, `people`, `chat`, `list`, `calendar`, `heart`, `gift`, `approve`, `idea`, `location`, `chart`, `document`, etc.

## Typography (Pretendard Variable)

Bundled at `assets/fonts/PretendardVariable.woff2` (weights 100–900):
- **Thumbnail headline**: 900 weight, 128 px, up to 2 lines (accent line in `#3B86F7`)
- **Scene kinetic headline**: 900 weight, 70–80 px, masked slide-up reveal
- **Top chrome**: chapter pill + `tabular-nums` progress bar
- **Bottom caption pill**: 700 weight, 30 px on dark clay pill `#191F28` (inverts to `#F8F9FB` on night scenes)

## Layout & Product Walkthroughs

Vary layouts per beat: asymmetric split bento, live chat feed, interactive cursor checklist, ecosystem hub, tilted 3D dashboard, and a high-contrast Night Clay finale. For software tutorials, frame authentic UI captures inside `.clay-card-strong` + `.browser-top`. See `PRODUCT_SCREENS.md`.
