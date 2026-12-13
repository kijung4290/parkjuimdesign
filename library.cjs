// Generate reusable components from the same markup as the gallery.
const fs=require('node:fs')
module.exports=function library({list,L,friend,common,js,modal,sheet,toast,dashJS,dashCSS,webJS,webCSS,toolJS,toolCSS}){
 fs.mkdirSync('dist/components',{recursive:true})
 const write=(path,data)=>fs.writeFileSync('dist/'+path,data+'\n')
 const tokens=L(10,76).replace(':root','.pj').replace('body.night-mode','.pj.night-mode')
 const styles=[L(78,83),L(124,149),L(244,250),L(284,864),friend,common,dashCSS,
  list.find(x=>x.en==='Skeleton').css,list.find(x=>x.en==='Color tokens').css].join('\n')
 write('clay.css',tokens+`
.pj{font-family:Pretendard,"Pretendard Variable",system-ui,sans-serif;color:var(--ink-primary);line-height:1.5;box-sizing:border-box}
@scope (.pj){
[data-chart] svg{display:block;width:100%;overflow:visible;font:600 12px Pretendard,sans-serif}
[data-chart]{--ink:var(--ink-primary);--muted:var(--ink-secondary);--line:var(--surface-sub)}
${styles}
}`)
 const controls=[js,modal,L(1176,1212),L(1188,1192).replaceAll('bottomNav','soloNav').replaceAll('selectNav','soloSelect')]
 write('clay.js',`// Load with defer after declaring a .pj container.
const pjHost=document.querySelector('.pj')
if(pjHost){
 pjHost.insertAdjacentHTML('beforeend',${JSON.stringify(sheet+toast)})
}
`+controls.join('\n').replace("document.getElementById('sheetBackdrop').onkeydown","if(pjHost) document.getElementById('sheetBackdrop').onkeydown"))
 write('dashboard.js',dashJS)
 write('webapp.js',webJS)
 write('webapp.css',webCSS)
 write('tools.js',toolJS)
 write('tools.css',toolCSS)
 for(const [i,item] of list.entries())write('components/'+String(i+1).padStart(2,'0')+'.html',item.html)
 fs.writeFileSync('skills/parkjuim-design/references/components.md','# 웹 컴포넌트 번호\n\n'+list.map((item,i)=>'- '+String(i+1).padStart(2,'0')+' '+item.title).join('\n')+'\n')
}
