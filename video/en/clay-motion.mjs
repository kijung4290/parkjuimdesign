// 박주임 클레이 모션그래픽 공통 디자인 토큰 · 컴포넌트 · 타임라인 도우미
// Clay Kit(dist/clay.css)의 낮·밤 색상, 무광 점토 입체감, Pretendard Variable 타이포그래피를 1920×1080 영상에 맞게 스케일링한다.

export const FONT_FACE = `@font-face{font-family:'Pretendard';src:url('assets/fonts/PretendardVariable.woff2') format('woff2');font-weight:100 900;font-display:block}`;

export function baseCss(theme = 'day', lang = 'ko') {
  const isNight = theme === 'night';
  const rootVars = isNight
    ? `
  --bg-canvas:#1B1F27;
  --surface-card:#262B36;
  --surface-strong:#2E3544;
  --surface-sub:#1F242E;
  --clay-blue:#4A90F8;
  --clay-blue-dark:#2862BA;
  --clay-blue-soft:#243754;
  --clay-blue-text:#84B6FF;
  --clay-green:#2CC27E;
  --clay-green-dark:#178453;
  --clay-green-soft:#1E3A2F;
  --clay-yellow:#EAB338;
  --clay-yellow-soft:#413720;
  --clay-red:#E85D68;
  --clay-red-dark:#A83540;
  --clay-red-soft:#44262B;
  --ink-primary:#F2F4F8;
  --ink-secondary:#B4BDCB;
  --ink-muted:#7C8594;
  --shadow-drop:rgba(5,8,14,0.52);
  --shadow-deep:rgba(5,8,14,0.70);
  --inner-light:rgba(255,224,185,0.14);
  --inner-shade:rgba(8,10,16,0.56);
  --grid-dot:rgba(242,244,248,0.055);`
    : `
  --bg-canvas:#ECEEF2;
  --surface-card:#F8F9FB;
  --surface-strong:#FFFFFF;
  --surface-sub:#E5E8EE;
  --clay-blue:#3B86F7;
  --clay-blue-dark:#2568CF;
  --clay-blue-soft:#DCE9FE;
  --clay-blue-text:#2266CC;
  --clay-green:#22B573;
  --clay-green-dark:#168A55;
  --clay-green-soft:#D7F5E7;
  --clay-yellow:#F5B82E;
  --clay-yellow-soft:#FEF1D1;
  --clay-red:#EE5864;
  --clay-red-dark:#C63B47;
  --clay-red-soft:#FDE2E4;
  --ink-primary:#191F28;
  --ink-secondary:#4E5968;
  --ink-muted:#8B95A1;
  --shadow-drop:rgba(25,35,52,0.14);
  --shadow-deep:rgba(25,35,52,0.22);
  --inner-light:rgba(255,255,255,0.88);
  --inner-shade:rgba(140,152,172,0.28);
  --grid-dot:rgba(25,35,52,0.065);`;

  const studioLight = isNight
    ? `radial-gradient(circle at 16% 12%, rgba(255,184,108,0.16) 0%, transparent 48%), radial-gradient(circle at 82% 84%, rgba(74,144,248,0.22) 0%, transparent 54%)`
    : `radial-gradient(circle at 12% 10%, rgba(255,244,224,0.85) 0%, transparent 48%), radial-gradient(circle at 88% 92%, rgba(59,134,247,0.14) 0%, transparent 52%)`;

  const orbA = isNight
    ? `radial-gradient(circle, rgba(234,179,56,0.18) 0%, rgba(234,179,56,0) 70%)`
    : `radial-gradient(circle, rgba(255,236,204,0.55) 0%, rgba(255,236,204,0) 70%)`;

  const orbB = isNight
    ? `radial-gradient(circle, rgba(74,144,248,0.26) 0%, rgba(74,144,248,0) 70%)`
    : `radial-gradient(circle, rgba(59,134,247,0.18) 0%, rgba(59,134,247,0) 70%)`;

  const captionStyle = isNight
    ? `background:#F8F9FB;color:#191F28;box-shadow:10px 16px 36px rgba(0,0,0,0.52),inset 3px 4px 8px rgba(255,255,255,0.9),inset -4px -5px 10px rgba(140,152,172,0.3);`
    : `background:#191F28;color:#FFFFFF;box-shadow:10px 16px 34px rgba(15,23,42,0.34),inset 2px 3px 6px rgba(255,255,255,0.16),inset -3px -5px 10px rgba(0,0,0,0.48);`;

  const pillDarkStyle = isNight
    ? `background:#2E3646;color:#F8FAFC;box-shadow:8px 14px 30px rgba(0,0,0,0.52),inset 2px 3px 6px rgba(255,224,185,0.16),inset -3px -5px 10px rgba(0,0,0,0.55);`
    : `background:#191F28;color:#FFFFFF;box-shadow:8px 14px 30px rgba(15,23,42,0.34),inset 2px 3px 6px rgba(255,255,255,0.16),inset -3px -5px 10px rgba(0,0,0,0.45);`;

  const artShadow = isNight ? '0 18px 30px rgba(0,0,0,0.52)' : '0 16px 26px rgba(25,35,52,0.18)';
  const hlBlue = isNight ? '#6AA9FF' : 'var(--clay-blue)';
  const wordBreak = lang === 'ko' ? 'word-break:keep-all;' : 'word-break:normal;overflow-wrap:break-word;';

  return `${FONT_FACE}
*{box-sizing:border-box;margin:0;padding:0}
#root{${rootVars}
  position:absolute;inset:0;width:1920px;height:1080px;overflow:hidden;
  background:var(--bg-canvas);color:var(--ink-primary);
  font-family:'Pretendard',-apple-system,BlinkMacSystemFont,sans-serif;
  -webkit-font-smoothing:antialiased;${wordBreak}
}
.scene-layer{position:absolute;inset:0;width:1920px;height:1080px}
.bg-studio{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.bg-studio-light{position:absolute;inset:0;background:${studioLight};}
.bg-grid{position:absolute;inset:0;background-image:radial-gradient(circle, var(--grid-dot) 1.6px, transparent 1.6px);background-size:38px 38px;}
.bg-orb{position:absolute;border-radius:50%;pointer-events:none;will-change:transform,opacity}
.bg-orb-a{width:560px;height:560px;left:-120px;top:-110px;background:${orbA};}
.bg-orb-b{width:640px;height:640px;right:-150px;bottom:-160px;background:${orbB};}
.num{font-variant-numeric:tabular-nums;letter-spacing:-0.02em}
.clay-card{
  background:var(--surface-card);
  border-radius:30px 33px 29px 32px / 32px 29px 33px 30px;
  box-shadow:12px 18px 36px var(--shadow-drop),inset 4px 5px 10px var(--inner-light),inset -5px -7px 14px var(--inner-shade);
}
.clay-card-strong{
  background:var(--surface-strong);
  border-radius:32px 35px 30px 34px / 33px 30px 35px 32px;
  box-shadow:16px 24px 48px var(--shadow-drop),inset 4px 6px 12px var(--inner-light),inset -6px -8px 16px var(--inner-shade);
}
.clay-sunken{
  background:var(--surface-sub);
  border-radius:20px 22px 19px 21px;
  box-shadow:inset 4px 5px 10px var(--inner-shade),inset -4px -4px 8px var(--inner-light);
}
.clay-pill{
  display:inline-flex;align-items:center;gap:12px;
  padding:12px 26px;border-radius:999px;
  background:var(--surface-strong);color:var(--ink-primary);
  font-weight:800;font-size:28px;letter-spacing:-0.02em;
  box-shadow:6px 10px 22px var(--shadow-drop),inset 3px 3px 6px var(--inner-light),inset -3px -4px 8px var(--inner-shade);
}
.clay-pill-blue{
  background:var(--clay-blue);color:#FFFFFF;
  box-shadow:6px 10px 24px rgba(59,134,247,0.34),inset 3px 4px 7px rgba(255,255,255,0.38),inset -4px -5px 9px var(--clay-blue-dark);
}
.clay-pill-green{
  background:var(--clay-green);color:#FFFFFF;
  box-shadow:6px 10px 24px rgba(34,181,115,0.30),inset 3px 4px 7px rgba(255,255,255,0.36),inset -4px -5px 9px var(--clay-green-dark);
}
.clay-pill-soft{
  background:var(--clay-blue-soft);color:var(--clay-blue-text);
  box-shadow:5px 8px 16px var(--shadow-drop),inset 2px 3px 6px var(--inner-light),inset -3px -4px 7px var(--inner-shade);
}
.clay-pill-dark{${pillDarkStyle}}
.topbar{
  position:absolute;left:112px;right:112px;top:64px;height:62px;
  display:flex;align-items:center;justify-content:space-between;
}
.chapter-pill{
  display:inline-flex;align-items:center;gap:14px;
  padding:9px 26px 9px 10px;border-radius:999px;
  background:var(--surface-strong);color:var(--ink-primary);
  font-size:26px;font-weight:800;letter-spacing:-0.02em;
  box-shadow:6px 10px 22px var(--shadow-drop),inset 3px 3px 6px var(--inner-light),inset -3px -4px 8px var(--inner-shade);
}
.chapter-num{
  display:inline-flex;align-items:center;justify-content:center;
  min-width:52px;height:42px;padding:0 12px;border-radius:999px;
  background:var(--clay-blue);color:#FFFFFF;font-size:22px;font-weight:900;
  box-shadow:inset 2px 2px 4px rgba(255,255,255,0.38),inset -2px -3px 5px var(--clay-blue-dark);
}
.progress-wrap{display:flex;align-items:center;gap:18px}
.progress-label{font-size:24px;font-weight:800;color:var(--ink-secondary);letter-spacing:0.04em}
.progress-track{
  width:210px;height:14px;border-radius:999px;padding:3px;
  background:var(--surface-sub);
  box-shadow:inset 2px 3px 5px var(--inner-shade),inset -2px -2px 4px var(--inner-light);
  overflow:hidden;
}
.progress-fill{
  width:100%;height:100%;border-radius:999px;
  background:linear-gradient(90deg,#3B86F7,#5FA0FF);
  transform-origin:left center;will-change:transform;
  box-shadow:inset 1px 2px 3px rgba(255,255,255,0.45);
}
.k-mask{display:block;overflow:hidden;padding-bottom:6px;margin-bottom:-6px}
.k-line{display:block;will-change:transform,opacity}
.hl-blue{color:${hlBlue}}
.hl-green{color:var(--clay-green)}
.hl-yellow{color:var(--clay-yellow)}
.caption-wrap{
  position:absolute;left:160px;right:160px;bottom:56px;
  display:flex;justify-content:center;pointer-events:none;
}
.caption-pill{
  display:inline-flex;align-items:center;gap:14px;
  padding:17px 38px;border-radius:999px;
  font-size:31px;font-weight:700;line-height:1.28;letter-spacing:-0.02em;
  ${captionStyle}
  will-change:transform,opacity;
}
.caption-dot{
  width:13px;height:13px;border-radius:50%;flex:none;
  background:var(--clay-blue);
  box-shadow:0 0 0 4px rgba(59,134,247,0.28);
}
.clay-art{display:block;width:100%;height:100%;object-fit:contain;filter:drop-shadow(${artShadow})}
.clay-icon-badge{
  display:grid;place-items:center;border-radius:22px 24px 21px 23px;
  background:var(--surface-strong);
  box-shadow:6px 10px 20px var(--shadow-drop),inset 3px 3px 6px var(--inner-light),inset -3px -4px 7px var(--inner-shade);
}
.clay-icon-badge img{width:64%;height:64%;object-fit:contain}
.browser-top{
  height:52px;padding:0 22px;display:flex;align-items:center;gap:14px;
  border-bottom:1.5px solid rgba(140,152,172,0.18);
}
.browser-dots{display:flex;gap:10px}
.browser-dots i{width:14px;height:14px;border-radius:50%;display:block}
.browser-url{
  flex:1;height:32px;border-radius:999px;padding:0 18px;
  display:flex;align-items:center;font-size:17px;font-weight:700;color:var(--ink-secondary);
  background:var(--surface-sub);
  box-shadow:inset 2px 3px 5px var(--inner-shade),inset -2px -2px 4px var(--inner-light);
}
.flow-svg{position:absolute;inset:0;width:1920px;height:1080px;pointer-events:none;overflow:visible}
.cursor-actor{
  position:absolute;width:44px;height:44px;pointer-events:none;z-index:40;
  filter:drop-shadow(4px 8px 12px rgba(25,35,52,0.28));will-change:transform,opacity;
}
.click-ripple{
  position:absolute;width:54px;height:54px;border-radius:50%;pointer-events:none;z-index:35;
  border:4px solid var(--clay-blue);background:rgba(59,134,247,0.16);will-change:transform,opacity;
}
/* PiP (Picture-in-Picture) 직접 촬영 영상용 무광 점토 프레임 */
.pip-shell{
  position:absolute;z-index:30;padding:12px;
  background:var(--surface-strong);
  box-shadow:
    16px 24px 48px var(--shadow-deep),
    inset 4px 5px 10px var(--inner-light),
    inset -5px -7px 14px var(--inner-shade);
  will-change:transform,opacity;
}
.pip-card{
  width:468px;height:276px;
  border-radius:30px 32px 28px 31px / 31px 28px 32px 30px;
}
.pip-circle{
  width:296px;height:296px;border-radius:50%;padding:12px;
}
.pip-split-box{
  position:relative;width:100%;height:100%;padding:14px;
  border-radius:34px 36px 32px 35px / 35px 32px 36px 34px;
}
.pip-speaking{
  box-shadow:
    0 0 0 5px rgba(59,134,247,0.34),
    16px 24px 48px var(--shadow-deep),
    inset 4px 5px 10px var(--inner-light),
    inset -5px -7px 14px var(--inner-shade);
}
.pip-viewport{
  position:relative;width:100%;height:100%;overflow:hidden;
  background:#1B1F27;border-radius:20px;
}
.pip-circle .pip-viewport{border-radius:50%}
.pip-split-box .pip-viewport{border-radius:24px}
.pip-media{
  display:block;width:100%;height:100%;object-fit:cover;
}
.pip-tag{
  position:absolute;left:22px;bottom:-18px;z-index:5;
  display:inline-flex;align-items:center;gap:9px;
  padding:8px 18px;border-radius:999px;
  background:#191F28;color:#FFFFFF;
  font-size:20px;font-weight:800;letter-spacing:-0.02em;white-space:nowrap;
  box-shadow:6px 10px 22px rgba(15,23,42,0.34),inset 2px 2px 4px rgba(255,255,255,0.16);
}
.pip-circle .pip-tag{left:50%;transform:translateX(-50%)}
.pip-rec-dot{
  width:10px;height:10px;border-radius:50%;flex:none;
  background:var(--clay-green);box-shadow:0 0 0 4px rgba(34,181,115,0.3);
}
.pip-cam-badge{
  position:absolute;right:14px;top:14px;z-index:4;
  padding:5px 12px;border-radius:999px;
  background:rgba(25,31,40,0.68);color:#F8FAFC;
  font-size:14px;font-weight:800;letter-spacing:0.04em;
}
.caption-wrap-pip{
  position:absolute;left:112px;right:620px;bottom:56px;
  display:flex;justify-content:flex-start;pointer-events:none;
}
`;
}

