const $=q=>document.querySelector(q), dialog=$('#codeDialog')
const isWideTool=item=>/data-tool="(table|kanban|sidebar)"/.test(item.html)
const original='<!doctype html>\n'+document.documentElement.outerHTML.replace(/(<body) class="night-mode"/,'$1')
// 검색할 때 함께 찾을 비슷한 말. 번호는 컴포넌트 번호다.
const aliases={1:'단추 클릭',3:'태그 라벨 뱃지',4:'태그 분류',6:'사용자 계정',8:'숫자 분 타이머',9:'글 입력칸 텍스트',10:'토글 켜기 끄기',11:'선택 동의',12:'게이지 퍼센트 진행바',13:'메일 오류 확인',14:'드롭다운 달력 날짜',15:'탭 전환',16:'접기 펼치기 자주 묻는 질문 faq',17:'안내 알림 공지사항',18:'로딩 기다림',19:'토스트 메시지 안내',20:'팝업 하단 창',21:'로딩 자리표시',22:'결과 없음 데이터 없음',23:'컬러 색깔',24:'글꼴 폰트 글자 서체',25:'그림자 카드 패널',26:'탭바 내비게이션 네비게이션',27:'할 일 업무 목록',28:'진도 교육',35:'통계 현황 그래프',36:'지표 실적 숫자',37:'꺾은선 그래프 추이',38:'원그래프 파이 비율',39:'막대그래프 순위',40:'홈 신청 모임',41:'승인 관리 신청자',42:'내 신청 취소',43:'추천 검색어 찾기',44:'첨부 업로드 드래그',45:'달력 일정 날짜 스케줄 캘린더',46:'이력 연혁 기록 순서',47:'마법사 신청서 단계',48:'표 목록 정렬 페이지',49:'할 일 업무 보드 드래그',50:'메뉴 내비게이션 네비게이션',51:'팝업 대화상자 창',52:'도움말 말풍선',53:'알림 목록 벨',54:'만족도 평가 별점 설문',55:'서명 사인 도장 동의서',56:'앨범 이미지 사진첩',57:'메신저 대화 챗봇'}
function download(name,code){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([code],{type:name.endsWith('.svg')?'image/svg+xml':'text/html;charset=utf-8'}))
 a.download=name.endsWith('.svg')?name:name+'.html'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('#save').onclick=()=>download('clay-kit',original.replace(/href="(docs_set\/|video\/|(?:index|art|3d|cardnews|poster)\.html|favicon\.svg)/g,'href="https://kijung4290.github.io/parkjuimdesign/$1'))
function syncThemeBtn(night){
 $('#theme').setAttribute('aria-pressed',night)
 $('#theme').setAttribute('aria-label',night?'주간 모드':'야간 모드')
}
syncThemeBtn(document.body.classList.contains('night-mode'))
$('#theme').onclick=()=>{
 const night=document.body.classList.toggle('night-mode')
 syncThemeBtn(night)
 try{localStorage.setItem('pj-theme',night?'night':'day')}catch{}
}
const cliBtn=$('#copyCli')
if(cliBtn)cliBtn.onclick=async()=>{
 const cmd='node skills/parkjuim-design/scripts/install-assets.js web my-app 01 35 park-2'
 let copied=false
 try{await navigator.clipboard.writeText(cmd);copied=true}
 catch{
  const ta=document.createElement('textarea')
  ta.value=cmd;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;opacity:0'
  document.body.append(ta);ta.select()
  try{copied=document.execCommand('copy')}catch{}
  ta.remove()
 }
 if(typeof showToast==='function')showToast(copied?'스킬 설치 명령을 복사했어요':'클립보드 접근이 제한돼 직접 복사해 주세요')
}
function option(container,text,click){
 const button=document.createElement('button')
 button.textContent=text
 button.onclick=()=>{
  for(const b of container.children){
   b.className='btn btn-'+(b===button?'primary':'secondary')
   b.setAttribute('aria-pressed',b===button)
  }
  click()
 }
 container.append(button)
}
function showCode(item){
 $('#title').textContent=item.title
 const html=[item.html,item.extra,kit.noise].join('\n')
 const css=[kit.base,item.css,kit.common,'body{max-width:'+(['대시보드','웹앱 예시'].includes(item.group)||isWideTool(item)?1120:600)+'px;margin:auto} .row-wrap{justify-content:center} .friends{font-size:clamp(10px,3.5vw,18px)}'].join('\n')
 const full=`<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${item.title}</title>
${kit.font}
<style>
${css}
</style>
</head>
<body class="${document.body.className}">
${html}
<script>
${item.script}
<\/script>
</body>
</html>`
 const tabs=$('#tabs'),pre=$('#codeDialog pre')
 tabs.replaceChildren()
 for(const [name,code] of Object.entries({HTML:html,CSS:css,JavaScript:item.script,'전체 코드':full})){
  if(code)option(tabs,name,()=>{pre.textContent=code;pre.scrollTop=pre.scrollLeft=0;$('#copy').textContent='코드 복사'})
 }
 tabs.firstChild.click()
 $('#file').onclick=()=>download(item.en.replace(/\W+/g,'-'),full)
 $('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(pre.textContent)}
  catch{
   const range=document.createRange()
   range.selectNodeContents(pre)
   getSelection().removeAllRanges()
   getSelection().addRange(range)
   if(!document.execCommand('copy')){$('#copy').textContent='Ctrl+C로 복사';return}
  }
  $('#copy').textContent='복사 완료'
 }
 const svgButton=document.getElementById('svgSave')
 const svg=item.html.match(/<svg class="park"[\s\S]*?<\/svg>/)
 svgButton.style.display=item.html.startsWith('<div class="portrait">')?'inline-flex':'none'
 svgButton.onclick=()=>download(item.title+'.svg',svg[0])
 dialog.showModal()
}
$('#close').onclick=()=>dialog.close()
// 창 안쪽 여백을 누를 때는 닫히지 않게 좌표로 확인한다.
let pressedOutside=false
const outside=e=>{const r=dialog.getBoundingClientRect();return e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)}
dialog.onpointerdown=e=>{pressedOutside=outside(e)}
dialog.onclick=e=>{if(pressedOutside&&outside(e))dialog.close()}
const cards=kit.list.map((item,i)=>{
 const no=String(i+1).padStart(2,'0')
 const card=document.createElement('article')
 card.id='c'+no
 card.className='clay-surface' + (item.en==='Analytics dashboard'||item.group==='웹앱 예시'||isWideTool(item)?' wide-dashboard':'')
 card.innerHTML=`<header><a class="no num" href="#c${no}" aria-label="${no}번 ${item.title} 바로 가는 주소">${no}</a><h3>${item.title}</h3><small>${item.en}</small><button class="source" aria-label="${item.title} 코드 보기">&lt;/&gt; 코드 보기</button></header><div class="demo"><div>${item.html}</div></div>`
 card.searchText=[card.id,item.title,item.en,item.group,aliases[i+1],card.querySelector('.demo').textContent].join(' ').toLowerCase()
 card.querySelector('.source').onclick=()=>showCode(item)
 return card
})
let group='전체',eventFromUser=false
function filter(){
 const words=$('#search').value.trim().toLowerCase().split(/\s+/)
 const visible=cards.filter((card,i)=>{
  const item=kit.list[i]
  return (group==='전체'||item.group===group)&&words.every(word=>card.searchText.includes(word))
 })
 $('#gallery').replaceChildren(...visible)
 $('#count').textContent=visible.length
 $('#empty').hidden=!!visible.length
}
for(const label of new Set(['전체','웹앱 예시','대시보드','도구',...kit.list.map(item=>item.group)]))option($('#filters'),label,()=>{
 group=label
 $('#search').value=''
 filter()
 if(eventFromUser){
  try{history.replaceState(null,'',location.pathname+location.search+(label==='대시보드'?'#dashboard':label==='웹앱 예시'?'#apps':label==='도구'?'#tools':''))}catch{}
 }
})
$('#search').oninput=filter
$('#empty button').onclick=()=>{$('#search').value='';$('#filters button').click()}
$('#filters button').click()



function applyInitialGroup(){
 eventFromUser=true
 const groupName={'#dashboard':'대시보드','#apps':'웹앱 예시','#tools':'도구'}[location.hash]
 if(groupName)[...$('#filters').children].find(b=>b.textContent===groupName).click()
 showLinked()
}
// #c45 같은 주소로 들어오면 숨은 카드까지 모두 펼치고 그 자리로 옮긴다.
function showLinked(){
 const card=/^#c\d\d$/.test(location.hash)&&cards.find(el=>'#'+el.id===location.hash)
 if(!card)return
 if(!card.isConnected){
  group='전체'
  $('#search').value=''
  for(const b of $('#filters').children){
   const on=b===$('#filters').firstChild
   b.className='btn btn-'+(on?'primary':'secondary')
   b.setAttribute('aria-pressed',on)
  }
  filter()
 }
 card.scrollIntoView()
}
addEventListener('hashchange',showLinked)

