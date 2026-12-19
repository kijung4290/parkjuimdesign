// Generates the Clay Picture-in-Picture (PiP) demo composition featuring Talking Park Juim (14 rigged characters) + self-filmed footage support.
import { writeFileSync } from 'node:fs';
import {
  artImg, topbar, talkingParkPip, talkingParkMotion,
  captionBar, captionMotion, ambientScript, writeSceneHtml,
} from './clay-motion.mjs';

const SUB = 'Park Juim lip-syncs and switches poses in time with your voiceover';

const extraCss = `
  .pip-demo-stage{position:absolute;left:112px;top:164px;width:1360px;height:716px;overflow:hidden;will-change:transform,opacity}
  .pip-demo-body{padding:28px 36px;display:grid;grid-template-columns:1.1fr 0.9fr;gap:28px;height:calc(100% - 52px)}
  .pip-demo-left{display:flex;flex-direction:column;gap:20px}
  .pip-demo-banner{padding:24px 30px;border-radius:26px;background:linear-gradient(135deg,#DCE9FE,#EFF6FF);display:flex;align-items:center;justify-content:space-between}
  .pip-demo-banner h1{font-size:39px;font-weight:900;letter-spacing:-0.035em;line-height:1.2}
  .pip-demo-banner p{margin-top:8px;font-size:20px;font-weight:700;color:var(--clay-blue-text)}
  .pip-demo-cards{display:grid;grid-template-columns:1fr 1fr;gap:18px;flex:1}
  .pip-mini{padding:26px;display:flex;flex-direction:column;justify-content:center;gap:20px}
  .pip-mini-ico{width:72px;height:72px}
  .pip-mini strong{display:block;font-size:32px;font-weight:900;line-height:1.15;color:var(--ink-primary)}
  .pip-mini span{display:block;font-size:18.5px;font-weight:700;color:var(--ink-secondary);margin-top:6px}
  .pip-demo-right{padding:26px;display:flex;flex-direction:column;justify-content:space-between;gap:14px}
  .pip-step-row{display:flex;align-items:center;gap:18px;padding:20px 22px}
  .pip-step-num{width:44px;height:44px;border-radius:14px;background:var(--clay-blue);color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-size:21px;font-weight:900;flex:none;box-shadow:3px 5px 10px rgba(59,134,247,0.3),inset 2px 2px 4px rgba(255,255,255,0.35)}
  .pip-step-row b{display:block;font-size:21px;font-weight:850;color:var(--ink-primary)}
  .pip-step-row > div span{display:block;font-size:17px;font-weight:600;color:var(--ink-secondary);margin-top:3px}
  .pip-alt-wrap{position:absolute;right:96px;top:170px;width:320px;display:flex;flex-direction:column;align-items:center;gap:24px;will-change:transform,opacity}
  .pip-alt-wrap .pip-circle{position:relative!important;right:auto!important;top:auto!important;bottom:auto!important;width:248px;height:248px}
  .pip-alt-note{padding:9px 20px;border-radius:999px;font-size:17.5px;font-weight:800;color:var(--ink-secondary)}
`;

const graphicsHtml = `
  <div id="pip-demo-stage" class="clay-card-strong pip-demo-stage">
    <div class="browser-top" data-layout-ignore>
      <div class="browser-dots"><i style="background:#EE5864"></i><i style="background:#F5B82E"></i><i style="background:#22B573"></i></div>
      <div class="browser-url">webapp.parkjuim.kr · Talking Park Juim PiP + Self-Filmed Video</div>
    </div>
    <div class="pip-demo-body">
      <div class="pip-demo-left">
        <div class="pip-demo-banner">
          <div>
            <h1 id="pip-demo-title">Talking Park Juim &amp; <span class="hl-blue">Clay PiP</span></h1>
            <p data-layout-ignore>14 rigged characters with lip-sync · webcam footage · 6 caption FX</p>
          </div>
        </div>
        <div class="pip-demo-cards">
          <div class="clay-card pip-mini" data-layout-ignore>
            <div class="clay-icon-badge pip-mini-ico">${artImg('chat', 'Voice Lip-Sync', '')}</div>
            <div><strong class="num">14 Poses</strong><span>Mouth · Blink · Head &amp; Props</span></div>
          </div>
          <div class="clay-card pip-mini" data-layout-ignore>
            <div class="clay-icon-badge pip-mini-ico">${artImg('camera', 'Caption FX', '')}</div>
            <div><strong class="num">6 Caption FX</strong><span>Karaoke · Bubble · Highlight Slab</span></div>
          </div>
        </div>
      </div>
      <div class="clay-sunken pip-demo-right" data-layout-ignore>
        <div style="font-size:19px;font-weight:900;color:var(--ink-secondary);margin-bottom:2px">Choose PiP &amp; Caption Mode</div>
        <div class="clay-card pip-step-row"><span class="pip-step-num num">1</span><div><b>Talking Park Juim</b><span>talkingParkPip({ character: 'park-8' })</span></div></div>
        <div class="clay-card pip-step-row"><span class="pip-step-num num">2</span><div><b>Filmed Webcam MP4</b><span>Drop assets/footage/presenter.mp4</span></div></div>
        <div class="clay-card pip-step-row"><span class="pip-step-num num">3</span><div><b>6 Caption Designs</b><span>captionBar + captionMotion auto-safe</span></div></div>
      </div>
    </div>
  </div>
  <div id="pip-alt" class="pip-alt-wrap" data-layout-ignore>
    ${talkingParkPip({
      id: 'pip-bubble',
      character: 'park-13',
      label: 'Guide · Bubble PiP',
      shape: 'circle',
      corner: 'top-right',
      backdrop: 'light',
    })}
    <span class="clay-sunken pip-alt-note">14 expressions &amp; poses</span>
  </div>
  ${talkingParkPip({
    id: 'pip-speaker',
    character: 'park-8',
    label: 'Presenter · Park Juim',
    camBadge: 'VOICE · LIVE',
    shape: 'card',
    corner: 'bottom-right',
  })}
`;

const textHtml = `
  ${topbar('pip-demo', 1, 1, 'Talking Avatar · Clay PiP')}
  ${captionBar('pip-demo', SUB, { style: 'karaoke-pill', speaker: 'Park Juim', pipSafe: true })}
`;

const motionJs = `
  ${ambientScript('pip-demo', 1, 1, { customCaption: true })}
  tl.fromTo('#pip-demo-stage',{y:30,opacity:0},{y:0,opacity:1,duration:0.6,ease:'power3.out'},0.05);
  ${talkingParkMotion('pip-bubble', { script: SUB, poses: [{ at: 0, pose: 'park-13' }, { at: 2.4, pose: 'park-4' }], enterAt: 0.2, blinkOffset: 0.3 })}
  ${talkingParkMotion('pip-speaker', { script: SUB, poses: [{ at: 0, pose: 'park-8' }, { at: 2.5, pose: 'park-12' }], enterAt: 0.32, blinkOffset: 1.1 })}
  ${captionMotion('pip-demo', { effect: 'word-karaoke', at: 0.22, talkStart: 0.36, talkDuration: 3.85 })}
`;

writeFileSync(
  'compositions/pip-demo.html',
  writeSceneHtml({
    id: 'pip-demo',
    lang: 'en',
    title: 'Talking Park Juim & Self-Filmed · Clay PiP Demo',
    duration: 5,
    theme: 'day',
    extraCss,
    graphicsHtml,
    textHtml,
    motionJs,
  })
);
console.log('Built compositions/pip-demo.html (EN).');
