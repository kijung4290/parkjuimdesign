import { readFileSync, writeFileSync } from 'node:fs';
import { BASE_CSS, artImg, studioBg } from './clay-motion.mjs';

const seconds = 2;
const sequence = ['people', 'listen', 'gather', 'connect', 'act', 'together'];

const thumbCss = `${BASE_CSS}
.th-left{position:absolute;left:120px;top:164px;width:820px}
.th-kicker{display:inline-flex;align-items:center;gap:14px;padding:10px 26px 10px 12px;border-radius:999px;background:var(--surface-strong);box-shadow:6px 10px 22px var(--shadow-drop),inset 3px 3px 6px var(--inner-light),inset -3px -4px 8px var(--inner-shade);font-size:23px;font-weight:800;color:var(--clay-blue-text)}
.th-kicker-tag{padding:7px 18px;border-radius:999px;background:var(--clay-blue);color:#FFFFFF;font-size:22px;font-weight:900;box-shadow:inset 2px 2px 4px rgba(255,255,255,0.35),inset -2px -3px 5px var(--clay-blue-dark)}
.th-title{margin-top:34px;font-weight:900;letter-spacing:-0.045em;line-height:1.08}
.th-title span{display:block;font-size:128px}
.th-sub{margin-top:32px;font-size:35px;font-weight:700;color:var(--ink-secondary);letter-spacing:-0.015em;line-height:1.4}
.th-cta{margin-top:46px;display:inline-flex;align-items:center;gap:14px;padding:18px 34px;border-radius:999px;font-size:28px;font-weight:800}
.th-cta-check{width:34px;height:34px;border-radius:50%;background:var(--clay-green);color:#fff;display:grid;place-items:center;font-size:20px;font-weight:900}
.th-stage{position:absolute;left:968px;top:174px;width:834px;height:668px;perspective:1400px}
.th-window{width:100%;height:560px;overflow:hidden;transform:rotateY(-6deg) rotateX(2deg)}
.th-win-body{padding:26px 28px;display:flex;flex-direction:column;gap:20px}
.th-win-hero{padding:24px 28px;border-radius:24px;background:linear-gradient(135deg,#DCE9FE,#EEF5FF);display:flex;align-items:center;justify-content:space-between}
.th-win-hero strong{display:block;font-size:28px;font-weight:900;color:var(--ink-primary);letter-spacing:-0.025em}
.th-win-hero span{display:block;font-size:18px;font-weight:700;color:var(--clay-blue-text);margin-top:4px}
.th-win-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.th-tile{padding:20px 14px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px}
.th-tile-ico{width:68px;height:68px}
.th-tile b{font-size:20px;font-weight:850}
.th-tile span{font-size:15px;font-weight:700;color:var(--ink-secondary)}
.th-park{position:absolute;left:-126px;bottom:-30px;width:308px;height:324px;z-index:5}
.th-win-bar{padding:16px 28px 16px 148px;border-radius:18px;display:flex;align-items:center;justify-content:space-between;font-size:18px;font-weight:800;color:var(--ink-secondary)}
.th-win-bar b{color:var(--clay-blue-text);margin-left:6px}
.th-badge-top{position:absolute;right:-16px;top:-24px;z-index:6;font-size:21px;padding:12px 24px}
`;

