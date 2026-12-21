// 미니멀 타이포그래피·스크린캐스트 영상을 script.json 한 파일에서 생성한다.
// node build.mjs            → script.json으로 index.html·compositions·SCRIPT.md 재생성
// node build.mjs --lang=en  → script.json이 없을 때 script.en.json을 복사해 시작
import { existsSync, readFileSync, writeFileSync, copyFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const arg = name => process.argv.find(a => a.startsWith('--' + name + '='))?.split('=')[1];
const lang = arg('lang');
if (lang && !['ko', 'en'].includes(lang)) throw Error('--lang은 ko 또는 en으로 지정하세요.');
if (!existsSync('script.json')) copyFileSync('script.' + (lang || 'ko') + '.json', 'script.json');
const script = JSON.parse(readFileSync('script.json', 'utf8').replace(/^﻿/, ''));
if (lang && script.lang !== lang) throw Error('script.json은 ' + script.lang + ' 대본입니다. 언어를 바꾸려면 script.json을 지우고 다시 실행하세요.');

const W = 1920, H = 1080, FPS = 30;
const style = { weight: 200, size: 128, ...script.style };
const pad = script.voicePad ?? 0.4;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const r2 = n => Math.round(n * 100) / 100;
const font = `@font-face{font-family:'Pretendard';src:url('assets/fonts/PretendardVariable.woff2') format('woff2');font-weight:100 900;font-display:block}`;

function probe(file) {
  try {
    return Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }).trim());
  } catch {
    throw Error(file + ' 길이를 읽지 못했습니다. FFprobe(FFmpeg)를 설치했는지 확인하세요.');
  }
}
const voiceOf = id => ['mp3', 'wav', 'm4a'].map(ext => 'assets/voice/' + id + '.' + ext).find(existsSync);
const screencastFile = ['mp4', 'webm', 'mov'].map(ext => 'assets/screencast.' + ext).find(existsSync);

// 장면 길이: 음성이 있으면 음성 + 앞뒤 여백, 실제 녹화가 있으면 녹화 길이, 둘 다 없으면 대본의 duration.
let at = 0;
const scenes = script.scenes.map(s => {
  if (!/^[a-z][a-z0-9-]*$/.test(s.id)) throw Error('장면 id는 영문 소문자로 시작하세요: ' + s.id);
  if (!['title', 'screencast'].includes(s.type)) throw Error(s.id + ' 장면의 type은 title 또는 screencast입니다.');
  const voice = voiceOf(s.id);
  const voiceDur = voice ? probe(voice) : 0;
  const recDur = s.type === 'screencast' && screencastFile ? probe(screencastFile) : 0;
  const duration = r2(voice || recDur ? Math.max(voice ? pad + voiceDur + pad * 2 : 0, recDur, s.minDuration || 0) : s.duration);
  const scene = { ...s, start: r2(at), duration, voice, voiceDur: r2(voiceDur) };
  at += duration;
  return scene;
});
const total = r2(at);

function titleScene(s) {
  return `<!doctype html>
<html lang="${script.lang}"><head><meta charset="UTF-8"><title>${esc(s.word)}</title></head>
<body><template><style>${font}
#root{position:absolute;inset:0;overflow:hidden;background:#FFFFFF;font-family:Pretendard,sans-serif}
#${s.id}-word{position:absolute;inset:0;margin:0;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:${style.weight};font-size:${style.size}px;line-height:1.15;letter-spacing:.02em;color:#000000;white-space:pre-line}
</style>
<div id="root" data-composition-id="${s.id}" data-width="${W}" data-height="${H}" data-duration="${s.duration}" data-fps="${FPS}" data-no-timeline>
 <h1 id="${s.id}-word" class="clip" data-start="0" data-duration="${s.duration}" data-track-index="0" data-track-kind="graphics" data-hold>${esc(s.word)}</h1>
</div></template></body></html>
`;
}

