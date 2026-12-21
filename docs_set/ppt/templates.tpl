<!doctype html>
<html lang="ko"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>발표 템플릿 · 박주임 디자인</title>
<style>
@font-face{font-family:Pretendard;src:url(../assets/PretendardVariable.woff2);font-weight:100 900}
*{box-sizing:border-box}
body{margin:0 auto;padding:26px 5vw 80px;max-width:1440px;background:#eff2f6;color:#192334;font:500 16px/1.5 Pretendard,sans-serif}
a{color:#275892;text-decoration:none;font-weight:700}
a:hover{text-decoration:underline}
nav,.links,.controls{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
nav{margin-bottom:36px}
h1{font-size:clamp(30px,4vw,52px);letter-spacing:-.05em;margin:0}
p{margin:4px 0 20px;color:#445469}
main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}
article,aside{background:white;border-radius:22px;padding:14px;box-shadow:0 6px 18px #1f355310}
article:has([aria-pressed=true]){outline:3px solid var(--accent)}
button,select,input{font:inherit;color:inherit;border:0;cursor:pointer}
.pick{display:block;width:100%;padding:0;background:none;text-align:left}
.frame{display:block;overflow:hidden;aspect-ratio:16/9;border-radius:13px;container-type:inline-size}
.slide{width:1280px;height:720px;position:relative;transform-origin:0 0;transform:scale(var(--scale, .25));line-height:normal}
.slide>div{position:absolute}.txt{white-space:nowrap;letter-spacing:-.025em}
article:first-child .tile{box-shadow:6px 9px 18px #1923341f,inset 3px 4px 7px #ffffff90,inset -4px -6px 10px #34446426}
strong,small{display:block;margin:10px 8px 0}
strong{font-size:21px;color:var(--accent)}
[aria-pressed=true] strong:after{content:'✓ 선택됨';float:right;font-size:14px}
small{margin-top:2px;color:#526074;font-size:15px}
.links{margin:14px 8px 4px;font-size:15px;justify-content:space-between}
aside{position:sticky;top:6px;z-index:3;margin:20px 0 28px;padding:18px 22px;box-shadow:0 7px 28px #1f35531a}
label{display:flex;gap:8px;align-items:center;font-weight:700}
input,select,#copy{padding:9px 12px;border-radius:10px;background:#edf1f6;min-width:0}
input{cursor:text;width:100%}label:first-child{flex:1;min-width:200px;white-space:nowrap}
#copy{background:#185fc0;color:white;font-weight:700}
output{display:block;margin-top:10px;overflow-wrap:anywhere}
@media(max-width:840px){main{grid-template-columns:1fr}aside{position:static}.controls{gap:10px}label:first-child{flex-basis:100%}body{font-size:14px}}
</style>
<nav><a id="back" href="../index.html">← 문서 서식</a><a href="gallery.html">장별 레이아웃 39종 ↗</a><a href="plots.pptx" download>도표 11종 ↓</a></nav>
<h1>상황별 발표 템플릿 10종</h1>
<p>발표 목적에 맞는 구성을 선택하세요. 예시 PPTX는 기본 효과로 제공하며, 선택한 효과와 내용은 요청문에 반영됩니다.</p>
<aside>
<div class="controls">
<label>내용<input id="topic" placeholder="예) 동네 도서관 이용 안내"></label>
<label>전환<select id="fx"><!--transitions--></select></label>
<label>요소<select id="anim"><!--animations--></select></label>
<button id="copy">요청문 복사</button>
</div>
<output aria-live="polite"></output>
</aside>
<main><!--cards--></main>
<script>
const resize=new ResizeObserver(entries=>entries.forEach(e=>e.target.style.setProperty('--scale',e.contentRect.width/1280)))
document.querySelectorAll('.frame').forEach(el=>resize.observe(el))
const $=s=>document.querySelector(s)
function update(){
 $('output').textContent=($('#topic').value.trim()||'[발표 내용]')+' 내용을 바탕으로 '+$('[aria-pressed=true]').dataset.name+' 템플릿을 사용해 PPT를 만들어 줘. 전환 효과는 '+$('#fx').value+', 요소 효과는 '+$('#anim').value+' 설정을 적용해 줘.'
 $('#copy').textContent='요청문 복사'
}
document.querySelectorAll('.pick').forEach(button=>button.onclick=()=>{
 $('[aria-pressed=true]').setAttribute('aria-pressed','false')
 button.setAttribute('aria-pressed','true')
 update()
 if(matchMedia('(max-width:840px)').matches)$('aside').scrollIntoView()
})
$('aside').oninput=update
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('output').textContent);$('#copy').textContent='복사 완료'}
 catch{getSelection().selectAllChildren($('output'));$('#copy').textContent='직접 복사하세요'}
}
update()
</script></html>