writeFileSync(
  'compositions/thumbnail.html',
  `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Community Organizing Thumbnail</title>
</head>
<body>
<template>
<style>${thumbCss}</style>
<div id="root" data-composition-id="thumbnail" data-width="1920" data-height="1080" data-duration="${seconds}" data-fps="30" data-no-timeline>
${studioBg('thumb')}
<div id="thumbnail-art" class="clip scene-layer" data-start="0" data-duration="${seconds}" data-track-index="0" data-track-kind="graphics" data-hold>
  <div class="th-stage">
    <div class="clay-pill clay-pill-green th-badge-top" data-layout-ignore>● Residents lead!</div>
    <div class="clay-card-strong th-window" data-layout-ignore>
      <div class="browser-top">
        <div class="browser-dots"><i style="background:#EE5864"></i><i style="background:#F5B82E"></i><i style="background:#22B573"></i></div>
        <div class="browser-url">community.parkjuim.kr</div>
      </div>
      <div class="th-win-body">
        <div class="th-win-hero">
          <div><span>PARK JUIM · CLAY MOTION</span><strong>Neighborhood Care Map</strong></div>
          <div style="width:94px;height:98px">${artImg('park-2', 'Park Juim')}</div>
        </div>
        <div class="th-win-grid">
          <div class="clay-card th-tile"><div class="clay-icon-badge th-tile-ico">${artImg('chat', 'Listen', '')}</div><b>Listen</b><span>Local voices</span></div>
          <div class="clay-card th-tile"><div class="clay-icon-badge th-tile-ico">${artImg('people', 'Connect', '')}</div><b>Connect</b><span>People &amp; hubs</span></div>
          <div class="clay-card th-tile"><div class="clay-icon-badge th-tile-ico">${artImg('heart', 'Care', '')}</div><b>Act</b><span>Shared care</span></div>
        </div>
        <div class="clay-sunken th-win-bar num">
          <span>Neighbors<b>128+</b></span>
          <span>Local Shops<b>8</b></span>
          <span>Goal<b style="color:var(--clay-green-dark)">92%</b></span>
        </div>
      </div>
    </div>
    <div class="th-park">${artImg('park-12', 'Park Juim thumbs up')}</div>
  </div>
</div>
<div id="thumbnail-copy" class="clip scene-layer" data-start="0" data-duration="${seconds}" data-track-index="1" data-track-kind="graphics" data-hold>
  <div class="th-left">
    <div class="th-kicker" data-layout-ignore><span class="th-kicker-tag">Park Juim Design</span><span>Shaped by residents</span></div>
    <h1 id="thumbnail-title" class="th-title"><span>Community</span><span class="hl-blue">Organizing</span></h1>
    <p class="th-sub">Meet neighbors and build lasting relationships</p>
    <div class="clay-pill-dark th-cta"><span class="th-cta-check">✓</span><span>Clay Motion Graphics</span></div>
  </div>
</div>
</div>
</template>
</body>
</html>`
);

let html = readFileSync('index.html', 'utf8');
html = html.replace(/<div id="scene-thumbnail"[^>]*><\/div>\s*/g, '');
html = html.replace(
  /(id="root" data-composition-id="main" data-start="0" data-duration=")[^"]+(" data-width)/,
  (_, a, b) => a + (seconds + 30) + b
);
for (const [i, id] of sequence.entries()) {
  const rx = new RegExp('(<div id="scene-' + id + '"[^>]*data-start=")[^"]+("[^>]*>)');
  html = html.replace(rx, (_, a, b) => a + (seconds + i * 5) + b);
}
const host = `<div id="scene-thumbnail" class="clip" data-composition-id="thumbnail" data-composition-src="compositions/thumbnail.html" data-start="0" data-duration="${seconds}" data-track-index="0" data-track-kind="graphics" data-width="1920" data-height="1080" data-no-timeline></div>`;
html = html.replace('<div id="scene-people"', host + '\n<div id="scene-people"');
writeFileSync('index.html', html);

writeFileSync(
  'index.motion.json',
  JSON.stringify(
    {
      duration: seconds + 30,
      assertions: [
        { kind: 'appearsBy', selector: '#thumbnail-title', bySec: 0.05 },
        ...sequence.map((id, i) => ({ kind: 'appearsBy', selector: '#' + id + '-title', bySec: seconds + i * 5 + 0.15 })),
      ],
    },
    null,
    2
  )
);

const text = (t) => t.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
writeFileSync(
  'SCRIPT.md',
  `0–${seconds} s\nThumbnail — Community Organizing\nMeet neighbors and build lasting relationships\n\n` +
    sequence
      .map((id, i) => {
        const scene = readFileSync('compositions/' + id + '.html', 'utf8');
        const h1 = text(scene.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]);
        const sub = text(scene.match(/<p[^>]*id="[^"]*-sub"[^>]*>([\s\S]*?)<\/p>/)[1]);
        return `${seconds + i * 5}–${seconds + i * 5 + 5} s\n${h1}\n${sub}`;
      })
      .join('\n\n')
);

console.log('Added matching Clay thumbnail at 0–2 seconds; full video is 32 seconds (EN).');
