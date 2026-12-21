const links = [
 ['index.html','슈퍼비전 요청서'],['project.html','사업 소개서'],['results.html','결과 보고서'],['meeting.html','회의 자료'],
 ['plan.html','사업계획서'],['onepage.html','원페이지 기획서'],['minutes.html','회의록'],['invite.html','주민 안내문'],
 ['charts.html','차트와 도표'],['patterns.html','문단과 각주'],['guide.html','디자인 가이드'],['ppt/templates.html','PPT 템플릿 10종']
];
const nav=document.createElement('nav');
nav.innerHTML='<strong>박주임 문서 서식</strong>'+links.map(([url,name],i)=>
 '<a href="'+url+'" '+((location.pathname.endsWith('/'+url)||(!i&&location.pathname.endsWith('/')))?'aria-current="page"':'')+'>'+String(i+1).padStart(2,'0')+'　'+name+'</a>').join('')+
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
const forms=links.slice(4,8);
for(const [url] of forms) nav.querySelector('a[href="'+url+'"]')?.classList.add('fillable');
const form=document.querySelector('.form-page');
if(form){
 const note=document.createElement('div');
 note.className='edit-note';
 note.innerHTML='<strong>대괄호를 눌러 작성하세요</strong><span>새로고침하면 입력 내용이 사라집니다. 작성 후 PDF로 저장하세요.</span><output aria-live="polite"></output>';
 nav.querySelector('button').before(note);
 const fields=[];
 const walker=document.createTreeWalker(form,NodeFilter.SHOW_TEXT);
 const nodes=[];
 while(walker.nextNode()) nodes.push(walker.currentNode);
 for(const node of nodes){
  if(!node.data.includes('['))continue;
  node.replaceWith(...node.data.split(/(\[[^\]]+\])/g).map(part=>{
   if(!part.startsWith('['))return part;
   const el=document.createElement('span');
   el.className='blank';
   el.contentEditable='plaintext-only';
   el.dataset.hint=part;
   el.setAttribute('role','textbox');
   el.setAttribute('aria-label',part.slice(1,-1));
   el.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();el.blur()}};
   fields.push(el);
   return el;
  }));
 }
 function update(){
  const left=fields.filter(el=>!el.textContent.trim()).length;
  const over=form.querySelector('footer').previousElementSibling.getBoundingClientRect().bottom>form.querySelector('footer').getBoundingClientRect().top-15;
  note.querySelector('output').textContent=over?'본문이 깁니다. 내용을 줄여 주세요.':'남은 빈칸 '+left+'개';
  note.classList.toggle('over',over);
 }
 form.addEventListener('input',update);
 form.addEventListener('focusout',e=>{if(e.target.classList.contains('blank')&&!e.target.textContent.trim())e.target.textContent=''});
 document.fonts.ready.then(update);
 window.addEventListener('resize',update);
}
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


