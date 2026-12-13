const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1440,height:960},deviceScaleFactor:.62})
p.setDefaultTimeout(5000)
p.on('pageerror',e=>{console.error(e);process.exitCode=1})
const src=process.argv[2]||'docs_set/ppt/index.html'
await p.goto(src.startsWith('https:')?src:pathToFileURL(path.resolve(src)).href)
await p.evaluate(()=>document.fonts.ready)
for(let i=0;i<8;i++){
 if(i)await p.keyboard.press('ArrowRight')
 assert.equal(await p.locator('output').textContent(),(i+1)+' / 8')
 const errors=await p.evaluate(()=>[...document.querySelectorAll('section.active .txt')].filter(t=>t.scrollWidth>t.clientWidth+1).map(t=>t.innerText))
 assert.deepEqual(errors,[])
}
await p.keyboard.press('Home')
await p.locator('#full').click()
await p.waitForFunction(()=>document.fullscreenElement)
await p.evaluate(()=>document.exitFullscreen())
await p.setViewportSize({width:375,height:820})
assert.equal(await p.evaluate(()=>document.body.scrollWidth),375)
await p.selectOption('#page','3')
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
await p.click('#prev')
await p.waitForFunction(()=>!document.querySelector('.outgoing'))
assert.equal(await p.locator('output').textContent(),'4 / 8')
for(let i=0;i<8;i++){
 await p.selectOption('#page',String(i))
 await p.click('#highlight')
 const count=await p.evaluate(()=>document.getAnimations().length)
 assert(count>0,'missing effects on slide '+(i+1))
 if(i===4){
  assert.equal(await p.locator('section.active .ring').count(),2)
  await p.waitForFunction(()=>document.querySelectorAll('section.active .ring').length===1)
 }
}
await p.selectOption('#page','4')
await p.click('#highlight')
const download=p.waitForEvent('download',{timeout:15000})
await p.locator('a[download]').click()
assert.equal((await download).suggestedFilename(),'parkjuim.pptx')
await p.pdf({path:path.join(require('os').tmpdir(),'pj-slides.pdf'),printBackground:true,preferCSSPageSize:true})
console.log('8 slides, fullscreen, mobile controls and download OK')
}finally{await b.close()}
})()
