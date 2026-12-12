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
.ring:after{content:"";position:absolute;inset:23%;background:#f8f9fb;box-shadow:inset 5px 8px 12px #19233424}
.budget{overflow:hidden;border-radius:22px}
table{width:100%;height:100%;font-size:24px;text-align:center;border-collapse:collapse;background:#fff;table-layout:fixed}
tr:first-child{background:#dce9fe;font-weight:800}tr:last-child{background:#e5f6ef;font-weight:800}tr:nth-child(3){background:#f8f9fb}
#stage:fullscreen{background:#101927;display:grid;place-items:center;border-radius:0}
#stage:fullscreen #slides{position:absolute;left:50%;top:50%;translate:-50% -50%;transform-origin:center}
@media(max-width:850px),(max-height:500px){main{width:95vw}header,footer{margin:12px 0}button,a,select{padding:9px;font-size:14px}#stage{border-radius:10px}}
@page{size:1280px 720px;margin:0}
@media print{section{opacity:1!important;transform:none!important;clip-path:none!important}body{print-color-adjust:exact;-webkit-print-color-adjust:exact}header,footer{display:none}main,#stage{width:1280px;aspect-ratio:auto;overflow:visible;box-shadow:none;border-radius:0}#slides{transform:none!important}section{display:block;break-after:page}section:last-child{break-after:auto}}
</style></head>
<body><main>
<header><nav><a id="back" href="../index.html">← 문서 서식</a><strong>박주임 PPT · 16:9</strong></nav><nav><button onclick="print()">인쇄 · PDF</button><a class="primary" href="parkjuim.pptx" download>PPTX 다운로드</a></nav></header>
<div id="stage"><div id="slides"><!--slides--></div></div>
<footer><select id="page" aria-label="슬라이드 선택"></select>
<nav id="motion"><label>웹 전환<select id="effect">
<option value="auto">슬라이드별 기본</option>
<option value="fade">페이드</option>
<option value="push">밀어내기</option>
<option value="split">가운데 열기</option>
<option value="wipe">닦아내기</option>
<option value="diamond">다이아몬드</option>
<option value="cover">덮기</option>
<option value="zoom">확대</option>
<option value="none">효과 없음</option>
</select></label><button id="replay">다시 보기</button></nav><nav><button id="prev">이전</button><output aria-live="polite"></output><button id="next">다음</button><button id="full">전체 화면</button></nav></footer>
</main><script>
const $=s=>document.querySelector(s),all=[...document.querySelectorAll('section')],stage=$('#stage')
const pick=$('#page'),effect=$('#effect')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const labels=Object.fromEntries([...effect.options].map(o=>[o.value,o.text]))
let playing=[]
function stopMotion(){
 playing.forEach(a=>a.cancel())
 playing=[]
 for(const slide of all)slide.classList.remove('outgoing')
}
function transition(from,to){
 stopMotion()
 const enter=all[to],leave=all[from]
 const fx=effect.value==='auto'?enter.dataset.fx:effect.value
 $('#replay').disabled=fx==='none'||reduced.matches
 $('#replay').title=reduced.matches?'기기의 동작 줄이기 설정이 켜져 있습니다':labels[fx]
 if(from===to||fx==='none'||reduced.matches||matchMedia('print').matches)return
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
 leave.classList.add('outgoing')
 if(fx==='push')playing.push(leave.animate({transform:['translateX(0%)','translateX('+(-direction*100)+'%)']},timing))
 const incoming=enter.animate(moves[fx],timing)
 playing.push(incoming)
 incoming.onfinish=()=>{if(playing.includes(incoming))stopMotion()}
}
function replay(){transition(current===0?all.length-1:current-1,current)}
effect.onchange=replay
$('#replay').onclick=replay
reduced.onchange=()=>transition(current,current)
addEventListener('beforeprint',stopMotion)
let current=0
all.forEach((s,i)=>pick.add(new Option(s.querySelector('.txt').textContent,i)))
function show(i){
 const last=current
 current=Math.min(all.length-1,Math.max(0,i))
 all.forEach((s,j)=>s.classList.toggle('active',j===current))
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
 if(e.key==='ArrowRight')show(current+1)
 if(e.key==='ArrowLeft')show(current-1)
 if(e.key==='Home')show(0)
 if(e.key==='End')show(all.length-1)
})
new ResizeObserver(fit).observe(stage)
document.addEventListener('fullscreenchange',fit)
show(0);fit()
</script></body></html>
