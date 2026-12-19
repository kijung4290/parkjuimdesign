// 박주임 클레이 모션그래픽 공통 디자인 토큰 · 컴포넌트 · 타임라인 도우미
// Clay Kit(dist/clay.css)의 낮·밤 색상, 무광 점토 입체감, Pretendard Variable 타이포그래피를 1920×1080 영상에 맞게 스케일링한다.

import './assets/yt-captions.js';
const yt = globalThis.YTCaptions;
import { createRequire } from 'node:module';
const _req = createRequire(import.meta.url);
const _mod = _req('./assets/park-rig.js');
const ParkRig = _mod && _mod.renderCharacterSvg ? _mod : globalThis.ParkJuimRig;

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
  --clay-green-text:#5EE8A8;
  --clay-yellow:#EAB338;
  --clay-yellow-soft:#413720;
  --clay-yellow-text:#FFD470;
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
  --clay-green-text:#168A55;
  --clay-yellow:#F5B82E;
  --clay-yellow-soft:#FEF1D1;
  --clay-yellow-text:#9A6500;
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

  const vignetteBg = isNight
    ? `radial-gradient(ellipse at center, transparent 54%, rgba(4,7,14,0.46) 100%)`
    : `radial-gradient(ellipse at center, transparent 62%, rgba(25,35,52,0.13) 100%)`;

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
.scene-3d-stage{perspective:1480px;perspective-origin:50% 48%;z-index:10}
.scene-text-layer{z-index:20}
.scene-3d-world{transform-style:preserve-3d;will-change:transform,opacity}
.clay-3d-layer{position:absolute;inset:0;width:1920px;height:1080px;pointer-events:none;z-index:2}
.z-stage{transform-style:preserve-3d}
.z-pop{transform:translateZ(42px)}
.z-front{transform:translateZ(82px)}
.bg-studio{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:0}
.bg-studio-light{position:absolute;inset:0;background:${studioLight};}
.bg-grid{position:absolute;inset:0;background-image:radial-gradient(circle, var(--grid-dot) 1.6px, transparent 1.6px);background-size:38px 38px;}
.bg-orb{position:absolute;border-radius:50%;pointer-events:none;will-change:transform,opacity}
.bg-orb-a{width:560px;height:560px;left:-120px;top:-110px;background:${orbA};}
.bg-orb-b{width:640px;height:640px;right:-150px;bottom:-160px;background:${orbB};}
/* #22 비네팅: 가장자리 미세 그라데이션으로 중앙 시선 집중 */
.bg-vignette{position:absolute;inset:0;pointer-events:none;background:${vignetteBg};z-index:45}
.tw-cursor{display:inline-block;width:4px;height:0.95em;background:var(--clay-blue);vertical-align:-0.12em;margin-left:4px;border-radius:2px}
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
.caption-wrap-pip-left{
  position:absolute;left:620px;right:112px;bottom:56px;
  display:flex;justify-content:flex-end;pointer-events:none;
}
/* 박주임 토킹 캐릭터 PiP 스튜디오 & 음성 파형 이퀄라이저 */
.pip-talk-stage{
  position:relative;width:100%;height:100%;overflow:hidden;
  display:flex;align-items:flex-end;justify-content:center;
  background:radial-gradient(circle at 24% 18%,rgba(255,216,158,0.28),transparent 54%),linear-gradient(155deg,#2A3346 0%,#1A202D 100%);
}
.pip-talk-stage.is-light{
  background:radial-gradient(circle at 22% 16%,rgba(255,255,255,0.88),transparent 56%),linear-gradient(155deg,#DCE9FE 0%,#EEF3FB 100%);
}
.pip-talk-dots{
  position:absolute;inset:0;pointer-events:none;
  background-image:radial-gradient(circle,rgba(255,255,255,0.08) 1.5px,transparent 1.5px);
  background-size:22px 22px;
}
.pip-talk-stage.is-light .pip-talk-dots{
  background-image:radial-gradient(circle,rgba(25,35,52,0.07) 1.5px,transparent 1.5px);
}
.pj-rig-mount{
  position:relative;z-index:2;width:214px;height:224px;margin-bottom:-6px;
  display:flex;align-items:flex-end;justify-content:center;
}
.pip-circle .pj-rig-mount{width:186px;height:194px;margin-bottom:-12px}
.pj-rig-svg{width:100%;height:100%;display:block;overflow:visible;filter:drop-shadow(0 12px 20px rgba(0,0,0,0.34))}
.pip-eq{
  position:absolute;left:14px;top:14px;z-index:4;
  display:inline-flex;align-items:center;gap:4px;
  height:28px;padding:6px 11px;border-radius:999px;
  background:rgba(25,31,40,0.72);
}
.pip-circle .pip-eq{left:50%;top:10px;height:22px;padding:4px 9px;transform:translateX(-50%)}
.pip-circle .pip-eq-bar{height:12px;width:3.5px}
.pip-eq-bar{
  width:4px;height:15px;border-radius:999px;background:#5FA4FF;
  transform-origin:50% 100%;transform:scaleY(0.24);
}
${yt.css}
/* ── 트렌디 클레이 자막 디자인 6종 ── */
.cap-w{display:inline-block;padding:2px 7px;margin:0 1px;border-radius:12px;will-change:transform,opacity,background-color,color}
.cap-mask-box{display:inline-block;overflow:hidden;vertical-align:bottom;padding-bottom:4px;margin-bottom:-4px}
.cap-mask-inner{display:inline-block;will-change:transform,opacity}
/* 1) karaoke-pill: 유튜브·릴스 어절별 노래방 하이라이트 */
.caption-pill.cap-karaoke-pill{
  background:${isNight ? '#262D3B' : '#FFFFFF'};
  color:${isNight ? '#EEF2F8' : '#191F28'};
  padding:15px 34px;
  box-shadow:12px 18px 38px var(--shadow-deep),inset 3px 4px 8px var(--inner-light),inset -4px -5px 10px var(--inner-shade);
}
.cap-karaoke-pill .cap-w.is-active{
  background:var(--clay-blue);color:#FFFFFF;
  box-shadow:3px 5px 12px rgba(59,134,247,0.36),inset 1.5px 2px 3px rgba(255,255,255,0.38);
}
.cap-karaoke-pill .cap-w.is-done{color:var(--clay-blue-text)}
/* 2) clay-glass: 프로스트 소프트 클레이 바 + 화자 이름표 배지 */
.caption-pill.cap-clay-glass{
  background:${isNight ? 'rgba(38,44,58,0.92)' : 'rgba(248,250,253,0.94)'};
  color:var(--ink-primary);
  padding:13px 32px 13px 15px;border-radius:999px;
  border:2px solid ${isNight ? 'rgba(132,182,255,0.24)' : 'rgba(255,255,255,0.92)'};
  box-shadow:12px 18px 36px var(--shadow-deep),inset 3px 4px 8px var(--inner-light),inset -3px -4px 9px var(--inner-shade);
}
.cap-speaker{
  display:inline-flex;align-items:center;gap:8px;
  padding:8px 18px;border-radius:999px;flex:none;
  background:var(--clay-blue);color:#FFFFFF;
  font-size:23px;font-weight:900;letter-spacing:-0.02em;
  box-shadow:3px 5px 12px rgba(59,134,247,0.34),inset 2px 2px 4px rgba(255,255,255,0.36);
}
/* 3) highlight-slab: 예능·키노트 틸트 옐로 형광 슬랩 */
.caption-pill.cap-highlight-slab{
  background:#191F28;color:#FFFFFF;
  padding:16px 36px;border-radius:26px;
  box-shadow:12px 18px 38px rgba(10,15,28,0.44),inset 2px 3px 6px rgba(255,255,255,0.16);
}
.cap-highlight-slab .cap-w.is-hi,.cap-slab-chip{
  background:#F5B82E;color:#191F28;font-weight:900;
  padding:3px 12px;border-radius:11px;
  transform:rotate(-1.4deg);display:inline-block;
  box-shadow:3px 5px 10px rgba(0,0,0,0.28),inset 2px 2px 3px rgba(255,255,255,0.55);
}
/* 4) editorial-bar: 브로드캐스트 좌측 액센트 바 + 상단 소제목 */
.caption-pill.cap-editorial-bar{
  background:${isNight ? '#242B38' : '#FFFFFF'};
  color:var(--ink-primary);
  padding:16px 34px 16px 24px;border-radius:24px;
  align-items:stretch;gap:18px;
  box-shadow:12px 18px 38px var(--shadow-deep),inset 3px 4px 8px var(--inner-light),inset -4px -5px 10px var(--inner-shade);
}
.cap-ed-accent{
  width:9px;border-radius:999px;flex:none;
  background:linear-gradient(180deg,var(--clay-blue),#6BA8FF);
  box-shadow:2px 3px 8px rgba(59,134,247,0.35);
}
.cap-ed-body{display:flex;flex-direction:column;justify-content:center;gap:3px}
.cap-ed-kicker{font-size:18px;font-weight:850;color:var(--clay-blue-text);letter-spacing:0.02em}
/* 5) speech-bubble: 박주임 토킹 말풍선 자막 (우측/좌측 꼬리) */
.caption-pill.cap-speech-bubble{
  position:relative;
  background:${isNight ? '#2A3242' : '#FFFFFF'};
  color:var(--ink-primary);
  padding:17px 34px;border-radius:28px 28px 10px 28px;
  box-shadow:12px 18px 36px var(--shadow-deep),inset 3px 4px 8px var(--inner-light),inset -4px -5px 10px var(--inner-shade);
}
.cap-bubble-tag{
  position:absolute;left:22px;top:-16px;
  padding:4px 14px;border-radius:999px;
  background:var(--clay-blue);color:#FFFFFF;
  font-size:17px;font-weight:850;letter-spacing:-0.01em;
  box-shadow:3px 4px 10px rgba(59,134,247,0.32);
}
`;
}

export const BASE_CSS = baseCss('day', 'ko');

export function artImg(name, alt = '', cls = 'clay-art') {
  return `<img class="${cls}" src="assets/art/${name}.svg" alt="${alt}" draggable="false">`;
}

export function studioBg(id) {
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <filter id="${id}-mblur"><feGaussianBlur id="${id}-mblur-fe" in="SourceGraphic" stdDeviation="0 0"/></filter>
  </defs>
</svg>
<div id="${id}-bg" class="bg-studio" aria-hidden="true">
  <div class="bg-studio-light"></div>
  <div id="${id}-grid" class="bg-grid" data-layout-allow-overflow></div>
  <div id="${id}-orb-a" class="bg-orb bg-orb-a" data-layout-allow-overflow></div>
  <div id="${id}-orb-b" class="bg-orb bg-orb-b" data-layout-allow-overflow></div>
  <canvas id="${id}-c3d" class="clay-3d-layer" width="1920" height="1080" aria-hidden="true"></canvas>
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

// ── 음성 반응형 박주임 토킹 캐릭터 PiP (14종 웹앱 표정·동작 + 4단계 입 모양·눈 깜빡임·고개·소품·이퀄라이저) ──
export function talkingParkPip({
  id = 'pip-park',
  character = 'park-8', // 'park-1' ~ 'park-14'
  label = '박주임 · 음성 연동',
  camBadge = 'VOICE · SYNC',
  shape = 'card', // 'card' | 'circle'
  corner = 'bottom-right', // 'bottom-right' | 'bottom-left' | 'top-right'
  backdrop = 'dark', // 'dark' | 'light'
  showEq = true,
} = {}) {
  const posMap = {
    'bottom-right': 'right:96px;bottom:58px',
    'bottom-left': 'left:96px;bottom:58px',
    'top-right': 'right:96px;top:150px',
  };
  const shapeCls = shape === 'circle' ? 'pip-circle' : 'pip-card';
  const stageCls = backdrop === 'light' ? 'pip-talk-stage is-light' : 'pip-talk-stage';
  const svgHtml = ParkRig.renderCharacterSvg(character, { uid: id + '-init', label });
  const eqHtml = showEq
    ? `<div class="pip-eq" aria-hidden="true" data-layout-ignore><span class="pip-eq-bar"></span><span class="pip-eq-bar"></span><span class="pip-eq-bar"></span><span class="pip-eq-bar"></span><span class="pip-eq-bar"></span></div>`
    : '';
  const badgeHtml = shape === 'card' && camBadge ? `<span class="pip-cam-badge num" data-layout-ignore>${camBadge}</span>` : '';
  const tagHtml = label
    ? `<div class="pip-tag" data-layout-ignore><span class="pip-rec-dot" aria-hidden="true"></span><span>${label}</span></div>`
    : '';
  return `<div id="${id}" class="pip-shell ${shapeCls} pip-speaking pip-talk-reactive" style="${posMap[corner] || posMap['bottom-right']}">
  <div class="pip-viewport">
    <div class="${stageCls}">
      <div class="pip-talk-dots" aria-hidden="true"></div>
      <div class="pj-rig-mount" data-current-pose="${character}" data-layout-allow-overflow>${svgHtml}</div>
    </div>
    ${eqHtml}${badgeHtml}
  </div>
  ${tagHtml}
</div>`;
}

// HyperFrames 탐색 안전(Seek-Safe) 박주임 립싱크 & 제스처 타임라인 구동
export function talkingParkMotion(
  id = 'pip-park',
  {
    script = '',
    envelope = null,
    poses = null, // 예: [{ at: 0, pose: 'park-8' }, { at: 2.35, pose: 'park-12' }]
    enterAt = 0.24,
    talkStart = 0.36,
    talkDuration = 3.85,
    sceneDuration = 5,
    blinkOffset = 0.65,
  } = {}
) {
  const safeScript = JSON.stringify(script);
  const safeEnv = envelope ? JSON.stringify(envelope) : 'null';
  const safePoses = poses ? JSON.stringify(poses) : 'null';
  return `
  ${pipEnterMotion(id, enterAt)}
  (function(){
    const host = document.getElementById('${id}');
    if (!host || !window.ParkJuimRig) return;
    const sched = ${safeEnv}
      ? window.ParkJuimRig.envelopeToSchedule(${safeEnv}, { start: ${talkStart}, step: 1/30 })
      : window.ParkJuimRig.textToSchedule(${safeScript}, { start: ${talkStart}, duration: ${talkDuration} });
    const poses = ${safePoses};
    const st = { t: 0 };
    window.ParkJuimRig.applyFrame(host, 0, sched, { poses, blinkOffset: ${blinkOffset} });
    tl.to(st, {
      t: ${sceneDuration},
      duration: ${sceneDuration},
      ease: 'none',
      onUpdate: () => window.ParkJuimRig.applyFrame(host, st.t, sched, { poses, blinkOffset: ${blinkOffset} }),
    }, 0);
  })();`;
}

// 상황별 유튜브 자막 8종과 기존 클레이 자막 6종
export function captionBar(
  id,
  text,
  {
    style = 'clay-dark',
    speaker = '박주임',
    kicker = '',
    pipSafe = false, // false | true | 'right' | 'left'
  } = {}
) {
  if (yt.find(style)) {
    const side = pipSafe === 'left' ? ' pip-left' : pipSafe ? ' pip-right' : '';
    const tag = yt.label(style, speaker, kicker);
    const units = Array.from(text).reduce((n, ch) => n + (ch.charCodeAt(0) > 255 ? 1 : 0.56), 0);
    const size = Math.min(42, Math.max(32, Math.floor(((pipSafe ? 1080 : 1500) - (tag ? 200 : 30)) / (units * 1.12))));
    return `<div class="yt-zone${side}" style="--yt-size:${size}px">
  <div id="${id}-caption" class="yt-cap ${style}">${tag}<p class="yt-line" id="${id}-sub" data-var-text="${id}-sub">${yt.escape(text)}</p></div>
</div>`;
  }
  const wrapCls =
    pipSafe === 'left'
      ? 'caption-wrap-pip-left'
      : pipSafe
        ? 'caption-wrap-pip'
        : 'caption-wrap';
  const pTag = `<p id="${id}-sub" data-var-text="${id}-sub">${text}</p>`;

  if (style === 'clay-glass') {
    return `<div class="${wrapCls}">
  <div id="${id}-caption" class="caption-pill cap-clay-glass"><span class="cap-speaker" data-layout-ignore>${speaker}</span>${pTag}</div>
</div>`;
  }
  if (style === 'editorial-bar') {
    return `<div class="${wrapCls}">
  <div id="${id}-caption" class="caption-pill cap-editorial-bar"><span class="cap-ed-accent" aria-hidden="true"></span><div class="cap-ed-body">${kicker ? `<span class="cap-ed-kicker" data-layout-ignore>${kicker}</span>` : ''}${pTag}</div></div>
</div>`;
  }
  if (style === 'speech-bubble') {
    return `<div class="${wrapCls}">
  <div id="${id}-caption" class="caption-pill cap-speech-bubble">${speaker ? `<span class="cap-bubble-tag" data-layout-ignore>${speaker}</span>` : ''}<span class="caption-dot" aria-hidden="true"></span>${pTag}</div>
</div>`;
  }
  const styleCls =
    style === 'karaoke-pill'
      ? ' cap-karaoke-pill'
      : style === 'highlight-slab'
        ? ' cap-highlight-slab'
        : '';
  return `<div class="${wrapCls}">
  <div id="${id}-caption" class="caption-pill${styleCls}"><span class="caption-dot" aria-hidden="true"></span>${pTag}</div>
</div>`;
}

// 고정 자막과 모션 6종 ('word-karaoke' | 'word-pop' | 'blur-reveal' | 'typewriter' | 'mask-slide' | 'bounce-stamp')
// 정적 분석기(StaticGuard) 중복 트윈 경고를 피하도록 선택된 이펙트 코드만 생성한다.
export function captionMotion(
  id,
  {
    effect = 'word-karaoke',
    at = 0.2,
    talkStart = 0.36,
    talkDuration = 3.85,
    highlightIdx = -1,
  } = {}
) {
  if (effect === 'still') {
    return `tl.fromTo('#${id}-caption', { opacity: 0 }, { opacity: 1, duration: 0.1, ease: 'none' }, ${at});`;
  }
  if (effect === 'bounce-stamp') {
    return `
  (function(){
    const pill = document.getElementById('${id}-caption');
    const sub = document.getElementById('${id}-sub');
    if (!pill || !sub) return;
    const raw = (sub.textContent || '').trim();
    const safe = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    if (${highlightIdx} >= 0) {
      const ws = raw.split(/\\s+/);
      sub.innerHTML = ws.map((w, i) => '<span class="cap-w' + (i === ${highlightIdx} ? ' is-hi' : '') + '">' + safe(w) + '</span>').join(' ');
    }
    tl.fromTo(pill, { scaleX: 1.14, scaleY: 0.82, y: -26, opacity: 0 }, { scaleX: 0.95, scaleY: 1.06, y: 3, opacity: 1, duration: 0.26, ease: 'power3.out' }, ${at});
    tl.to(pill, { scaleX: 1, scaleY: 1, y: 0, duration: 0.24, ease: 'back.out(1.8)' }, ${(at + 0.26).toFixed(2)});
  })();`;
  }

  if (effect === 'mask-slide') {
    return `
  (function(){
    const pill = document.getElementById('${id}-caption');
    const sub = document.getElementById('${id}-sub');
    if (!pill || !sub) return;
    const raw = (sub.textContent || '').trim();
    const safe = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    sub.innerHTML = '<span class="cap-mask-box"><span class="cap-mask-inner">' + safe(raw) + '</span></span>';
    const inner = sub.querySelector('.cap-mask-inner');
    tl.fromTo(pill, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.38, ease: 'power3.out' }, ${at});
    if (inner) tl.fromTo(inner, { y: '115%' }, { y: '0%', duration: 0.52, ease: 'power4.out' }, ${(at + 0.06).toFixed(2)});
  })();`;
  }

  if (effect === 'typewriter') {
    return `
  (function(){
    const pill = document.getElementById('${id}-caption');
    const sub = document.getElementById('${id}-sub');
    if (!pill || !sub) return;
    const raw = (sub.textContent || '').trim();
    const safe = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    tl.fromTo(pill, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.36, ease: 'power3.out' }, ${at});
    const st = { n: 0 };
    tl.fromTo(st, { n: 0 }, {
      n: raw.length,
      duration: ${Math.min(2.6, talkDuration * 0.72).toFixed(2)},
      ease: 'none',
      onUpdate: () => {
        const k = Math.round(st.n);
        const blink = (Math.floor(tl.time() * 5) % 2 === 0) && k < raw.length;
        sub.innerHTML = safe(raw.slice(0, k)) + (blink ? '<span class="tw-cursor"></span>' : '');
      }
    }, ${talkStart});
  })();`;
  }

  const subTween =
    effect === 'word-pop'
      ? `tl.fromTo(spans, { y: 18, scale: 0.78, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.38, stagger: 0.08, ease: 'back.out(1.75)' }, ${(at + 0.08).toFixed(2)});`
      : effect === 'blur-reveal'
        ? `tl.fromTo(spans, { y: 12, opacity: 0, filter: 'blur(8px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.46, stagger: 0.07, ease: 'power3.out' }, ${(at + 0.08).toFixed(2)});`
        : `const ks = { p: -0.01 };
    tl.fromTo(ks, { p: -0.01 }, {
      p: 1.02,
      duration: ${talkDuration},
      ease: 'none',
      onUpdate: () => {
        const idx = ks.p < 0 ? -1 : Math.min(spans.length, Math.floor(ks.p * spans.length));
        for (let i = 0; i < spans.length; i++) {
          const active = i === idx;
          const done = i < idx;
          spans[i].classList.toggle('is-active', active);
          spans[i].classList.toggle('is-done', done);
          spans[i].style.transform = active ? 'translateY(-3px) scale(1.06)' : 'none';
        }
      }
    }, ${talkStart});`;

  return `
  (function(){
    const pill = document.getElementById('${id}-caption');
    const sub = document.getElementById('${id}-sub');
    if (!pill || !sub) return;
    const raw = (sub.textContent || '').trim();
    const safe = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    const words = raw.split(/\\s+/).filter(Boolean);
    sub.innerHTML = words.map((w, i) => '<span class="cap-w' + (i === ${highlightIdx} ? ' is-hi' : '') + '">' + safe(w) + '</span>').join(' ');
    const spans = Array.from(sub.querySelectorAll('.cap-w'));
    tl.fromTo(pill, { y: 20, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.42, ease: 'back.out(1.4)' }, ${at});
    ${subTween}
  })();`;
}

// ── 24가지 모션그래픽 핵심 기법 프리셋 & 탐색 안전 GSAP 헬퍼 ──
export const EASE = {
  out: 'power4.out',        // #6 이즈 아웃 (등장 기본)
  in: 'power3.in',          // #7 이즈 인 (퇴장 기본)
  inOut: 'power3.inOut',    // #8 이즈 인 아웃 (S자 곡선 · 이동/전환 최우선)
  spring: 'back.out(1.55)', // #9 스프링 (점토 오버슈트 탄성)
  bounce: 'bounce.out',     // #10 바운스 (에너지 감쇠 착지)
  stop: 'steps(4)',         // #23 스톱모션 / #24 프레임 드랍
};

// #12 디즈니 애니메이션 12원칙: 예비 동작(Anticipation) → 스쿼시&스트레치 → 팔로우 스루 안착
export function disneySquashPop(selector, at = 0.4) {
  return `
  tl.fromTo('${selector}',{scaleX:1.09,scaleY:0.88,y:28,opacity:0,transformOrigin:'50% 100%'},{scaleX:0.93,scaleY:1.09,y:-14,opacity:1,duration:0.32,ease:'power3.out'},${at});
  tl.to('${selector}',{scaleX:1.04,scaleY:0.96,y:2,duration:0.18,ease:'power2.inOut'},${(at + 0.32).toFixed(2)});
  tl.to('${selector}',{scaleX:1,scaleY:1,y:0,duration:0.24,ease:'back.out(1.6)'},${(at + 0.5).toFixed(2)});`;
}

// #13 스태거 & 캐스케이드 + 가우시안 블러 해제
export function staggerBlurIn(targetsJs, at = 0.35, { stagger = 0.14, y = 28, blur = 8, duration = 0.54, ease = 'back.out(1.4)' } = {}) {
  return `
  tl.fromTo(${targetsJs},{y:${y},scale:0.93,opacity:0,filter:'blur(${blur}px)'},{y:0,scale:1,opacity:1,filter:'blur(0px)',duration:${duration},stagger:${stagger},ease:'${ease}'},${at});`;
}

// #14 켄 번스 + #16 슬로 드리프트 (정지 화면이 죽어 보이지 않게 1.0 → 1.04 미세 호흡)
export function slowDrift(selector, { scale = 1.035, x = -12, y = -6, duration = 4.6 } = {}) {
  return `tl.fromTo('${selector}',{scale:1,x:0,y:0},{scale:${scale},x:${x},y:${y},duration:${duration},ease:'none'},0);`;
}

// #15 패럴랙스 (배경 0.35x · 중경 0.75x · 근경 1.45x 다층 시차 이동 — 등장 완료 후 0.85s부터 적용)
export function parallaxDrift(bgSel, midSel, fgSel, { shift = 24, at = 0.85, duration = 3.7 } = {}) {
  return `
  tl.to('${bgSel}',{x:${(-shift * 0.35).toFixed(1)},duration:${duration},ease:'power1.inOut'},${at});
  tl.to('${midSel}',{x:${(-shift * 0.75).toFixed(1)},duration:${duration},ease:'power1.inOut'},${at});
  tl.to('${fgSel}',{x:${(-shift * 1.45).toFixed(1)},duration:${duration},ease:'power1.inOut'},${at});`;
}

// #11 스피드 램프 (빠른 진입 → 극적 슬로모션 홀드 → 쫀득한 스냅 복귀)
export function speedRampScale(selector, at = 0.18) {
  return `
  tl.fromTo('${selector}',{scale:0.55,opacity:0},{scale:0.96,opacity:1,duration:0.28,ease:'power3.out'},${at});
  tl.to('${selector}',{scale:1.05,duration:0.85,ease:'none'},${(at + 0.28).toFixed(2)});
  tl.to('${selector}',{scale:1,duration:0.26,ease:'back.out(2)'},${(at + 1.13).toFixed(2)});`;
}

// #17 하드 컷 / 펀치 인 (중요 순간 0.1초 만에 확 당겨 시선 집중)
export function hardCutPunch(selector, at = 2.15, { scale = 1.07, origin = '66% 52%', hold = 1.45 } = {}) {
  return `
  tl.to('${selector}',{scale:${scale},transformOrigin:'${origin}',duration:0.10,ease:'power4.out'},${at});
  tl.to('${selector}',{scale:1,duration:0.32,ease:'power3.inOut'},${(at + hold).toFixed(2)});`;
}

// #18 돌리 줌 (피사체는 고정·미세 확대, 배경은 반대 방향으로 축소해 입체 긴장감 연출)
export function dollyZoom(bgSel, fgSel, at = 0.2, duration = 4.2) {
  return `
  tl.fromTo('${bgSel}',{scale:1.24},{scale:0.96,duration:${duration},ease:'power2.inOut'},${at});
  tl.fromTo('${fgSel}',{scale:0.96},{scale:1.03,duration:${duration},ease:'power2.inOut'},${at});`;
}

// #20 타입라이터 이펙트 (탐색 양방향 안전한 인덱스 기반 한 글자씩 출력 + 커서 점멸)
export function typewriterCue(selector, text, at = 1.85, duration = 1.15) {
  const safe = JSON.stringify(text);
  return `
  (function(){
    const el=document.querySelector('${selector}');
    const full=${safe};
    const p={n:0};
    tl.fromTo(p,{n:0},{n:full.length,duration:${duration},ease:'none',onUpdate:()=>{
      if(!el)return;
      const k=Math.round(p.n);
      const blink=(Math.floor(tl.time()*5)%2===0)&&k<full.length;
      el.innerHTML=full.slice(0,k)+(blink?'<span class="tw-cursor"></span>':'');
    }},${at});
  })();`;
}

// #21 모션 블러 (SVG feGaussianBlur stdDeviation을 이동 속도에 맞춰 피크 후 0으로 복귀)
export function motionBlurEntry(selector, blurFeId, at = 0.12, { fromX = 90, duration = 0.56 } = {}) {
  return `
  (function(){
    const fe=document.getElementById('${blurFeId}');
    const el=document.querySelector('${selector}');
    if(el)el.style.filter='url(#'+'${blurFeId}'.replace(/-fe$/,'')+')';
    const mb={v:0};
    tl.fromTo('${selector}',{x:${fromX},opacity:0},{x:0,opacity:1,duration:${duration},ease:'power4.out'},${at});
    tl.fromTo(mb,{v:14},{v:0,duration:${duration},ease:'power3.out',onUpdate:()=>{if(fe)fe.setAttribute('stdDeviation',mb.v.toFixed(2)+' 0');}},${at});
  })();`;
}

// #23 스톱모션 & #24 프레임 드랍 (수공예 점토 질감의 8~10fps 계단식 스텝 애니메이션)
export function stopMotionStep(selector, at = 1.4, { y = -10, rot = -3, duration = 0.85, repeat = 3 } = {}) {
  return `
  tl.to('${selector}',{y:${y},rotation:${rot},duration:${duration},ease:'steps(4)',repeat:${repeat},yoyo:true},${at});`;
}

// ── 3D 입체 모션 헬퍼 (CSS 3D 원근 스테이지 + Z축 깊이 이동 + 3D 카메라 패닝) ──
// 3D 카드 회전·깊이 진입 (선택적으로 SVG 모션 블러 결합 가능)
export function card3dEnter(
  selector,
  at = 0.14,
  { x = 75, y = 26, z = -170, rx = 10, ry = -22, toRx = 1.5, toRy = -4, scale = 0.92, duration = 0.72, ease = 'back.out(1.3)', blurFeId = '' } = {}
) {
  const blurSetup = blurFeId
    ? `const _fe=document.getElementById('${blurFeId}');const _el=document.querySelector('${selector}');if(_el)_el.style.filter='url(#'+'${blurFeId}'.replace(/-fe$/,'')+')';const _mb={v:0};tl.fromTo(_mb,{v:11},{v:0,duration:${duration},ease:'power3.out',onUpdate:()=>{if(_fe)_fe.setAttribute('stdDeviation',_mb.v.toFixed(2)+' 0');}},${at});`
    : '';
  return `
  (function(){
    ${blurSetup}
    tl.fromTo('${selector}',{x:${x},y:${y},z:${z},rotationX:${rx},rotationY:${ry},scale:${scale},opacity:0,transformPerspective:1450},{x:0,y:0,z:0,rotationX:${toRx},rotationY:${toRy},scale:1,opacity:1,duration:${duration},ease:'${ease}'},${at});
  })();`;
}

// 3D 플립 스태거 (KPI·배지·미니카드가 X/Y축으로 입체 회전하며 블러 해제)
export function flip3dPop(targetsJs, at = 0.36, { axis = 'X', angle = -58, z = -90, y = 24, stagger = 0.14, duration = 0.62, blur = 7 } = {}) {
  const rotKey = axis === 'Y' ? 'rotationY' : 'rotationX';
  return `
  tl.fromTo(${targetsJs},{${rotKey}:${angle},z:${z},y:${y},scale:0.9,opacity:0,filter:'blur(${blur}px)',transformPerspective:1300},{${rotKey}:0,z:0,y:0,scale:1,opacity:1,filter:'blur(0px)',duration:${duration},stagger:${stagger},ease:'back.out(1.45)'},${at});`;
}

// 3D 카메라 오빗 (장면 전체 월드가 미세하게 3D 선회해 입체 깊이감과 Z-패럴랙스를 살림)
export function camera3dOrbit(selector, { ryFrom = -3.8, ryTo = 3.8, rxFrom = 2.0, rxTo = -1.4, zFrom = -26, zTo = 16, at = 0.02, duration = 4.6 } = {}) {
  return `
  tl.fromTo('${selector}',{rotationY:${ryFrom},rotationX:${rxFrom},z:${zFrom},transformPerspective:1500},{rotationY:${ryTo},rotationX:${rxTo},z:${zTo},duration:${duration},ease:'power1.inOut'},${at});`;
}

// 3D 하드 컷 펀치인 (0.10초 만에 3D 앵글로 확 당겼다가 부드럽게 복귀)
export function hardCutPunch3d(selector, at = 2.12, { scale = 1.07, ry = -6.5, rx = 2.8, z = 68, origin = '72% 54%', hold = 1.52 } = {}) {
  return `
  tl.to('${selector}',{scale:${scale},rotationY:${ry},rotationX:${rx},z:${z},transformOrigin:'${origin}',transformPerspective:1450,duration:0.10,ease:'power4.out'},${at});
  tl.to('${selector}',{scale:1,rotationY:0,rotationX:0,z:0,duration:0.34,ease:'power3.inOut'},${(at + hold).toFixed(2)});`;
}

// 3D 돌리 줌 (배경 역스케일 + 전경 스테이지 Z축 접근 및 3D 입체 틸트 — 등장 후 시작해 트랜스폼 충돌 방지)
export function dollyZoom3d(bgSel, fgSel, at = 0.18, duration = 4.4) {
  const fgAt = +(at + 0.74).toFixed(2);
  const fgDur = +(duration - 0.74).toFixed(2);
  return `
  tl.fromTo('${bgSel}',{scale:1.22},{scale:0.96,duration:${duration},ease:'power2.inOut'},${at});
  tl.to('${fgSel}',{scale:1.03,z:38,rotationX:-1.5,transformPerspective:1450,duration:${fgDur},ease:'power2.inOut'},${fgAt});`;
}

// #3 미키 마우징(피치 변주 SFX) + #4 오디오 더킹(BGM 자동 감쇠) 루트 오디오 믹스 생성기
export function audioMixMarkup({ bgmSrc = 'assets/audio/bgm-clay.mp3', duration = 32, duckPoints = [], sfxCues = [] } = {}) {
  const esc = (obj) => JSON.stringify(obj).replace(/"/g, '&quot;');
  const bgmAuto = {
    version: 1,
    lanes: [
      {
        target: 'volume',
        points: duckPoints.length
          ? duckPoints
          : [
              { t: 0, v: 0.36 },
              { t: 2.0, v: 0.36 },
              { t: 2.4, v: 0.2 },
              { t: 30.8, v: 0.24 },
              { t: duration, v: 0.02 },
            ],
      },
    ],
  };
  const sfxTags = sfxCues
    .map(
      (c, idx) =>
        `<audio id="sfx-${idx + 1}" class="clip" data-start="${c.t}" data-duration="${c.dur || 0.16}" data-track-index="${c.track ?? 2}" data-audio-group="sfx" data-volume="${c.vol ?? 0.52}" src="assets/audio/${c.file}"></audio>`
    )
    .join('\n');
  return `<hf-audio-group id="sfx" data-label="Mickey Mousing SFX" data-volume="0.82"></hf-audio-group>
<audio id="bgm-bed" class="clip" data-start="0" data-duration="${duration}" data-track-index="1" data-automation="${esc(bgmAuto)}" src="${bgmSrc}"></audio>
${sfxTags}`;
}

export function ambientScript(id, step, total, { customCaption = false } = {}) {
  const prev = ((step - 1) / total).toFixed(4);
  const curr = (step / total).toFixed(4);
  const capLine = customCaption
    ? ''
    : `\n  tl.fromTo('#${id}-caption',{y:22,opacity:0,scale:0.96},{y:0,opacity:1,scale:1,duration:0.48,ease:'back.out(1.4)'},0.22);`;
  return `
  tl.fromTo('#${id}-orb-a',{scale:1,x:0,y:0},{scale:1.12,x:28,y:18,duration:2.4,ease:'sine.inOut',repeat:1,yoyo:true},0);
  tl.fromTo('#${id}-orb-b',{scale:1,x:0,y:0},{scale:1.1,x:-24,y:-18,duration:2.4,ease:'sine.inOut',repeat:1,yoyo:true},0);
  tl.fromTo('#${id}-prog',{scaleX:${prev}},{scaleX:${curr},duration:0.65,ease:'power3.inOut'},0.05);${capLine}`;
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
<div id="${id}-graphics" class="clip scene-layer scene-3d-stage" data-start="0" data-duration="${duration}" data-track-index="0" data-track-kind="graphics">
  <div id="${id}-world" class="scene-layer scene-3d-world">${graphicsHtml}</div>
</div>
<div id="${id}-text" class="clip scene-layer scene-text-layer" data-start="0" data-duration="${duration}" data-track-index="1" data-track-kind="graphics">
  ${textHtml}
</div>
<div class="bg-vignette" aria-hidden="true"></div>
</div>
<script>(function(){
  const tl = gsap.timeline({ paused: true });
  const _c3d = document.getElementById('${id}-c3d');
  const _c3dState = { t: 0 };
  if (_c3d && window.Clay3D) {
    window.Clay3D.render(_c3d, '${id}', 0, '${theme}');
    tl.to(_c3dState, { t: ${duration}, duration: ${duration}, ease: 'none', onUpdate: () => window.Clay3D.render(_c3d, '${id}', _c3dState.t, '${theme}') }, 0);
  }
${motionJs}
  window.__timelines['${id}'] = tl;
})();</script>
</template>
</body>
</html>`.replace(/^[ \t]+$/gm, '');
}
