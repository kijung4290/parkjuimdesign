// One independent sample workspace per preview. All changes are in memory.
function mountWorkshop(root){
 const workshops=[
  {title:'창가에 작은 정원 만들기',topic:'원예',time:'화요일 14:00',room:'햇살방',limit:12,kind:'leaf'},
  {title:'하루 한 장, 수채화',topic:'미술',time:'목요일 10:00',room:'그림방',limit:8,kind:'paint'},
  {title:'저녁 독서 모임',topic:'독서',time:'금요일 19:00',room:'책마루',limit:10,kind:'book'}
 ]
 const people=['이서윤','박도현','김지우','정하린','한유진','최다온']
 let page, requests, status, query, category, note
 const area=root.querySelector('.ws-content')
 const avatar=root.querySelector('template').innerHTML
 const approved=i=>requests.filter(r=>r.id===i&&r.state==='승인').length
 const title=r=>workshops[r.id].title
 function reset(){
  page=root.dataset.workshop
  requests=people.map((name,i)=>({name,id:i%3,state:i%3===1?'대기':'승인'}))
  requests.unshift({name:'박주임',id:2,state:'승인',mine:true})
  status=category='전체';query=note=''
  render()
 }
 const button=(action,label,active=false,extra='')=>`<button type="button" data-act="${action}" class="${active?'ws-blue':''}" ${extra}>${label}</button>`
 const chip=s=>`<span class="ws-tag" data-state="${s}">${s}</span>`
 const icon=w=>`<span class="ws-art ${w.kind}" aria-hidden="true"><i></i></span>`
 const nav=[['home','홈'],['mine','내 신청'],['admin','관리자 모드']]
 function home(){
  return `<div class="ws-banner"><div><b>우리 동네 문화 교실</b><h4>이번 주, 무엇을 배워볼까요?</h4>
    <p>관심 있는 모임을 골라 이웃과 함께 시작해 보세요.</p></div>${avatar}</div>
    <div class="ws-row ws-tools"><h5>모집 중인 모임</h5><div class="ws-actions">${['전체',...workshops.map(w=>w.topic)].map(t=>button('topic:'+t,t,t===category)).join('')}</div></div>
    <div class="ws-grid">${workshops.map((w,i)=>{
     if(category!=='전체'&&category!==w.topic)return ''
     const mine=requests.find(r=>r.id===i&&r.mine)
     return `<div class="ws-card">${icon(w)}<h5>${w.title}</h5><p>${w.time} · ${w.room}</p>
     <div class="ws-row"><span>정원 ${w.limit}명</span>${mine?button('mine',mine.state==='대기'?'승인 대기':'신청 내역'):button('join:'+i,'신청하기',true)}</div></div>`
    }).join('')}</div>`
 }
 function mine(){
  const items=requests.filter(r=>r.mine)
  return `<div class="ws-banner"><div><b>마이페이지</b><h4>박주임님의 모임 ${items.length}개</h4><p>신청 상태와 장소를 확인하세요.</p></div>${avatar}</div>
   <div class="ws-panel">${items.map(r=>`<div class="ws-entry">${chip(r.state)}<div><h5>${title(r)}</h5><p>${workshops[r.id].time} · ${workshops[r.id].room}</p></div>${button('cancel:'+r.id,'신청 취소')}</div>`).join('')||'<p>신청한 모임이 없어요.</p>'}</div>
   ${button('home','모임 둘러보기',true)}`
 }
 function filtered(){
  return requests.map((r,i)=>({r,i})).filter(({r})=>(status==='전체'||status===r.state)&&(r.name+' '+title(r)).includes(query.trim()))
 }
 function rows(){
  area.querySelector('tbody').innerHTML=filtered().map(({r,i})=>
   `<tr><td>${r.name}</td><td>${title(r)}</td><td>${chip(r.state)}</td><td>${button('change:'+i,r.state==='대기'?'승인하기':'승인 취소',r.state==='대기','aria-label="'+r.name+' '+title(r)+' '+(r.state==='대기'?'승인하기':'승인 취소')+'"')}</td></tr>`
  ).join('')||'<tr><td colspan="4">조건에 맞는 신청이 없어요.</td></tr>'
 }
 function admin(){
  const counts=['전체','대기','승인'].map(s=>requests.filter(r=>s==='전체'||r.state===s).length)
  return `<div class="ws-row ws-tools"><h4>신청 관리</h4><b>운영자 미리보기</b></div>
   <div class="ws-grid ws-stats">${['전체 신청','승인 대기','승인 완료'].map((s,i)=>`<div class="ws-card"><p>${s}</p><strong>${counts[i]}건</strong></div>`).join('')}</div>
   <div class="ws-admin"><div class="ws-card"><h5>모임별 승인 현황</h5>${workshops.map((w,i)=>`<div class="ws-meter"><b>${w.topic}</b> ${approved(i)} / ${w.limit}명<meter min="0" max="${w.limit}" value="${approved(i)}" aria-label="${w.topic} 승인 인원"></meter></div>`).join('')}</div>
   <div class="ws-card"><div class="ws-row ws-tools"><input type="search" aria-label="이름 또는 모임 검색" placeholder="이름 또는 모임 검색"><div class="ws-actions">${['전체','대기','승인'].map(s=>button('filter:'+s,s,s===status)).join('')}</div></div>
   <table><thead><tr><th>신청자</th><th>모임명</th><th>상태</th><th>관리</th></tr></thead><tbody></tbody></table></div></div>`
 }
 function render(){
  const focus=root.contains(document.activeElement)?document.activeElement.dataset.act:null
  area.innerHTML=`<div class="ws-row ws-top"><strong>모임마루</strong><div class="ws-actions">${nav.map(([key,label])=>button(key,label,key===page)).join('')}</div></div>
    <div class="ws-note"><span role="status">${note||'가상 데이터 · 이 화면에서만 변경됩니다.'}</span>${button('reset','초기화')}</div>
    ${({home,mine,admin})[page]()}`
  if(page==='admin'){
   const search=area.querySelector('input')
   search.value=query
   search.oninput=()=>{query=search.value; rows()}
   rows()
  }
  if(focus)([...area.querySelectorAll('button')].find(b=>b.dataset.act===focus)||area.querySelector('.ws-top .ws-blue')).focus({preventScroll:true})
 }
 root.addEventListener('click',event=>{
  const el=event.target.closest('[data-act]')
  if(!el)return
  const [key,arg]=el.dataset.act.split(':')
  note=''
  if(key==='reset')return reset()
  if(nav.some(([id])=>id===key)){page=key;status=category='전체';query=''}
  if(key==='topic')category=arg
  if(key==='filter')status=arg
  if(key==='join'){
   requests.unshift({name:'박주임',mine:true,id:Number(arg),state:'대기'})
   note='신청했어요. 관리자 모드에서 승인할 수 있어요.'
  }
  if(key==='cancel'){
   requests=requests.filter(r=>!r.mine||r.id!==Number(arg))
   note='신청을 취소했어요.'
  }
  if(key==='change'){
   const r=requests[Number(arg)]
   r.state=r.state==='대기'?'승인':'대기'
   note=r.name+'님의 신청을 '+r.state+' 상태로 변경했어요.'
  }
  render()
 })
 reset()
}
document.querySelectorAll('[data-workshop]').forEach(mountWorkshop)

