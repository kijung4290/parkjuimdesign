// 직접 촬영 영상용 클레이 PiP(화면 속 화면) 데모 장면을 생성한다.
// 실제 촬영 파일이 있으면 pipFrame의 src에 'assets/footage/presenter.mp4'만 넣으면 바로 교체된다.
import { writeFileSync } from 'node:fs';
import { artImg, topbar, pipFrame, pipCaptionPill, pipEnterMotion, ambientScript, writeSceneHtml } from './clay-motion.mjs';

const studioCamPlaceholder = (pose, sub) => `
  <div class="pip-media" style="position:relative;display:flex;align-items:flex-end;justify-content:center;background:radial-gradient(circle at 22% 18%, rgba(255,214,158,0.28), transparent 55%), linear-gradient(155deg,#2B3345 0%,#1B212E 100%);overflow:hidden">
    <div style="position:absolute;inset:0;background-image:radial-gradient(circle, rgba(255,255,255,0.06) 1.5px, transparent 1.5px);background-size:24px 24px"></div>
    <div style="width:205px;height:215px;margin-bottom:-6px;position:relative;z-index:2">${artImg(pose, sub)}</div>
  </div>`;

const extraCss = `
  .pip-demo-stage{position:absolute;left:112px;top:164px;width:1360px;height:734px;overflow:hidden;will-change:transform,opacity}
  .pip-demo-body{padding:30px 36px;display:grid;grid-template-columns:1.1fr 0.9fr;gap:28px;height:calc(100% - 52px)}
  .pip-demo-left{display:flex;flex-direction:column;gap:22px}
  .pip-demo-banner{padding:26px 30px;border-radius:26px;background:linear-gradient(135deg,#DCE9FE,#EFF6FF);display:flex;align-items:center;justify-content:space-between}
  .pip-demo-banner h1{font-size:44px;font-weight:900;letter-spacing:-0.04em;line-height:1.2}
  .pip-demo-banner p{margin-top:8px;font-size:22px;font-weight:700;color:var(--clay-blue-text)}
  .pip-demo-cards{display:grid;grid-template-columns:1fr 1fr;gap:18px;flex:1}
  .pip-mini{padding:28px;display:flex;flex-direction:column;justify-content:center;gap:24px}
  .pip-mini-ico{width:76px;height:76px}
  .pip-mini strong{display:block;font-size:38px;font-weight:900;line-height:1.15;color:var(--ink-primary)}
  .pip-mini span{display:block;font-size:20px;font-weight:700;color:var(--ink-secondary);margin-top:8px}
  .pip-demo-right{padding:28px;display:flex;flex-direction:column;justify-content:space-between;gap:16px}
  .pip-step-row{display:flex;align-items:center;gap:18px;padding:22px 24px}
  .pip-step-num{width:44px;height:44px;border-radius:14px;background:var(--clay-blue);color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-size:21px;font-weight:900;flex:none;box-shadow:3px 5px 10px rgba(59,134,247,0.3),inset 2px 2px 4px rgba(255,255,255,0.35)}
  .pip-step-row b{display:block;font-size:23px;font-weight:850;color:var(--ink-primary)}
  .pip-step-row > div span{display:block;font-size:18px;font-weight:600;color:var(--ink-secondary);margin-top:4px}
  .pip-alt-wrap{position:absolute;right:96px;top:174px;width:320px;display:flex;flex-direction:column;align-items:center;gap:28px;will-change:transform,opacity}
  .pip-alt-note{padding:10px 22px;border-radius:999px;font-size:19px;font-weight:800;color:var(--ink-secondary)}
`;

