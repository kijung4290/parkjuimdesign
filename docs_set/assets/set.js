const links = [
 ['onepage.html','원페이지 기획서'],['plan.html','사업계획서'],['project.html','사업 소개서'],['results.html','결과 보고서'],
 ['meeting.html','회의 자료'],['minutes.html','회의록'],['invite.html','주민 안내문'],['index.html','슈퍼비전 요청서'],
 ['charts.html','차트와 도표'],['patterns.html','문단과 각주'],['guide.html','디자인 가이드'],['ppt/templates.html','PPT 템플릿 10종']
];
const standalone=document.body.hasAttribute('data-standalone')
const currentFile=location.pathname.split('/').pop()||'index.html'
const nav=document.createElement('nav')
nav.className='doc-nav'
nav.setAttribute('aria-label','문서 서식')
const shortcuts=document.querySelector('.quick-doc')
const count=document.querySelectorAll('main .page').length
const groups=['기획과 보고','회의와 소통','참고 자료']
const paths={
 book:'M4 4h6l2 2h8v14h-8l-2-2H4z M12 6v14',
 print:'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11.5h1',
 back:'M20 12H4m7-7-7 7 7 7',
 arrow:'M7 17 17 7M7 7h10v10',
 menu:'M3 6h18M3 12h18M3 18h18'
}
const icon=key=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[key]+'"/></svg>'
const items=links.map(([url,label],i)=>{
 const group=i%4===0?'<h2>'+groups[i/4]+'</h2>':''
 return group+'<a href="'+url+'"'+(currentFile===url?' aria-current="page"':'')+'>'+label+(i===11?icon('arrow'):'')+'</a>'
}).join('')
nav.innerHTML=(standalone?'':'<a class="doc-back" href="../index.html">'+icon('back')+'웹앱 디자인</a>')+
 '<div class="doc-brand"><span>'+icon('book')+'</span>박주임 문서 서식</div>'+
 (standalone?'':'<button class="doc-toggle" aria-controls="doc-list" aria-expanded="false">'+icon('menu')+'서식 목록</button><div id="doc-list">'+items+'</div>')+
 '<div class="doc-actions"><button class="doc-print">'+icon('print')+'인쇄 · PDF 저장</button><small>A4 세로 · '+count+'쪽 · 배율 100%</small></div>'+
 (standalone?'':'<div class="doc-extra"><a href="preview.pdf">전체 서식 PDF '+icon('arrow')+'</a><a href="ppt/plots.pptx" download>PPT 도표 11종 ↓</a></div>')
document.body.prepend(nav)
nav.querySelector('.doc-print').onclick=()=>window.print()
if(shortcuts){
 if(!standalone)nav.append(shortcuts.querySelector('a'))
 shortcuts.remove()
}
const toggle=nav.querySelector('.doc-toggle')
if(toggle){
 const close=()=>toggle.setAttribute('aria-expanded','false')
 toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'))
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){close();toggle.focus()}})
 document.addEventListener('click',e=>{if(!nav.contains(e.target))close()})
}

const pages=[...document.querySelectorAll('.page')];
pages.forEach((p,i)=>{
 const f=document.createElement('footer');
 for(const text of [document.body.dataset.org,(i+1)+' / '+pages.length]){
  const span=document.createElement('span');span.textContent=text;f.append(span)
 }
 p.append(f)
});
function fitPages(){
 document.querySelector('main').style.zoom=matchMedia('print').matches?1:Math.min(1,document.documentElement.clientWidth/794)
}
fitPages();addEventListener('resize',fitPages);
addEventListener('beforeprint',()=>document.querySelector('main').style.zoom=1);
addEventListener('afterprint',fitPages);

document.fonts.ready.then(()=>{
 pages.forEach((p,i)=>{
  const boundary=p.getBoundingClientRect(),scale=boundary.height/1123;
  const bottom=p.querySelector('footer').previousElementSibling.getBoundingClientRect().bottom;
  if((bottom-boundary.top)/scale>1033||p.scrollWidth>795){
   const msg=document.createElement('small');msg.className='warn';msg.textContent=(i+1)+'쪽 본문이 권장 영역을 넘습니다.';nav.append(msg)
  }
 })
})