// 실제 녹화가 있으면 원본을 그대로 깔고, 없으면 흑백 브라우저 시연을 그린다. 줌·자막·화살표는 넣지 않는다.
function recordingScene(s) {
  return `<!doctype html>
<html lang="${script.lang}"><head><meta charset="UTF-8"><title>screencast</title></head>
<body><template><style>
#root{position:absolute;inset:0;overflow:hidden;background:#FFFFFF}
#${s.id}-video{position:absolute;left:0;top:0;width:${W}px;height:${H}px;object-fit:contain;background:#FFFFFF}
</style>
<div id="root" data-composition-id="${s.id}" data-width="${W}" data-height="${H}" data-duration="${s.duration}" data-fps="${FPS}" data-no-timeline>
 <video id="${s.id}-video" class="clip" src="${screencastFile}" muted playsinline data-start="0" data-duration="${s.duration}" data-track-index="0" data-track-kind="graphics"></video>
</div></template></body></html>
`;
}

function demoScene(s) {
  const d = script.demo, id = s.id, k = s.duration / 45;
  const T = t => r2(t * k);
  const navLeft = [1340, 1500, 1680];
  const header = view => `<div class="hd"><b>${esc(d.brand)}</b>${d.nav.map((n, i) => `<span id="${id}-${view}-nav-${i}" class="nav" style="left:${navLeft[i]}px">${esc(n)}</span>`).join('')}</div>`;
  const cards = d.projects.map((p, i) => `<div id="${id}-card-${i}" class="card" style="left:${160 + i * 560}px"><div class="thumb"><i style="width:62%"></i><i style="width:84%"></i><i style="width:46%"></i></div><p class="nm">${esc(p.name)}</p><p class="nt">${esc(p.note)}</p></div>`).join('');
  return `<!doctype html>
<html lang="${script.lang}"><head><meta charset="UTF-8"><title>screencast</title></head>
<body><template><style>${font}
#root{position:absolute;inset:0;overflow:hidden;background:#FFFFFF;font-family:Pretendard,sans-serif;color:#000}
#${id}-bar{position:absolute;left:0;top:0;width:${W}px;height:88px;background:#F3F3F3;border-bottom:1px solid #E2E2E2}
#${id}-bar .dot{position:absolute;top:37px;width:14px;height:14px;border-radius:50%;background:#CFCFCF}
#${id}-bar .url{position:absolute;left:160px;top:20px;width:960px;height:48px;border-radius:24px;background:#FFFFFF;border:1px solid #E2E2E2}
#${id}-bar .url span{position:absolute;left:28px;top:11px;font-size:22px;font-weight:400;color:#666}
#${id}-viewport{position:absolute;left:0;top:89px;width:${W}px;height:${H - 89}px;overflow:hidden;background:#FFFFFF}
.view{position:absolute;left:0;top:0;width:${W}px;height:1500px}
.hd b{position:absolute;left:160px;top:52px;font-size:30px;font-weight:600}
.nav{position:absolute;top:52px;font-size:28px;font-weight:400;color:#444}
.h1{position:absolute;left:160px;margin:0;font-weight:200;color:#000}
.lead{position:absolute;left:160px;margin:0;font-size:30px;font-weight:300;color:#555}
.card{position:absolute;top:640px;width:480px;height:440px;border:1px solid #E6E6E6;border-radius:6px;background:#FFFFFF}
.thumb{position:absolute;left:0;top:0;width:478px;height:300px;background:#F4F4F4;border-radius:6px 6px 0 0}
.thumb i{display:block;height:14px;margin:0 0 22px 40px;background:#DDDDDD;border-radius:7px}
.thumb i:first-child{margin-top:96px}
.nm{position:absolute;left:28px;top:326px;margin:0;font-size:30px;font-weight:400}
.nt{position:absolute;left:28px;top:374px;margin:0;font-size:28px;font-weight:300;color:#767676}
#${id}-detail{opacity:0}
.back{position:absolute;left:160px;top:166px;font-size:28px;font-weight:400;color:#555}
.hero{position:absolute;left:160px;top:370px;width:1600px;height:400px;background:#F4F4F4;border-radius:6px}
.line{position:absolute;left:160px;margin:0;font-size:30px;font-weight:300;color:#333}
#${id}-url-detail{opacity:0}
#${id}-cursor{position:absolute;left:0;top:0;width:34px;height:48px}
</style>
<div id="root" data-composition-id="${id}" data-width="${W}" data-height="${H}" data-duration="${s.duration}" data-fps="${FPS}" data-layout-allow-overflow data-layout-allow-overlap>
 <div id="${id}-screen" class="clip" data-start="0" data-duration="${s.duration}" data-track-index="0" data-track-kind="graphics">
  <div id="${id}-bar"><span class="dot" style="left:32px"></span><span class="dot" style="left:58px"></span><span class="dot" style="left:84px"></span>
   <div class="url" data-layout-ignore><span id="${id}-url-list">${esc(d.url)}</span><span id="${id}-url-detail">${esc(d.url)}/project-2</span></div></div>
  <div id="${id}-viewport">
   <div id="${id}-list" class="view">${header('list')}
    <h2 class="h1" style="top:250px;font-size:88px">${esc(d.heading)}</h2>
    <p class="lead" style="top:392px">${esc(d.lead)}</p>${cards}</div>
   <div id="${id}-detail" class="view">${header('detail')}
    <span id="${id}-back" class="back">${esc(d.detail.back)}</span>
    <h2 class="h1" style="top:226px;font-size:72px">${esc(d.detail.title)}</h2>
    <div class="hero"></div>${d.detail.lines.map((l, i) => `<p class="line" style="top:${830 + i * 64}px">${esc(l)}</p>`).join('')}</div>
  </div>
  <svg id="${id}-cursor" viewBox="0 0 34 48" aria-hidden="true"><path d="M2 2 L2 38 L11 29.5 L17.5 44 L23.5 41.4 L17.2 27.2 L29 27.2 Z" fill="#000" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></svg>
 </div>
</div>
<script>
(function(){
 const tl=gsap.timeline({paused:true});
 const q=s=>'#${id}-'+s;
 const move=(x,y,at,dur)=>tl.to(q('cursor'),{x,y,duration:dur,ease:'power2.inOut'},at);
 const click=(el,at)=>tl.fromTo(el,{opacity:1},{opacity:.45,duration:.08,ease:'none',yoyo:true,repeat:1},at);
 const hover=(el,on,at)=>tl.to(el,{borderColor:on?'#000000':'#E6E6E6',duration:.15,ease:'power1.out'},at);
 tl.set(q('cursor'),{x:1180,y:760},0);
 move(1540,155,${T(1.5)},${T(1.8)});
 click(q('list-nav-1'),${T(3.6)});
 tl.to(q('list'),{y:-380,duration:.8,ease:'power2.inOut'},${T(3.9)});
 move(400,520,${T(6)},${T(2)});
 hover(q('card-0'),1,${T(7.8)});
 move(960,520,${T(10)},${T(1.5)});
 hover(q('card-0'),0,${T(10.2)});hover(q('card-1'),1,${T(11.3)});
 move(1520,520,${T(12.5)},${T(1.5)});
 hover(q('card-1'),0,${T(12.7)});hover(q('card-2'),1,${T(13.8)});
 move(980,540,${T(15)},${T(1.5)});
 hover(q('card-2'),0,${T(15.2)});hover(q('card-1'),1,${T(16.3)});
 click(q('card-1'),${T(17.5)});
 tl.set([q('list'),q('url-list')],{opacity:0},${T(17.8)});
 tl.set([q('detail'),q('url-detail')],{opacity:1},${T(17.8)});
 tl.set(q('card-1'),{borderColor:'#E6E6E6'},${T(17.8)});
 move(720,620,${T(19)},${T(2)});
 move(1180,640,${T(22)},${T(3)});
 tl.to(q('detail'),{y:-260,duration:.8,ease:'power2.inOut'},${T(26.5)});
 move(820,700,${T(28)},${T(2.5)});
 tl.to(q('detail'),{y:0,duration:.8,ease:'power2.inOut'},${T(32)});
 move(250,272,${T(33)},${T(2)});
 click(q('back'),${T(35.8)});
 tl.set([q('detail'),q('url-detail')],{opacity:0},${T(36.1)});
 tl.set([q('list'),q('url-list')],{opacity:1},${T(36.1)});
 move(1180,760,${T(38)},${T(4.5)});
 window.__timelines['${id}']=tl;
})();
</script></template></body></html>
`;
}

