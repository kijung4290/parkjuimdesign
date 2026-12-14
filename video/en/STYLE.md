# Visual style

Use a white canvas with black ink lines, white interiors, and occasional solid black details. Build a scene around a recognizable person, object, or interaction. The [thumbnail](references/thumbnail.png) and [body frame](references/scene.png) show the target composition.

## Illustration

Edit the vector drawings in `round-art.mjs`, then run `npm run build` for the cover and scenes. The guide and neighbors share `person()`. Use a face width of 120, an eye spacing of 46 and a base stroke of 4.5 units. Keep white interiors, rounded joins and round line caps. The PNGs are separate still exports.
- Use the atlas for stills and the vector module for the additional storefront. It contains adults in conversation, a checklist, a community building, hands holding a heart, and a plant. The crop coordinates are in [the atlas map](assets/atlas-map.json).
- Keep line weight, proportions, and the balance of black and white consistent across a video. Leave breathing room around faces, hands, and objects.

## Typography

| Role | Size at 1920 × 1080 |
| --- | --- |
| Scene title | Pretendard 60 px, regular with bold keywords |
| Scene explanation | Pretendard 40 px |
| Handwritten note | Nanum Pen Script about 56 px |
| Thumbnail title | Pretendard Bold 146–152 px, up to two lines |
| Thumbnail annotation | Nanum Pen Script 54–68 px |

Keep headlines short, use sentence case in the body, and hold the text still while it is read. Use handwritten arrows and underlines where they point to an action or relationship. The [asset credits](ASSETS.md) include the bundled font licenses.

## Product walkthroughs

Place a capture or clearly labeled instructional recreation at a readable scale. Preserve the product's controls, labels, and native colors. Keep the surrounding canvas and guide character in black and white. [Product-screen guide](PRODUCT_SCREENS.md)

## Thumbnail

Use the same character, paper-white background, and typography as the body. Place the large title on one side and the supporting illustration on the other. Export a matching PNG and show it once at the start, normally for two seconds within the total runtime.
