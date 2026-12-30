// 공개 화면의 언어 전환과 오프라인 설치본(클레이 모션그래픽)을 같은 조건에서 확인한다.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {execFileSync}=require('node:child_process')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const work=fs.mkdtempSync(path.join(os.tmpdir(),'video-test-'))
const script=path.resolve(process.argv[2]||'skills/parkjuim-design','scripts/install-assets.js')
const install=(name,...args)=>execFileSync(process.execPath,[script,'video',path.join(work,name),...args],{stdio:'pipe'})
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
 assert.equal(fs.readFileSync(path.join(cwd,'assets/yt-captions.js'),'utf8').replaceAll('\r',''),
   fs.readFileSync('video/ko/assets/yt-captions.js','utf8').replaceAll('\r',''))
 for (const [name,style] of Object.entries({people:'dialogue',listen:'interview',gather:'shorts',connect:'narration',act:'guide',together:'vlog'})) {
  assert(scene(name).includes('class="yt-cap yt-'+style+'"'),name)
 }
 assert(scene('people').includes('--bg-canvas:#ECEEF2')&&scene('people').includes('assets/art/neighbor-13.svg'))
 assert(scene('listen').includes('id="eq1"')&&scene('listen').includes('assets/art/neighbor-5.svg'))
 // 영상에는 박주임 캐릭터를 넣지 않는다. 정지 그림은 말하는 캐릭터 엔진에서 만든 것과 같아야 한다.
 for(const name of ['people','listen','gather','connect','act','together'])assert(!/park-\d|박주임|Park Juim/.test(scene(name).replace(/<style>[\s\S]*?<\/style>/g,'').replace(/\/\/.*|\/\*[\s\S]*?\*\//g,'')),name)
 assert(!fs.readdirSync(path.join(cwd,'assets/art')).some(f=>f.startsWith('park-')))
 // 설치한 프로젝트는 ES 모듈이라 불러온 값 대신 전역에 등록된 엔진을 쓴다.
 const loaded=require(path.join(cwd,'assets/talk-rig.js')),rig=loaded.CHARACTERS?loaded:globalThis.TalkRig
 assert.equal(rig.CHARACTERS.length,14)
 for(const c of rig.CHARACTERS)assert.equal(rig.CHARACTERS.find(x=>x.id===c.swap)?.person,c.person,c.id+' 포즈 전환은 같은 사람이어야 한다')
 for(const c of rig.CHARACTERS)assert.equal(fs.readFileSync(path.join(cwd,'assets/art',c.id+'.svg'),'utf8').replaceAll('\r','').trim(),rig.renderCharacterSvg(c.id,{uid:c.id.replace('neighbor-','nb'),label:c[lang],still:true}).replace(/\s*\n\s*/g,'\n'),c.id)
 assert.equal((scene('gather').match(/class="g-tick tick"/g)||[]).length,3)
 assert(scene('gather').includes('id="gather-cursor"'))
 assert(scene('act').includes('id="act-ring"')&&scene('act').includes('id="act-toast"'))
 assert(scene('together').includes('--bg-canvas:#1B1F27')&&scene('together').includes('class="t-heart love"'))
 execFileSync(process.execPath,['build-pip.mjs'],{cwd})
 assert(scene('pip-demo').includes('pip-shell pip-card')&&scene('pip-demo').includes('pip-circle'))
 assert(fs.existsSync(path.join(cwd,'assets/footage/README.md')))
 assert(fs.existsSync(path.join(cwd,'MOTION_24.md')))
 assert(fs.existsSync(path.join(cwd,'assets/clay-3d.js')))
 assert(fs.existsSync(path.join(cwd,'assets/audio/bgm-clay.mp3')))
 assert(html.includes('assets/clay-3d.js'))
 assert(html.includes('id="bgm-bed"')&&html.includes('data-automation=')&&html.includes('hf-audio-group'))
 assert(scene('people').includes('bg-vignette')&&scene('people').includes('-mblur')&&scene('people').includes('scene-3d-stage')&&scene('people').includes('people-c3d'))
 assert(scene('together').includes('#together-bg'))
 const scriptText=fs.readFileSync(path.join(cwd,'SCRIPT.md'),'utf8')
 for(const name of ['people','listen','gather','connect','act','together']){
  const footer=scene(name).match(/<p[^>]*id="[^"]*-sub"[^>]*>([^<]*)<\/p>/)[1]
  assert(scriptText.split(/\r?\n/).includes(footer),name)
 }
 // 스킬 ZIP에는 완성 예제 영상이 없어 설치본의 목록을 기준으로 본다.
 const own=path.join(path.dirname(script),'../assets/video/manifest.json')
 const files=JSON.parse(fs.readFileSync(fs.existsSync(own)?own:'video/manifest.json','utf8'))
 for(const f of files)assert(fs.existsSync(path.join(cwd,f)),f)
 // 어두운 버전(Night Clay) 설치 및 빌드 검증
 const whiteCwd=path.join(work,lang+'-white')
 install(lang+'-white',lang,'white')
 const white=fs.readFileSync(path.join(whiteCwd,'compositions/thumbnail.html'),'utf8')
 assert(white.includes('assets/neighborhood-white.webp')&&white.includes('background:#fff')&&!white.includes('neighbor-'))
 const darkCwd=path.join(work,lang+'-dark')
 install(lang+'-dark',lang,'dark')
 const darkHtml=fs.readFileSync(path.join(darkCwd,'index.html'),'utf8')
 assert(darkHtml.includes('data-clay-theme="night"')&&darkHtml.includes('#1B1F27'))
 assert(fs.readFileSync(path.join(darkCwd,'compositions/people.html'),'utf8').includes('--bg-canvas:#1B1F27'))
 assert.throws(()=>install(lang,lang==='ko'?'en':'ko'))
}
// 미니멀 템플릿: 클레이 파일 없이 설치되고, 대본·녹화·언어에 맞춰 장면을 다시 만든다.
for(const lang of langs){
 const cwd=path.join(work,'minimal-'+lang)
 execFileSync(process.execPath,[script,'video',cwd,'minimal',...(lang==='en'?['en']:[])],{stdio:'pipe'})
 const html=fs.readFileSync(path.join(cwd,'index.html'),'utf8')
 assert(html.includes('lang="'+lang+'"')&&html.includes('data-duration="105"')&&!html.includes('https://'))
 assert.equal((html.match(/data-composition-src=/g)||[]).length,4)
 assert(!fs.existsSync(path.join(cwd,'clay-motion.mjs'))&&!fs.existsSync(path.join(cwd,'assets/art')))
 const scene=name=>fs.readFileSync(path.join(cwd,'compositions',name+'.html'),'utf8')
 assert(scene('intro').includes('>INTRO</h1>')&&scene('intro').includes('background:#FFFFFF')&&scene('intro').includes('font-weight:200'))
 assert(scene('thanks').includes('>THANK YOU</h1>')&&scene('intro').includes('data-no-timeline'))
 assert(scene('demo').includes('id="demo-cursor"')&&scene('demo').includes("window.__timelines['demo']"))
 assert(!/scale|zoom|filter|box-shadow/.test(scene('demo')),'미니멀 시연에는 줌·그림자 효과가 없어야 한다')
 assert(fs.readFileSync(path.join(cwd,'SCRIPT.md'),'utf8').includes(lang==='ko'?'00:45 ~ 01:30':'Total: 105s'))
 assert.equal(JSON.parse(fs.readFileSync(path.join(cwd,'script.json'),'utf8')).lang,lang)
 // 장면 추가·단어 변경과 화면 녹화 교체
 const sj=JSON.parse(fs.readFileSync(path.join(cwd,'script.json'),'utf8'))
 sj.scenes.splice(1,0,{id:'why',type:'title',word:'A & <B>',duration:5,narration:'x | y'})
 fs.writeFileSync(path.join(cwd,'script.json'),JSON.stringify(sj))
 fs.copyFileSync(path.join(cwd,'references/example-video.mp4'),path.join(cwd,'assets/screencast.mp4'))
 execFileSync(process.execPath,['build.mjs'],{cwd,stdio:'pipe'})
 const html2=fs.readFileSync(path.join(cwd,'index.html'),'utf8')
 assert.equal((html2.match(/data-composition-src=/g)||[]).length,5)
 assert(scene('why').includes('>A &amp; &lt;B&gt;</h1>'))
 assert(scene('demo').includes('src="assets/screencast.mp4"')&&scene('demo').includes(' muted ')&&!scene('demo').includes('demo-cursor'))
 const recDur=Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',path.join(cwd,'assets/screencast.mp4')],{encoding:'utf8'}))
 assert.equal(Number(html2.match(/id="demo"[^>]*data-duration="([\d.]+)"/)[1]),Math.round(recDur*100)/100,'녹화 길이에 맞춰 시연 장면 길이가 바뀌어야 한다')
 assert.throws(()=>execFileSync(process.execPath,['build.mjs','--lang='+(lang==='ko'?'en':'ko')],{cwd,stdio:'pipe'}))
}
assert.throws(()=>execFileSync(process.execPath,[script,'video',path.join(work,'minimal-bad'),'minimal','jp'],{stdio:'pipe'}))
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
   // 어두운 버전 전환 및 재생 검증
   await p.locator('[data-vtheme="dark"]').click()
   await p.waitForFunction(()=>document.querySelector('#exampleVideo')?.getAttribute('src')?.includes('example-video-dark.mp4')&&document.querySelector('#exampleVideo')?.readyState>=1)
   assert.deepEqual(await v.evaluate(e=>[e.videoWidth,e.videoHeight,e.duration]),[1920,1080,32])
   assert((await v.getAttribute('poster')).endsWith('/thumbnail-dark.png'))
   await p.locator('[data-vtheme="light"]').click()
   assert((await v.getAttribute('poster')).endsWith('/thumbnail.png'))
   await p.waitForFunction(()=>document.querySelector('#exampleVideo')?.getAttribute('src')?.includes('example-video.mp4')&&document.querySelector('#exampleVideo')?.readyState>=1)
   assert.equal(await p.locator('a[href$="/releases/latest/download/'+lang+'.zip"]').count(),1)
   assert.equal(await p.locator('.tpl').count(),2)
   for(const id of ['minimal','example'])assert.equal(await p.locator('#'+id+'Section a[download][href$=".mp4"]').count(),1)
   assert.equal(await p.locator('a[href$="/parkjuim-design.zip"]').count(),1)
   assert.equal(await p.locator('#clayScenes img').count(),4)
   assert((await p.locator('#storyboard').getAttribute('src')).startsWith(lang+'/references/storyboard'))
   assert.equal(await p.locator('#thumbRow img').count(),6)
   // 빈 문구가 없고, 접어 둔 구역은 주소로 바로 열려야 한다.
   assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('[data-i18n],code[id]')].filter(e=>!e.textContent.trim()).map(e=>e.dataset.i18n||e.id)),[])
   for(const id of ['clayScenes','pipSection','motion24Section']){
    await p.evaluate(h=>{location.hash=h},id)
    await p.waitForFunction(h=>{const e=document.getElementById(h);return (e.closest('details')||e.querySelector('details')).open},id)
    assert.equal(await p.evaluate(()=>document.documentElement.lang),lang,'구역 이동으로 언어가 바뀌면 안 된다')
   }
   for(const suffix of ['','-white','-dark']){
    const id=suffix==='-white'?'White':suffix?'Dark':''
    const expected=lang+'/references/thumbnail'+suffix+'.png'
    const img=p.locator('#thumbPreview'+id)
    assert.equal(await img.getAttribute('src'),expected)
    assert.deepEqual(await img.evaluate(async el=>{el.loading='eager';await el.decode();return [el.naturalWidth,el.naturalHeight]}),[1920,1080])
    assert((await p.locator('#thumbSectionDownload'+id).getAttribute('href')).endsWith(expected))
   }
   assert.equal(await p.locator('#motion24Section').count(),1)
   assert.equal(await p.locator('#walkthroughVideo').count(),0)
   // 실제 장면 선택, 효과 추천, 사용자 대사 보존과 복사 코드까지 함께 확인한다.
   assert.equal(await p.locator('[data-cap-style]').count(),14)
   assert.equal(await p.locator('[data-cap-fx]').count(),7)
   const cards=p.locator('[data-kit-style]')
   assert.equal(await cards.count(),8)
   const input=p.locator('#studioScriptInput')
   const line='A & B <C> 123'
   await input.fill(line)
   for (const card of await cards.all()) {
    const style=await card.getAttribute('data-kit-style')
    const fx=await card.getAttribute('data-kit-fx')
    await card.click()
    assert.equal(await input.inputValue(),line)
    assert.equal(await p.locator('#stCapBox.'+style).count(),1)
    assert.equal(await p.locator('[data-cap-fx][aria-pressed="true"]').getAttribute('data-cap-fx'),fx)
    const snippet=await p.locator('#talkStudioCmd').textContent()
    assert(snippet.includes(style)&&snippet.includes(fx)&&snippet.includes(line))
    assert.equal(await p.locator('#stCapBox c').count(),0)
   }
   await input.fill('')
   await cards.nth(3).click()
   for(const width of [1440,375,320]){
    await p.setViewportSize({width,height:1050})
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
    if(process.argv[3])await p.screenshot({path:path.join(process.argv[3],lang+width+'.png')})
   }
   // 미니멀 템플릿 섹션: 언어별 예제 영상·명령 교체
   const mv=p.locator('#minimalVideo')
   const suffix=lang==='en'?'-en':''
   assert.equal(await mv.getAttribute('src'),'minimal/references/example-video'+suffix+'.mp4')
   assert((await mv.getAttribute('poster')).endsWith('thumbnail'+suffix+'.png'))
   await mv.evaluate(e=>{e.preload='auto';e.load()})
   await p.waitForFunction(()=>document.querySelector('#minimalVideo').readyState>=1)
   assert.deepEqual(await mv.evaluate(e=>[e.videoWidth,e.videoHeight,Math.round(e.duration)]),[1920,1080,lang==='en'?50:56])
   assert((await p.locator('#minimalInstallCmd').textContent()).endsWith(lang==='en'?'minimal en':'minimal'))
   assert.equal(await p.locator('#minimalSection a[href$="/releases/latest/download/minimal.zip"]').count(),1)
   await p.locator('#theme').click()
  }
  assert.deepEqual(errors,[])
  console.log('한·영 영상 설치, 자막 14종과 효과 7종, 빌드, 재생, 스토리보드, 내려받기, 화면 너비, 미니멀 템플릿 통과')
 }finally{await b.close()}
})()
