// SVG를 브라우저에서 그대로 렌더링해 투명 배경 PNG를 만든다.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path')
const {icons,actions}=require('./art.cjs')
const {versions}=require('./park.cjs')
const items=[...[...versions,...actions].map((name,i)=>['avatars/park-'+(i+1),name]),...icons.map(([id,name])=>['icons/'+id,name])]
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const p=await browser.newPage({viewport:{width:800,height:850}})
  await p.setContent('<body style="background:#eceef2;display:flex;flex-wrap:wrap;justify-content:center;font:14px sans-serif">')
  for(const [id,label] of items){
   const src='data:image/svg+xml;base64,'+fs.readFileSync(id+'.svg').toString('base64')
   const png=await p.evaluate(async({id,src,label})=>{
    const img=new Image()
    img.src=src
    await img.decode()
    const tile=document.createElement('div')
    const icon=id.startsWith('icons/')
    tile.style.cssText='text-align:center;width:'+(icon?96:156)+'px;margin:4px 0'
    img.width=icon?74:126
    tile.append(img,document.createElement('br'),label)
    document.body.append(tile)
    const c=document.createElement('canvas')
    c.width=icon?256:732
    c.height=Math.round(c.width*img.naturalHeight/img.naturalWidth)
    const ctx=c.getContext('2d')
    ctx.drawImage(img,0,0,c.width,c.height)
    if(ctx.getImageData(0,0,1,1).data[3]!==0)throw Error(id)
    return c.toDataURL().split(',')[1]
   },{src,id,label})
   fs.writeFileSync(id+'.png',Buffer.from(png,'base64'))
  }
  if(process.argv[2])await p.screenshot({path:path.resolve(process.argv[2]),fullPage:true})
  console.log(items.length,'PNG')
 }finally{await browser.close()}
})()
