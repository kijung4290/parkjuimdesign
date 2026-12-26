const $=q=>document.querySelector(q), dialog=$('#codeDialog')
const isWideTool=item=>/data-tool="(table|kanban|sidebar)"/.test(item.html)
const original='<!doctype html>\n'+document.documentElement.outerHTML.replace(/(<body) class="night-mode"/,'$1')
// 검색할 때 함께 찾을 비슷한 말. 번호는 컴포넌트 번호다.
const aliases={1:'단추 클릭',3:'태그 라벨 뱃지',4:'태그 분류',6:'사용자 계정',8:'숫자 분 타이머',9:'글 입력칸 텍스트',10:'토글 켜기 끄기',11:'선택 동의',12:'게이지 퍼센트 진행바',13:'메일 오류 확인',14:'드롭다운 달력 날짜',15:'탭 전환',16:'접기 펼치기 자주 묻는 질문 faq',17:'안내 알림 공지사항',18:'로딩 기다림',19:'토스트 메시지 안내',20:'팝업 하단 창',21:'로딩 자리표시',22:'결과 없음 데이터 없음',23:'컬러 색깔',24:'글꼴 폰트 글자 서체',25:'그림자 카드 패널',26:'탭바 내비게이션 네비게이션',27:'할 일 업무 목록',28:'진도 교육',35:'통계 현황 그래프',36:'지표 실적 숫자',37:'꺾은선 그래프 추이',38:'원그래프 파이 비율',39:'막대그래프 순위',40:'홈 신청 모임',41:'승인 관리 신청자',42:'내 신청 취소',43:'추천 검색어 찾기',44:'첨부 업로드 드래그',45:'달력 일정 날짜 스케줄 캘린더',46:'이력 연혁 기록 순서',47:'마법사 신청서 단계',48:'표 목록 정렬 페이지',49:'할 일 업무 보드 드래그',50:'메뉴 내비게이션 네비게이션',51:'팝업 대화상자 창',52:'도움말 말풍선',53:'알림 목록 벨',54:'만족도 평가 별점 설문',55:'서명 사인 도장 동의서',56:'앨범 이미지 사진첩',57:'메신저 대화 챗봇'}
const PAGE_SIZE=12

function josa(word,a,b){
 const code=word.trim().charCodeAt(word.trim().length-1)
 if(code>=0xAC00&&code<=0xD7A3)return (code-0xAC00)%28?a:b
 return a
}
function download(name,code){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([code],{type:name.endsWith('.svg')?'image/svg+xml':'text/html;charset=utf-8'}))
 a.download=name.endsWith('.svg')?name:name+'.html'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
