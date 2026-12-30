import { writeFileSync } from 'node:fs';
import {
  artImg, topbar, captionPill, captionBar, captionMotion,
  talkingPip, talkingMotion,
  cursorSvg, ambientScript, writeSceneHtml,
  disneySquashPop, staggerBlurIn, slowDrift, parallaxDrift, speedRampScale,
  hardCutPunch3d, dollyZoom3d, typewriterCue, stopMotionStep,
  card3dEnter, flip3dPop, camera3dOrbit,
} from './clay-motion.mjs';

const TOTAL = 6;
const themeArg = process.argv.find((a) => a.startsWith('--theme='))?.split('=')[1] || process.env.CLAY_THEME || 'day';
const THEME = themeArg === 'dark' || themeArg === 'night' ? 'night' : 'day';
const ROOT_BG = THEME === 'night' ? '#1B1F27' : '#ECEEF2';

const scenes = [
  // 01. 시작 — Split Bento Hero + Animated Flow Path + Count-Up KPI
  {
    id: 'people',
    step: 1,
    chapter: '시작',
    title: '마을의 변화는, 사람에서 시작됩니다',
    sub: '복지관 지역조직화 · 먼저 골목으로 찾아갑니다',
    extraCss: `
      .p-left{position:absolute;left:112px;top:210px;width:770px}
      .p-h1{font-size:80px;font-weight:900;line-height:1.18;letter-spacing:-0.045em}
      .p-desc{margin-top:26px;font-size:30px;font-weight:600;line-height:1.45;color:var(--ink-secondary);letter-spacing:-0.02em}
      .p-kpis{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:44px;width:720px}
      .p-kpi{padding:26px 28px;display:flex;align-items:center;gap:20px;will-change:transform,opacity}
      .p-kpi-ico{width:76px;height:76px;flex:none}
      .p-kpi-num{font-size:48px;font-weight:900;line-height:1.1;color:var(--ink-primary)}
      .p-kpi-lbl{font-size:21px;font-weight:700;color:var(--ink-secondary);margin-top:4px}
      .p-stage{position:absolute;left:940px;top:186px;width:868px;height:706px;padding:34px;overflow:visible;transform-style:preserve-3d;will-change:transform,opacity}
      .p-stage-head{display:flex;align-items:center;justify-content:space-between}
      .p-live{display:inline-flex;align-items:center;gap:10px;padding:10px 20px;border-radius:999px;background:var(--clay-green-soft);color:var(--clay-green-text);font-size:20px;font-weight:800}
      .p-live i{width:11px;height:11px;border-radius:50%;background:var(--clay-green);display:block}
      .p-avatar-box{position:absolute;left:38px;top:164px;width:308px;height:396px;padding:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;will-change:transform,opacity}
      .p-avatar-img{width:236px;height:248px}
      .p-avatar-tag{margin-top:14px;padding:9px 22px;border-radius:999px;background:var(--clay-blue-soft);color:var(--clay-blue-text);font-size:21px;font-weight:800}
      .p-center-box{position:absolute;right:38px;top:210px;width:326px;height:348px;padding:26px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;will-change:transform,opacity}
      .p-center-ico{width:132px;height:132px}
      .p-center-title{font-size:34px;font-weight:900;letter-spacing:-0.03em}
      .p-center-sub{font-size:22px;font-weight:600;color:var(--ink-secondary)}
      .p-float-chip{position:absolute;left:286px;top:594px;will-change:transform,opacity}
      .p-flow{position:absolute;inset:0;width:868px;height:706px;pointer-events:none}
    `,
    graphicsHtml: `
      <div id="people-stage" class="clay-card-strong p-stage">
        <div class="p-stage-head" data-layout-ignore>
          <span class="clay-pill clay-pill-soft" style="font-size:21px;padding:10px 20px">마을 현장 연결</span>
          <span class="p-live"><i></i>찾아가는 복지관</span>
        </div>
        <svg class="p-flow" viewBox="0 0 868 706" fill="none" aria-hidden="true">
          <path id="people-arc" d="M 358 346 C 398 272, 444 272, 486 346" stroke="#3B86F7" stroke-width="6" stroke-linecap="round" stroke-dasharray="190" stroke-dashoffset="190"/>
          <circle id="people-dot" cx="486" cy="346" r="9" fill="#3B86F7"/>
        </svg>
        <div id="people-worker" class="clay-sunken p-avatar-box z-pop">
          <div class="p-avatar-img">${artImg('neighbor-13', '안내하는 사회복지사')}</div>
          <span class="p-avatar-tag" data-layout-ignore>사회복지사</span>
        </div>
        <div id="people-center" class="clay-card p-center-box z-pop">
          <div class="clay-icon-badge p-center-ico">${artImg('home', '복지관', '')}</div>
          <div class="p-center-title">우리 동네 복지관</div>
          <div class="p-center-sub" data-layout-ignore>이웃 곁으로 한 걸음</div>
        </div>
        <div id="people-chip" class="clay-pill clay-pill-blue p-float-chip z-front">먼저, 찾아갑니다 →</div>
      </div>`,
    textHtml: `
      ${topbar('people', 1, TOTAL, '시작')}
      <div class="p-left">
        <h1 id="people-title" class="p-h1">
          <span class="k-mask"><span id="people-l1" class="k-line">마을의 변화는,</span></span>
          <span class="k-mask"><span id="people-l2" class="k-line hl-blue">사람에서 시작됩니다</span></span>
        </h1>
        <p id="people-desc" class="p-desc">기관 안에서 기다리지 않고<br>먼저 골목으로 나가 이웃을 만납니다</p>
        <div class="p-kpis">
          <div id="people-kpi1" class="clay-card p-kpi">
            <div class="clay-icon-badge p-kpi-ico">${artImg('people', '이웃', '')}</div>
            <div><div id="people-c1" class="p-kpi-num num">0</div><div class="p-kpi-lbl" data-layout-ignore>연결된 이웃</div></div>
          </div>
          <div id="people-kpi2" class="clay-card p-kpi">
            <div class="clay-icon-badge p-kpi-ico">${artImg('location', '골목', '')}</div>
            <div><div id="people-c2" class="p-kpi-num num">0</div><div class="p-kpi-lbl" data-layout-ignore>찾아가는 골목</div></div>
          </div>
        </div>
      </div>
      ${captionBar('people', '복지관 지역조직화 · 먼저 골목으로 찾아갑니다', { style: 'yt-dialogue' })}`,
    motionJs: `
      ${ambientScript('people', 1, TOTAL, { customCaption: true })}
      ${captionMotion('people', { effect: 'still', at: 0.2, talkStart: 0.35, talkDuration: 3.9 })}
      ${camera3dOrbit('#people-world', { ryFrom: -3.2, ryTo: 3.4, rxFrom: 1.8, rxTo: -1.4, zFrom: -24, zTo: 18, at: 0.02, duration: 4.55 })}
      tl.fromTo('#people-l1',{y:'110%'},{y:'0%',duration:0.62,ease:'power4.out'},0.05);
      tl.fromTo('#people-l2',{y:'110%'},{y:'0%',duration:0.68,ease:'power4.out'},0.16);
      tl.fromTo('#people-desc',{y:20,opacity:0},{y:0,opacity:1,duration:0.5,ease:'power3.out'},0.32);
      ${flip3dPop("['#people-kpi1','#people-kpi2']", 0.42, { axis: 'X', angle: -56, z: -90, stagger: 0.14 })}
      const k1={v:0}, k2={v:0};
      tl.to(k1,{v:128,duration:1.35,ease:'power2.out',onUpdate:()=>{const el=document.getElementById('people-c1');if(el)el.textContent=Math.round(k1.v)+'+';}},0.5);
      tl.to(k2,{v:12,duration:1.15,ease:'power2.out',onUpdate:()=>{const el=document.getElementById('people-c2');if(el)el.textContent=Math.round(k2.v)+'곳';}},0.62);
      ${card3dEnter('#people-stage', 0.12, { x: 85, y: 18, z: -170, rx: 8, ry: -20, toRx: 1.5, toRy: -4, duration: 0.68, blurFeId: 'people-mblur-fe' })}
      ${disneySquashPop('#people-worker', 0.34)}
      tl.fromTo('#people-center',{y:-48,scale:0.88,opacity:0},{y:0,scale:1,opacity:1,duration:0.78,ease:'bounce.out'},0.52);
      tl.fromTo('#people-arc',{strokeDashoffset:190},{strokeDashoffset:0,duration:0.65,ease:'power3.inOut'},0.92);
      tl.fromTo('#people-dot',{scale:0,opacity:0,transformOrigin:'50% 50%'},{scale:1,opacity:1,duration:0.32,ease:'back.out(2)'},1.45);
      tl.fromTo('#people-chip',{y:24,scale:0.86,opacity:0},{y:0,scale:1,opacity:1,duration:0.48,ease:'back.out(1.6)'},1.25);
      ${parallaxDrift('#people-grid', '#people-stage', '#people-center', { shift: 24, at: 1.35, duration: 3.2 })}
      ${stopMotionStep('#people-chip', 1.85, { y: -8, rot: -2, duration: 0.72, repeat: 3 })}
      tl.to('#people-world',{x:-55,rotationY:12,opacity:0,duration:0.26,ease:'power3.in'},4.72);
    `,
  },

  // 02. 경청 — Live Clay Chat Feed + Sound-Wave Equalizer
  {
    id: 'listen',
    step: 2,
    chapter: '경청',
    title: '먼저 주민의 이야기를 듣고',
    sub: '불편한 점, 바라는 일, 동네의 가능성을 함께 듣습니다',
    extraCss: `
      .l-left{position:absolute;left:112px;top:196px;width:690px}
      .l-h1{font-size:76px;font-weight:900;line-height:1.18;letter-spacing:-0.045em}
      .l-card{position:absolute;left:112px;top:418px;width:676px;height:470px;padding:34px;display:flex;align-items:center;gap:28px;transform-style:preserve-3d;will-change:transform,opacity}
      .l-avatar{width:250px;height:262px;flex:none;will-change:transform}
      .l-info{flex:1;display:flex;flex-direction:column;gap:18px}
      .l-badge{display:inline-flex;align-items:center;gap:10px;align-self:flex-start;padding:10px 18px;border-radius:999px;background:var(--clay-blue-soft);color:var(--clay-blue-text);font-size:20px;font-weight:800}
      .l-eq{display:flex;align-items:flex-end;justify-content:center;gap:14px;height:66px;padding:12px 20px;border-radius:18px}
      .l-eq i{display:block;width:13px;height:42px;border-radius:999px;background:var(--clay-blue);transform-origin:bottom center;will-change:transform}
      .l-note{font-size:25px;font-weight:700;color:var(--ink-secondary);line-height:1.4}
      .l-feed{position:absolute;left:844px;top:186px;width:964px;height:702px;padding:34px;display:flex;flex-direction:column;gap:20px;transform-style:preserve-3d;will-change:transform,opacity}
      .l-feed-head{display:flex;align-items:center;justify-content:space-between;padding-bottom:14px;border-bottom:2px solid rgba(140,152,172,0.18)}
      .l-feed-title{display:flex;align-items:center;gap:14px;font-size:28px;font-weight:900}
      .l-feed-title img{width:42px;height:42px}
      .l-bubbles{display:flex;flex-direction:column;gap:20px;margin-top:6px}
      .l-msg{display:flex;align-items:center;gap:20px;padding:24px 28px;will-change:transform,opacity}
      .l-msg-ico{width:68px;height:68px;flex:none}
      .l-msg-body{flex:1}
      .l-msg-who{font-size:19px;font-weight:800;color:var(--ink-muted);margin-bottom:4px}
      .l-msg-txt{font-size:28px;font-weight:800;color:var(--ink-primary);letter-spacing:-0.02em}
      .l-tag{padding:8px 16px;border-radius:999px;font-size:19px;font-weight:800;white-space:nowrap}
      .l-tag-y{background:var(--clay-yellow-soft);color:var(--clay-yellow-text)}
      .l-tag-b{background:var(--clay-blue-soft);color:var(--clay-blue-text)}
      .l-tag-g{background:var(--clay-green-soft);color:var(--clay-green-text)}
      .l-react{position:absolute;right:34px;bottom:28px;will-change:transform,opacity}
    `,
    graphicsHtml: `
      <div id="listen-card" class="clay-card-strong l-card">
        <div id="listen-worker" class="l-avatar">${artImg('neighbor-5', '경청하는 사회복지사')}</div>
        <div class="l-info" data-layout-ignore>
          <span class="l-badge">● 실시간 경청 중</span>
          <div class="clay-sunken l-eq" aria-hidden="true">
            <i id="eq1"></i><i id="eq2"></i><i id="eq3"></i><i id="eq4"></i><i id="eq5"></i><i id="eq6"></i><i id="eq7"></i>
          </div>
          <p class="l-note">일상 속 작은 목소리부터<br>꼼꼼하게 기록합니다</p>
        </div>
      </div>
      <div id="listen-feed" class="clay-card-strong l-feed">
        <div class="l-feed-head">
          <div class="l-feed-title">${artImg('chat', '대화', '')}<span>우리 동네 이야기 피드</span></div>
          <span class="clay-pill clay-pill-soft" data-layout-ignore style="font-size:20px;padding:8px 18px">오늘 3건의 목소리</span>
        </div>
        <div class="l-bubbles">
          <div id="listen-m1" class="clay-card l-msg">
            <div class="clay-icon-badge l-msg-ico">${artImg('person', '주민', '')}</div>
            <div class="l-msg-body"><div class="l-msg-who" data-layout-ignore>앞집 이웃</div><div class="l-msg-txt">“저녁 골목길이 조금 어두워요”</div></div>
            <span class="l-tag l-tag-y" data-layout-ignore>안전</span>
          </div>
          <div id="listen-m2" class="clay-card l-msg">
            <div class="clay-icon-badge l-msg-ico">${artImg('idea', '아이디어', '')}</div>
            <div class="l-msg-body"><div class="l-msg-who" data-layout-ignore>학부모 주민</div><div class="l-msg-txt">“아이들이 함께 놀 공간이 필요해요”</div></div>
            <span class="l-tag l-tag-b" data-layout-ignore>돌봄</span>
          </div>
          <div id="listen-m3" class="clay-card l-msg">
            <div class="clay-icon-badge l-msg-ico">${artImg('heart', '돌봄', '')}</div>
            <div class="l-msg-body"><div class="l-msg-who" data-layout-ignore>통장님</div><div id="listen-m3-txt" class="l-msg-txt">“혼자 계신 어르신 안부를 나누고 싶어요”</div></div>
            <span class="l-tag l-tag-g" data-layout-ignore>안부</span>
          </div>
        </div>
        <div id="listen-react" class="clay-pill clay-pill-green l-react z-front">✓ 이웃의 목소리 기록 완료</div>
      </div>`,
    textHtml: `
      ${topbar('listen', 2, TOTAL, '경청')}
      <div class="l-left">
        <h1 id="listen-title" class="l-h1">
          <span class="k-mask"><span id="listen-l1" class="k-line">먼저 주민의</span></span>
          <span class="k-mask"><span id="listen-l2" class="k-line hl-blue">이야기를 듣고</span></span>
        </h1>
      </div>
      ${captionBar('listen', '불편한 점, 바라는 일, 동네의 가능성을 함께 듣습니다', { style: 'yt-interview', speaker: '사회복지사' })}`,
    motionJs: `
      ${ambientScript('listen', 2, TOTAL, { customCaption: true })}
      ${captionMotion('listen', { effect: 'mask-slide', at: 0.2 })}
      ${camera3dOrbit('#listen-world', { ryFrom: 3.0, ryTo: -3.2, rxFrom: 1.6, rxTo: -1.2, zFrom: -22, zTo: 16, at: 0.02, duration: 4.55 })}
      tl.fromTo('#listen-l1',{y:'110%'},{y:'0%',duration:0.6,ease:'power4.out'},0.05);
      tl.fromTo('#listen-l2',{y:'110%'},{y:'0%',duration:0.66,ease:'power4.out'},0.16);
      ${card3dEnter('#listen-card', 0.18, { x: -70, y: 24, z: -155, rx: 8, ry: 20, toRx: 1.2, toRy: 4.5, duration: 0.66 })}
      ${disneySquashPop('#listen-worker', 0.36)}
      ${card3dEnter('#listen-feed', 0.14, { x: 80, y: 18, z: -170, rx: 8, ry: -20, toRx: 1.2, toRy: -4.2, duration: 0.66, blurFeId: 'listen-mblur-fe' })}
      ${flip3dPop("['#listen-m1','#listen-m2','#listen-m3']", 0.52, { axis: 'X', angle: -34, z: -70, y: 26, stagger: 0.52, duration: 0.56, blur: 7 })}
      ${typewriterCue('#listen-m3-txt', '“혼자 계신 어르신 안부를 나누고 싶어요”', 1.65, 1.05)}
      tl.fromTo('#listen-react',{scale:0.7,y:18,opacity:0},{scale:1,y:0,opacity:1,duration:0.48,ease:'back.out(1.8)'},2.72);
      const eqH = [0.65, 0.95, 0.55, 1.0, 0.72, 0.9, 0.58];
      eqH.forEach((h, i) => {
        tl.fromTo('#eq'+(i+1),{scaleY:0.28},{scaleY:h,duration:0.32+i*0.03,ease:'sine.inOut',repeat:7,yoyo:true},0.4+i*0.06);
      });
      tl.to('#listen-worker',{rotation:4,transformOrigin:'50% 85%',duration:0.55,ease:'power3.inOut',repeat:1,yoyo:true},1.55);
      tl.to('#listen-world',{x:-55,rotationY:12,opacity:0,duration:0.26,ease:'power3.in'},4.72);
    `,
  },

  // 03. 모임 — Interactive Clay Checklist + Driven Cursor Click + Ripple
  {
    id: 'gather',
    step: 3,
    chapter: '모임',
    title: '같은 관심을 가진 이웃을 모읍니다',
    sub: '주민모임과 주민의 계획을 함께 세웁니다',
    extraCss: `
      .g-top{position:absolute;left:112px;top:174px;width:960px}
      .g-h1{font-size:72px;font-weight:900;line-height:1.18;letter-spacing:-0.045em}
      .g-board{position:absolute;left:112px;top:314px;width:916px;height:576px;padding:34px;transform-style:preserve-3d;will-change:transform,opacity}
      .g-bhead{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}
      .g-btitle{display:flex;align-items:center;gap:14px;font-size:28px;font-weight:900}
      .g-btitle img{width:42px;height:42px}
      .g-bar-track{height:16px;border-radius:999px;padding:3px;margin-bottom:24px;overflow:hidden}
      .g-bar-fill{width:100%;height:100%;border-radius:999px;background:linear-gradient(90deg,#22B573,#38D38D);transform-origin:left center;will-change:transform}
      .g-rows{display:flex;flex-direction:column;gap:18px}
      .g-row{position:relative;display:flex;align-items:center;gap:20px;padding:22px 26px;height:112px;will-change:transform,opacity}
      .g-box{position:relative;width:46px;height:46px;border-radius:14px;flex:none;display:grid;place-items:center}
      .g-tick{position:absolute;inset:0;border-radius:14px;background:var(--clay-green);color:#fff;display:grid;place-items:center;font-size:26px;font-weight:900;box-shadow:3px 5px 12px rgba(34,181,115,0.32),inset 2px 2px 4px rgba(255,255,255,0.35);will-change:transform,opacity}
      .g-rtxt{font-size:28px;font-weight:800;flex:1;letter-spacing:-0.02em}
      .g-rtag{padding:8px 16px;border-radius:999px;background:var(--clay-blue-soft);color:var(--clay-blue-text);font-size:19px;font-weight:800}
      .g-right{position:absolute;left:1076px;top:200px;width:732px;display:flex;flex-direction:column;gap:24px}
      .g-team{padding:32px;height:420px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;transform-style:preserve-3d;will-change:transform,opacity}
      .g-faces{display:flex;align-items:flex-end;justify-content:center;gap:16px}
      .g-face{width:205px;height:215px;will-change:transform}
      .g-face-mid{width:236px;height:248px;will-change:transform}
      .g-mini-grid{display:grid;grid-template-columns:1fr 1fr;gap:22px}
      .g-mini{padding:24px;display:flex;align-items:center;gap:16px;will-change:transform,opacity}
      .g-mini-ico{width:64px;height:64px;flex:none}
      .g-mini strong{display:block;font-size:23px;font-weight:850}
      .g-mini span{display:block;font-size:18px;font-weight:600;color:var(--ink-secondary);margin-top:2px}
    `,
    graphicsHtml: `
      <div id="gather-board" class="clay-card-strong g-board">
        <div class="g-bhead">
          <div class="g-btitle">${artImg('list', '체크리스트', '')}<span>우리 동네 주민모임 계획</span></div>
          <span id="gather-pct" class="clay-pill clay-pill-soft num" data-layout-ignore style="font-size:22px;padding:8px 20px">0%</span>
        </div>
        <div class="clay-sunken g-bar-track"><div id="gather-bar" class="g-bar-fill"></div></div>
        <div class="g-rows">
          <div id="gather-r1" class="clay-card g-row">
            <div class="clay-sunken g-box"><div id="gather-t1" class="g-tick tick">✓</div></div>
            <div class="g-rtxt">우리 동네에 필요한 일 나누기</div>
            <span class="g-rtag" data-layout-ignore>의제 발굴</span>
          </div>
          <div id="gather-r2" class="clay-card g-row">
            <div class="clay-sunken g-box"><div id="gather-t2" class="g-tick tick">✓</div></div>
            <div class="g-rtxt">관심사가 같은 주민 모임 꾸리기</div>
            <span class="g-rtag" data-layout-ignore>모임 결성</span>
          </div>
          <div id="gather-r3" class="clay-card g-row">
            <div class="clay-sunken g-box"><div id="gather-t3" class="g-tick tick">✓</div></div>
            <div class="g-rtxt">실천 날짜와 역할 함께 정하기</div>
            <span class="g-rtag" data-layout-ignore>계획 수립</span>
          </div>
        </div>
      </div>
      <div class="g-right">
        <div id="gather-team" class="clay-card-strong g-team">
          <span class="clay-pill clay-pill-blue">같이 해볼까요?</span>
          <div class="g-faces">
            <div id="gather-f1" class="g-face">${artImg('neighbor-1', '이웃 1')}</div>
            <div id="gather-f2" class="g-face-mid">${artImg('neighbor-2', '이웃 2')}</div>
            <div id="gather-f3" class="g-face">${artImg('neighbor-3', '이웃 3')}</div>
          </div>
        </div>
        <div class="g-mini-grid" data-layout-ignore>
          <div id="gather-m1" class="clay-card g-mini">
            <div class="clay-icon-badge g-mini-ico">${artImg('calendar', '일정', '')}</div>
            <div><strong>정기 모임</strong><span>매주 이웃과 함께</span></div>
          </div>
          <div id="gather-m2" class="clay-card g-mini">
            <div class="clay-icon-badge g-mini-ico">${artImg('people', '주민', '')}</div>
            <div><strong>주민 기획</strong><span>스스로 결정하는 계획</span></div>
          </div>
        </div>
      </div>
      <div id="gather-rip1" class="click-ripple" style="left:168px;top:492px"></div>
      <div id="gather-rip2" class="click-ripple" style="left:168px;top:622px"></div>
      <div id="gather-rip3" class="click-ripple" style="left:168px;top:752px"></div>
      ${cursorSvg('gather-cursor')}`,
    textHtml: `
      ${topbar('gather', 3, TOTAL, '모임')}
      <div class="g-top">
        <h1 id="gather-title" class="g-h1">
          <span class="k-mask"><span id="gather-l1" class="k-line">같은 관심을 가진 <span class="hl-blue">이웃을 모읍니다</span></span></span>
        </h1>
      </div>
      ${captionBar('gather', '주민모임과 주민의 계획을 함께 세웁니다', { style: 'yt-shorts' })}`,
    motionJs: `
      ${ambientScript('gather', 3, TOTAL, { customCaption: true })}
      ${captionMotion('gather', { effect: 'word-karaoke', at: 0.2 })}
      ${camera3dOrbit('#gather-world', { ryFrom: -3.2, ryTo: 3.2, rxFrom: 1.8, rxTo: -1.2, zFrom: -22, zTo: 16, at: 0.02, duration: 4.55 })}
      tl.fromTo('#gather-l1',{y:'110%'},{y:'0%',duration:0.62,ease:'power4.out'},0.05);
      ${card3dEnter('#gather-board', 0.14, { x: -65, y: 30, z: -165, rx: 10, ry: 18, toRx: 1.5, toRy: 3.6, duration: 0.66 })}
      ${staggerBlurIn("['#gather-r1','#gather-r2','#gather-r3']", 0.28, { stagger: 0.11, y: 20, blur: 6, duration: 0.46 })}
      ${card3dEnter('#gather-team', 0.22, { x: 75, y: 20, z: -165, rx: 8, ry: -20, toRx: 1.2, toRy: -4.2, duration: 0.66 })}
      ${flip3dPop("['#gather-m1','#gather-m2']", 0.48, { axis: 'Y', angle: -58, z: -85, y: 20, stagger: 0.14, duration: 0.54, blur: 6 })}
      tl.set(['#gather-t1','#gather-t2','#gather-t3'],{scale:0,opacity:0});
      tl.set(['#gather-rip1','#gather-rip2','#gather-rip3'],{scale:0.3,opacity:0});
      tl.set('#gather-bar',{scaleX:0});
      // 구동 커서: 이즈 인 아웃(S자 곡선) 이동 → 3D Z축 눌림 압축 → 체크 스프링 + 진행률
      tl.fromTo('#gather-cursor',{x:420,y:860,opacity:0},{x:192,y:514,opacity:1,duration:0.62,ease:'power3.inOut'},0.45);
      const pct = { v: 0 };
      const clickRow = (idx, t, cy, nextPct) => {
        tl.to(['#gather-cursor','#gather-r'+idx],{scale:0.94,z:-16,duration:0.09,ease:'power2.in'},t);
        tl.to(['#gather-cursor','#gather-r'+idx],{scale:1,z:18,duration:0.22,ease:'back.out(2)'},t+0.09);
        tl.fromTo('#gather-rip'+idx,{scale:0.3,opacity:0.95},{scale:1.9,opacity:0,duration:0.45,ease:'power2.out'},t+0.06);
        tl.fromTo('#gather-t'+idx,{scale:0,opacity:0},{scale:1,opacity:1,duration:0.34,ease:'back.out(2)'},t+0.08);
        tl.to('#gather-bar',{scaleX:nextPct/100,duration:0.42,ease:'power3.inOut'},t+0.1);
        tl.to(pct,{v:nextPct,duration:0.4,ease:'power2.out',onUpdate:()=>{const el=document.getElementById('gather-pct');if(el)el.textContent=Math.round(pct.v)+'%';}},t+0.1);
        if (idx < 3) tl.to('#gather-cursor',{x:192,y:cy+130,duration:0.46,ease:'power3.inOut'},t+0.42);
      };
      clickRow(1, 1.12, 514, 34);
      clickRow(2, 2.02, 644, 68);
      clickRow(3, 2.92, 774, 100);
      tl.to('#gather-cursor',{x:340,y:860,opacity:0,duration:0.45,ease:'power3.in'},3.55);
      ${stopMotionStep('#gather-f2', 3.05, { y: -12, rot: 3, duration: 0.65, repeat: 1 })}
      tl.to('#gather-world',{x:-55,rotationY:12,opacity:0,duration:0.26,ease:'power3.in'},4.72);
    `,
  },

  // 04. 연결 — Center-Outward Ecosystem Network Hub + Animated Signal Paths
  {
    id: 'connect',
    step: 4,
    chapter: '연결',
    title: '주민·가게·기관의 힘을 연결하고',
    sub: '마을 안의 사람과 자원을 하나의 네트워크로 잇습니다',
    extraCss: `
      .c-head{position:absolute;left:160px;right:160px;top:154px;text-align:center}
      .c-h1{font-size:72px;font-weight:900;line-height:1.18;letter-spacing:-0.045em}
      .c-hub-wrap{position:absolute;left:792px;top:418px;width:336px;height:336px;display:grid;place-items:center}
      .c-ring{position:absolute;inset:-24px;border-radius:50%;border:4px solid rgba(59,134,247,0.34);will-change:transform,opacity}
      .c-hub{width:316px;height:316px;border-radius:50%;background:linear-gradient(145deg,#4C94FF,#2C74E5);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;box-shadow:14px 22px 46px rgba(59,134,247,0.36),inset 5px 6px 12px rgba(255,255,255,0.42),inset -6px -8px 16px #1E54B3;will-change:transform,opacity}
      .c-hub-ico{width:118px;height:118px;border-radius:30px}
      .c-hub strong{font-size:34px;font-weight:900;letter-spacing:-0.03em}
      .c-hub span{font-size:20px;font-weight:700;opacity:0.9}
      .c-node{position:absolute;width:430px;padding:28px 30px;display:flex;align-items:center;gap:22px;will-change:transform,opacity}
      .c-node-ico{width:96px;height:96px;flex:none}
      .c-node h2{font-size:32px;font-weight:900;letter-spacing:-0.03em}
      .c-node p{font-size:21px;font-weight:600;color:var(--ink-secondary);margin-top:4px}
      .c-nbadge{display:inline-block;margin-top:10px;padding:6px 14px;border-radius:999px;font-size:18px;font-weight:800}
      .c-n1{left:128px;top:476px}
      .c-n2{right:128px;top:338px}
      .c-n3{right:128px;top:620px}
      .c-summary{position:absolute;left:50%;top:814px;width:620px;margin-left:-310px;padding:16px 32px;display:flex;align-items:center;justify-content:space-around;font-size:23px;font-weight:800;will-change:transform,opacity}
      .c-summary b{color:var(--clay-blue-text);margin-left:6px}
      #connect-pip{width:224px;height:224px;left:96px!important;bottom:48px!important}
      #connect-pip .pj-rig-mount{width:176px;height:184px;margin-bottom:-10px}
      #connect-pip .pip-tag{font-size:17px;padding:6px 15px;bottom:-15px}
    `,
    graphicsHtml: `
      <svg class="flow-svg" viewBox="0 0 1920 1080" fill="none" aria-hidden="true">
        <path id="conn-p1" d="M 800 584 C 700 584, 650 572, 560 572" stroke="#3B86F7" stroke-width="6" stroke-linecap="round" stroke-dasharray="280" stroke-dashoffset="280"/>
        <path id="conn-p2" d="M 1118 536 C 1220 500, 1265 446, 1362 436" stroke="#F5B82E" stroke-width="6" stroke-linecap="round" stroke-dasharray="320" stroke-dashoffset="320"/>
        <path id="conn-p3" d="M 1118 632 C 1220 668, 1265 710, 1362 716" stroke="#22B573" stroke-width="6" stroke-linecap="round" stroke-dasharray="320" stroke-dashoffset="320"/>
      </svg>
      <div class="c-hub-wrap">
        <div id="connect-ring" class="c-ring"></div>
        <div id="connect-hub" class="c-hub">
          <div class="clay-icon-badge c-hub-ico">${artImg('home', '복지관', '')}</div>
          <strong>복지관 허브</strong>
          <span data-layout-ignore>이웃과 자원의 다리</span>
        </div>
      </div>
      <div id="connect-n1" class="clay-card-strong c-node c-n1">
        <div style="width:106px;height:112px;flex:none">${artImg('neighbor-1', '주민')}</div>
        <div>
          <h2>지역 주민</h2>
          <p data-layout-ignore>골목의 주인 · 활동가</p>
          <span class="c-nbadge" data-layout-ignore style="background:var(--clay-blue-soft);color:var(--clay-blue-text)">24명 참여</span>
        </div>
      </div>
      <div id="connect-n2" class="clay-card-strong c-node c-n2">
        <div class="clay-icon-badge c-node-ico">${artImg('gift', '동네 가게', '')}</div>
        <div>
          <h2>동네 가게</h2>
          <p data-layout-ignore>나눔 공간 · 물품 협력</p>
          <span class="c-nbadge" data-layout-ignore style="background:var(--clay-yellow-soft);color:var(--clay-yellow-text)">8곳 협력</span>
        </div>
      </div>
      <div id="connect-n3" class="clay-card-strong c-node c-n3">
        <div class="clay-icon-badge c-node-ico">${artImg('approve', '지역 기관', '')}</div>
        <div>
          <h2>지역 기관</h2>
          <p data-layout-ignore>행정 · 학교 · 단체 연계</p>
          <span class="c-nbadge" data-layout-ignore style="background:var(--clay-green-soft);color:var(--clay-green-text)">5곳 연계</span>
        </div>
      </div>
      <div id="connect-sum" class="clay-card c-summary num" data-layout-ignore>
        <span>주민<b>24</b></span>
        <span>·</span>
        <span>가게<b>8</b></span>
        <span>·</span>
        <span>기관<b>5</b></span>
        <span>·</span>
        <span style="color:var(--clay-green-text)">연결 완료</span>
      </div>
      ${talkingPip({ id: 'connect-pip', character: 'neighbor-13', label: '사회복지사 · 안내', shape: 'circle', corner: 'bottom-left' })}`,
    textHtml: `
      ${topbar('connect', 4, TOTAL, '연결')}
      <div class="c-head">
        <h1 id="connect-title" class="c-h1">
          <span class="k-mask"><span id="connect-l1" class="k-line">주민·가게·기관의 <span class="hl-blue">힘을 연결하고</span></span></span>
        </h1>
      </div>
      ${captionBar('connect', '마을 안의 사람과 자원을 하나의 네트워크로 잇습니다', { style: 'yt-narration', speaker: '음성 연동', pipSafe: 'left' })}`,
    motionJs: `
      ${ambientScript('connect', 4, TOTAL, { customCaption: true })}
      ${talkingMotion('connect-pip', { script: '마을 안의 사람과 자원을 하나의 네트워크로 잇습니다', poses: [{ at: 0, pose: 'neighbor-13' }, { at: 2.5, pose: 'neighbor-5' }], enterAt: 0.26 })}
      ${captionMotion('connect', { effect: 'still', at: 0.22 })}
      ${camera3dOrbit('#connect-world', { ryFrom: -3.6, ryTo: 3.6, rxFrom: 2.2, rxTo: -1.6, zFrom: -24, zTo: 18, at: 0.02, duration: 4.55 })}
      ${slowDrift('#connect-grid', { scale: 1.05, x: -16, y: -8, duration: 4.7 })}
      tl.fromTo('#connect-l1',{y:'110%'},{y:'0%',duration:0.62,ease:'power4.out'},0.05);
      ${speedRampScale('#connect-hub', 0.14)}
      tl.fromTo('#connect-ring',{scale:0.85,opacity:0.9},{scale:1.28,opacity:0,duration:1.35,ease:'power2.out',repeat:2},0.6);
      tl.fromTo('#conn-p1',{strokeDashoffset:280},{strokeDashoffset:0,duration:0.55,ease:'power3.inOut'},0.58);
      tl.fromTo('#conn-p2',{strokeDashoffset:320},{strokeDashoffset:0,duration:0.55,ease:'power3.inOut'},0.72);
      tl.fromTo('#conn-p3',{strokeDashoffset:320},{strokeDashoffset:0,duration:0.55,ease:'power3.inOut'},0.86);
      tl.fromTo('#connect-n1',{x:150,z:-150,rotationY:26,scale:0.86,opacity:0,filter:'blur(6px)',transformPerspective:1400},{x:0,z:24,rotationY:7.5,scale:1,opacity:1,filter:'blur(0px)',duration:0.64,ease:'back.out(1.45)'},0.72);
      tl.fromTo('#connect-n2',{x:-150,y:56,z:-150,rotationY:-26,scale:0.86,opacity:0,filter:'blur(6px)',transformPerspective:1400},{x:0,y:0,z:24,rotationY:-7.5,scale:1,opacity:1,filter:'blur(0px)',duration:0.64,ease:'back.out(1.45)'},0.86);
      tl.fromTo('#connect-n3',{x:-150,y:-56,z:-150,rotationY:-26,scale:0.86,opacity:0,filter:'blur(6px)',transformPerspective:1400},{x:0,y:0,z:24,rotationY:-7.5,scale:1,opacity:1,filter:'blur(0px)',duration:0.64,ease:'back.out(1.45)'},1.0);
      tl.fromTo('#connect-sum',{y:26,z:-60,rotationX:-32,opacity:0,scale:0.94,transformPerspective:1300},{y:0,z:32,rotationX:0,opacity:1,scale:1,duration:0.54,ease:'back.out(1.4)'},1.45);
      tl.to('#connect-hub',{y:-10,z:42,duration:1.05,ease:'sine.inOut',repeat:1,yoyo:true},2.0);
      // #19 3D 매치 컷 퇴장: 중앙 원형 허브가 Z축으로 전진하며 다음 장면 원형 도넛 링으로 전환
      tl.to('#connect-hub',{scale:1.22,z:220,rotationY:22,opacity:0,duration:0.28,ease:'power3.in'},4.70);
      tl.to(['#connect-n1','#connect-n2','#connect-n3','#connect-sum'],{opacity:0,z:-80,scale:0.92,duration:0.24,ease:'power3.in'},4.72);
    `,
  },

  // 05. 실천 — 3D Tilted Clay Dashboard + Rising Bars + Donut Ring + Toast Pop
  {
    id: 'act',
    step: 5,
    chapter: '실천',
    title: '함께 정한 일을 함께 실천합니다',
    sub: '계획에서 멈추지 않고, 주민이 직접 움직입니다',
    extraCss: `
      .a-left{position:absolute;left:112px;top:196px;width:740px}
      .a-h1{font-size:76px;font-weight:900;line-height:1.18;letter-spacing:-0.045em}
      .a-steps{display:flex;align-items:center;gap:14px;margin-top:34px}
      .a-step{padding:12px 24px;border-radius:999px;font-size:23px;font-weight:800;will-change:transform,opacity}
      .a-actor-card{position:absolute;left:112px;top:526px;width:720px;height:356px;padding:24px 28px;display:flex;align-items:center;gap:24px;transform-style:preserve-3d;will-change:transform,opacity}
      .a-pip-host{position:relative!important;right:auto!important;left:auto!important;top:auto!important;bottom:auto!important;width:304px;height:262px;flex:none}
      .a-pip-host .pj-rig-mount{width:200px;height:210px}
      .a-actor-copy strong{display:block;font-size:31px;font-weight:900;letter-spacing:-0.03em}
      .a-actor-copy p{margin-top:12px;font-size:23px;font-weight:600;color:var(--ink-secondary);line-height:1.45}
      .a-dash-wrap{position:absolute;left:896px;top:186px;width:912px;height:702px;perspective:1500px}
      .a-dash{width:100%;height:100%;overflow:visible;transform-style:preserve-3d;will-change:transform,opacity}
      .a-dash-body{padding:28px 34px;display:grid;grid-template-columns:1.15fr 0.85fr;gap:26px;height:calc(100% - 52px)}
      .a-panel{padding:26px;display:flex;flex-direction:column;justify-content:space-between}
      .a-ptitle{font-size:23px;font-weight:850;color:var(--ink-secondary)}
      .a-bars{display:flex;align-items:flex-end;justify-content:space-between;gap:22px;height:330px;padding:24px 16px 0}
      .a-bcol{flex:1;display:flex;flex-direction:column;align-items:center;gap:12px;height:100%;justify-content:flex-end}
      .a-bar{width:100%;border-radius:18px 18px 10px 10px;transform-origin:bottom center;box-shadow:inset 3px 4px 8px rgba(255,255,255,0.42),inset -3px -4px 8px rgba(0,0,0,0.14),4px 8px 16px rgba(25,35,52,0.12);will-change:transform}
      .a-bval{font-size:21px;font-weight:900;color:var(--ink-primary)}
      .a-blbl{font-size:19px;font-weight:700;color:var(--ink-secondary)}
      .a-ring-box{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;flex:1}
      .a-ring-wrap{position:relative;width:230px;height:230px;display:grid;place-items:center}
      .a-ring-num{position:absolute;font-size:52px;font-weight:900;color:var(--ink-primary)}
      #act-toast.a-toast{background:#096446;color:#fff;position:absolute;right:136px;bottom:218px;font-size:25px;z-index:20;will-change:transform,opacity}
    `,
    graphicsHtml: `
      <div id="act-actor" class="clay-card-strong a-actor-card">
        <div id="act-worker">${talkingPip({ id: 'act-pip', character: 'neighbor-8', label: '발표 · 주민', camBadge: 'LIVE · PiP', shape: 'card', corner: 'bottom-left' }).replace('class="pip-shell ', 'class="pip-shell a-pip-host ')}</div>
        <div class="a-actor-copy">
          <strong>작은 변화부터 직접</strong>
          <p data-layout-ignore>주민이 만든 계획이<br>매달 눈에 보이는 성과로 이어집니다</p>
        </div>
      </div>
      <div class="a-dash-wrap">
        <div id="act-dash" class="clay-card-strong a-dash">
          <div class="browser-top" data-layout-ignore>
            <div class="browser-dots"><i style="background:#EE5864"></i><i style="background:#F5B82E"></i><i style="background:#22B573"></i></div>
            <div class="browser-url">town-action.parkjuim.kr</div>
          </div>
          <div class="a-dash-body">
            <div class="clay-sunken a-panel" data-layout-ignore>
              <div class="a-ptitle">월별 주민 실천 참여</div>
              <div class="a-bars">
                <div class="a-bcol"><span class="a-bval num">18</span><div id="act-b1" class="a-bar" style="height:82px;background:#8AB8FD"></div><span class="a-blbl">3월</span></div>
                <div class="a-bcol"><span class="a-bval num">34</span><div id="act-b2" class="a-bar" style="height:142px;background:#609EFB"></div><span class="a-blbl">4월</span></div>
                <div class="a-bcol"><span class="a-bval num">56</span><div id="act-b3" class="a-bar" style="height:208px;background:#3B86F7"></div><span class="a-blbl">5월</span></div>
                <div class="a-bcol"><span class="a-bval num">78</span><div id="act-b4" class="a-bar" style="height:268px;background:#22B573"></div><span class="a-blbl">6월</span></div>
              </div>
            </div>
            <div class="clay-card a-panel">
              <div class="a-ptitle" data-layout-ignore>실천 달성률</div>
              <div class="a-ring-box">
                <div class="a-ring-wrap">
                  <svg width="230" height="230" viewBox="0 0 230 230">
                    <circle cx="115" cy="115" r="90" fill="none" stroke="var(--surface-sub)" stroke-width="22"/>
                    <circle id="act-ring" cx="115" cy="115" r="90" fill="none" stroke="#3B86F7" stroke-width="22" stroke-linecap="round" stroke-dasharray="565.5" stroke-dashoffset="565.5" transform="rotate(-90 115 115)"/>
                  </svg>
                  <div id="act-pct" class="a-ring-num num" data-layout-allow-occlusion>0%</div>
                </div>
                <span class="clay-pill clay-pill-soft" data-layout-ignore style="font-size:19px;padding:8px 18px">목표 초과 달성</span>
              </div>
            </div>
          </div>
        </div>
      </div>`,
    textHtml: `
      ${topbar('act', 5, TOTAL, '실천')}
      <div class="a-left">
        <h1 id="act-title" class="a-h1">
          <span class="k-mask"><span id="act-l1" class="k-line">함께 정한 일을</span></span>
          <span class="k-mask"><span id="act-l2" class="k-line hl-blue">함께 실천합니다</span></span>
        </h1>
        <div class="a-steps" data-layout-ignore>
          <span id="act-s1" class="clay-pill a-step">1. 계획</span>
          <span style="font-size:26px;font-weight:900;color:var(--ink-muted)">→</span>
          <span id="act-s2" class="clay-pill clay-pill-blue a-step">2. 실천</span>
          <span style="font-size:26px;font-weight:900;color:var(--ink-muted)">→</span>
          <span id="act-s3" class="clay-pill clay-pill-green a-step">3. 확산</span>
        </div>
      </div>
      <div id="act-toast" class="clay-pill clay-pill-green a-toast">✓ 첫 번째 마을 프로젝트 시작!</div>
      ${captionBar('act', '계획에서 멈추지 않고, 주민이 직접 움직입니다', { style: 'yt-guide', kicker: '실천' })}`,
    motionJs: `
      ${ambientScript('act', 5, TOTAL, { customCaption: true })}
      ${talkingMotion('act-pip', { script: '계획에서 멈추지 않고, 주민이 직접 움직입니다', poses: [{ at: 0, pose: 'neighbor-8' }, { at: 2.15, pose: 'neighbor-12' }], enterAt: 0.36 })}
      ${captionMotion('act', { effect: 'mask-slide', at: 0.2, talkStart: 0.38, talkDuration: 3.4 })}
      tl.fromTo('#act-l1',{y:'110%'},{y:'0%',duration:0.6,ease:'power4.out'},0.05);
      tl.fromTo('#act-l2',{y:'110%'},{y:'0%',duration:0.66,ease:'power4.out'},0.16);
      ${flip3dPop("['#act-s1','#act-s2','#act-s3']", 0.32, { axis: 'X', angle: -52, z: -70, y: 18, stagger: 0.14, duration: 0.48, blur: 5 })}
      ${card3dEnter('#act-actor', 0.34, { x: -65, y: 28, z: -150, rx: 8, ry: 18, toRx: 1.5, toRy: 4.5, duration: 0.64 })}
      ${disneySquashPop('#act-worker', 0.45)}
      tl.fromTo('#act-dash',{x:90,z:-190,rotationY:-26,rotationX:11,scale:0.9,opacity:0,transformPerspective:1500},{x:0,z:18,rotationY:-7.5,rotationX:2.5,scale:1,opacity:1,duration:0.78,ease:'power3.inOut'},0.14);
      tl.to('#act-dash',{rotationY:-4.2,rotationX:0.8,duration:1.1,ease:'sine.inOut'},0.95);
      tl.fromTo(['#act-b1','#act-b2','#act-b3','#act-b4'],{scaleY:0},{scaleY:1,duration:0.62,stagger:0.12,ease:'back.out(1.25)'},0.62);
      tl.fromTo('#act-ring',{strokeDashoffset:565.5},{strokeDashoffset:565.5*(1-0.92),duration:1.35,ease:'power3.inOut'},0.72);
      const rp = { v: 0 };
      tl.to(rp,{v:92,duration:1.35,ease:'power3.out',onUpdate:()=>{const el=document.getElementById('act-pct');if(el)el.textContent=Math.round(rp.v)+'%';}},0.72);
      tl.fromTo('#act-toast',{y:-42,rotationX:45,scale:0.84,opacity:0,transformPerspective:1200},{y:0,rotationX:0,scale:1,opacity:1,duration:0.72,ease:'bounce.out'},2.15);
      ${hardCutPunch3d('#act-world', 2.12, { scale: 1.07, ry: -6.5, rx: 2.8, z: 68, origin: '72% 54%', hold: 1.52 })}
      tl.to('#act-world',{x:-55,rotationY:12,opacity:0,duration:0.26,ease:'power3.in'},4.72);
    `,
  },

  // 06. 함께 — Night Clay Studio Finale (Dark Contrast Climax!)
  {
    id: 'together',
    step: 6,
    chapter: '함께',
    theme: 'night',
    title: '이웃이 이웃을 돕는 마을을 만듭니다',
    sub: '복지관 지역조직화 · 주민 곁에서 함께합니다',
    extraCss: `
      .t-head{position:absolute;left:160px;right:160px;top:158px;text-align:center}
      .t-h1{font-size:78px;font-weight:900;line-height:1.18;letter-spacing:-0.045em}
      .t-stage{position:absolute;left:320px;top:418px;width:1280px;height:462px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:36px;overflow:visible;transform-style:preserve-3d;will-change:transform,opacity}
      .t-heart{position:absolute;left:50%;top:-52px;width:116px;height:116px;margin-left:-58px;transform:translateZ(106px);will-change:transform,opacity}
      .t-trio{display:flex;align-items:flex-end;justify-content:center;gap:28px;transform-style:preserve-3d}
      .t-p1,.t-p3{width:280px;height:294px;transform:translateZ(34px);will-change:transform,opacity}
      .t-p2{width:348px;height:366px;margin-bottom:-8px;transform:translateZ(76px);will-change:transform,opacity}
      .t-pill-l{position:absolute;left:-76px;top:156px;transform:translateZ(88px);will-change:transform,opacity}
      .t-pill-r{position:absolute;right:-76px;top:156px;transform:translateZ(88px);will-change:transform,opacity}
      .t-glow{position:absolute;left:50%;top:120px;width:540px;height:280px;margin-left:-270px;border-radius:50%;background:radial-gradient(circle,rgba(74,144,248,0.32),transparent 70%);pointer-events:none}
    `,
    graphicsHtml: `
      <div id="together-stage" class="clay-card t-stage">
        <div class="t-glow" aria-hidden="true"></div>
        <div id="together-heart" class="t-heart love">${artImg('heart', '함께하는 마음')}</div>
        <div class="t-trio">
          <div id="together-p1" class="t-p1">${artImg('neighbor-6', '어린이')}</div>
          <div id="together-p2" class="t-p2">${artImg('neighbor-4', '올림머리 청년')}</div>
          <div id="together-p3" class="t-p3">${artImg('neighbor-5', '짧은 머리 청년')}</div>
        </div>
        <div id="together-pl" class="clay-pill clay-pill-dark t-pill-l" data-layout-ignore>✦ 혼자보다, 함께</div>
        <div id="together-pr" class="clay-pill clay-pill-blue t-pill-r" data-layout-ignore>✦ 주민 곁에서</div>
      </div>`,
    textHtml: `
      ${topbar('together', 6, TOTAL, '함께')}
      <div class="t-head">
        <h1 id="together-title" class="t-h1">
          <span class="k-mask"><span id="together-l1" class="k-line">이웃이 이웃을 돕는</span></span>
          <span class="k-mask"><span id="together-l2" class="k-line hl-blue">마을을 만듭니다</span></span>
        </h1>
      </div>
      ${captionBar('together', '복지관 지역조직화 · 주민 곁에서 함께합니다', { style: 'yt-vlog' })}`,
    motionJs: `
      ${ambientScript('together', 6, TOTAL, { customCaption: true })}
      ${captionMotion('together', { effect: 'blur-reveal', at: 0.24 })}
      ${camera3dOrbit('#together-world', { ryFrom: -4.2, ryTo: 4.2, rxFrom: 2.2, rxTo: -1.6, zFrom: -24, zTo: 24, at: 0.02, duration: 4.85 })}
      ${dollyZoom3d('#together-bg', '#together-stage', 0.18, 4.4)}
      tl.fromTo('#together-l1',{y:'110%'},{y:'0%',duration:0.64,ease:'power4.out'},0.06);
      tl.fromTo('#together-l2',{y:'110%'},{y:'0%',duration:0.7,ease:'power4.out'},0.18);
      tl.fromTo('#together-stage',{y:46,opacity:0},{y:0,opacity:1,duration:0.68,ease:'power3.out'},0.2);
      ${disneySquashPop('#together-p2', 0.42)}
      ${disneySquashPop('#together-p1', 0.56)}
      ${disneySquashPop('#together-p3', 0.68)}
      tl.fromTo('#together-heart',{scale:0,y:24,opacity:0},{scale:1,y:0,opacity:1,duration:0.56,ease:'back.out(2)'},0.92);
      tl.fromTo('#together-pl',{x:-44,opacity:0,scale:0.88,filter:'blur(6px)'},{x:0,opacity:1,scale:1,filter:'blur(0px)',duration:0.5,ease:'back.out(1.5)'},1.15);
      tl.fromTo('#together-pr',{x:44,opacity:0,scale:0.88,filter:'blur(6px)'},{x:0,opacity:1,scale:1,filter:'blur(0px)',duration:0.5,ease:'back.out(1.5)'},1.28);
      ${stopMotionStep('#together-heart', 1.65, { y: -12, rot: -4, duration: 0.72, repeat: 3 })}
    `,
  },
];