export const BASE_CSS = baseCss('day', 'ko');

export function artImg(name, alt = '', cls = 'clay-art') {
  return `<img class="${cls}" src="assets/art/${name}.svg" alt="${alt}" draggable="false">`;
}

export function studioBg(id) {
  return `<div class="bg-studio" aria-hidden="true">
  <div class="bg-studio-light"></div>
  <div class="bg-grid"></div>
  <div id="${id}-orb-a" class="bg-orb bg-orb-a" data-layout-allow-overflow></div>
  <div id="${id}-orb-b" class="bg-orb bg-orb-b" data-layout-allow-overflow></div>
</div>`;
}

export function topbar(id, step, total, label) {
  const num = String(step).padStart(2, '0');
  const tot = String(total).padStart(2, '0');
  return `<div id="${id}-topbar" class="topbar" data-layout-ignore>
  <div class="chapter-pill"><span class="chapter-num num">${num}</span><span>${label}</span></div>
  <div class="progress-wrap">
    <span class="progress-label num">${num} / ${tot}</span>
    <div class="progress-track"><div id="${id}-prog" class="progress-fill"></div></div>
  </div>
</div>`;
}

export function captionPill(id, text) {
  return `<div class="caption-wrap">
  <div id="${id}-caption" class="caption-pill"><span class="caption-dot" aria-hidden="true"></span><p id="${id}-sub" data-var-text="${id}-sub">${text}</p></div>
</div>`;
}

