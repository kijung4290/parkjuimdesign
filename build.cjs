const fs=require('fs')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n')
const lines=read('design.html').split(/\r?\n/)
const L=(a,b)=>lines.slice(a-1,b).join('\n').replace(/^    /gm,'').trim()
if(!L(1160,1160).includes('showToast'))throw Error('Check design.html line ranges')
const base=L(10,149)+'\n'+L(244,250),btn=L(284,349),badge=L(350,393),friend=read('friends.css')
const noise=L(870,876),toast=L(1156,1156).replace('class=', 'role="status" class='),sheet=L(1140,1153).replace('class="modal-backdrop"','inert class="modal-backdrop"')
const js=L(1159,1166),modal=L(1214,1237).replace("document.getElementById('sheetBackdrop').classList.add('open');",`const layer=document.getElementById('sheetBackdrop');
  layer.inert=false;
  layer.classList.add('open');
  layer.previousFocus=document.activeElement;
  layer.querySelector('button').focus();`).replace("document.getElementById('sheetBackdrop').classList.remove('open');",`const layer=document.getElementById('sheetBackdrop');
  layer.classList.remove('open');
  layer.inert=true;
  layer.previousFocus?.focus();`)+`
document.getElementById('sheetBackdrop').onkeydown=e=>{
  if(e.key==='Escape') closeSheet();
  if(e.key==='Tab'){
    e.preventDefault();
    const buttons=e.currentTarget.querySelectorAll('button');
    buttons[Number(document.activeElement===buttons[0])].focus();
  }
}`
const {portrait,versions}=require('./park.cjs')
const trio=()=>'<div class="friends">'+portrait(2)+portrait(1)+portrait(3)+'</div>'
const common=`button,input,select,textarea{font:inherit}button{cursor:pointer;color:inherit}button:disabled{cursor:default}
:focus-visible,.clay-switch:focus-within{outline:3px solid var(--clay-blue-text);outline-offset:4px}
.toast{width:max-content;max-width:92vw;text-align:center}
@media(max-width:480px){.quick-pills{flex-wrap:wrap}.task-row,.clay-preview{padding:10px}.task-icon{display:none}.task-title{font-size:15px}.check-label{margin-bottom:8px}.bottom-nav{gap:0}.nav-item{min-width:0;padding-inline:3px}}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}}`
let list=[]
function add(group,title,en,html,css='',script=''){
 const dialog=html.includes('openSheet'),notify=dialog||/showToast/.test(html+script)
 list.push({group,title,en,html,css:[css,dialog?L(801,841):'',notify?L(842,864):''].join('\n'),script:[notify?js:'',dialog?modal:'',script].join('\n').trim(),extra:(dialog?sheet:'')+(notify?toast:'')})
}
const A='버튼・선택',B='캐릭터',C='입력',D='피드백',E='탐색',F='기초',G='화면'
add(A,'버튼','Buttons',L(943,949),btn)
add(B,'박주임 표정','Expressions','<div class="faces">'+portrait(0)+portrait(4)+portrait(5)+'</div>',friend)
add(A,'상태 배지','Badges',L(960,966),badge)
add(A,'필터 칩','Filter chips',L(968,974),badge,L(1176,1180))
add(B,'박주임 컬렉션','Mascots',trio(),friend)
add(B,'프로필','Avatar',`<div class="row-wrap" style="gap:24px"><div style="font-size:8px;padding-top:20px">${portrait(1)}</div><div><strong>박주임</strong><p>오늘도 한 걸음씩</p></div><span class="badge badge-green">온라인</span></div>`,friend+badge)
add(A,'버튼 크기','Small & full width',L(952,957),btn+badge)
add(C,'집중 시간 입력','Duration',L(984,996).replace('id="minutesInput"','inputmode="numeric" id="minutesInput"'),btn+L(394,454),L(1194,1206))
add(C,'메모 입력','Text field',L(998,1001),L(394,454))
add(C,'알림 스위치','Switch',L(1003,1012).replace('type="checkbox"','aria-label="실시간 알림" type="checkbox"'),L(394,505))
add(A,'체크박스와 라디오','Checkbox & radio',L(1014,1018),L(506,561))
add(C,'슬라이더와 진행률','Slider & progress',L(1020,1026).replace('type="range"','aria-label="작업 진행률" type="range"')+L(1044,1050),L(562,594)+L(626,642),L(1208,1212))
add(C,'이메일 검증','Validation',`<form onsubmit="event.preventDefault(); showToast('이메일 형식이 맞아요')">
<label>이메일<input class="clay-input" type="email" placeholder="hello@example.com" required></label>
<button style="margin-top:12px" class="btn btn-primary">확인</button></form>`,btn+L(394,454)+'.clay-input:user-invalid{outline:2px solid var(--clay-red)}')
add(C,'선택 메뉴와 날짜','Select & date','<div class="row-wrap"><label>주기<select class="clay-input"><option>매주</option><option>매월</option></select></label><label>시작일<input class="clay-input" type="date"></label></div>',L(394,454))
add(E,'세그먼트 탭','Segments',L(1037,1041),L(595,625),L(1182,1186))
add(E,'아코디언','Accordion','<details class="clay-sunken" style="padding:18px"><summary style="cursor:pointer;font-weight:700">점토의 색은 어떻게 바꾸나요?</summary><p style="margin-top:12px">기본 색상은 --clay-blue, 그림자는 --clay-blue-dark로 조절하세요.</p></details>')
add(D,'공지 배너','Banner',L(1053,1059),badge+L(643,661))
add(D,'점토 로더','Loader',L(1062,1071),L(662,693))
add(D,'알림 팝업','Toast',`<button class="btn btn-weak" onclick="showToast('변경 사항을 저장했어요')">저장 알림 보기</button>`,btn)
add(D,'바텀 시트','Bottom sheet',`<button class="btn btn-primary" onclick="openSheet('회의록 정리', this)">작업 완료 시트 열기</button>`,btn+badge)
add(D,'스켈레톤','Skeleton','<div role="status" aria-label="불러오는 중" class="bones"><i></i><i></i><i></i></div>',`.bones i{display:block;height:16px;margin:10px 0;background:var(--ink-disabled);opacity:.46;box-shadow:inset 2px 3px 5px var(--inner-shade);border-radius:10px;animation:pulse 1s steps(8) infinite alternate}.bones i:first-child{width:42%}.bones i:last-child{width:75%}@keyframes pulse{to{opacity:.18}}`)
add(D,'빈 화면','Empty state',`<div style="text-align:center"><div style="font-size:11px;padding:20px">${portrait(5)}</div><strong>아직 모은 항목이 없어요</strong><p>마음에 드는 항목에 별을 눌러 보세요.</p></div>`,friend)
add(F,'색상 팔레트','Color tokens','<div class="tones">'+['blue','red','yellow','green'].map(c=>`<div><i style="background:var(--clay-${c})"></i>--clay-${c}</div>`).join('')+'</div>',`.tones{display:grid;grid-template-columns:repeat(4,1fr);text-align:center;gap:14px 4px;font-size:13px}@media(max-width:930px){.tones{grid-template-columns:repeat(2,1fr)}}.tones i{display:block;width:52px;height:52px;border-radius:50%;box-shadow:inset 3px 4px 6px #fff7,inset -4px -5px 8px #0003,3px 5px 9px var(--shadow-drop);margin:0 auto 10px}`)
add(F,'타이포그래피','Typography','<strong style="font-size:28px;letter-spacing:-.04em">주간 방문자</strong><p class="num" style="font-size:22px;font-weight:700">1,248명</p><small style="color:var(--ink-secondary)">오늘 오전 10시 기준</small>')
add(F,'양각과 음각','Surfaces','<div class="row-wrap" style="gap:20px"><strong class="clay-surface" style="padding:24px">양각 카드</strong><strong class="clay-sunken" style="padding:24px">음각 패널</strong></div>')
add(E,'하단 메뉴','Bottom navigation',L(1126,1132).replaceAll('bottomNav','soloNav').replaceAll('selectNav','soloSelect'),L(770,800),L(1188,1192).replaceAll('bottomNav','soloNav').replaceAll('selectNav','soloSelect'))
add(G,'작업 대시보드','Task dashboard',L(1081,1133),btn+badge+L(694,800),L(1188,1192))
add(G,'학습 목표 카드','Goal card',`<div class="clay-sunken" style="padding:24px"><div style="font-size:12px;padding:16px 0;text-align:center">${portrait(3)}</div><strong>웹 개발 기초</strong><p class="num">25강 중 17강 완료</p><div class="clay-sunken progress-track"><div class="progress-fill"></div></div></div>`,friend+L(626,642))
versions.forEach((name,i)=>add(B,'박주임 '+name,['Classic','Glasses','Wink','Smile','Focus','Surprise'][i],'<div class="portrait">'+portrait(i)+'</div>',friend))
const dashCSS=read('dashboard.css'),dashJS=read('dashboard.js')
for(const [kind,title,en] of [
 ['overview','웹앱 통계 대시보드','Analytics dashboard'],
 ['metrics','숫자 지표와 증감률','KPI cards'],
 ['trend','요일별 선 차트','Line chart'],
 ['donut','기기별 도넛 차트','Donut chart'],
 ['bars','페이지별 막대 차트','Bar chart']
]){
 add('대시보드',title,en,`<div data-dashboard="${kind}">
  <div class="db-head">
    <span>예시 데이터</span>
    <div class="db-switch clay-sunken" role="group" aria-label="조회 기간">
      <button type="button">이번 주</button>
      <button type="button">지난주</button>
    </div>
  </div>
  <div class="db-grid"></div>
</div>`,dashCSS,dashJS)
}
const heroTrio=trio()
fs.mkdirSync('avatars',{recursive:true})
versions.forEach((name,i)=>fs.writeFileSync('avatars/park-'+(i+1)+'.svg',portrait(i)))
const webJS=read('webapp.js'),webCSS=read('webapp.css')
for(const [view,title,en] of [['home','메인 페이지','Home page'],['admin','관리자 모드','Admin console'],['mine','마이페이지','My applications']]){
 add('웹앱 예시',title,en,`<div data-workshop="${view}">
  <template>${portrait(1)}</template>
  <div class="ws-content"></div>
</div>`,webCSS,webJS)
}
const toolJS=read('tools.js'),toolCSS=read('tools.css')
require('./tools.cjs')(add)
const previewCSS=list.filter(item=>['Skeleton','Color tokens','Validation'].includes(item.en)).map(item=>item.en==='Validation'?'.clay-input:user-invalid{outline:2px solid var(--clay-red)}':item.css).join('\n')
const font=L(8,8)
// 도구 15개가 공유하는 코드는 한 번만 담고 코드 보기 전에 연결한다.
const data={base,common,noise,font,toolCSS,toolJS,list:list.map(item=>
 item.group==='도구'?{...item,css:'',script:''}:item)}
