// 직접 촬영 영상 및 음성 반응형 박주임 토킹 캐릭터 클레이 PiP(화면 속 화면) 데모 장면을 생성한다.
// 실제 촬영 파일이 있으면 pipFrame({ src: 'assets/footage/presenter.mp4' })를 쓰고,
// 촬영 없이 음성·대본만 있을 때는 talkingParkPip()으로 14종 박주임 캐릭터가 입 모양·고개·손동작을 맞춰 발표한다.
import { writeFileSync } from 'node:fs';
import {
  artImg, topbar, talkingParkPip, talkingParkMotion,
  captionBar, captionMotion, ambientScript, writeSceneHtml,
} from './clay-motion.mjs';

const SUB = '음성에 맞춰 박주임이 입 모양·표정·동작을 바꾸며 함께 발표합니다';

const extraCss = `
  .pip-demo-stage{position:absolute;left:112px;top:164px;width:1360px;height:716px;overflow:hidden;will-change:transform,opacity}
  .pip-demo-body{padding:28px 36px;display:grid;grid-template-columns:1.1fr 0.9fr;gap:28px;height:calc(100% - 52px)}
  .pip-demo-left{display:flex;flex-direction:column;gap:20px}
  .pip-demo-banner{padding:24px 30px;border-radius:26px;background:linear-gradient(135deg,#DCE9FE,#EFF6FF);display:flex;align-items:center;justify-content:space-between}
  .pip-demo-banner h1{font-size:42px;font-weight:900;letter-spacing:-0.04em;line-height:1.2}
  .pip-demo-banner p{margin-top:8px;font-size:21px;font-weight:700;color:var(--clay-blue-text)}
  .pip-demo-cards{display:grid;grid-template-columns:1fr 1fr;gap:18px;flex:1}
  .pip-mini{padding:26px;display:flex;flex-direction:column;justify-content:center;gap:20px}
  .pip-mini-ico{width:72px;height:72px}
  .pip-mini strong{display:block;font-size:34px;font-weight:900;line-height:1.15;color:var(--ink-primary)}
  .pip-mini span{display:block;font-size:19px;font-weight:700;color:var(--ink-secondary);margin-top:6px}
  .pip-demo-right{padding:26px;display:flex;flex-direction:column;justify-content:space-between;gap:14px}
  .pip-step-row{display:flex;align-items:center;gap:18px;padding:20px 22px}
  .pip-step-num{width:44px;height:44px;border-radius:14px;background:var(--clay-blue);color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-size:21px;font-weight:900;flex:none;box-shadow:3px 5px 10px rgba(59,134,247,0.3),inset 2px 2px 4px rgba(255,255,255,0.35)}
  .pip-step-row b{display:block;font-size:22px;font-weight:850;color:var(--ink-primary)}
  .pip-step-row > div span{display:block;font-size:17.5px;font-weight:600;color:var(--ink-secondary);margin-top:3px}
  .pip-alt-wrap{position:absolute;right:96px;top:170px;width:320px;display:flex;flex-direction:column;align-items:center;gap:24px;will-change:transform,opacity}
  .pip-alt-wrap .pip-circle{position:relative!important;right:auto!important;top:auto!important;bottom:auto!important;width:248px;height:248px}
  .pip-alt-note{padding:9px 20px;border-radius:999px;font-size:18px;font-weight:800;color:var(--ink-secondary)}
`;

const graphicsHtml = `
  <div id="pip-demo-stage" class="clay-card-strong pip-demo-stage">
    <div class="browser-top" data-layout-ignore>
      <div class="browser-dots"><i style="background:#EE5864"></i><i style="background:#F5B82E"></i><i style="background:#22B573"></i></div>
      <div class="browser-url">webapp.parkjuim.kr · 토킹 박주임 PiP + 직접 촬영 영상 겸용</div>
    </div>
    <div class="pip-demo-body">
      <div class="pip-demo-left">
        <div class="pip-demo-banner">
          <div>
            <h1 id="pip-demo-title">토킹 박주임 &amp; <span class="hl-blue">클레이 PiP</span></h1>
            <p data-layout-ignore>웹앱 캐릭터 14종 립싱크 · 직접 촬영 영상 · 6종 자막 이펙트</p>
          </div>
        </div>
        <div class="pip-demo-cards">
          <div class="clay-card pip-mini" data-layout-ignore>
            <div class="clay-icon-badge pip-mini-ico">${artImg('chat', '음성 립싱크', '')}</div>
            <div><strong class="num">14종 립싱크</strong><span>입 모양 · 눈 깜빡임 · 동작 전환</span></div>
          </div>
          <div class="clay-card pip-mini" data-layout-ignore>
            <div class="clay-icon-badge pip-mini-ico">${artImg('camera', '직접 촬영 겸용', '')}</div>
            <div><strong class="num">6종 자막 FX</strong><span>노래방 · 말풍선 · 형광 슬랩</span></div>
          </div>
        </div>
      </div>
      <div class="clay-sunken pip-demo-right" data-layout-ignore>
        <div style="font-size:20px;font-weight:900;color:var(--ink-secondary);margin-bottom:2px">PiP &amp; 자막 모드 선택</div>
        <div class="clay-card pip-step-row"><span class="pip-step-num num">1</span><div><b>토킹 박주임 PiP</b><span>talkingParkPip({ character: 'park-8' })</span></div></div>
        <div class="clay-card pip-step-row"><span class="pip-step-num num">2</span><div><b>직접 촬영 MP4</b><span>assets/footage/presenter.mp4 자동 전환</span></div></div>
        <div class="clay-card pip-step-row"><span class="pip-step-num num">3</span><div><b>6종 자막 · 이펙트</b><span>captionBar + captionMotion 충돌 방지</span></div></div>
      </div>
    </div>
  </div>
  <div id="pip-alt" class="pip-alt-wrap" data-layout-ignore>
    ${talkingParkPip({
      id: 'pip-bubble',
      character: 'park-13',
      label: '안내 · 원형 버블',
      shape: 'circle',
      corner: 'top-right',
      backdrop: 'light',
    })}
    <span class="clay-sunken pip-alt-note">14종 표정·동작 자유 선택</span>
  </div>
  ${talkingParkPip({
    id: 'pip-speaker',
    character: 'park-8',
    label: '발표 · 박주임 (음성 연동)',
    camBadge: 'VOICE · LIVE',
    shape: 'card',
    corner: 'bottom-right',
  })}
`;

const textHtml = `
  ${topbar('pip-demo', 1, 1, '토킹 박주임 · 클레이 PiP')}
  ${captionBar('pip-demo', SUB, { style: 'karaoke-pill', speaker: '박주임', pipSafe: true })}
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
    lang: 'ko',
    title: '토킹 박주임 & 직접 촬영 · 클레이 PiP 데모',
    duration: 5,
    theme: 'day',
    extraCss,
    graphicsHtml,
    textHtml,
    motionJs,
  })
);
console.log('Built compositions/pip-demo.html (KO).');