async function copyText(text){
 try{await navigator.clipboard.writeText(text);return true}
 catch{
  const ta=document.createElement('textarea')
  ta.value=text;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;opacity:0'
  document.body.append(ta);ta.select()
  let ok=false
  try{ok=document.execCommand('copy')}catch{}
  ta.remove()
  return ok
 }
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
function buildFullHtml(item){
 const html=[item.html,item.extra,kit.noise].join('\n')
 const css=[kit.base,item.css,kit.common,'body{max-width:'+(['대시보드','웹앱 예시'].includes(item.group)||isWideTool(item)?1120:600)+'px;margin:auto} .row-wrap{justify-content:center} .friends{font-size:clamp(10px,3.5vw,18px)}'].join('\n')
 return {html,css,full:`<!doctype html>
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
</html>`}
}
function buildBundleHtml(indices){
 const items=indices.map(i=>kit.list[i])
 const css=[kit.base,...new Set(items.map(x=>x.css).filter(Boolean)),kit.common,'body{max-width:1120px;margin:auto;display:grid;gap:24px} .bundle-part{padding:24px} .bundle-part h2{font-size:18px;margin-bottom:14px} .row-wrap{justify-content:center} .friends{font-size:clamp(10px,3.5vw,18px)}'].join('\n')
 const body=items.map((x,k)=>`<section class="clay-surface bundle-part"><h2>${String(indices[k]+1).padStart(2,'0')} · ${x.title}</h2>${x.html}</section>`).join('\n')
 const extras=[...new Set(items.map(x=>x.extra).filter(Boolean))].join('\n')
 const scripts=[...new Set(items.map(x=>x.script).filter(Boolean))].join('\n')
 const title=($('#topicInput')?.value||'').trim()||`박주임 디자인 조합 (${items.length}개)`
 return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
${kit.font}
<style>
${css}
</style>
</head>
<body class="${document.body.className}">
${kit.noise}
${body}
${extras}
<script>
${scripts}
<\/script>
</body>
</html>`
}
function showCode(item){
 $('#title').textContent=item.title
 const {html,css,full}=buildFullHtml(item)
 const tabs=$('#tabs'),pre=$('#codeDialog pre')
 tabs.replaceChildren()
 for(const [name,code] of Object.entries({HTML:html,CSS:css,JavaScript:item.script,'전체 코드':full})){
  if(code)option(tabs,name,()=>{pre.textContent=code;pre.scrollTop=pre.scrollLeft=0;$('#copy').textContent='코드 복사'})
 }
 tabs.firstChild.click()
 $('#file').onclick=()=>download(item.en.replace(/\W+/g,'-'),full)
 $('#copy').onclick=async()=>{
  const ok=await copyText(pre.textContent)
  $('#copy').textContent=ok?'복사 완료':'Ctrl+C로 복사'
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

/* === 라이브 프롬프트 · 코드 스튜디오 상태 === */
let selectedIdx=0, insTab='prompt', insScope='single', copyResetTimer=null
const basket=new Set()

try{
 const savedTopic=sessionStorage.getItem('pj-topic')
 if(savedTopic&&$('#topicInput'))$('#topicInput').value=savedTopic
 const savedBasket=JSON.parse(sessionStorage.getItem('pj-basket')||'[]')
 if(Array.isArray(savedBasket))savedBasket.forEach(i=>{if(Number.isInteger(i)&&i>=0&&i<kit.list.length)basket.add(i)})
}catch{}
function persistStudio(){
 try{
  sessionStorage.setItem('pj-topic',($('#topicInput')?.value||'').trim())
  sessionStorage.setItem('pj-basket',JSON.stringify([...basket]))
 }catch{}
}

function cliTokenOf(idx){
 if(idx>=28&&idx<=33)return 'park-'+(idx-27)
 return String(idx+1).padStart(2,'0')
}
function buildPromptFor(indices){
 const topic=($('#topicInput')?.value||'').trim()
 const target=topic?`"${topic}" 화면`:'새 웹앱 화면'
 if(indices.length===1){
  const i=indices[0], item=kit.list[i], no=String(i+1).padStart(2,'0')
  const extra=item.group==='대시보드'
   ?'\n- 숫자는 tabular-nums(.num)로 정렬하고 주간 비교 전환과 반응형 차트를 포함해줘.'
   :item.group==='도구'
    ?'\n- 실제 클릭·입력·필터가 브라우저에서 바로 동작하는 실무 도구로 구성해줘.'
    :item.group==='캐릭터'
     ?'\n- 박주임 SVG 캐릭터의 무광 점토 질감과 그라디언트 ID 중복 방지를 지켜줘.'
     :'\n- 좌상단 스튜디오 조명, 양각(.clay-surface)·음각(.clay-sunken) 대비, 버튼 눌림 피드백을 유지해줘.'
  return `$parkjuim-design의 ${no}번 ${item.title}(${item.en}) 요소를 사용해 ${target}을 만들어줘.${extra}\n- 낮/밤 모드(.night-mode)와 데스크톱·모바일(360px) 반응형으로 깔끔하게 맞춰줘.`
 }
 const names=indices.map(i=>`${String(i+1).padStart(2,'0')}번 ${kit.list[i].title}`).join(', ')
 return `$parkjuim-design 스킬을 사용해 ${target}을 만들어줘.\n포함할 요소(${indices.length}개): ${names}\n- 무광 점토 양각(.clay-surface)·음각(.clay-sunken) 질감과 좌상단 조명 유지\n- 낮/밤 모드(.night-mode) 전환과 모바일(360px) 가로 넘침 없는 반응형으로 구성해줘.`
}
function buildCliFor(indices){
 const tokens=[...new Set(indices.map(cliTokenOf))].join(' ')
 return `# 새 웹 페이지로 바로 생성\nnode skills/parkjuim-design/scripts/install-assets.js web my-app ${tokens}\n\n# 기존 프로젝트에 조각 파일만 복사\nnode skills/parkjuim-design/scripts/install-assets.js assets my-components ${tokens}`
}
function activeIndices(){
 if(insScope==='basket'&&basket.size>0)return [...basket].sort((a,b)=>a-b)
 return [selectedIdx]
}
function getInspectorText(){
 const indices=activeIndices()
 if(insTab==='prompt')return buildPromptFor(indices)
 if(insTab==='cli')return buildCliFor(indices)
 const item=kit.list[selectedIdx]
 if(insScope==='basket'&&basket.size>1){
  return indices.map(i=>`<!-- ${String(i+1).padStart(2,'0')}. ${kit.list[i].title} -->\n${kit.list[i].html}`).join('\n\n')
 }
 return item.html + (item.css?`\n\n<style>\n${item.css.trim()}\n</style>`:'') + (item.script?`\n\n<script>\n${item.script.trim()}\n<\/script>`:'')
}
function renderInspector(){
 if(insScope==='basket'&&basket.size===0)insScope='single'
 const isBundle=insScope==='basket'&&basket.size>0
 const indices=activeIndices()
 const item=kit.list[selectedIdx], no=String(selectedIdx+1).padStart(2,'0')
 if(isBundle){
  $('#insNo').textContent=`COMPOSED BUNDLE · ${indices.length}개 요소`
  $('#insTitle').textContent=`담은 요소 ${indices.length}개 조합`
  $('#insEn').textContent=indices.map(i=>'#'+String(i+1).padStart(2,'0')).join(' · ')
 }else{
  $('#insNo').textContent=`SPECIMEN #${no} · ${item.group}`
  $('#insTitle').textContent=item.title
  $('#insEn').textContent=item.en
 }
 const inBasket=basket.has(selectedIdx)
 const pickBtn=$('#insPickBtn')
 pickBtn.textContent=inBasket?'✓ 조합에 담김':'+ 조합 담기'
 pickBtn.classList.toggle('is-picked',inBasket)
 $('#basketBadge').textContent=basket.size
 $('#basketCount').textContent=basket.size
 $('#mDockCount').textContent=basket.size
 if($('#mDockNo'))$('#mDockNo').textContent='#'+no
 $('#basketClear').hidden=basket.size===0

 $('#scopeSingle').classList.toggle('is-active',insScope==='single')
 $('#scopeSingle').setAttribute('aria-selected',String(insScope==='single'))
 $('#scopeBasket').classList.toggle('is-active',insScope==='basket')
 $('#scopeBasket').setAttribute('aria-selected',String(insScope==='basket'))
 for(const b of document.querySelectorAll('[data-ins-tab]')){
  const on=b.dataset.insTab===insTab
  b.classList.toggle('is-active',on)
  b.setAttribute('aria-selected',String(on))
 }
 const topicVal=($('#topicInput')?.value||'').trim()
 for(const b of document.querySelectorAll('[data-topic-preset]')){
  b.classList.toggle('is-active',b.dataset.topicPreset===topicVal)
 }
 const hints={prompt:'Codex · Claude · Cursor 바로 붙여넣기',code:isBundle?`조합 HTML 스니펫 (${indices.length}개)`:'HTML · CSS · JS 스니펫 미리보기',cli:'Node.js 18+ · 오프라인 자산 자동 설치'}
 $('#insModeHint').textContent=hints[insTab]
 $('#insOutput').textContent=getInspectorText()
 const copyLabels={prompt:isBundle?`✨ 조합 프롬프트(${indices.length}) 복사`:'✨ AI 프롬프트 복사',code:isBundle?`</> 조합 코드(${indices.length}) 복사`:'</> 코드 복사',cli:'⌘ CLI 명령 복사'}
 clearTimeout(copyResetTimer)
 $('#insCopy').textContent=copyLabels[insTab]
 $('#insDownload').textContent=isBundle?`조합 HTML (${indices.length}) 저장`:'HTML 저장'

 const chips=$('#basketChips')
 if(!basket.size){
  chips.innerHTML='<span class="ins-basket-empty">카드에서 <b>+ 담기</b>를 누르면 여러 요소를 한 프롬프트로 합쳐드려요.</span>'
 }else{
  chips.replaceChildren(...[...basket].sort((a,b)=>a-b).map(i=>{
   const btn=document.createElement('button')
   btn.type='button'
   btn.className='basket-chip'
   btn.innerHTML=`${String(i+1).padStart(2,'0')} ${kit.list[i].title} <span>×</span>`
   btn.onclick=()=>toggleBasket(i)
   return btn
  }))
 }
 cards.forEach((c,i)=>{
  c.classList.toggle('is-selected',i===selectedIdx)
  const p=c.querySelector('.card-pick')
  if(p){
   const on=basket.has(i)
   p.classList.toggle('is-picked',on)
   p.textContent=on?'✓ 담김':'+ 담기'
  }
 })
}
function selectCard(i){
 selectedIdx=i
 if(insScope==='basket'&&basket.size===0)insScope='single'
 renderInspector()
}
function toggleBasket(i){
 if(basket.has(i))basket.delete(i)
 else basket.add(i)
 if(basket.size===0&&insScope==='basket')insScope='single'
 persistStudio()
 renderInspector()
}

/* === 카드 생성 === */
const cards=kit.list.map((item,i)=>{
 const no=String(i+1).padStart(2,'0')
 const card=document.createElement('article')
 card.id='c'+no
 card.className='clay-surface' + (item.en==='Analytics dashboard'||item.group==='웹앱 예시'||isWideTool(item)?' wide-dashboard':'')
 card.innerHTML=`<header><a class="no num" href="#c${no}" aria-label="${no}번 ${item.title} 바로 가는 주소">${no}</a><h3>${item.title}</h3><small>${item.en}</small><span class="card-actions"><button type="button" class="card-act card-prompt" aria-label="${item.title} 프롬프트 복사">✨ 프롬프트</button><button type="button" class="card-act card-pick" aria-label="${item.title} 조합 담기">+ 담기</button><button type="button" class="source" aria-label="${item.title} 코드 보기">&lt;/&gt; 코드</button></span></header><div class="demo"><div>${item.html}</div></div>`
 card.searchText=[card.id,item.title,item.en,item.group,aliases[i+1],card.querySelector('.demo').textContent].join(' ').toLowerCase()
 card.querySelector('.source').onclick=e=>{e.stopPropagation();selectCard(i);showCode(item)}
 card.querySelector('.card-prompt').onclick=async e=>{
  e.stopPropagation()
  selectCard(i)
  insScope='single';insTab='prompt';renderInspector()
  const ok=await copyText(buildPromptFor([i]))
  if(typeof showToast==='function')showToast(ok?`${item.title} AI 프롬프트를 복사했어요`:'클립보드 접근이 제한돼 우측에서 복사해 주세요')
 }
 card.querySelector('.card-pick').onclick=e=>{
  e.stopPropagation()
  toggleBasket(i)
  const particle=josa(item.title,'을','를')
  if(typeof showToast==='function')showToast(basket.has(i)?`${item.title}${particle} 조합에 담았어요`:`${item.title}${particle} 조합에서 뺐어요`)
 }
 card.onclick=e=>{
  if(e.target.closest('button,a,input,select,textarea,label,summary'))return
  selectCard(i)
 }
 return card
})

/* === 카테고리 필터 + 하부 페이지 탭 === */
let group='전체', page=0, showAllPages=false, paginateReady=false, eventFromUser=false

function renderSubTabs(visible){
 const searching=!!$('#search').value.trim()
 const totalPages=Math.ceil(visible.length/PAGE_SIZE)
 const show=paginateReady&&!searching&&totalPages>1
 for(const nav of [$('#subTabsTop'),$('#subTabsBottom')]){
  nav.hidden=!show
  if(!show){nav.replaceChildren();continue}
  const frag=document.createDocumentFragment()
  for(let p=0;p<totalPages;p++){
   const start=p*PAGE_SIZE+1, end=Math.min((p+1)*PAGE_SIZE,visible.length)
   const btn=document.createElement('button')
   btn.type='button'
   btn.className=(!showAllPages&&page===p)?'is-active':''
   btn.setAttribute('aria-pressed',String(!showAllPages&&page===p))
   btn.innerHTML=`${p+1}쪽<span class="sub-range num">(${start}–${end})</span>`
   btn.onclick=()=>{
    showAllPages=false;page=p;filter(false)
    if(nav.id==='subTabsBottom')$('#gallerySection').scrollIntoView({behavior:'smooth'})
   }
   frag.append(btn)
  }
  const allBtn=document.createElement('button')
  allBtn.type='button'
  allBtn.className='sub-all'+(showAllPages?' is-active':'')
  allBtn.setAttribute('aria-pressed',String(showAllPages))
  allBtn.textContent=`전체 ${visible.length}개`
  allBtn.onclick=()=>{showAllPages=!showAllPages;page=0;filter(false)}
  frag.append(allBtn)
  nav.replaceChildren(frag)
 }
}

function filter(resetPage=true){
 const q=$('#search').value.trim().toLowerCase()
 const words=q?q.split(/\s+/):[]
 const visible=cards.filter((card,i)=>{
  const item=kit.list[i]
  return (group==='전체'||item.group===group)&&words.every(word=>card.searchText.includes(word))
 })
 if(resetPage){page=0;showAllPages=false}
 const totalPages=Math.max(1,Math.ceil(visible.length/PAGE_SIZE))
 if(page>=totalPages)page=0
 const slice=(!paginateReady||q||showAllPages||visible.length<=PAGE_SIZE)?visible:visible.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE)
 $('#gallery').replaceChildren(...slice)
 $('#count').textContent=visible.length
 $('#empty').hidden=!!visible.length
 renderSubTabs(visible)
 // 현재 화면에 선택된 카드가 보이지 않으면 첫 번째 카드로 인스펙터를 자동 동기화한다.
 if(paginateReady&&slice.length&&!slice.includes(cards[selectedIdx])){
  const firstIdx=cards.indexOf(slice[0])
  if(firstIdx>=0)selectCard(firstIdx)
 }
}

