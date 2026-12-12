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
await p.selectOption('select','3')
assert.equal(await p.locator('output').textContent(),'4 / 8')
const download=p.waitForEvent('download')
await p.locator('a[download]').click()
assert.equal((await download).suggestedFilename(),'parkjuim.pptx')
await p.pdf({path:path.join(require('os').tmpdir(),'pj-slides.pdf'),printBackground:true,preferCSSPageSize:true})
console.log('8 slides, fullscreen, mobile controls and download OK')
}finally{await b.close()}
})()
