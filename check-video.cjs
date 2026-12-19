// 공개 화면의 언어 전환과 오프라인 설치본(클레이 모션그래픽)을 같은 조건에서 확인한다.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {execFileSync}=require('node:child_process')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const work=fs.mkdtempSync(path.join(os.tmpdir(),'video-test-'))
const script=path.resolve(process.argv[2]||'skills/parkjuim-design','scripts/install-assets.js')
const install=(name,lang)=>execFileSync(process.execPath,[script,'video',path.join(work,name),lang],{stdio:'pipe'})
const langs=['ko','en']
assert.throws(()=>install('bad','../assets'))
for(const lang of langs){
 const cwd=path.join(work,lang)
 install(lang,lang)
 execFileSync(process.execPath,['build-editorial.mjs'],{cwd})
 const html=fs.readFileSync(path.join(cwd,'index.html'),'utf8')
 assert(html.includes('lang="'+lang+'"')&&html.includes('data-duration="32"'))
 assert.equal((html.match(/data-composition-src=/g)||[]).length,7)
 assert(!html.includes('https://cdn.'))
 const scene=name=>fs.readFileSync(path.join(cwd,'compositions',name+'.html'),'utf8')
 assert(scene('people').includes('--bg-canvas:#ECEEF2')&&scene('people').includes('assets/art/park-13.svg'))
 assert(scene('listen').includes('id="eq1"')&&scene('listen').includes('assets/art/park-2.svg'))
 assert.equal((scene('gather').match(/class="g-tick tick"/g)||[]).length,3)
 assert(scene('gather').includes('id="gather-cursor"'))
 assert(scene('act').includes('id="act-ring"')&&scene('act').includes('id="act-toast"'))
 assert(scene('together').includes('--bg-canvas:#1B1F27')&&scene('together').includes('class="t-heart love"'))
 execFileSync(process.execPath,['build-pip.mjs'],{cwd})
 assert(scene('pip-demo').includes('pip-shell pip-card')&&scene('pip-demo').includes('pip-circle'))
 assert(fs.existsSync(path.join(cwd,'assets/footage/README.md')))
 const scriptText=fs.readFileSync(path.join(cwd,'SCRIPT.md'),'utf8')
 for(const name of ['people','listen','gather','connect','act','together']){
  const footer=scene(name).match(/<p[^>]*id="[^"]*-sub"[^>]*>([^<]*)<\/p>/)[1]
  assert(scriptText.split(/\r?\n/).includes(footer),name)
 }
 const files=JSON.parse(fs.readFileSync('video/manifest.json','utf8'))
 for(const f of files)assert(fs.existsSync(path.join(cwd,f)),f)
 assert.throws(()=>install(lang,lang==='ko'?'en':'ko'))
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 const errors=[]
 try{
  const p=await b.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:.64})
  p.setDefaultTimeout(12000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('requestfailed',r=>{if(r.failure().errorText!=='net::ERR_ABORTED')errors.push(r.url())})
  await p.goto(pathToFileURL(path.resolve('video/index.html')).href+'#ko')
  await p.evaluate(()=>document.fonts.ready)
  for(const lang of langs){
   await p.locator('[data-lang="'+lang+'"]').click()
   await p.waitForFunction(l=>document.documentElement.lang===l&&document.querySelector('#exampleVideo')?.readyState>=1,lang)
   assert.equal(new URL(p.url()).hash,'#'+lang)
   const v=p.locator('#exampleVideo')
   assert((await v.getAttribute('src')).includes(lang+'/references/'))
   assert.deepEqual(await v.evaluate(e=>[e.videoWidth,e.videoHeight,e.duration]),[1920,1080,32])
   await v.evaluate(async e=>{e.muted=true;await e.play()})
   await p.waitForFunction(()=>document.querySelector('#exampleVideo').currentTime>.1)
   await v.evaluate(e=>e.pause())
   assert.equal(await p.locator('a[href="'+lang+'.zip"][download]').count(),1)
   assert.equal(await p.locator('a[download][href$=".mp4"]').count(),1)
   assert.equal(await p.locator('.storyboard-strip img').count(),3)
   assert.equal(await p.locator('#pipPreview').count(),1)
   assert.equal(await p.locator('#thumbPreview').count(),1)
   assert.equal(await p.locator('#walkthroughVideo').count(),0)
   for(const width of [1440,375,320]){
    await p.setViewportSize({width,height:1050})
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
    if(process.argv[3])await p.screenshot({path:path.join(process.argv[3],lang+width+'.png')})
   }
   await p.locator('#theme').click()
  }
  assert.deepEqual(errors,[])
  console.log('한·영 클레이 영상 설치, 빌드, 재생, 스토리보드, 내려받기, 화면 너비 통과')
 }finally{await b.close()}
})()