for(const label of new Set(['전체','웹앱 예시','대시보드','도구',...kit.list.map(item=>item.group)]))option($('#filters'),label,()=>{
 group=label
 $('#search').value=''
 filter(true)
 if(eventFromUser){
  try{history.replaceState(null,'',location.pathname+location.search+(label==='대시보드'?'#dashboard':label==='웹앱 예시'?'#apps':label==='도구'?'#tools':''))}catch{}
 }
})
$('#search').oninput=()=>filter(true)
$('#empty button').onclick=()=>{$('#search').value='';$('#filters button').click()}
$('#filters button').click()

/* === 인스펙터 & 모바일 하단 탭 바 이벤트 === */
$('#topicInput').oninput=()=>{persistStudio();renderInspector()}
for(const b of document.querySelectorAll('[data-topic-preset]')){
 b.onclick=()=>{
  const cur=($('#topicInput').value||'').trim()
  $('#topicInput').value=cur===b.dataset.topicPreset?'':b.dataset.topicPreset
  persistStudio();renderInspector()
 }
}
$('#insPickBtn').onclick=()=>toggleBasket(selectedIdx)
$('#scopeSingle').onclick=()=>{insScope='single';renderInspector()}
$('#scopeBasket').onclick=()=>{
 if(!basket.size){if(typeof showToast==='function')showToast('먼저 카드에서 + 담기를 눌러 요소를 담아주세요');return}
 insScope='basket';renderInspector()
}
for(const b of document.querySelectorAll('[data-ins-tab]')){
 b.onclick=()=>{insTab=b.dataset.insTab;renderInspector()}
}
$('#insCopy').onclick=async()=>{
 const ok=await copyText(getInspectorText())
 if(ok){
  const prev=$('#insCopy').textContent
  $('#insCopy').textContent='✓ 복사 완료'
  clearTimeout(copyResetTimer)
  copyResetTimer=setTimeout(()=>{$('#insCopy').textContent=prev},1500)
 }
 if(typeof showToast==='function')showToast(ok?'클립보드에 복사했어요':'클립보드 접근이 제한돼 직접 복사해 주세요')
}
$('#insFullCode').onclick=()=>showCode(kit.list[selectedIdx])
$('#insDownload').onclick=()=>{
 if(insScope==='basket'&&basket.size>0){
  const indices=activeIndices()
  download('clay-kit-bundle',buildBundleHtml(indices))
  if(typeof showToast==='function')showToast(`선택한 ${indices.length}개 요소 조합 HTML을 저장했어요`)
  return
 }
 const item=kit.list[selectedIdx]
 download(item.en.replace(/\W+/g,'-'),buildFullHtml(item).full)
}
$('#basketClear').onclick=()=>{basket.clear();insScope='single';persistStudio();renderInspector();if(typeof showToast==='function')showToast('담은 조합을 비웠어요')}