const graphicsHtml = `
  <div id="pip-demo-stage" class="clay-card-strong pip-demo-stage">
    <div class="browser-top" data-layout-ignore>
      <div class="browser-dots"><i style="background:#EE5864"></i><i style="background:#F5B82E"></i><i style="background:#22B573"></i></div>
      <div class="browser-url">webapp.parkjuim.kr · 화면 녹화 / 슬라이드 메인 영역</div>
    </div>
    <div class="pip-demo-body">
      <div class="pip-demo-left">
        <div class="pip-demo-banner">
          <div>
            <h1 id="pip-demo-title">화면 시연 + <span class="hl-blue">직접 촬영 PiP</span></h1>
            <p data-layout-ignore>실제 촬영 영상이나 웹캠을 점토 베젤에 바로 결합</p>
          </div>
        </div>
        <div class="pip-demo-cards">
          <div class="clay-card pip-mini" data-layout-ignore>
            <div class="clay-icon-badge pip-mini-ico">${artImg('camera', '직접 촬영', '')}</div>
            <div><strong class="num">16:9 / 1:1</strong><span>카드형 · 원형 버블 선택</span></div>
          </div>
          <div class="clay-card pip-mini" data-layout-ignore>
            <div class="clay-icon-badge pip-mini-ico">${artImg('approve', '음성 유지', '')}</div>
            <div><strong class="num">원본 음성</strong><span>data-has-audio 자동 믹싱</span></div>
          </div>
        </div>
      </div>
      <div class="clay-sunken pip-demo-right" data-layout-ignore>
        <div style="font-size:21px;font-weight:900;color:var(--ink-secondary);margin-bottom:4px">촬영 영상 넣는 방법</div>
        <div class="clay-card pip-step-row"><span class="pip-step-num num">1</span><div><b>촬영본 복사</b><span>assets/footage/presenter.mp4 배치</span></div></div>
        <div class="clay-card pip-step-row"><span class="pip-step-num num">2</span><div><b>pipFrame 연결</b><span>src·shape·corner 옵션 지정</span></div></div>
        <div class="clay-card pip-step-row"><span class="pip-step-num num">3</span><div><b>자막 충돌 방지</b><span>우하단 PiP 시 자막은 좌측 정렬</span></div></div>
      </div>
    </div>
  </div>
  <div id="pip-alt" class="pip-alt-wrap" data-layout-ignore>
    <div class="pip-shell pip-circle pip-speaking" style="position:relative;right:auto;bottom:auto;width:248px;height:248px">
      <div class="pip-viewport">${studioCamPlaceholder('park-8', '원형 웹캠 버블 예시')}</div>
      <div class="pip-tag"><span class="pip-rec-dot"></span><span>원형 버블형</span></div>
    </div>
    <span class="clay-sunken pip-alt-note">옵션: shape: 'circle'</span>
  </div>
  ${pipFrame({
    id: 'pip-speaker',
    label: '직접 촬영 · 박주임',
    camBadge: 'REC · 1080p',
    shape: 'card',
    corner: 'bottom-right',
    speaking: true,
    placeholderHtml: studioCamPlaceholder('park-12', '카드형 PiP 예시'),
  })}
`;

const textHtml = `
  ${topbar('pip-demo', 1, 1, '직접 촬영 · PiP 모드')}
  ${pipCaptionPill('pip-demo', '발표·화면 시연 위에 직접 촬영한 영상을 점토 프레임으로 얹습니다')}
`;

const motionJs = `
  ${ambientScript('pip-demo', 1, 1)}
  tl.fromTo('#pip-demo-stage',{y:30,opacity:0},{y:0,opacity:1,duration:0.6,ease:'power3.out'},0.05);
  tl.fromTo('#pip-alt',{scale:0.84,opacity:0},{scale:1,opacity:1,duration:0.55,ease:'back.out(1.5)'},0.22);
  ${pipEnterMotion('pip-speaker', 0.34)}
`;

writeFileSync(
  'compositions/pip-demo.html',
  writeSceneHtml({
    id: 'pip-demo',
    lang: 'ko',
    title: '직접 촬영 영상 · 클레이 PiP 데모',
    duration: 5,
    theme: 'day',
    extraCss,
    graphicsHtml,
    textHtml,
    motionJs,
  })
);
console.log('Built compositions/pip-demo.html (KO).');
