// 차트 17종 전용 검증: node check-charts.cjs [출력 폴더]
// 로컬 Chrome과 Playwright로 docs_set/charts.html을 열어 렌더 결과, 글자 겹침, 오류 처리, 인쇄 쪽수를 확인한다.
const {chromium}=require('playwright')
const {pathToFileURL}=require('url'),path=require('path'),fs=require('fs'),os=require('os'),{execFileSync}=require('child_process')
const out=path.resolve(process.argv[2]||path.join(os.tmpdir(),'parkjuim-charts'))
const page=pathToFileURL(path.resolve(__dirname,'docs_set','charts.html')).href
const TYPES=['bar','goal','column','line','stack','donut','radar','heatmap','area','pyramid','before-after','gauge','waterfall','gantt','sankey','bubble','pictogram']
const failures=[]
const expect=(ok,msg)=>{if(!ok)failures.push(msg);return ok}
fs.mkdirSync(out,{recursive:true})

// 잘못된 입력과 기대하는 안내 문구 일부
const BAD=[
 [{chart:'pie',labels:'a|b',values:'1|2'},'지원하지 않는 차트'],
 [{chart:'column',labels:'3월',values:'4'},'차트 항목'],
 [{chart:'bar',values:'1|2'},'data-labels와 data-values'],
 [{chart:'radar',labels:'가|나',values:'1|2'},'3~12개'],
 [{chart:'radar',labels:'가|나|다',values:'10|20|130',max:'100'},'data-max'],
 [{chart:'radar',labels:'가|나|다',values:'10|20'},'항목 3개와 같아야'],
 [{chart:'heatmap',labels:'오전|오후',cols:'월|화',values:'1|2'},'행 1개'],
 [{chart:'heatmap',labels:'오전',cols:'월|화',values:'1|많음'},'숫자로 읽을 수 없습니다'],
 [{chart:'area',labels:'1월|2월',series:'가|나',values:'1|2'},'data-series'],
 [{chart:'pyramid',labels:'10대|20대',values:'1|2'},'시리즈 2개'],
 [{chart:'before-after',labels:'만족',values:'-1;2'},'음수'],
 [{chart:'gauge',values:'120'},'data-max를 적어'],
 [{chart:'gauge',values:'50',goal:'120'},'data-goal'],
 [{chart:'waterfall',labels:'시작|지출',values:'100|-150'},'0보다 작아지는'],
 [{chart:'gantt',ticks:'3월|4월',labels:'모집',values:'2-1'},'늦습니다'],
 [{chart:'gantt',ticks:'3월|4월',labels:'모집',values:'3월-9월'},'data-ticks'],
 [{chart:'sankey',links:'가>나:3|나>가:2'},'순환'],
 [{chart:'sankey',links:'가-나 3'},'형식이 아닙니다'],
 [{chart:'sankey',links:'가>가:3'},'자기 자신'],
 [{chart:'bubble',labels:'가|나',x:'1|2',y:'3'},'개수를 맞춰'],
 [{chart:'bubble',labels:'가',x:'1',y:'2',yMin:'3'},'축 범위'],
 [{chart:'pictogram',labels:'신청',values:'50',max:'40'},'보다 큽니다'],
 [{chart:'pictogram',labels:'신청',values:'5',icons:'3'},'data-icons'],
 [{chart:'radar',json:'{labels:[1]}'},'JSON 문법'],
 [{chart:'radar',json:'#없는-자료'},'찾을 수 없습니다'],
 [{chart:'radar',json:'[1,2]'},'객체여야'],
]

