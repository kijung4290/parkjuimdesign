import { readFileSync, writeFileSync } from 'node:fs';
import { baseCss, artImg, audioMixMarkup } from './clay-motion.mjs';

const seconds = 2;
const sequence = ['people', 'listen', 'gather', 'connect', 'act', 'together'];

const thumbCss = `${baseCss('night', 'en')}
#root{
  background:
    radial-gradient(circle at 18% 16%, rgba(59,134,247,0.36) 0%, transparent 48%),
    radial-gradient(circle at 78% 58%, rgba(245,184,46,0.28) 0%, transparent 46%),
    radial-gradient(circle at 86% 18%, rgba(34,181,115,0.18) 0%, transparent 40%),
    #141A26;
}
.yt-grid{
  position:absolute;inset:0;pointer-events:none;
  background-image:radial-gradient(circle, rgba(255,255,255,0.065) 1.8px, transparent 1.8px);
  background-size:36px 36px;
}
.yt-left{position:absolute;left:96px;top:116px;width:960px;z-index:4}
.yt-kicker{
  display:inline-flex;align-items:center;gap:16px;
  padding:10px 28px 10px 12px;border-radius:999px;
  background:rgba(38,47,66,0.92);color:#F2F6FF;
  font-size:28px;font-weight:800;letter-spacing:-0.015em;
  box-shadow:10px 16px 34px rgba(0,0,0,0.42),inset 2px 3px 6px rgba(255,255,255,0.16),inset -3px -4px 8px rgba(0,0,0,0.45);
}
.yt-kicker-tag{
  padding:8px 22px;border-radius:999px;
  background:var(--clay-blue);color:#FFFFFF;font-size:26px;font-weight:900;
  box-shadow:inset 2px 3px 5px rgba(255,255,255,0.38),inset -2px -3px 6px var(--clay-blue-dark);
}
.yt-title{margin-top:36px;font-weight:900;letter-spacing:-0.045em;line-height:1.05}
.yt-line1{
  display:block;font-size:146px;color:#FFFFFF;
  text-shadow:0 14px 36px rgba(5,10,22,0.55);
}
.yt-slab{
  display:inline-block;margin-top:20px;padding:12px 38px 20px;
  border-radius:34px 38px 32px 36px;
  background:linear-gradient(180deg,#FFD054 0%,#F5B82E 100%);
  color:#141A26;font-size:138px;line-height:1.08;
  transform:rotate(-1.8deg);transform-origin:left center;
  box-shadow:
    16px 24px 48px rgba(0,0,0,0.48),
    inset 4px 6px 10px rgba(255,255,255,0.68),
    inset -5px -8px 14px rgba(176,112,0,0.42);
}
.yt-sub{
  margin-top:46px;font-size:40px;font-weight:800;color:#DCE6F5;
  letter-spacing:-0.015em;line-height:1.35;
}
.yt-cta-row{margin-top:34px;display:flex;align-items:center;gap:18px}
.yt-pill{
  display:inline-flex;align-items:center;gap:12px;
  padding:15px 28px;border-radius:999px;font-size:28px;font-weight:900;
}
.yt-pill-green{
  background:var(--clay-green);color:#FFFFFF;
  box-shadow:8px 14px 28px rgba(34,181,115,0.34),inset 3px 4px 7px rgba(255,255,255,0.36),inset -3px -5px 8px #147E4E;
}
.yt-pill-glass{
  background:rgba(46,56,76,0.9);color:#E8F0FF;
  box-shadow:8px 14px 28px rgba(0,0,0,0.4),inset 2px 3px 6px rgba(255,255,255,0.16);
}
.yt-right{position:absolute;left:1020px;top:70px;width:840px;height:940px;z-index:3}
.yt-halo{
  position:absolute;left:120px;top:170px;width:620px;height:620px;border-radius:50%;
  background:radial-gradient(circle, rgba(255,208,84,0.38) 0%, rgba(59,134,247,0.22) 48%, transparent 72%);
}
.yt-stat-card{
  position:absolute;right:54px;top:64px;width:430px;padding:28px 30px;
  background:#F8F9FB;color:#191F28;
  border-radius:34px 38px 32px 36px;
  transform:rotate(5deg);
  box-shadow:
    20px 28px 54px rgba(0,0,0,0.48),
    inset 4px 6px 12px rgba(255,255,255,0.92),
    inset -6px -8px 16px rgba(140,152,172,0.34);
}
.yt-stat-row{display:flex;align-items:center;justify-content:space-between;gap:14px}
.yt-stat-item{flex:1;padding:18px 14px;border-radius:22px;background:#E5E8EE;text-align:center;box-shadow:inset 3px 4px 8px rgba(140,152,172,0.3),inset -3px -3px 6px rgba(255,255,255,0.85)}
.yt-stat-item b{display:block;font-size:46px;font-weight:900;line-height:1.1}
.yt-stat-item span{display:block;font-size:20px;font-weight:800;color:#4E5968;margin-top:6px}
.yt-float-heart{
  position:absolute;left:56px;top:116px;width:128px;height:128px;
  transform:rotate(-12deg);
  filter:drop-shadow(0 18px 28px rgba(0,0,0,0.42));
}
.yt-float-chat{
  position:absolute;right:34px;top:372px;width:120px;height:120px;
  transform:rotate(10deg);
  filter:drop-shadow(0 18px 28px rgba(0,0,0,0.42));
}
.yt-park{
  position:absolute;left:88px;bottom:64px;width:548px;height:576px;z-index:5;
  filter:drop-shadow(0 28px 46px rgba(0,0,0,0.58));
}
`;

