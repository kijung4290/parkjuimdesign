import { readFileSync, writeFileSync } from 'node:fs';
import { FONT_FACE, audioMixMarkup } from './clay-motion.mjs';

const seconds = 2;
const sequence = ['people', 'listen', 'gather', 'connect', 'act', 'together'];
const night = readFileSync('index.html','utf8').includes('data-clay-theme="night"');
const white = (process.argv.find(a=>a.startsWith('--theme='))?.split('=')[1] || process.env.CLAY_THEME) === 'white';
const label = '복지관 지역조직화';
const [first,second] = white ? ['이웃이 모이면','뭐가 바뀔까?'] : night ? ['이웃은 어떻게','연결될까?'] : ['우리 동네를','바꾸는 힘'];

// 흰 배경에는 별도 모형을 쓰고, 지도와 야경은 한 자산에서 선택한다.
const thumbCss = `${FONT_FACE}
#root{position:relative;width:1920px;height:1080px;overflow:hidden;background:${night?'#080f32':'#ffda56'};font-family:Pretendard,sans-serif}
#thumbnail-art,#thumbnail-copy{position:absolute;inset:0}
#thumbnail-art{left:auto;right:-2px;width:1076px;overflow:hidden;mask-image:linear-gradient(to right,transparent,#000 12%)}
#thumbnail-art img{position:absolute;width:2160px;height:1080px;left:${night?'-1082px':'-2px'};top:0}
#thumbnail-copy{padding:0 0 0 100px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;background:${night?'linear-gradient(90deg,#060c2d 0%,#09123a 37%,transparent 52%)':'linear-gradient(100deg,#ffec91 0%,#ffdb5c 36%,transparent 52%)'}}
.topic{display:flex;gap:22px;align-items:center;font-weight:830;font-size:62px;color:${night?'#c6dcff':'#17284b'};letter-spacing:-.035em}
.topic::before{content:'';display:block;width:62px;height:12px;border-radius:6px;background:${night?'#ffbf37':'#eb432a'}}
#thumbnail-title{margin:44px 0 34px -8px;font-size:${night?151:177}px;font-weight:900;letter-spacing:-.064em;line-height:1.07;white-space:nowrap;color:${night?'#fff':'#0b1b43'}}
#thumbnail-title span{display:block}
#thumbnail-title strong{font-weight:900;display:inline-block;margin-top:22px;${night?'color:#ffda51;text-shadow:0 6px 30px #ffab2438':'background:#102455;color:#fff;padding:5px 32px 24px 23px;border-radius:22px;transform:rotate(-2.5deg);box-shadow:0 12px 0 #081636'}}
${white?`
#root{background:#fff}
#thumbnail-copy{background:none}
#thumbnail-art{width:1040px;right:0;mask-image:none}
#thumbnail-art img{width:1040px;height:1040px;left:0;top:20px}
.topic{color:#2855ad}
.topic::before{background:#ff493e}
#thumbnail-title{font-size:150px;color:#101c39}
#thumbnail-title strong{color:#135be3;background:none;padding:0;transform:none;box-shadow:none;margin-top:8px}
`:''}
`;
writeFileSync('compositions/thumbnail.html',`<!doctype html>
<html lang="ko"><head><meta charset="UTF-8"><title>${label}</title></head>
<body><template><style>${thumbCss}</style>
<div id="root" data-composition-id="thumbnail" data-width="1920" data-height="1080" data-duration="${seconds}" data-fps="30" data-no-timeline>
 <div id="thumbnail-art" class="clip" data-start="0" data-duration="${seconds}" data-track-index="0" data-track-kind="graphics" data-hold>
  <img src="assets/neighborhood${white?'-white':''}.webp" alt="" data-layout-ignore>
 </div>
 <div id="thumbnail-copy" class="clip" data-start="0" data-duration="${seconds}" data-track-index="1" data-track-kind="graphics" data-hold>
  <div class="topic">${label}</div>
  <h1 id="thumbnail-title"><span>${first}</span><strong>${second}</strong></h1>
 </div>
</div></template></body></html>`);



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
// #3 미키 마우징(피치 변주 SFX) + #4 BGM 더킹(data-automation) + 마스터 truepeak 리미터 연결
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
  `0–${seconds}초\n${label}\n${first} ${second}\n\n` +
    sequence
      .map((id, i) => {
        const scene = readFileSync('compositions/' + id + '.html', 'utf8');
        const h1 = text(scene.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]);
        const sub = text(scene.match(/<p[^>]*id="[^"]*-sub"[^>]*>([\s\S]*?)<\/p>/)[1]);
        return `${seconds + i * 5}–${seconds + i * 5 + 5}초\n${h1}\n${sub}`;
      })
      .join('\n\n')
);

console.log('표지 생성 완료', white ? 'white' : night ? 'night' : 'day');