export function cursorSvg(id) {
  return `<div id="${id}" class="cursor-actor" aria-hidden="true">
  <svg viewBox="0 0 48 48" width="44" height="44" fill="none">
    <path d="M11 6L37 22.5L24.5 26L18.5 39L11 6Z" fill="#191F28" stroke="#FFFFFF" stroke-width="3.5" stroke-linejoin="round"/>
  </svg>
</div>`;
}

// 직접 촬영 영상(MP4/WebM) 또는 프리뷰 미디어를 클레이 PiP 프레임에 배치한다.
// HyperFrames 계약: 타이밍(data-start/data-duration)은 <video>가 소유하고, 위치·크기·등장은 바깥 .pip-shell 래퍼가 소유한다.
export function pipFrame({
  id = 'pip',
  src = '',
  poster = '',
  label = '직접 촬영 · 박주임',
  camBadge = 'CAM',
  shape = 'card', // 'card' | 'circle'
  corner = 'bottom-right', // 'bottom-right' | 'bottom-left' | 'top-right'
  start = 0,
  duration = 5,
  mediaStart = 0,
  hasAudio = true,
  trackIndex = 2,
  speaking = true,
  placeholderHtml = '',
} = {}) {
  const posMap = {
    'bottom-right': 'right:96px;bottom:58px',
    'bottom-left': 'left:96px;bottom:58px',
    'top-right': 'right:96px;top:150px',
  };
  const shapeCls = shape === 'circle' ? 'pip-circle' : 'pip-card';
  const speakCls = speaking ? ' pip-speaking' : '';
  const audioAttr = hasAudio ? 'data-has-audio="true"' : 'muted';
  const posterAttr = poster ? ` poster="${poster}"` : '';
  const media = src
    ? `<video id="${id}-video" class="clip pip-media" data-start="${start}" data-duration="${duration}" data-media-start="${mediaStart}" data-track-index="${trackIndex}" src="${src}"${posterAttr} ${audioAttr} playsinline></video>`
    : placeholderHtml ||
      `<div class="pip-media" style="display:grid;place-items:center;background:linear-gradient(145deg,#252C3A,#1B1F27)">${artImg('park-2', label, 'clay-art')}</div>`;
  const badgeHtml = shape === 'card' && camBadge ? `<span class="pip-cam-badge num" data-layout-ignore>${camBadge}</span>` : '';
  const tagHtml = label
    ? `<div class="pip-tag" data-layout-ignore><span class="pip-rec-dot" aria-hidden="true"></span><span>${label}</span></div>`
    : '';
  return `<div id="${id}" class="pip-shell ${shapeCls}${speakCls}" style="${posMap[corner] || posMap['bottom-right']}">
  <div class="pip-viewport">${media}${badgeHtml}</div>
  ${tagHtml}
</div>`;
}