mkdirSync('compositions', { recursive: true });
// Node 23은 한글 경로에서 rmSync가 죽으므로 unlinkSync를 쓴다.
for (const f of readdirSync('compositions')) if (f.endsWith('.html')) unlinkSync('compositions/' + f);
for (const s of scenes) {
  const html = s.type === 'title' ? titleScene(s) : screencastFile ? recordingScene(s) : demoScene(s);
  writeFileSync('compositions/' + s.id + '.html', html);
}

const still = s => s.type === 'title' || (s.type === 'screencast' && screencastFile);
const hosts = scenes.map(s => `<div id="${s.id}" class="clip" data-composition-id="${s.id}" data-composition-src="compositions/${s.id}.html" data-start="${s.start}" data-duration="${s.duration}" data-track-index="0" data-track-kind="graphics" data-width="${W}" data-height="${H}"${still(s) ? ' data-no-timeline' : ''}></div>`);
const voices = scenes.filter(s => s.voice).map(s => `<audio id="voice-${s.id}" class="clip" src="${s.voice}" data-start="${r2(s.start + pad)}" data-duration="${s.voiceDur}" data-track-index="1"></audio>`);
writeFileSync('index.html', `<!doctype html>
<html lang="${script.lang}"><head><meta charset="UTF-8"><meta name="viewport" content="width=${W}, height=${H}"><title>${esc(script.title)}</title><script src="assets/gsap.min.js"></script><style>*{box-sizing:border-box}html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#FFFFFF}#root{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:#FFFFFF}.clip{position:absolute;inset:0}</style></head><body><div id="root" data-composition-id="main" data-start="0" data-duration="${total}" data-width="${W}" data-height="${H}" data-fps="${FPS}">
${[...hosts, ...voices].join('\n')}
</div><script>window.__timelines=window.__timelines||{};window.__timelines['main']=gsap.timeline({paused:true});</script></body></html>
`);

