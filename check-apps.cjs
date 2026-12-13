const {chromium}=require('playwright')
const assert=require('node:assert/strict'),path=require('node:path')
const url=f=>require('node:url').pathToFileURL(path.resolve(f)).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:1360,height:990},deviceScaleFactor:.67})
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>{console.error(e);process.exitCode=1})
  await p.route('https://cdn.jsdelivr.net/**',r=>r.abort())
  const file=process.argv[2]||'index.html',gallery=!process.argv[3]
  await p.goto(file.startsWith('https:')?file:url(file)+(gallery?'#apps':''))
  if(gallery)assert.equal(await p.locator('article').count(),3)
  const root=p.locator('[data-workshop=home]')
  const click=name=>root.getByText(name,{exact:true}).first().click()
  await root.screenshot({path:path.join(require('os').tmpdir(),'pj-apps.png')})
  await click('신청하기')
  await click('관리자 모드')
  await root.screenshot({path:path.join(require('os').tmpdir(),'pj-admin.png')})
  await root.locator('input').fill('박주임')
  assert.equal(await root.locator('tbody tr').count(),2)
  await click('승인하기')
  await click('내 신청')
  assert.equal(await root.locator('.ws-entry [data-state=승인]').count(),2)
  await click('신청 취소')
  await click('초기화')
  await p.setViewportSize({width:360,height:800})
  for(const mode of ['홈','관리자 모드','내 신청']){
   await click(mode)
   assert.equal(await p.evaluate(()=>document.body.scrollWidth),360)
  }
  if(gallery){
   await p.locator('#filters button').first().click()
   assert.equal(await p.locator('article').count(),57)
   for(const [selector,size,n] of [['.bones i',16,3],['.tones i',52,4]]){
    const boxes=await p.locator(selector).evaluateAll(els=>els.map(e=>[e.offsetWidth,e.offsetHeight,getComputedStyle(e).backgroundColor]))
    console.log(selector,boxes)
    assert.equal(boxes.length,n)
    assert(boxes.every(([w,h,c])=>w>0&&h===size&&c!=='rgba(0, 0, 0, 0)'))
   }
   await p.locator('#theme').click()
   await p.locator('#search').fill('팔레트')
   await p.locator('.tones').screenshot({path:path.join(require('os').tmpdir(),'pj-tones.png')})
  }
 }finally{await b.close()}
})()