;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:1440,height:1200}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.goto(page)
  await p.evaluate(()=>document.fonts.ready)

  // 1. 샘플 차트 렌더 결과
  const charts=await p.evaluate(()=>[...document.querySelectorAll('[data-chart]')].map(el=>{
   const svg=el.querySelector('svg'),box=svg&&svg.viewBox.baseVal
   const texts=svg?[...svg.querySelectorAll('text')].map(t=>{const r=t.getBBox();return {t:t.textContent,x:r.x,y:r.y,w:r.width,h:r.height}}):[]
   const odd=svg?[...svg.querySelectorAll('*')].flatMap(n=>[...n.attributes].filter(a=>/NaN|Infinity|undefined|null/.test(a.value)).map(a=>n.tagName+'@'+a.name)):[]
   return {type:el.dataset.chart,warn:el.classList.contains('warn')?el.textContent:'',svg:!!svg,role:svg&&svg.getAttribute('role'),aria:svg&&svg.getAttribute('aria-label')||'',W:box&&box.width,H:box&&box.height,texts,odd}
  }))
  for(const t of TYPES)expect(charts.some(c=>c.type===t&&c.svg),t+' 샘플이 없거나 그려지지 않았습니다.')
  for(const c of charts){
   const name=c.type
   if(!expect(c.svg&&!c.warn,name+' 렌더 실패: '+c.warn))continue
   expect(c.role==='img'&&c.aria.length>10,name+' 접근성 이름(aria-label)이 부족합니다.')
   expect(c.W>0&&c.H>0,name+' viewBox 크기가 잘못됐습니다.')
   expect(!c.odd.length,name+' 속성에 잘못된 숫자가 있습니다: '+c.odd.slice(0,3).join(', '))
   // 글자가 SVG 영역 밖으로 나가거나 서로 겹치지 않는지 확인 (bbox 여유 2px)
   for(const t of c.texts)expect(t.x>=-1&&t.x+t.w<=c.W+1&&t.y>=-3&&t.y+t.h<=c.H+3,name+' 글자 잘림: “'+t.t+'”')
   for(let i=0;i<c.texts.length;i++)for(let j=i+1;j<c.texts.length;j++){
    const a=c.texts[i],q=c.texts[j]
    const ox=Math.min(a.x+a.w,q.x+q.w)-Math.max(a.x,q.x),oy=Math.min(a.y+a.h,q.y+q.h)-Math.max(a.y,q.y)
    expect(!(ox>2&&oy>3),name+' 글자 겹침: “'+a.t+'” / “'+q.t+'”')
   }
  }
  const ids=await p.evaluate(()=>[...document.querySelectorAll('[id]')].map(n=>n.id))
  expect(new Set(ids).size===ids.length,'문서 안에 중복된 id가 있습니다.')

  // 2. A4 쪽 구성: 본문 끝 1033px 이내, 푸터와 20px 이상 간격
  const pages=await p.evaluate(()=>[...document.querySelectorAll('.page')].map(s=>{
   const top=s.getBoundingClientRect().top,f=s.querySelector('footer'),prev=f.previousElementSibling.getBoundingClientRect()
   return {bottom:Math.round(prev.bottom-top),gap:Math.round(f.getBoundingClientRect().top-prev.bottom),wide:s.scrollWidth>795}
  }))
  const navWarn=await p.locator('nav .warn').allTextContents()
  expect(!navWarn.length,'쪽 넘침 경고: '+navWarn.join(' '))
  pages.forEach((s,i)=>{expect(s.bottom<=1033&&s.gap>=20&&!s.wide,(i+1)+'쪽 여백 부족: 본문 끝 '+s.bottom+'px, 푸터 간격 '+s.gap+'px')})
  const shots=p.locator('section.page')
  for(let i=0;i<pages.length;i++)await shots.nth(i).screenshot({path:path.join(out,'charts-page-'+(i+1)+'.png')})

  // 3. 오류 처리: 잘못된 입력은 SVG 없이 주황색 안내 문구를 남기고, 고치면 다시 그려진다
  const bad=await p.evaluate(cases=>{
   const box=document.createElement('div');box.style.width='600px';document.body.append(box)
   const res=cases.map(([data,hint])=>{
    const el=document.createElement('div');box.append(el)
    for(const [k,v] of Object.entries(data))el.dataset[k]=v
    const ok=ClayCharts.render(el)
    return {ok,warn:el.classList.contains('warn'),svg:!!el.querySelector('svg'),text:el.textContent,hint}
   })
   const el=document.createElement('div');box.append(el)
   el.dataset.chart='radar';el.dataset.labels='가|나|다';el.dataset.values='1|2'
   const before=ClayCharts.render(el)
   el.dataset.json='{"values":[1,2,3],"max":5,"unit":"점"}'
   const after=ClayCharts.render(el)
   const fixed={before,after,warn:el.classList.contains('warn'),svg:!!el.querySelector('svg')}
   box.remove()
   return {res,fixed}
  },BAD)
  bad.res.forEach(r=>expect(!r.ok&&r.warn&&!r.svg&&r.text.includes(r.hint),'오류 처리 실패: 기대 “'+r.hint+'”, 실제 “'+r.text+'”'))
  expect(!bad.fixed.before&&bad.fixed.after&&!bad.fixed.warn&&bad.fixed.svg,'오류를 고친 뒤 다시 그리기에 실패했습니다.')

  // 4. 좁은 폭(웹 카드 340px)에서도 숫자 오류 없이 그리거나 폭 안내를 보여 준다
  const narrow=await p.evaluate(()=>{
   const box=document.createElement('div');box.style.width='340px';document.body.append(box)
   const res=[...document.querySelectorAll('main [data-chart]')].map(src=>{
    const el=document.createElement('div');box.append(el)
    for(const [k,v] of Object.entries(src.dataset))el.dataset[k]=v
    const ok=ClayCharts.render(el),svg=el.querySelector('svg')
    const odd=svg?[...svg.querySelectorAll('*')].some(n=>[...n.attributes].some(a=>/NaN|Infinity/.test(a.value))):false
    return {type:el.dataset.chart,ok,odd,text:ok?'':el.textContent}
   })
   box.remove();return res
  })
  narrow.forEach(r=>expect(r.ok?!r.odd:r.text.includes('폭'),'340px 폭 '+r.type+': '+(r.text||'잘못된 숫자')))

  // 5. 인쇄: A4 PDF 쪽 수가 section.page 수와 같은지 확인
  const pdf=path.join(out,'charts.pdf')
  await p.pdf({path:pdf,preferCSSPageSize:true,printBackground:true})
  const printed=(fs.readFileSync(pdf,'latin1').match(/\/Type\s*\/Page(?![s\w])/g)||[]).length
  expect(printed===pages.length,'PDF 쪽 수 '+printed+'가 문서 쪽 수 '+pages.length+'와 다릅니다.')
  expect(!errors.length,'브라우저 오류: '+errors.join(' / '))

  // 6. 기존 6종은 기준 커밋의 렌더러와 같은 SVG를 만들어야 한다
  const ref=process.env.CHART_BASE||'2809215'
  let old=null
  try{old=execFileSync('git',['show',ref+':docs_set/assets/clay-charts.js'],{cwd:__dirname,encoding:'utf8',stdio:['ignore','pipe','ignore']})}catch{}
  let same='건너뜀(기준 커밋 '+ref+' 없음)'
  if(old){
   const q=await b.newPage({viewport:{width:1440,height:1200}})
   await q.goto(page);await q.evaluate(()=>document.fonts.ready)
   const pick=()=>[...document.querySelectorAll('.page:first-of-type [data-chart]')].map(e=>e.innerHTML)
   const now=await q.evaluate(pick)
   await q.addScriptTag({content:old})
   const before=await q.evaluate(pick)
   const diff=now.map((h,i)=>h===before[i]?'':TYPES[i]).filter(Boolean)
   expect(now.length===6&&!diff.length,'기존 차트 출력이 달라졌습니다: '+diff.join(', '))
   same=diff.length?'다름':'동일(6종)'
   await q.close()
  }

  console.log(JSON.stringify({
   charts:charts.length,types:[...new Set(charts.map(c=>c.type))].length,pages:pages.length,printed,
   bottoms:pages.map(s=>s.bottom),gaps:pages.map(s=>s.gap),errorCases:bad.res.length,classic:same,out
  },null,1))
 }finally{await b.close()}
 if(failures.length){console.error('실패 '+failures.length+'건\n- '+failures.join('\n- '));process.exitCode=1}
 else console.log('차트 검증 통과')
})()
