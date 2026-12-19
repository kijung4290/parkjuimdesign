const links = [
 ['index.html','슈퍼비전 요청서'],['project.html','사업 소개서'],['results.html','결과 보고서'],['meeting.html','회의 자료'],['charts.html','차트와 도표'],['patterns.html','문단과 각주'],['guide.html','디자인 가이드'],['ppt/index.html','PPT 발표 서식'],['ppt/layouts.html','PPT 선택형 15종'],['ppt/gallery.html','PPT 레이아웃 39종']
];
const nav=document.createElement('nav');
nav.innerHTML='<strong>박주임 문서 서식</strong>'+links.map(([url,name],i)=>
 '<a href="'+url+'" '+((location.pathname.endsWith('/'+url)||(!i&&location.pathname.endsWith('/')))?'aria-current="page"':'')+'>'+('0'+(i+1))+'　'+name+'</a>').join('')+
 '<button type="button">인쇄 · PDF 저장</button><small>현재 문서만 인쇄합니다.<br>A4 세로 · 배율 100% · 머리글/바닥글 끄기</small>';
if (!document.body.hasAttribute('data-standalone')) {
 const back=document.createElement('a')
 back.href='../index.html'
 back.className='kit-back'
 back.textContent='← 웹앱 디자인'
 nav.prepend(back)
 const pdf=document.createElement('a')
 pdf.href='preview.pdf'
 pdf.textContent='전체 서식 PDF ↗'
 nav.append(pdf)
 const plots=document.createElement('a')
 plots.href='ppt/plots.pptx'
 plots.download='plots.pptx'
 plots.textContent='PPT 도표 11종 ↓'
 nav.append(plots)
} else nav.querySelectorAll('a').forEach(a=>a.remove())
document.body.prepend(nav);
nav.querySelector('button').onclick=()=>window.print();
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


