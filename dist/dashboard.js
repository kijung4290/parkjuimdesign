// 예시 데이터. 월요일부터 일요일까지의 조회 수와 주간 집계입니다.
function initDashboard(root) {
  const weeks = [
    { views:[1020,1540,1320,2110,1870,2460,2120], signup:386, downloads:1420, devices:[58,32,10], pages:[4900,3600,2480,1460] },
    { views:[920,1210,1080,1820,1350,2210,1810], signup:324, downloads:1540, devices:[46,41,13], pages:[4150,3060,1950,1240] },
    { views:[850,1140,920,1550,1210,1860,1470], signup:300, downloads:1320 }
  ]
  const sum = a => a.reduce((x,y)=>x+y,0)
  const num = n => n.toLocaleString('ko-KR')
  const board = root.querySelector('.db-grid')
  const days = [...'월화수목금토일']
  const colors = ['blue','green','yellow','red']
  const panel = (title,body,cls='') =>
    `<section class="clay-surface db-panel ${cls}"><h4>${title}</h4>${body}</section>`
  function render(index) {
    const w=weeks[index], prev=weeks[index+1]
    const values = x => [sum(x.views),x.signup,x.downloads]
    const metrics = values(w).map((value,i)=>{
      const change = (value/values(prev)[i]-1)*100
      const delta = change===0?'변동 없음':(change>0?'↑ ':'↓ ')+Math.abs(change).toFixed(1)+'%'
      return panel(['조회 수','신규 가입','다운로드'][i],
        `<strong>${num(value)}</strong><div>전주 대비 <b class="${change<0?'down':''}">${delta}</b></div>`,'db-number')
    }).join('')

    // SVG 좌표와 포인트 버튼의 위치를 같은 비율로 계산합니다.
    const max=Math.ceil(Math.max(...w.views)/500)*500
    const points=w.views.map((v,i)=>[i*100,140-v/max*132])
    const line=points.map(p=>p.join(',')).join(' ')
    const trend=panel('요일별 조회 수',`
      <output></output>
      <div class="db-plot">
        <svg viewBox="0 0 600 140" preserveAspectRatio="none" aria-hidden="true">
          <polygon points="0,140 ${line} 600,140" fill="var(--clay-blue)" opacity=".12"/>
          <polyline points="${line}" fill="none" stroke="var(--clay-blue)" stroke-width="4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
        </svg>
        ${points.map(([x,y],i)=>`<button type="button" style="left:${x/6}%;top:${y/1.4}%" aria-label="${days[i]}요일 ${num(w.views[i])}회"></button><span style="left:${x/6}%">${days[i]}</span>`).join('')}
      </div>`,'db-trend')
    const [a,b]=w.devices
    const donut=panel('기기별 조회 비율',`
      <div class="db-split">
        <div class="db-ring" aria-hidden="true" style="--a:${a}%;--b:${a+b}%"><strong>${a}%</strong></div>
        <div>${w.devices.map((v,i)=>`<div class="db-key"><i style="background:var(--clay-${colors[i]})"></i>${['모바일','PC','태블릿'][i]}<b>${v}%</b></div>`).join('')}</div>
      </div>`)
    const bars=panel('페이지별 조회 수',w.pages.map((v,i)=>`
      <div class="db-bar"><span>${['홈','문서','갤러리','설정'][i]}</span>
      <div class="clay-sunken"><i style="width:${100*v/Math.max(...w.pages)}%;background:var(--clay-${colors[i]})"></i></div>
      <b>${num(v)}</b></div>`).join(''),'db-bars')
    const parts={metrics:'<div class="db-stats">'+metrics+'</div>',trend,donut,bars}
    board.innerHTML=parts[root.dataset.dashboard] || Object.values(parts).join('')
    const dots=board.querySelectorAll('.db-plot button')
    function inspect(i){
      board.querySelector('output').textContent=days[i]+'요일 '+num(w.views[i])+'회'
      dots.forEach((dot,j)=>dot.setAttribute('aria-pressed',i===j))
    }
    dots.forEach((dot,i)=>{dot.onclick=dot.onfocus=dot.onpointerenter=()=>inspect(i)})
    if(dots.length) inspect(w.views.indexOf(Math.max(...w.views)))
    root.querySelectorAll('.db-switch button').forEach((button,i)=>{
      button.setAttribute('aria-pressed',index===i)
      button.onclick=()=>render(i)
    })
  }
  render(0)
}
document.querySelectorAll('[data-dashboard]').forEach(initDashboard)

