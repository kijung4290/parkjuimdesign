<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>박주임 디자인 · 16:9 발표 서식</title>
<style>
@font-face{font-family:Pretendard;src:url(../assets/PretendardVariable.woff2);font-weight:100 900}
*{box-sizing:border-box}
body{margin:0;background:#dde2eb;color:#191f28;font:600 16px Pretendard,sans-serif}
main{width:min(94vw,1280px,max(740px,calc((100dvh - 180px)*1.7778)));margin:0 auto}
header,footer,nav{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
header,footer{justify-content:space-between;margin:20px 0}
button,a,select{border:0;border-radius:14px;background:#f8f9fb;color:#263750;font:inherit;padding:11px 16px;cursor:pointer;text-decoration:none;box-shadow:2px 4px 8px #19233420,inset 2px 3px 4px #fff7,inset -2px -3px 6px #59709030}
button:disabled{opacity:.5;cursor:default}
.primary{background:#2568cf;color:white}
#stage{width:100%;aspect-ratio:16/9;overflow:hidden;box-shadow:6px 10px 26px #13285028;border-radius:20px}
#slides{width:1280px;position:relative;}
@media screen{
 #slides{height:720px;overflow:hidden}
 section.outgoing{display:block;position:absolute;inset:0;z-index:1;pointer-events:none}
 section.active{z-index:2}
}
#details[aria-pressed=true]{color:#1752a0;background:#dce9fe}
#motion{font-size:14px;color:#44536b}
#motion label{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
#motion select,#motion button{font-size:14px;padding:9px 12px}
#slides{transform-origin:top left}
section{display:none;position:relative;width:1280px;height:720px;background:#eceef2}
section.dark{background:#202a40}
section.active{display:block}
section>div{position:absolute}
.txt{white-space:nowrap;letter-spacing:-.025em}
.tile,.bar,.ring{box-shadow:6px 9px 18px #1923341f,inset 3px 4px 7px #ffffff90,inset -4px -6px 10px #34446426}
.axis{background:linear-gradient(to top,#b3bfd855 2px,transparent 2px) 0 0/100% 20%}
.bar{border-radius:18px 18px 3px 3px}
.value{font-size:23px;text-align:center;line-height:35px}
.ring,.ring:after{border-radius:50%}
.ring:after{content:"";position:absolute;inset:23%;background:#eceef2;box-shadow:inset 5px 8px 12px #19233424}
.budget{overflow:hidden;border-radius:22px}
table{width:100%;height:100%;font-size:24px;text-align:center;border-collapse:collapse;background:#fff;table-layout:fixed}
td:not(:first-child){text-align:right;padding-right:44px}
tr:first-child{background:#202a40;color:white;font-weight:800}tr:last-child{background:#e5f6ef;font-weight:800}tr:nth-child(3){background:#f8f9fb}
#stage:fullscreen{background:#101927;display:grid;place-items:center;border-radius:0}
#stage:fullscreen #slides{position:absolute;left:50%;top:50%;translate:-50% -50%;transform-origin:center}
@media(max-width:850px),(max-height:500px){main{width:95vw}header,footer{margin:12px 0}button,a,select{padding:9px;font-size:14px}#stage{border-radius:10px}}
@page{size:1280px 720px;margin:0}
@media print{section{opacity:1!important;transform:none!important;clip-path:none!important}body{print-color-adjust:exact;-webkit-print-color-adjust:exact}header,footer{display:none}main,#stage{width:1280px;aspect-ratio:auto;overflow:visible;box-shadow:none;border-radius:0}#slides{transform:none!important}section{display:block;break-after:page}section:last-child{break-after:auto}}
</style></head>
<body><main>
<header><nav><!--pj-site-nav--><a href="../../index.html" style="background:#dce9fe;color:#1d5bc4">← 메인으로</a><!--/pj-site-nav--><a id="back" href="../index.html">← 문서 서식</a><strong>박주임 PPT · 16:9</strong></nav><nav><button onclick="print()">인쇄 · PDF</button><a class="primary" href="parkjuim.pptx" download>원본 PPTX 다운로드</a></nav></header>
<div id="stage"><div id="slides"><!--slides--></div></div>
<footer><select id="page" aria-label="슬라이드 선택"></select>
<nav id="motion"><label>전환<select id="effect">
<option value="auto">슬라이드별 기본</option>
<option value="fade">페이드</option>
<option value="push">밀어내기</option>
<option value="split">가운데 열기</option>
<option value="wipe">닦아내기</option>
<option value="diamond">다이아몬드</option>
<option value="cover">덮기</option>
<option value="zoom">확대</option>
<option value="none">효과 없음</option>
</select></label><button id="replay">전환 다시 보기</button>
<label>요소<select id="animation">
<option value="auto">자동</option><option value="lift">떠오르기</option>
<option value="slide">옆으로 이동</option><option value="focus">강조 확대</option>
<option value="spin">회전</option><option value="none">없음</option>
</select></label>
<label>강조<select id="emphasis"><option value="none">없음</option><option value="smart">맞춤 강조</option><option value="chart">도표 확대</option><option value="draw">도표 펼치기</option><option value="underline">밑줄 긋기</option><option value="marker">형광펜</option><option value="counter">숫자 카운트업</option></select></label>
<span id="accentNote" role="status"></span><button id="details" aria-pressed="true">요소 효과 켜짐</button><button id="highlight" title="현재 슬라이드 강조 재생 (R)">강조 재생</button><span id="motionNote" hidden>기기에서 동작 줄이기 사용 중 · 직접 재생할 수 있습니다.</span></nav><nav><button id="prev">이전</button><output aria-live="polite"></output><button id="next">다음</button><button id="full">전체 화면</button></nav></footer>
</main><script>
const $=s=>document.querySelector(s),all=[...document.querySelectorAll('section')],stage=$('#stage')
const pick=$('#page'),effect=$('#effect')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const labels=Object.fromEntries([...effect.options].map(o=>[o.value,o.text]))
const emphasis=$('#emphasis'),animation=$('#animation'),params=new URLSearchParams(location.search)
for(const [select,key] of [[effect,'transition'],[animation,'animation'],[emphasis,'emphasis']]){
 if([...select.options].some(o=>o.value===params.get(key)))select.value=params.get(key)
}
let manualMode=params.has('emphasis')
if(!manualMode)emphasis.value=all[0].dataset.emphasis||'none'
let playing=[],accents=[],cleanup=[],enabled=animation.value!=='none',previous='auto'
function settings(){
 return new URLSearchParams({transition:effect.value,animation:enabled?animation.value:'none',emphasis:emphasis.value})
}
function clearAccents(){
 for(const a of accents)a.cancel()
 for(const reset of cleanup)reset()
 accents=[];cleanup=[]
}
function findTargets(slide,mode){
 const targets=new Set()
 const chart=[...slide.querySelectorAll('.bar,.hb,.plot,.value,.cat,.axis,.ring,.budget')]
 const text=[...slide.querySelectorAll('.txt')].filter(n=>!n.children.length)
 const size=n=>parseFloat(n.style.fontSize)
 const number=/^([+-]?)(\d[\d,]*)(\.\d+)?(\s*(?:%p?|명|회|개|건|원|권|점|시간|분|개월|만 원|만원|가구|팀|배|일|곳|세트)?)$/
 if(['smart','counter'].includes(mode)){
  for(const node of text){
   const m=node.textContent.trim().match(number)
   if(m&&size(node)>=27&&(m[4]||size(node)>=46)&&!/^0\d/.test(m[0]))targets.add(node)
  }
 }
 if(['smart','chart','draw'].includes(mode))chart.forEach(n=>targets.add(n))
 const heading=text.filter(n=>size(n)>=32&&/[가-힣a-zA-Z]/.test(n.textContent)&&!number.test(n.textContent)).sort((a,b)=>size(b)-size(a))[0]
 if(heading&&['smart','underline','marker'].includes(mode))targets.add(heading)
 return {targets,chart,heading,number}
}
function emphasize(slide,mode,play){
 const {targets,chart,heading,number}=findTargets(slide,mode)
 const bounds=chart.map(n=>[n.offsetLeft,n.offsetTop,n.offsetWidth,n.offsetHeight])
 const left=Math.min(...bounds.map(b=>b[0])),right=Math.max(...bounds.map(b=>b[0]+b[2]))
 const top=Math.min(...bounds.map(b=>b[1])),bottom=Math.max(...bounds.map(b=>b[1]+b[3]))
 for(const node of targets){
  if(node===heading){
   const range=document.createRange()
   range.selectNodeContents(node)
   const rect=range.getBoundingClientRect(),parent=slide.getBoundingClientRect()
   const scale=parent.width/1280
   if(!scale)continue
   const mark=document.createElement('div')
   const marker=mode==='marker'
   const h=parseFloat(node.style.fontSize)*(marker?.4:.08)
   Object.assign(mark.style,{pointerEvents:'none',left:(rect.left-parent.left)/scale+'px',width:rect.width/scale+'px',
    top:(rect.bottom-parent.top)/scale-h+'px',height:h+'px',borderRadius:'6px',background:marker?'#ffbc1666':'#ed7041',transformOrigin:'left'})
   mark.className='accent-line'
   slide.append(mark)
   play(mark,[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],220,700)
   cleanup.push(()=>mark.remove())
  }else if(chart.includes(node)){
   if(mode==='draw'){
    const inset=x=>'inset(-12px '+(node.offsetLeft+node.offsetWidth-x)+'px -12px -12px)'
    play(node,[{clipPath:inset(left-24)},{clipPath:inset(right+24)}],120,700)
   }else{
    const origin=node.style.transformOrigin
    node.style.transformOrigin=((left+right)/2-node.offsetLeft)+'px '+((top+bottom)/2-node.offsetTop)+'px'
    play(node,[{transform:'scale(1)'},{transform:'scale(1.09)',offset:.45},{transform:'scale(1)'}],120,900)
    cleanup.push(()=>{node.style.transformOrigin=origin})
   }
  }else{
   const full=node.textContent
   const [,sign,whole,dec='',unit]=full.trim().match(number)
   const end=Number(whole.replaceAll(',','')+dec)
   const digits=Math.max(0,dec.length-1)
   const anim=play(node,[{opacity:1},{opacity:1}],0,720)
   const format=new Intl.NumberFormat('en-US',{useGrouping:whole.includes(','),minimumFractionDigits:digits,maximumFractionDigits:digits})
   const tick=()=>{
    if(!accents.includes(anim))return
    const t=Math.min(1,Math.max(0,Number(anim.currentTime)/720))
    node.textContent=t===1?full:sign+format.format(end*(1-(1-t)**2))+unit
    if(t<1)requestAnimationFrame(tick)
   }
   tick()
   cleanup.push(()=>{node.textContent=full})
  }
 }
 return targets
}
function highlightSlide(){
 stopMotion()
 const kind=emphasis.value
 if(kind!=='none'&&!findTargets(all[current],kind).targets.size){
  const index=all.findIndex(s=>findTargets(s,kind).targets.size)
  if(index<0){
   $('#accentNote').textContent='이 예시에는 해당 강조 대상이 없습니다. 사업 성과보고 예시에서 확인하세요.'
   return
  }
  show(index)
  stopMotion()
 }
 playAccents(true)
}

function playAccents(manual=false){
 clearAccents()
 if((!enabled&&emphasis.value==="none")||(!manual&&reduced.matches)||matchMedia('print').matches)return
 const slide=all[current]
 function play(node,frames,delay,duration=880){
  const animation=node.animate(frames,{duration,delay,easing:'cubic-bezier(.3,.1,.24,1)',fill:'backwards'})
  accents.push(animation)
  return animation
 }
 const pop=(dy,scale)=>[
  {transform:'none',filter:'none'},
  {transform:'translateY(-'+dy+'px) scale('+scale+')',filter:'drop-shadow(0 15px 12px #1b335435)',offset:.43},
  {transform:'none',filter:'none'}
 ]
 const used=emphasis.value==='none'?new Set():emphasize(slide,emphasis.value,play)
 if(!enabled)return
 let bar=0
 for(const node of slide.querySelectorAll('[data-cue]')){
  if(used.has(node))continue
  const delay=Number(node.dataset.delay),kind=animation.value==='auto'?node.dataset.cue:animation.value
  if(animation.value!=='auto'||(kind==='focus'&&node.children.length)){
   const middle={lift:'translateY(-16px)',slide:'translateX(20px)',focus:'scale(1.06)',spin:'rotate(180deg)'}[kind]
   play(node,[{transform:'none'},{transform:middle},{transform:kind==='spin'?'rotate(360deg)':'none'}],delay,kind==='spin'?1200:880)
   continue
  }
  if(kind==='graph'){
   if(node.classList.contains('bar')){
    node.style.transformOrigin='bottom'
    play(node,[{transform:'scaleY(.03)'},{transform:'scaleY(1.04)',offset:.8},{transform:'scaleY(1)'}],bar++*135,550)
   }else if(node.classList.contains('value')&&node.style.top!=='540px'){
    play(node,[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],(bar-1)*135+330,350)
   }
   continue
  }
  if(kind==='lift'){
   play(node,node.classList.contains('tile')?pop(15,1):[{transform:'none'},{transform:'translateY(-15px)',offset:.43},{transform:'none'}],delay)
  }else if(kind==='number'||kind==='focus'){
   node.style.transformOrigin='left center'
   play(node,pop(5,kind==='number'?1.12:1.045),delay,950)
   const mark=document.createElement('span')
   mark.textContent=node.textContent
   mark.style.background='linear-gradient(transparent 73%,#ffcb4988 73%,#ffcb4988 95%,transparent 95%) no-repeat'
   node.replaceChildren(mark)
   play(mark,[{backgroundSize:'0% 100%'},{backgroundSize:'100% 100%',offset:.46},{backgroundSize:'100% 100%',offset:.82},{backgroundSize:'0% 100%'}],delay,1320)
   cleanup.push(()=>node.replaceChildren(mark.textContent))
  }else if(kind==='ring'){
   const slice=node.cloneNode(false)
   slice.removeAttribute('data-cue')
   const cut=node.style.background.match(/([0-9.]+)%/)[1]
   const base=node.style.background
   node.style.background='conic-gradient(transparent '+cut+'%,#22b573 0)'
   slice.style.background='conic-gradient(#3b86f7 '+cut+'%,transparent 0)'
   for(const s of [slice,node]){
    s.style.maskImage='radial-gradient(circle,transparent 37.7%,black 38.4%)'
    s.style.boxShadow='none'
   }
   node.after(slice)
   const restore=()=>{node.style.background=base;node.style.maskImage='';node.style.boxShadow='';slice.remove()}
   cleanup.push(restore)
   const angle=Math.PI*Number(cut)/100
   const offset='translate('+Math.sin(angle)*23+'px,'+(-Math.cos(angle)*23)+'px)'
   const anim=play(slice,[{transform:'none'},{transform:offset,offset:.35},{transform:offset,offset:.68},{transform:'none'}],delay,1250)
   anim.onfinish=restore
  }else{
   play(node,pop(16,kind==='budget'?1.02:1.04),delay)
   if(kind==='budget')play(node.querySelector('tr:last-child'),[{backgroundColor:'#e5f6ef'},{backgroundColor:'#ffe18a'},{backgroundColor:'#e5f6ef'}],delay+510,940)
  }
 }
}
function updateControls(){
 $('#details').textContent=enabled?'요소 효과 켜짐':'요소 효과 꺼짐'
 $('#details').setAttribute('aria-pressed',String(enabled))
 $('#highlight').disabled=!enabled&&emphasis.value==='none'
 $('#motionNote').hidden=!reduced.matches
 const back=document.querySelector('a[href^="templates.html"]')
 if(back)back.href='templates.html?'+settings()+'&template='+location.pathname.split('/').pop().split('.')[0]
}
animation.onchange=()=>{
 enabled=animation.value!=='none'
 if(enabled)previous=animation.value
 stopMotion();updateControls();playAccents()
}
$('#details').onclick=()=>{
 if(enabled)previous=animation.value
 animation.value=enabled?'none':previous
 animation.onchange()
}
$('#highlight').onclick=highlightSlide
emphasis.onchange=()=>{
 manualMode=true
 $('#accentNote').textContent=''
 stopMotion()
 updateControls()
 if(!reduced.matches)highlightSlide()
}
updateControls()
function stopMotion(){
 clearAccents()
 playing.forEach(a=>a.cancel())
 playing=[]
 for(const slide of all)slide.classList.remove('outgoing')
}
function transition(from,to,manual=false){
 stopMotion()
 const enter=all[to],leave=all[from]
 const fx=effect.value==='auto'?enter.dataset.fx:effect.value
 $('#replay').disabled=fx==='none'
 $('#replay').title=reduced.matches?'기기의 동작 줄이기 설정이 켜져 있습니다':labels[fx]
 if((!manual&&(from===to||reduced.matches))||matchMedia('print').matches)return
 if(fx==='none')return playAccents(manual)
 const direction=from<to?1:-1
 const moves={
  fade:{opacity:[0,1]},
  push:{transform:['translateX('+direction*100+'%)','translateX(0%)']},
  cover:{transform:['translateY('+direction*100+'%)','translateY(0%)']},
  wipe:{clipPath:[direction===1?'inset(0 100% 0 0)':'inset(0 0 0 100%)','inset(0 0 0 0)']},
  split:{clipPath:['inset(0 50% 0 50%)','inset(0 0% 0 0%)']},
  diamond:{clipPath:['polygon(50% 50%,50% 50%,50% 50%,50% 50%)','polygon(50% -50%,150% 50%,50% 150%,-50% 50%)']},
  zoom:{transform:['scale(.74)','scale(1)'],opacity:[0,1]}
 }
 const timing={duration:520,easing:'cubic-bezier(.25,.7,.25,1)',fill:'both'}
 if(from!==to)leave.classList.add('outgoing')
 if(fx==='push'&&from!==to)playing.push(leave.animate({transform:['translateX(0%)','translateX('+(-direction*100)+'%)']},timing))
 const incoming=enter.animate(moves[fx],timing)
 playing.push(incoming)
 incoming.onfinish=()=>{if(playing.includes(incoming)){stopMotion();playAccents(manual)}}
}
function replay(manual=true){transition(current===0?all.length-1:current-1,current,manual)}
effect.onchange=()=>{updateControls();replay(false)}
$('#replay').onclick=()=>replay(true)
reduced.onchange=()=>{updateControls();transition(current,current)}
addEventListener('beforeprint',stopMotion)
let current=0
all.forEach((s,i)=>pick.add(new Option(s.querySelector('.txt').textContent,i)))
function show(i){
 const last=current
 current=Math.min(all.length-1,Math.max(0,i))
 all.forEach((s,j)=>s.classList.toggle('active',j===current))
 $('#accentNote').textContent=''
 if(!manualMode)emphasis.value=all[current].dataset.emphasis||'none'
 updateControls()
 transition(last,current)
 pick.value=current
 $('output').value=(current+1)+' / '+all.length
 $('#prev').disabled=!current
 $('#next').disabled=current===all.length-1
}
function fit(){
 const full=document.fullscreenElement
 $('#slides').style.transform='scale('+Math.min(stage.clientWidth/1280,full?stage.clientHeight/720:100)+')'
}
pick.onchange=()=>show(+pick.value)
$('#prev').onclick=()=>show(current-1)
$('#next').onclick=()=>show(current+1)
$('#full').hidden=!document.fullscreenEnabled
$('#full').onclick=()=>stage.requestFullscreen()
stage.onclick=e=>show(current+(e.clientX<innerWidth/2?-1:1))
document.addEventListener('keydown',e=>{
 if(e.target instanceof HTMLSelectElement)return
 if(e.key.toLowerCase()==='r'&&!e.ctrlKey&&!e.metaKey&&!e.altKey)$('#highlight').click()
 if(e.key==='ArrowRight')show(current+1)
 if(e.key==='ArrowLeft')show(current-1)
 if(e.key==='Home')show(0)
 if(e.key==='End')show(all.length-1)
})
new ResizeObserver(fit).observe(stage)
document.addEventListener('fullscreenchange',fit)
show(0);fit();playAccents()
if(params.get('play')==='preview')replay(false)
if(params.get('play')==='transition')replay(true)
if(params.get('play')==='highlight'){
 if(emphasis.value==='smart'){
  const best=all.findIndex(s=>findTargets(s,'counter').targets.size||findTargets(s,'chart').targets.size)
  if(best>=0)show(best)
 }
 $('#highlight').click()
}
</script></body></html>