function setMobileSheet(open,mode='catalog'){
 const ins=$('#inspector'), bd=$('#insBackdrop')
 ins.classList.toggle('is-open',open)
 bd.hidden=!open
 for(const b of document.querySelectorAll('[data-mdock]')){
  b.classList.toggle('is-active',b.dataset.mdock===mode)
 }
}
for(const b of document.querySelectorAll('[data-mdock]')){
 b.onclick=()=>{
  const m=b.dataset.mdock
  if(m==='catalog'){setMobileSheet(false,'catalog');return}
  if(m==='basket'){
   if(basket.size)insScope='basket'
   else if(typeof showToast==='function')showToast('카드에서 + 담기를 누르면 조합 프롬프트가 완성돼요')
   renderInspector()
   setMobileSheet(true,'basket')
   return
  }
  insScope='single';renderInspector();setMobileSheet(true,'inspector')
 }
}
$('#insClose').onclick=()=>setMobileSheet(false,'catalog')
$('#insBackdrop').onclick=()=>setMobileSheet(false,'catalog')
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('#inspector').classList.contains('is-open')){setMobileSheet(false,'catalog');return}
 if(e.key==='Escape'&&document.activeElement===$('#search')&&$('#search').value){$('#search').value='';filter(true);return}
 if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'')){
  e.preventDefault();$('#search').focus()
 }
})

renderInspector()

function applyInitialGroup(){
 paginateReady=true
 eventFromUser=true
 const groupName={'#dashboard':'대시보드','#apps':'웹앱 예시','#tools':'도구'}[location.hash]
 if(groupName)[...$('#filters').children].find(b=>b.textContent===groupName).click()
 else filter(false)
 showLinked()
}
// #c45 같은 주소로 들어오면 해당 하부 탭으로 전환하고 그 자리로 옮긴다.
function showLinked(){
 const idx=/^#c\d\d$/.test(location.hash)?Number(location.hash.slice(2))-1:-1
 const card=idx>=0&&cards[idx]
 if(!card)return
 selectCard(idx)
 if(!card.isConnected){
  group='전체'
  $('#search').value=''
  showAllPages=false
  page=Math.floor(idx/PAGE_SIZE)
  for(const b of $('#filters').children){
   const on=b===$('#filters').firstChild
   b.className='btn btn-'+(on?'primary':'secondary')
   b.setAttribute('aria-pressed',on)
  }
  filter(false)
 }
 card.scrollIntoView()
}
addEventListener('hashchange',showLinked)
