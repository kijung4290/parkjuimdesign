// 설치본과 저장소 공통 회귀 검사. 임시 폴더는 호출자가 지정한다.
const {chromium}=require('playwright')
const {execFileSync}=require('node:child_process')
const fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'pj-kit-'))
const script=path.resolve(process.argv[2]||'skills/parkjuim-design','scripts/install-assets.js')
const install=(mode,name,...args)=>execFileSync(process.execPath,[script,mode,path.join(dir,name),...args],{stdio:'pipe'})
const files=(...args)=>path.join(dir,...args)
const components=Array.from({length:15},(_,i)=>String(i+43))
const art=[...Array.from({length:14},(_,i)=>'park-'+(i+1)),...require('./art.cjs').icons.map(a=>'icon-'+a[0])]
install('assets','art',...art)
for(const name of art)for(const type of ['svg','png'])assert(fs.statSync(files('art',name+'.'+type)).size>100)
install('web','web',...components,'park-14','icon-help')
install('web','web-3d','3d')
install('cardnews','cards')
install('poster','posters')
install('doc','patterns','patterns')
install('doc','charts','charts')
install('ppt','slides')
assert.throws(()=>install('assets','other','park-15'))
assert.throws(()=>install('assets','other','icon-../abc'))
assert.throws(()=>install('doc','patterns','results'))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const p=await browser.newPage({viewport:{width:375,height:900},reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('requestfailed',r=>{if(r.url().startsWith('file:'))errors.push(r.url())})
  await p.route('https://**',r=>r.abort())
  async function open(file){
   await p.goto(pathToFileURL(file).href)
   await p.evaluate(()=>document.fonts.ready)
   assert.deepEqual(errors,[])
  }
  await open(files('web','index.html'))
  assert.equal(await p.locator('main>section').count(),17)
  for(const width of [375,1280]){
   await p.setViewportSize({width,height:890})
   for(const dark of [false,true]){
    await p.evaluate(d=>document.body.classList.toggle('night-mode',d),dark)
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   }
  }
  for(const name of ['patterns','charts']){
   await open(files(name,'index.html'))
   assert.equal(await p.locator('nav a,.warn[data-chart],nav .warn').count(),0)
   if(name==='charts')assert.equal(await p.locator('[data-chart] svg').count(),17)
   else{
    const links=await p.evaluate(()=>Array.from(document.querySelectorAll('main a[href^="#"]'),a=>{
     const t=document.getElementById(a.hash.slice(1))
     return !!t&&(!a.closest('sup')||a.closest('.page')===t.closest('.page'))
    }))
    assert(links.length>=7&&links.every(Boolean))
   }
  }
  for(const [name,n] of [['index',8],['layouts',15]]){
   await open(files('slides',name+'.html'))
   assert.equal(await p.locator('section').count(),n)
   const ppt=await p.locator('a[download]').first().getAttribute('href')
   assert(fs.existsSync(files('slides',ppt)))
  }
  await open(path.resolve('art.html'))
  for(const name of art){
   const ref=name.startsWith('park-')?'avatars/'+name:'icons/'+name.slice(5)
   for(const ext of ['svg','png'])assert(await p.locator('a[href$="'+ref+'.'+ext+'"]').count(),ref)
  }
  await open(files('web-3d','index.html'))
  assert.equal(await p.locator('canvas.pj-3d-canvas').count(),4)
  await open(path.resolve('3d.html'))
  assert.equal(await p.locator('[data-ref-card]').count(),12)
  assert.equal(await p.locator('.obj-card').count(),28)
  assert(await p.locator('canvas.pj-3d-canvas').count()>=40)
  for(const width of [375,1280]){
   await p.setViewportSize({width,height:900})
   for(const dark of [false,true]){
    await p.evaluate(d=>document.body.classList.toggle('night-mode',d),dark)
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   }
  }
  await open(files('cards','index.html'))
  assert.equal(await p.locator('.card canvas').count(),8)
  await open(path.resolve('cardnews.html'))
  assert.equal(await p.locator('.thumb-card').count(),8)
  assert.equal(await p.locator('#fObj option[value^="park-"]').count(),0)
  for(const width of [375,1280]){
   await p.setViewportSize({width,height:900})
   for(const dark of [false,true]){
    await p.evaluate(d=>document.body.classList.toggle('night-mode',d),dark)
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   }
  }
  await open(files('posters','index.html'))
  assert.equal(await p.locator('.card canvas').count(),12)
  await open(path.resolve('poster.html'))
  assert.equal(await p.locator('.poster-thumb').count(),12)
  assert.equal(await p.locator('#fObj option[value^="park-"]').count(),0)
  for(const width of [375,1280]){
   await p.setViewportSize({width,height:900})
   for(const dark of [false,true]){
    await p.evaluate(d=>document.body.classList.toggle('night-mode',d),dark)
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   }
  }
  assert.deepEqual(errors,[])
  console.log('동작 8종, 표정 6종, 아이콘 24종, 3D 28종, 카드뉴스 8종, 홍보포스터 12종, 웹 15종, 도표 17종, 문단과 각주, PPT 설치 확인')
 }finally{await browser.close()}
})()
