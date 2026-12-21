// 예시 PPTX의 슬라이드 전환과 강조 시간표만 교체한다. 원본 표와 차트는 유지한다.
window.pptSamples = Object.create(null)
const pendingSamples = new Map()
function loadSample(stem){
 if(!pendingSamples.has(stem)){
  pendingSamples.set(stem,new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.src=stem+'.motion.js'
   script.onload=()=>resolve(window.pptSamples[stem])
   script.onerror=()=>{pendingSamples.delete(stem);reject(new Error(stem))}
   document.head.append(script)
  }))
 }
 return pendingSamples.get(stem)
}
async function saveSample(link,params){
 const stem=link.getAttribute('href').split('.')[0]
 const transition=params.get('transition'),animation=params.get('animation')
 const emphasis=params.get('emphasis')||'none'
 const label=link.textContent
 if(link.hasAttribute('aria-busy'))return
 link.setAttribute('aria-busy','true')
 link.textContent='준비 중…'
 try{
  const encoded=await loadSample(stem)
  const bytes=Uint8Array.from(atob(encoded),ch=>ch.charCodeAt(0))
  const files=fflate.unzipSync(bytes)
  const data=JSON.parse(fflate.strFromU8(files['motion.json']))
  delete files['motion.json']
  const spec=data.spec
  if(transition!=='auto')spec.transition=transition
  spec.animation=animation
  spec.emphasis=emphasis
  const json=link.getAttribute('href').endsWith('.json')
  if(!json){
   data.timing.forEach((variants,i)=>{
    const file='ppt/slides/slide'+(i+1)+'.xml'
    let xml=fflate.strFromU8(files[file])
    if(transition!=='auto')xml=xml.replace(/<p:transition\b[^>]*>[\s\S]*?<\/p:transition>/,data.transitions[transition])
    const variant=variants[emphasis]||variants.none
    if(variant.shapes)xml=xml.replace('</p:spTree>',()=>variant.shapes+'</p:spTree>')
    xml=xml.replace(/<p:timing\b[^>]*>[\s\S]*?<\/p:timing>/,()=>variant[animation])
    files[file]=fflate.strToU8(xml)
   })
  }
  const blob=json?new Blob([JSON.stringify(spec,null,2)],{type:'application/json'}):
   new Blob([fflate.zipSync(files)],{type:'application/vnd.openxmlformats-officedocument.presentationml.presentation'})
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob)
  a.download=stem+'-'+transition+'-'+animation+'-'+emphasis+(json?'.json':'.pptx')
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }catch(error){
  console.error(error)
  alert('효과 적용 파일을 만들 수 없습니다. 페이지를 다시 열어 주세요.')
 }finally{
  link.removeAttribute('aria-busy')
  link.textContent=label
 }
}
function bindDownloads(getSettings){
 document.querySelectorAll('a[download][href^="demo-"]').forEach(link=>{
  link.addEventListener('click',e=>{
   e.preventDefault()
   saveSample(link,getSettings())
  })
 })
}