fs.writeFileSync('index.html',L(1,5)+'<title>박주임 디자인 · 웹앱과 문서</title><meta name="description" content="웹앱 UI 57종, A4 문서, 발표 서식, 카드뉴스·포스터, 캐릭터와 영상까지 점토 느낌으로 맞춘 디자인 키트"><link rel="icon" href="favicon.svg" type="image/svg+xml"><meta property="og:type" content="website"><meta property="og:site_name" content="박주임 디자인"><meta property="og:title" content="박주임 디자인"><meta property="og:description" content="웹앱 UI 57종, A4 문서, 발표 서식, 카드뉴스·포스터, 캐릭터와 영상까지 점토 느낌으로 맞춘 디자인 키트"><meta property="og:url" content="https://kijung4290.github.io/parkjuimdesign/"><meta property="og:image" content="https://kijung4290.github.io/parkjuimdesign/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="ko_KR"><meta name="twitter:card" content="summary_large_image">'+font+'<style>'+base+L(284,864)+friend+common+dashCSS+webCSS+toolCSS+previewCSS+read('site.css')+'</style></head><body>'+noise+read('layout.html').replace('@friends',heroTrio)+sheet+toast+'<script>const kit='+JSON.stringify(data).replaceAll('<','\\u003c')+';\nfor(const item of kit.list)if(item.group==="도구"){item.css=kit.toolCSS;item.script=kit.toolJS}\n'+js+modal+'\n'+L(1176,1212)+'\n'+list.find(x=>x.en==='Bottom navigation').script.replace(js,'')+'\n' +read('site.js')+'\n'+dashJS+'\n'+webJS+'\n'+toolJS+'\napplyInitialGroup()</script></body></html>')

require('./library.cjs')({list,L,friend,common,js,modal,sheet,toast,dashJS,dashCSS,webJS,webCSS,toolJS,toolCSS})
