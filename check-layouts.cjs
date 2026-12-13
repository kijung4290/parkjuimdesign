// 선택형 발표 서식 15장 점검. node check-layouts.cjs [layouts.html] [스크린샷 폴더]
// 웹 미리보기와 layouts.pptx의 장별 글자·그림·전환·효과가 같은지, 기존 8장이 그대로인지 확인한다.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),zlib=require('node:zlib'),assert=require('node:assert/strict')
const names=['사진형 표지','비대칭 분할','핵심문장','대형숫자','인터뷰','문제와 해결','전후 비교','순환구조','피라미드','연혁','사진분할','벤다이어그램','연구결과','질의응답','QR 안내']
const URL='https://kijung4290.github.io/parkjuimdesign/'
const src=path.resolve(process.argv[2]||'docs_set/ppt/layouts.html'),dir=path.dirname(src),shots=process.argv[3]
// 외부 패키지 없이 PPTX(zip)의 중앙 디렉터리를 읽는다.
function unzip(file){
 const buf=fs.readFileSync(file),files={}
 const end=buf.lastIndexOf(Buffer.from([0x50,0x4b,5,6]))
 let p=buf.readUInt32LE(end+16)
 for(let n=buf.readUInt16LE(end+10);n--;){
  const method=buf.readUInt16LE(p+10),size=buf.readUInt32LE(p+20),len=buf.readUInt16LE(p+28)
  const extra=buf.readUInt16LE(p+30),note=buf.readUInt16LE(p+32),local=buf.readUInt32LE(p+42)
  const name=buf.toString('utf8',p+46,p+46+len)
  const start=local+30+buf.readUInt16LE(local+26)+buf.readUInt16LE(local+28)
  const data=buf.subarray(start,start+size)
  files[name]=(method===8?zlib.inflateRawSync(data):data).toString('utf8')
  p+=46+len+extra+note
 }
 return files
}
const decode=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&')
const sorted=a=>[...a].sort()
;(async()=>{
const pptx=unzip(path.join(dir,'layouts.pptx'))
const slides=Object.keys(pptx).filter(n=>/^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a,b)=>a.match(/\d+/)-b.match(/\d+/))
assert.equal(slides.length,15)
const original=unzip(path.join(dir,'parkjuim.pptx'))
assert.equal(Object.keys(original).filter(n=>/^ppt\/slides\/slide\d+\.xml$/.test(n)).length,8,'기존 8장 PPTX')
assert.equal((fs.readFileSync(path.join(dir,'index.html'),'utf8').match(/<section /g)||[]).length,8,'기존 8장 웹')
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1440,height:960},deviceScaleFactor:.62})
p.setDefaultTimeout(5000)
p.on('pageerror',e=>{console.error(e);process.exitCode=1})
await p.goto(pathToFileURL(src).href)
await p.evaluate(()=>document.fonts.ready)
assert.equal(await p.locator('a[href="index.html"]').count(),1,'기본 8장으로 가는 링크')
assert.deepEqual(await p.$$eval('#page option',o=>o.map(x=>x.textContent.replace(/^\d+\s+/,''))),names)
// 웹과 PPTX의 장별 내용 비교
const web=await p.$$eval('section',all=>all.map(s=>({
 fx:s.dataset.fx,
 text:[...s.querySelectorAll('.txt')].map(t=>t.textContent),
 img:s.querySelectorAll('img').length,
 bars:s.querySelectorAll('.bar').length,
 cues:[...s.querySelectorAll('[data-cue]')].map(n=>n.dataset.cue)
})))
let slots=0
slides.forEach((name,i)=>{
 const xml=pptx[name],page=web[i],label=(i+1)+'장 '+names[i]
 assert.deepEqual(sorted([...xml.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map(m=>decode(m[1]))),sorted(page.text),label+' 글자')
 assert.equal((xml.match(/<p:pic>/g)||[]).length,page.img,label+' 그림 수')
 assert.equal(xml.match(/<p:transition[^>]*><p:(\w+)/)[1],page.fx,label+' 전환')
 assert(xml.includes('<p:timing>')&&page.cues.length,label+' 요소 효과')
 assert.equal(xml.includes('<c:chart '),page.bars>0,label+' 차트')
 slots+=(xml.match(/descr="교체할 사진 자리"/g)||[]).length
})
assert.equal(slots,5,'교체할 사진 자리')
assert(pptx[slides[14]].includes(`descr="${URL}"`),'QR 그림 설명')
assert(pptx[slides[7]].includes('<p:grpSp>')&&pptx[slides[7]].includes('<p:animRot'),'순환 고리 회전')
const chart=Object.entries(pptx).find(([n])=>/^ppt\/charts\/chart\d+\.xml$/.test(n))[1]
assert(chart.includes('<c:barChart>')&&(chart.match(/<c:ser>/g)||[]).length===2,'연구결과 네이티브 차트')
for(const kind of ['slide','spin','count','graph','focus','lift','float','number'])assert(web.some(s=>s.cues.includes(kind)),'효과 '+kind)
for(let i=0;i<15;i++){
 if(i)await p.keyboard.press('ArrowRight')
 assert.equal(await p.locator('output').textContent(),(i+1)+' / 15')
 const errors=await p.evaluate(()=>{
  const s=document.querySelector('section.active')
  const wide=[...s.querySelectorAll('.txt')].filter(t=>t.scrollWidth>t.clientWidth+1).map(t=>t.innerText)
  const out=[...s.children].filter(d=>{const l=d.offsetLeft,t=d.offsetTop;return l<0||t<0||l+d.offsetWidth>1280||t+d.offsetHeight>720}).map(d=>d.outerHTML.slice(0,80))
  const broken=[...s.querySelectorAll('img')].filter(m=>!m.complete||!m.naturalWidth).map(m=>m.src)
  return [...wide,...out,...broken]
 })
 assert.deepEqual(errors,[],names[i])
}
// 대형숫자는 0부터 세어 올라간 뒤 원래 글자로 돌아온다.
await p.selectOption('#page','3')
await p.click('#highlight')
await p.waitForTimeout(220)
const counting=await p.locator('section.active [data-cue=count]').textContent()
assert.notEqual(counting,'79%')
await p.waitForFunction(()=>document.querySelector('section.active [data-cue=count]').textContent==='79%')
await p.selectOption('#page','7')
await p.click('#highlight')
assert(await p.evaluate(()=>document.getAnimations().some(a=>JSON.stringify(a.effect.getKeyframes()).includes('rotate(360deg)'))),'순환 고리 회전')
for(let i=0;i<15;i++){
 await p.selectOption('#page',String(i))
 await p.click('#highlight')
 assert(await p.evaluate(()=>document.getAnimations().length)>0,'missing effects on slide '+(i+1))
}
await p.selectOption('#page','2')
await p.click('#details')
for(const fx of ['fade','push','split','wipe','diamond','cover','zoom','none']){
 const count=await p.evaluate(name=>{
  const selector=document.querySelector('#effect')
  selector.value=name
  selector.dispatchEvent(new Event('change'))
  return document.getAnimations().length
 },fx)
 assert.equal(count,fx==='none'?0:fx==='push'?2:1)
}
await p.click('#details')
await p.selectOption('#effect','auto')
await p.emulateMedia({reducedMotion:'reduce'})
await p.click('#next')
assert.equal(await p.evaluate(()=>document.getAnimations().length),0)
await p.emulateMedia({reducedMotion:'no-preference'})
await p.keyboard.press('Home')
await p.locator('#full').click()
await p.waitForFunction(()=>document.fullscreenElement)
await p.evaluate(()=>document.exitFullscreen())
const download=p.waitForEvent('download')
await p.locator('a[download]').click()
assert.equal((await download).suggestedFilename(),'layouts.pptx')
await p.setViewportSize({width:375,height:820})
assert.equal(await p.evaluate(()=>document.body.scrollWidth),375)
const pdf=path.join(os.tmpdir(),'pj-layouts.pdf')
await p.pdf({path:pdf,printBackground:true,preferCSSPageSize:true})
assert.equal((fs.readFileSync(pdf,'latin1').match(/\/Type\s*\/Page\b/g)||[]).length,15,'인쇄 쪽수')
if(shots){
 // 효과 없이 정지 화면을 1280 × 720으로 저장한다.
 fs.mkdirSync(shots,{recursive:true})
 const q=await b.newPage({viewport:{width:1440,height:960}})
 await q.emulateMedia({reducedMotion:'reduce'})
 await q.goto(pathToFileURL(src).href)
 await q.evaluate(()=>document.fonts.ready)
 for(let i=0;i<15;i++){
  await q.selectOption('#page',String(i))
  await q.locator('#stage').screenshot({path:path.join(shots,`layout-${String(i+1).padStart(2,'0')}.png`)})
 }
}
console.log('15 layouts match PPTX text, pictures, transitions and effects; controls, download and print OK')
}finally{await b.close()}
})()
