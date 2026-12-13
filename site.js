const $=q=>document.querySelector(q), dialog=$('#codeDialog')
const isWideTool=item=>/data-tool="(table|kanban|sidebar)"/.test(item.html)
const original='<!doctype html>\n'+document.documentElement.outerHTML
function download(name,code){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([code],{type:name.endsWith('.svg')?'image/svg+xml':'text/html;charset=utf-8'}))
 a.download=name.endsWith('.svg')?name:name+'.html'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('#save').onclick=()=>download('clay-kit',original.replace(/href="(docs_set\/|art\.html|video\/|parkjuim-design\.zip)/g,'href="https://kijung4290.github.io/parkjuimdesign/$1'))
$('#theme').onclick=e=>e.currentTarget.setAttribute('aria-pressed',document.body.classList.toggle('night-mode'))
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
const cards=kit.list.map(item=>{
 const card=document.createElement('article')
 card.className='clay-surface' + (item.en==='Analytics dashboard'||item.group==='웹앱 예시'||isWideTool(item)?' wide-dashboard':'')
 card.innerHTML=`<header><h3>${item.title}</h3><small>${item.en}</small><button class="source" aria-label="${item.title} 코드 보기">&lt;/&gt; 코드 보기</button></header><div class="demo"><div>${item.html}</div></div>`
 card.querySelector('.source').onclick=()=>showCode(item)
 return card
})
let group='전체',eventFromUser=false
function filter(){
 const q=$('#search').value.trim().toLowerCase()
 const visible=cards.filter((card,i)=>{
  const item=kit.list[i]
  return (group==='전체'||item.group===group)&&[item.title,item.en,item.group,card.querySelector('.demo').textContent].join(' ').toLowerCase().includes(q)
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
}