writeFileSync(
  'compositions/thumbnail.html',
  `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Community Organizing YouTube Thumbnail</title>
</head>
<body>
<template>
<style>${thumbCss}</style>
<div id="root" data-composition-id="thumbnail" data-width="1920" data-height="1080" data-duration="${seconds}" data-fps="30" data-no-timeline>
<div class="yt-grid" aria-hidden="true"></div>
<div id="thumbnail-art" class="clip scene-layer" data-start="0" data-duration="${seconds}" data-track-index="0" data-track-kind="graphics" data-hold>
  <div class="yt-right" data-layout-ignore>
    <div class="yt-halo" aria-hidden="true"></div>
    <div class="yt-stat-card">
      <div class="yt-stat-row">
        <div class="yt-stat-item"><b class="num" style="color:#2266CC">128+</b><span>Neighbors</span></div>
        <div class="yt-stat-item"><b class="num" style="color:#168A55">92%</b><span>Goal Met</span></div>
      </div>
    </div>
    <div class="yt-float-heart">${artImg('heart', 'Care Heart', '')}</div>
    <div class="yt-float-chat">${artImg('chat', 'Chat', '')}</div>
    <div class="yt-park">${artImg('park-12', 'Park Juim thumbs up')}</div>
  </div>
</div>
<div id="thumbnail-copy" class="clip scene-layer" data-start="0" data-duration="${seconds}" data-track-index="1" data-track-kind="graphics" data-hold>
  <div class="yt-left">
    <div class="yt-kicker" data-layout-ignore><span class="yt-kicker-tag">Park Juim Design</span><span>32s Visual Guide</span></div>
    <h1 id="thumbnail-title" class="yt-title">
      <span class="yt-line1">Community</span>
      <span class="yt-slab">Organizing</span>
    </h1>
    <p class="yt-sub">Meet neighbors and build lasting care</p>
    <div class="yt-cta-row" data-layout-ignore>
      <span class="yt-pill yt-pill-green">✓ Clay Motion</span>
      <span class="yt-pill yt-pill-glass num">1080p · PiP Ready</span>
    </div>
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
const masterChain = JSON.stringify({
  version: 1,
  nodes: [{ type: 'truepeak', id: 'm1', label: 'Delivery Ceiling', params: { ceiling: -1.5, release: 80 } }],
}).replace(/"/g, '&quot;');
html = html.replace('data-fps="30">', `data-fps="30" data-fx-chain="${masterChain}">`);
const audioMarkup = audioMixMarkup({
  duration: seconds + 30,
  duckPoints: [
    { t: 0, v: 0.36 }, { t: 1.9, v: 0.36 },
    { t: 2.35, v: 0.18 }, { t: 6.4, v: 0.18 }, { t: 6.85, v: 0.34 },
    { t: 7.3, v: 0.16 }, { t: 11.4, v: 0.16 }, { t: 11.85, v: 0.34 },
    { t: 12.4, v: 0.15 }, { t: 16.4, v: 0.15 }, { t: 16.85, v: 0.34 },
    { t: 17.35, v: 0.18 }, { t: 21.4, v: 0.18 }, { t: 21.85, v: 0.34 },
    { t: 22.35, v: 0.16 }, { t: 26.4, v: 0.16 }, { t: 26.9, v: 0.38 },
    { t: 30.8, v: 0.32 }, { t: 32, v: 0.02 },
  ],
  sfxCues: [
    { t: 2.02, dur: 0.32, file: 'sfx-whoosh.mp3', vol: 0.44 },
    { t: 2.45, dur: 0.16, file: 'sfx-pop-lo.mp3', vol: 0.45 },
    { t: 2.62, dur: 0.16, file: 'sfx-pop-mid.mp3', vol: 0.45 },
    { t: 3.25, dur: 0.16, file: 'sfx-pop-hi.mp3', vol: 0.48 },
    { t: 7.02, dur: 0.32, file: 'sfx-whoosh.mp3', vol: 0.42 },
    { t: 7.52, dur: 0.16, file: 'sfx-pop-lo.mp3', vol: 0.44 },
    { t: 8.04, dur: 0.16, file: 'sfx-pop-mid.mp3', vol: 0.44 },
    { t: 8.70, dur: 0.06, file: 'sfx-type.mp3', vol: 0.36 },
    { t: 9.05, dur: 0.06, file: 'sfx-type.mp3', vol: 0.36 },
    { t: 9.40, dur: 0.06, file: 'sfx-type.mp3', vol: 0.36 },
    { t: 9.72, dur: 0.65, file: 'sfx-chime.mp3', vol: 0.48 },
    { t: 12.02, dur: 0.32, file: 'sfx-whoosh.mp3', vol: 0.42 },
    { t: 13.12, dur: 0.09, file: 'sfx-click.mp3', vol: 0.56, track: 2 },
    { t: 13.20, dur: 0.16, file: 'sfx-pop-lo.mp3', vol: 0.42, track: 3 },
    { t: 14.02, dur: 0.09, file: 'sfx-click.mp3', vol: 0.56, track: 2 },
    { t: 14.10, dur: 0.16, file: 'sfx-pop-mid.mp3', vol: 0.44, track: 3 },
    { t: 14.92, dur: 0.09, file: 'sfx-click.mp3', vol: 0.56, track: 2 },
    { t: 15.00, dur: 0.16, file: 'sfx-pop-hi.mp3', vol: 0.48, track: 3 },
    { t: 17.02, dur: 0.32, file: 'sfx-whoosh.mp3', vol: 0.44, track: 2 },
    { t: 17.72, dur: 0.16, file: 'sfx-pop-lo.mp3', vol: 0.44, track: 2 },
    { t: 17.88, dur: 0.16, file: 'sfx-pop-mid.mp3', vol: 0.44, track: 3 },
    { t: 18.04, dur: 0.16, file: 'sfx-pop-hi.mp3', vol: 0.46, track: 2 },
    { t: 22.02, dur: 0.32, file: 'sfx-whoosh.mp3', vol: 0.44, track: 2 },
    { t: 24.12, dur: 0.24, file: 'sfx-punch.mp3', vol: 0.62, track: 2 },
    { t: 24.22, dur: 0.65, file: 'sfx-chime.mp3', vol: 0.50, track: 3 },
    { t: 27.02, dur: 0.32, file: 'sfx-whoosh.mp3', vol: 0.44 },
    { t: 27.92, dur: 0.65, file: 'sfx-chime.mp3', vol: 0.54 },
  ],
});
html = html.replace('</div><script>', '\n' + audioMarkup + '\n</div><script>');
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
  `0–${seconds} s\nThumbnail — Community Organizing\nMeet neighbors and build lasting care\n\n` +
    sequence
      .map((id, i) => {
        const scene = readFileSync('compositions/' + id + '.html', 'utf8');
        const h1 = text(scene.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]);
        const sub = text(scene.match(/<p[^>]*id="[^"]*-sub"[^>]*>([\s\S]*?)<\/p>/)[1]);
        return `${seconds + i * 5}–${seconds + i * 5 + 5} s\n${h1}\n${sub}`;
      })
      .join('\n\n')
);

console.log('Added high-CTR YouTube Clay thumbnail at 0–2 seconds; full video is 32 seconds (EN).');
