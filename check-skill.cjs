const {chromium}=require('playwright')
const path=require('node:path'),fs=require('node:fs'),os=require('node:os')
const {execFileSync}=require('node:child_process')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pj-test-'))
const install=(...args)=>execFileSync(process.execPath,[path.resolve(process.argv[2]||'skills/parkjuim-design','scripts/install-assets.js'),...args],{cwd:dir,stdio:'pipe'})
;(async()=>{
 install('web','web','01','20','35','park-2','charts')
 install('doc','report','results')
 install('assets','existing','35','park-1')
 assert(!fs.existsSync(path.join(dir,'existing','index.html')))
 assert.throws(()=>install('web','report','01'))
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:375,height:800}})
  p.setDefaultTimeout(4000)
  p.on('pageerror',e=>{console.error(e);process.exitCode=1})
  const open=name=>p.goto(pathToFileURL(path.join(dir,name,'index.html')).href)
  await open('web')
  assert.equal(await p.locator('.btn-primary').first().evaluate(b=>getComputedStyle(b).backgroundColor),'rgb(42, 111, 224)')
  await p.locator('.btn-primary').first().click()
  await p.locator('.toast.show').waitFor()
  await p.locator('.db-switch button').last().click()
  assert.equal(await p.locator('.db-number strong').first().textContent(),'10,400')
  assert.equal(await p.locator('[data-chart] svg').count(),1)
  assert.equal(await p.evaluate(()=>document.body.scrollWidth),375)
  await open('report')
  assert.equal(await p.locator('nav a').count(),0)
  assert.equal(await p.locator('footer').count(),1)
  assert.equal(await p.locator('[data-chart] svg').count(),1)
  // 발표 서식: 설치본에서 예시 명세로 새 발표를 만들고 웹 미리보기의 글꼴·그림·넘침을 확인한다.
  install('ppt','slides')
  const [py,...pyArgs]=process.platform==='win32'?['py','-3']:['python3']
  execFileSync(py,[...pyArgs,'deck.py','sample.json'],{cwd:path.join(dir,'slides'),stdio:'pipe'})
  assert(fs.existsSync(path.join(dir,'slides','sample','sample.pptx')))
  for(const page of ['gallery.html','sample/sample.html']){
   const failed=[]
   p.removeAllListeners('requestfailed')
   p.on('requestfailed',r=>failed.push(r.url()))
   await p.setViewportSize({width:1440,height:960})
   await p.goto(pathToFileURL(path.join(dir,'slides',page)).href)
   await p.evaluate(()=>document.fonts.ready)
   const state=await p.evaluate(()=>({
    font:[...document.fonts].some(f=>f.family.includes('Pretendard')&&f.status==='loaded'),
    broken:[...document.images].filter(i=>!i.complete||!i.naturalWidth).length,
    slides:document.querySelectorAll('section').length,
    back:document.querySelectorAll('#back').length
   }))
   assert.deepEqual(failed,[],page+' 불러오기')
   assert(state.font&&state.broken===0&&state.back===0,page+' '+JSON.stringify(state))
   assert.equal(state.slides,page==='gallery.html'?39:12)
  }
  console.log('web / report / assets / ppt OK',dir)
 }finally{await b.close()}
})()
