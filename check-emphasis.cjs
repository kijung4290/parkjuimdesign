const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const fs=require('node:fs'),{unzipSync,strFromU8}=require('./docs_set/ppt/fflate.js')
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.argv[2]||require('url').pathToFileURL('docs_set/ppt/templates.html').href)
 await p.locator('.pick').nth(6).click()
 await p.selectOption('#emphasis',{label:'맞춤 강조'})
 await p.selectOption('#anim',{label:'없음'})
 console.log(await p.locator('output').innerText())
 await p.click('#highlight')
 for(const mode of ['smart','counter','chart','draw','underline','marker']){
  await p.selectOption('#emphasis',mode)
  await p.click('#highlight')
  console.log(mode,await p.inputValue('#page'),await p.evaluate(()=>document.getAnimations().length))
  assert(await p.evaluate(()=>document.getAnimations().length>0))
  if(mode==='counter'){
   await p.waitForTimeout(180)
   const mid=await p.locator('section.active').innerText()
   await p.waitForTimeout(800)
   const end=await p.locator('section.active').innerText()
   assert.notEqual(mid,end)
   assert(end.includes('24명'))
  }
  const [f]=await Promise.all([p.waitForEvent('download'),p.click('a.primary')])
  const parts=unzipSync(fs.readFileSync(await f.path()))
  const xml=n=>strFromU8(parts['ppt/slides/slide'+n+'.xml'])
  assert(xml(2).includes('<p:fade'))
  if(['counter','smart'].includes(mode)){
   assert(xml(2).includes('카운트업'))
   assert(xml(2).includes('0.0점')&&xml(2).includes('4.6점'))
   assert(xml(2).includes('0%')&&xml(2).includes('94%'))
  }
  if(['smart','chart'].includes(mode))assert(xml(3).includes('109000'))
  if(['smart','draw','underline','marker'].includes(mode))assert(xml(3).includes('wipe(right)'))
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
})()