const mmss = t => String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const ko = script.lang === 'ko';
const visual = s => s.type === 'title'
  ? (ko ? `순백색 배경 + 중앙 Pretendard(${style.weight}) **${s.word}** (고정)` : `White background + centered Pretendard (${style.weight}) **${s.word}** (static)`)
  : screencastFile ? (ko ? `화면 녹화 \`${screencastFile}\` (마우스 이동만)` : `Screen recording \`${screencastFile}\` (cursor only)`)
  : (ko ? '흑백 브라우저 시연 (마우스 이동·클릭만)' : 'Monochrome browser demo (cursor moves and clicks only)');
writeFileSync('SCRIPT.md', `# ${esc(script.title)}

${ko ? '`npm run build`가 script.json에서 만든 파일입니다. 직접 고치지 말고 script.json을 수정하세요.' : 'Generated from script.json by `npm run build`. Edit script.json, not this file.'}

| ${ko ? '구간' : 'Time'} | ${ko ? '화면' : 'Visual'} | ${ko ? '내레이션' : 'Voiceover'} |
|---|---|---|
${scenes.map(s => `| ${mmss(s.start)} ~ ${mmss(s.start + s.duration)} | ${visual(s)} | ${s.narration.replace(/\|/g, '\\|')}${s.voice ? '' : ko ? ' *(음성 없음)*' : ' *(no voice yet)*'} |`).join('\n')}

${ko ? '전체' : 'Total'}: ${total}s · ${W}×${H} · ${FPS}fps
`);
console.log(`${script.lang} ${scenes.length} scenes, ${total}s${screencastFile ? ' · ' + screencastFile : ' · demo screencast'}`);