export function pipCaptionPill(id, text) {
  return `<div class="caption-wrap-pip">
  <div id="${id}-caption" class="caption-pill"><span class="caption-dot" aria-hidden="true"></span><p id="${id}-sub" data-var-text="${id}-sub">${text}</p></div>
</div>`;
}

export function pipEnterMotion(id = 'pip', at = 0.28) {
  return `tl.fromTo('#${id}',{y:36,scale:0.86,opacity:0},{y:0,scale:1,opacity:1,duration:0.58,ease:'back.out(1.5)'},${at});`;
}

export function ambientScript(id, step, total) {
  const prev = ((step - 1) / total).toFixed(4);
  const curr = (step / total).toFixed(4);
  return `
  tl.fromTo('#${id}-orb-a',{scale:1,x:0,y:0},{scale:1.12,x:28,y:18,duration:2.4,ease:'sine.inOut',repeat:1,yoyo:true},0);
  tl.fromTo('#${id}-orb-b',{scale:1,x:0,y:0},{scale:1.1,x:-24,y:-18,duration:2.4,ease:'sine.inOut',repeat:1,yoyo:true},0);
  tl.fromTo('#${id}-prog',{scaleX:${prev}},{scaleX:${curr},duration:0.65,ease:'power3.out'},0.05);
  tl.fromTo('#${id}-caption',{y:22,opacity:0,scale:0.96},{y:0,opacity:1,scale:1,duration:0.48,ease:'back.out(1.4)'},0.22);`;
}

export function writeSceneHtml({ id, lang, title, duration = 5, theme = 'day', extraCss = '', graphicsHtml, textHtml, motionJs }) {
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="UTF-8">
<title>${title}</title>
</head>
<body>
<template>
<style>${baseCss(theme, lang)}${extraCss}</style>
<div id="root" data-composition-id="${id}" data-width="1920" data-height="1080" data-duration="${duration}" data-fps="30">
${studioBg(id)}
<div id="${id}-graphics" class="clip scene-layer" data-start="0" data-duration="${duration}" data-track-index="0" data-track-kind="graphics">
  <div id="${id}-world" class="scene-layer">${graphicsHtml}</div>
</div>
<div id="${id}-text" class="clip scene-layer" data-start="0" data-duration="${duration}" data-track-index="1" data-track-kind="graphics">
  ${textHtml}
</div>
</div>
<script>(function(){
  const tl = gsap.timeline({ paused: true });
${motionJs}
  window.__timelines['${id}'] = tl;
})();</script>
</template>
</body>
</html>`;
}
