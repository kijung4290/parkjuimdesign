// deck.py로 만든 발표 자료 점검. node check-deck.cjs [발표.html] [스크린샷 폴더]
// 웹 미리보기와 같은 이름의 PPTX가 장마다 글자·그림·전환·효과가 같은지, 글자가 칸을 넘거나 슬라이드 밖으로 나가지 않는지 확인한다.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),assert=require('node:assert/strict')
const src=path.resolve(process.argv[2]||'docs_set/ppt/gallery.html'),shots=process.argv[3]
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
const pptx=unzip(src.replace(/\.html$/,'.pptx'))
const slides=Object.keys(pptx).filter(n=>/^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a,b)=>a.match(/\d+/)-b.match(/\d+/))
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1440,height:960},deviceScaleFactor:.62})
p.setDefaultTimeout(5000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('requestfailed',r=>errors.push('불러오기 실패 '+r.url()))
await p.goto(pathToFileURL(src).href)
await p.evaluate(()=>document.fonts.ready)
assert(await p.evaluate(()=>[...document.fonts].some(f=>f.family.includes('Pretendard')&&f.status==='loaded')),'Pretendard 웹 글꼴')
const web=await p.$$eval('section',all=>all.map(s=>({
 fx:s.dataset.fx,
 text:[...s.querySelectorAll('.txt,td')].map(t=>t.textContent),
 img:s.querySelectorAll('img').length,
 chart:s.querySelectorAll('.bar,.hb,.ring,.plot').length,
 cues:[...s.querySelectorAll('[data-cue]')].map(n=>n.dataset.cue)
})))
assert.equal(web.length,slides.length,'웹과 PPTX의 장 수')
assert.equal(await p.locator('#page option').count(),slides.length)
slides.forEach((name,i)=>{
 const xml=pptx[name],page=web[i],label=(i+1)+'장'
 assert.deepEqual(sorted([...xml.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map(m=>decode(m[1]))),sorted(page.text),label+' 글자')
 assert.equal((xml.match(/<p:pic>/g)||[]).length,page.img,label+' 그림 수')
 const fx=xml.match(/<p:transition[^>]*><p:(\w+)/)
 assert.equal(fx?fx[1]:'none',page.fx,label+' 전환')
 assert.equal(xml.includes('<p:timing>'),page.cues.length>0,label+' 요소 효과')
 assert.equal(xml.includes('<c:chart '),page.chart>0,label+' 차트')
})
for(let i=0;i<slides.length;i++){
 await p.selectOption('#page',String(i))
 const bad=await p.evaluate(()=>{
  const s=document.querySelector('section.active')
  const wide=[...s.querySelectorAll('.txt')].filter(t=>t.scrollWidth>t.clientWidth+1).map(t=>'넘침: '+t.innerText)
  const tall=[...s.querySelectorAll('.para')].filter(t=>t.scrollHeight>t.clientHeight+2).map(t=>'세로 넘침: '+t.innerText.slice(0,30))
  const out=[...s.children].filter(d=>{const l=d.offsetLeft,t=d.offsetTop;return l<-1||t<-1||l+d.offsetWidth>1281||t+d.offsetHeight>721}).map(d=>'밖: '+d.outerHTML.slice(0,80))
  const broken=[...s.querySelectorAll('img')].filter(m=>!m.complete||!m.naturalWidth).map(m=>'그림: '+m.src)
  return [...wide,...tall,...out,...broken]
 })
 assert.deepEqual(bad,[],(i+1)+'장')
 await p.click('#highlight')
}
assert.deepEqual(errors,[],'웹 오류')
if(shots){
 // 효과 없이 정지 화면을 1280 × 720으로 저장한다.
 fs.mkdirSync(shots,{recursive:true})
 const q=await b.newPage({viewport:{width:1440,height:960}})
 await q.emulateMedia({reducedMotion:'reduce'})
 await q.goto(pathToFileURL(src).href)
 await q.evaluate(()=>document.fonts.ready)
 for(let i=0;i<slides.length;i++){
  await q.selectOption('#page',String(i))
  await q.locator('#stage').screenshot({path:path.join(shots,`web-${String(i+1).padStart(2,'0')}.png`)})
 }
}
console.log(slides.length+' slides: web preview matches PPTX text, pictures, transitions, effects and charts; no overflow')
}finally{await b.close()}
})().catch(e=>{console.error(e.message);process.exit(1)})
