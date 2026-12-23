// Run with Node.js 18+. No network or third-party modules.
const fs=require('node:fs'),path=require('node:path')
const {execFileSync}=require('node:child_process')
const [mode,target,...ids]=process.argv.slice(2)
const local=path.resolve(__dirname,'../assets')
const root=fs.existsSync(path.join(local,'dist'))?local:path.resolve(__dirname,'../../..')
const src=file=>path.join(root,file)
const read=file=>fs.readFileSync(src(file),'utf8')
const fail=message=>{throw Error(message)}
if(!target||!['assets','web','doc','ppt','video','cardnews','poster'].includes(mode))fail('Use web DIR 01 03, assets DIR, doc DIR results, ppt DIR, cardnews DIR, poster DIR, or video DIR ko|en [light|white|dark], video DIR minimal [ko|en]')
const files=new Map()
function copy(file,to=file){files.set(to,fs.readFileSync(src(file)))}
const docAssets='docs_set/assets/'
let videoTheme='day',minimalLang=''
const safeVideoPath=file=>{if(!/^[a-zA-Z0-9._/-]+$/.test(file)||file.split('/').some(s=>!s||s.startsWith('.')))fail('잘못된 영상 파일 경로')}
if(mode==='video'&&ids[0]==='minimal'){
 // 흰 배경·얇은 글씨·스크린캐스트 템플릿. 클레이 템플릿과 파일을 섞지 않는다.
 minimalLang=ids[1]||'ko'
 if(ids.length>2||!['ko','en'].includes(minimalLang))fail('미니멀 영상 언어는 ko 또는 en으로 지정하세요.')
 for(const file of JSON.parse(read('video/minimal/manifest.json'))){
  safeVideoPath(file)
  copy('video/minimal/'+file,file)
 }
}else if(mode==='video'){
 const [lang,themeArg='light']=ids
 if(ids.length<1||ids.length>2||!['ko','en'].includes(lang))fail('영상 언어는 ko 또는 en으로 지정하세요.')
 if(!['light','white','dark','day','night'].includes(themeArg))fail('영상 테마는 light, white 또는 dark로 지정하세요.')
 videoTheme=(themeArg==='dark'||themeArg==='night')?'night':themeArg==='white'?'white':'day'
 const manifest=JSON.parse(read('video/manifest.json'))
 for(const file of manifest){
  safeVideoPath(file)
  copy('video/'+lang+'/'+file,file)
 }
}else if(mode==='cardnews'){
 for(const f of ['PretendardVariable.woff2','LICENSE.txt'])copy(docAssets+f,f)
 copy('dist/clay-3d-kit.js','clay-3d-kit.js')
 copy('dist/clay-cardnews.js','clay-cardnews.js')
 files.set('index.html',`<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>박주임 클레이 카드뉴스</title>
<style>
@font-face{font-family:'Pretendard Variable';src:url('PretendardVariable.woff2') format('woff2');font-weight:100 900;font-display:swap}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Pretendard Variable',-apple-system,sans-serif;background:#ECEEF2;color:#191F28;padding:24px}
main{max-width:1120px;margin:auto;display:flex;flex-direction:column;gap:20px}
header{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px}
.card{background:#F8F9FB;padding:14px;border-radius:22px;box-shadow:8px 12px 24px rgba(25,35,52,.13);display:flex;flex-direction:column;gap:10px}
.card canvas{width:100%;height:auto;border-radius:14px;display:block}
button{border:0;cursor:pointer;padding:10px 16px;border-radius:12px;background:#3B86F7;color:#fff;font:800 14px inherit}
</style></head><body><main>
<header><h1>박주임 클레이 카드뉴스</h1><div><button id="dlAll" type="button">전체 PNG 저장 ↓</button></div></header>
<div id="grid" class="grid"></div>
</main><script src="clay-3d-kit.js"></script><script src="clay-cardnews.js"></script><script>
const CN=window.ParkJuimCardNews;const deck=CN.DEFAULT_DECK;const opts={ratio:'4:5',theme:'day'};
document.fonts.ready.then(()=>{
 const g=document.getElementById('grid');
 deck.forEach((s,i)=>{
  const el=document.createElement('div');el.className='card';
  el.innerHTML='<canvas></canvas><button type="button">'+(i+1)+'번 PNG ↓</button>';
  CN.renderSlide(el.querySelector('canvas'),s,{...opts,index:i,total:deck.length});
  el.querySelector('button').onclick=()=>CN.downloadSlidePng(s,{...opts,index:i,total:deck.length});
  g.appendChild(el);
 });
 document.getElementById('dlAll').onclick=()=>CN.downloadAllPngs(deck,opts);
});
</script></body></html>`)
}else if(mode==='poster'){
 for(const f of ['PretendardVariable.woff2','LICENSE.txt'])copy(docAssets+f,f)
 copy('dist/clay-3d-kit.js','clay-3d-kit.js')
 copy('dist/clay-poster.js','clay-poster.js')
 files.set('index.html',`<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>박주임 클레이 홍보포스터</title>
<style>
@font-face{font-family:'Pretendard Variable';src:url('PretendardVariable.woff2') format('woff2');font-weight:100 900;font-display:swap}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Pretendard Variable',-apple-system,sans-serif;background:#ECEEF2;color:#191F28;padding:24px}
main{max-width:1120px;margin:auto;display:flex;flex-direction:column;gap:20px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:18px}
.card{background:#F8F9FB;padding:14px;border-radius:22px;box-shadow:8px 12px 24px rgba(25,35,52,.13);display:flex;flex-direction:column;gap:10px}
.card canvas{width:100%;height:auto;border-radius:14px;display:block}
button{border:0;cursor:pointer;padding:10px 16px;border-radius:12px;background:#3B86F7;color:#fff;font:800 14px inherit}
</style></head><body><main>
<h1>박주임 클레이 홍보포스터 (캐릭터 제외 · 12종)</h1>
<div id="grid" class="grid"></div>
</main><script src="clay-3d-kit.js"></script><script src="clay-poster.js"></script><script>
const P=window.ParkJuimPoster;const opts={size:'a4',theme:'day'};
document.fonts.ready.then(()=>{
 const g=document.getElementById('grid');
 P.PRESETS.forEach(d=>{
  const el=document.createElement('div');el.className='card';
  el.innerHTML='<canvas></canvas><button type="button">'+(P.TEMPLATES[d.template]?.label||d.template)+' PNG ↓</button>';
  P.renderPoster(el.querySelector('canvas'),d,opts);
  el.querySelector('button').onclick=()=>P.downloadPosterPng(d,opts);
  g.appendChild(el);
 });
});
</script></body></html>`)
}else if(mode==='ppt'){
 for(const f of ['PretendardVariable.woff2','LICENSE.txt'])copy(docAssets+f,'assets/'+f)
 for(const dirName of ['icons']){
  for(const f of fs.readdirSync(src(dirName)).filter(name=>/\.png$/.test(name)))copy(dirName+'/'+f,'art/'+f)
 }
 for(const f of fs.readdirSync(src('docs_set/ppt')).filter(name=>/\.(html|tpl|py|png|pptx|svg|css|js|json|txt)$/.test(name))){
  const source='docs_set/ppt/'+f
  if(f.endsWith('.html')||f.endsWith('.tpl')){
   files.set(f,read(source).replace(/<!--pj-share-->.*?<!--\/pj-share-->/g,'').replace(/<!--pj-site-nav-->[\s\S]*?<!--\/pj-site-nav-->/g,'').replace('../assets/','assets/').replace(/\.\.\/\.\.\/(?:avatars|icons)\//g,'art/').replace(/<a id="back".*?<\/a>/,''))
  }else copy(source,f)
 }
}else if(mode==='doc'){
 const key=ids[0]
 if(ids.length!==1||!['index','project','plan','onepage','minutes','invite','meeting','results','guide','charts','patterns'].includes(key))fail('Choose a document template')
 for(const f of fs.readdirSync(src(docAssets)))copy(docAssets+f,'assets/'+f)
 files.set('index.html',read('docs_set/'+key+'.html').replace(/<!--pj-share-->.*?<!--\/pj-share-->/g,'').replace('<body ','<body data-standalone '))
}else{
 const selected=[...new Set(ids)]
 const artName=file=>read(file).match(/aria-label="([^"]+)"/)?.[1]||'박주임'
 const html=[]
 const scripts=['clay.js']
 for(const file of ['clay.js','clay.css'])copy('dist/'+file,file)
 for(const file of ['PretendardVariable.woff2','LICENSE.txt'])copy(docAssets+file,file)
 for(const id of selected){
  if(/^park-(?:[1-9]|1[0-4])$/.test(id)){
   copy('avatars/'+id+'.png',id+'.png')
   copy('avatars/'+id+'.svg',id+'.svg')
   html.push('<img src="'+id+'.svg" alt="'+artName('avatars/'+id+'.svg')+'" width="144">')
  }else if(/^icon-[a-z]+$/.test(id)){
   const name=id.slice(5)
   for(const ext of ['svg','png'])copy('icons/'+name+'.'+ext,id+'.'+ext)
   html.push('<img src="'+id+'.svg" alt="'+artName('icons/'+name+'.svg')+'" width="80">')
  }else if(id==='charts'){
   copy(docAssets+'clay-charts.js','clay-charts.js')
   scripts.push('clay-charts.js')
   html.push('<figure><div data-chart="bar" data-labels="문서|파일" data-values="24|16" data-unit="개"></div><figcaption>예시 데이터</figcaption></figure>')
  }else if(id==='3d'){
   copy('dist/clay-3d-kit.js','clay-3d-kit.js')
   scripts.push('clay-3d-kit.js')
   html.push('<div style="display:flex;flex-wrap:wrap;gap:18px;align-items:center;justify-content:center"><div data-clay-3d="torus" data-color="blue" data-motion="float" data-size="180"></div><div data-clay-3d="cube" data-color="yellow" data-motion="float" data-size="180"></div><div data-clay-3d="orbit" data-color="blue" data-motion="spin" data-size="180"></div><div data-clay-3d="heart" data-color="red" data-motion="bounce" data-size="180"></div></div>')
  }else if(/^\d{2}$/.test(id)){
   const fragment=read('dist/components/'+id+'.html')
   if(mode==='assets')files.set(id+'.html',fragment)
   html.push(fragment)
   if(fragment.includes('data-tool')&&!scripts.includes('tools.js')){
    for(const ext of ['css','js'])copy('dist/tools.'+ext,'tools.'+ext)
    scripts.push('tools.js')
   }
   if(fragment.includes('data-workshop')&&!scripts.includes('webapp.js')){
    copy('dist/webapp.js','webapp.js')
    copy('dist/webapp.css','webapp.css')
    scripts.push('webapp.js')
   }
   if(fragment.includes('data-dashboard')&&!scripts.includes('dashboard.js')){
    copy('dist/dashboard.js','dashboard.js')
    scripts.push('dashboard.js')
   }
  }else fail('Unknown component '+id)
 }
 if(mode==='web')files.set('index.html',`<!doctype html>
<html lang="ko"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>박주임 웹앱</title>
<link rel="stylesheet" href="clay.css">
${scripts.includes('tools.js')?'<link rel="stylesheet" href="tools.css">':''}
${scripts.includes('webapp.js')?'<link rel="stylesheet" href="webapp.css">':''}
<style>
@font-face{font-family:Pretendard;src:url(PretendardVariable.woff2);font-weight:100 900;font-display:swap}
body{margin:0;background:#eceef2}
main{max-width:1080px;margin:auto;padding:24px;display:grid;gap:24px}
main>section{padding:22px;min-width:0}
</style>
${scripts.map(f=>'<script defer src="'+f+'"></script>').join('\n')}
</head><body class="pj"><main>
${html.map(fragment=>'<section class="clay-surface">'+fragment+'</section>').join('\n')}
</main></body></html>`)
}
const dir=path.resolve(target)
for(const [file,data] of files){
 const out=path.join(dir,file)
 if(fs.existsSync(out)&&!fs.readFileSync(out).equals(Buffer.from(data)))fail('Existing file differs: '+out)
}
for(const [file,data] of files){
 const out=path.join(dir,file)
 fs.mkdirSync(path.dirname(out),{recursive:true})
 if(!fs.existsSync(out))fs.writeFileSync(out,data,{flag:'wx'})
}
if(minimalLang){
 execFileSync(process.execPath,['build.mjs','--lang='+minimalLang],{cwd:dir,stdio:'pipe'})
}else if(mode==='video'&&videoTheme!=='day'){
 execFileSync(process.execPath,['build-editorial.mjs','--theme='+videoTheme],{cwd:dir,stdio:'pipe'})
}
console.log(mode,files.size,dir)
