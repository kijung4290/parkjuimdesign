const {chromium}=require('playwright')
const {pathToFileURL}=require('url'),path=require('path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try {
  const p=await b.newPage({viewport:{width:1440,height:1200},deviceScaleFactor:0.82})
  const session=await p.context().newCDPSession(p)
  await session.send('DOM.enable')
  await session.send('CSS.enable')
  p.on('pageerror',e=>{console.error(e);process.exitCode=1})
  for(const key of ['index','project','plan','onepage','minutes','invite','results','meeting','charts','patterns','guide']){
   await p.goto(pathToFileURL(path.resolve('docs_set',key+'.html')).href)
   await p.evaluate(()=>document.fonts.ready)
   const {root}=await session.send('DOM.getDocument')
   const {nodeId}=await session.send('DOM.querySelector',{nodeId:root.nodeId,selector:'.page header span'})
   const {fonts}=await session.send('CSS.getPlatformFontsForNode',{nodeId})
   if(!fonts.some(f=>f.isCustomFont&&f.familyName.includes('Pretendard'))) throw Error(JSON.stringify(fonts))
   const check=await p.evaluate(()=>({
    warnings:[...document.querySelectorAll('nav .warn,[data-chart].warn')].map(e=>e.textContent),
    gap:[...document.querySelectorAll('footer')].map(f=>Math.round(f.getBoundingClientRect().top-f.previousElementSibling.getBoundingClientRect().bottom)),
    charts:document.querySelectorAll('[data-chart] svg').length,
    font:document.fonts.check('14px Pretendard')
   }))
   console.log(key,check)
   if(!check.font||check.warnings.length||Math.min(...check.gap)<20)process.exitCode=1
   if(key==='charts')await p.locator('section.page').first().screenshot({path:path.join(process.argv[2],'test.png')})
   await p.pdf({path:path.join(process.argv[2],key+'.pdf'),preferCSSPageSize:true,printBackground:true})
  }
 }finally{await b.close()}
})()