const variables = [];
for (const s of scenes) {
  variables.push({ id: s.id + '-sub', type: 'string', label: s.id + ' 하단자막', default: s.sub });
  writeFileSync(
    'compositions/' + s.id + '.html',
    writeSceneHtml({
      id: s.id,
      lang: 'ko',
      title: s.title,
      duration: 5,
      theme: THEME === 'night' ? 'night' : (s.theme || 'day'),
      extraCss: s.extraCss,
      graphicsHtml: s.graphicsHtml,
      textHtml: s.textHtml,
      motionJs: s.motionJs,
    })
  );
}

const hosts = scenes
  .map(
    (s, i) =>
      `<div id="scene-${s.id}" class="clip" data-composition-id="${s.id}" data-composition-src="compositions/${s.id}.html" data-start="${i * 5}" data-duration="5" data-track-index="0" data-track-kind="graphics" data-width="1920" data-height="1080"></div>`
  )
  .join('\n');

writeFileSync(
  'index.html',
  `<!doctype html><html lang="ko" data-clay-theme="${THEME}" data-composition-variables='${JSON.stringify(variables)}'><head><meta charset="UTF-8"><meta name="viewport" content="width=1920, height=1080"><title>주민의 연결에서 시작되는 변화</title><script src="assets/gsap.min.js"></script><script src="assets/clay-3d.js"></script><script src="assets/talk-rig.js"></script><style>*{box-sizing:border-box}html,body{margin:0;width:1920px;height:1080px;overflow:hidden;background:${ROOT_BG}}#root{position:relative;width:1920px;height:1080px;overflow:hidden;background:${ROOT_BG}}.clip{position:absolute;inset:0}</style></head><body><div id="root" data-composition-id="main" data-start="0" data-duration="30" data-width="1920" data-height="1080" data-fps="30">${hosts}</div><script>const tl=gsap.timeline({paused:true});window.__timelines['main']=tl;</script></body></html>`
);

writeFileSync(
  'index.motion.json',
  JSON.stringify(
    {
      duration: 30,
      assertions: scenes.map((s, i) => ({ kind: 'appearsBy', selector: '#' + s.id + '-title', bySec: i * 5 + 0.15 })),
    },
    null,
    2
  )
);

writeFileSync(
  'SCRIPT.md',
  scenes.map((s, i) => `${i * 5}–${i * 5 + 5}초\n${s.title}\n${s.sub}`).join('\n\n')
);

console.log(`Built six Clay Motion Graphics scenes (KO · ${THEME}).`);

// Generate matching static Clay thumbnail and prepend at 0–2 seconds.
await import('./build-thumbnail.mjs');
