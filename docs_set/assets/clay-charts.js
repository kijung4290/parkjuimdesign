(()=>{
let serial=0;
function chart(el){
 const {chart:type,unit='',max,goal}=el.dataset;
 const labels=el.dataset.labels.split('|'),values=el.dataset.values.split('|').map(Number);
 const n=labels.length,total=values.reduce((a,b)=>a+b,0);
 const cap=Number(max)||Math.max(...values,Number(goal)||0,1);
 if(!['bar','line','column','donut','stack','goal'].includes(type)||n!==values.length||!n||values.some(v=>!Number.isFinite(v)||v<0||v>cap)||!(cap>0)||el.dataset.values.split('|').some(x=>!x.trim())||(['donut','stack'].includes(type)&&!total)||(['line','column'].includes(type)&&n<2)||(type==='goal'&&!(+goal>0&&+goal<=cap)))throw Error('차트 항목, 값, 목표와 축 범위를 확인하세요.');
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 const W=el.clientWidth,H=type==='stack'?76:['bar','goal'].includes(type)?n*30+8:184;
 svg.setAttribute('viewBox',[0,0,W,H].join(' '));svg.setAttribute('role','img');
 svg.setAttribute('aria-label',labels.map((l,i)=>l+' '+values[i]+unit).join(', ')+(goal?' 목표 '+goal+unit:''));
 function draw(tag,attrs,text){
  const o=document.createElementNS(svg.namespaceURI,tag);
  for(const [k,v] of Object.entries(attrs))o.setAttribute(k,v);
  if(text!==undefined)o.textContent=text;svg.append(o);return o
 }
 const id='clayPlot'+(++serial)+'-';
 const colors=['#3B86F7','#22B573','#F5B82E','#EE5864'];
 const blue=colors[0],ink='var(--ink,#191f28)',gray='#e5e8ee';
 const defs=draw('defs',{});
 function gradient(name,base,vertical=false){
  const g=draw('linearGradient',{id:id+name,x2:vertical?'1':'0',y2:vertical?'0':'1'});
  defs.append(g);
  for(const [offset,shade] of [[0,'#ffffff'],[.14,base],[.64,base],[1,'#192334']]){
   const stop=draw('stop',{offset,'stop-color':shade});
   if(offset===0||offset===1){
    const mix=offset===0?.37:.22;
    const rgb=[1,3,5].map(k=>Math.round(parseInt(base.slice(k,k+2),16)*(1-mix)+parseInt(shade.slice(k,k+2),16)*mix));
    stop.setAttribute('stop-color','rgb('+rgb.join(',')+')')
   }
   g.append(stop)
  }
  return 'url(#'+id+name+')'
 }
 const paints=colors.map((c,i)=>gradient(i,c));
 const upright=gradient('up',blue,true),track=gradient('track','#e5e8ee');
 const raised=node=>{node.style.filter='drop-shadow(1px 2px 1px #19233429)';return node};
 const rect=(x,y,width,height,fill,r=0)=>draw('rect',{x,y,width,height,fill,rx:r});
 const label=(x,y,t,anchor='start',fill=ink)=>draw('text',{x,y,'text-anchor':anchor,fill},t);
 const fmt=v=>v.toLocaleString('ko-KR',{maximumFractionDigits:2})+unit;
 if(type==='bar'||type==='goal'){
  const w=W-148;
  values.forEach((v,i)=>{
   const y=i*30+6;label(0,y+12,labels[i]);rect(86,y,w,16,track,8);raised(rect(86,y,w*v/cap,16,paints[type==='goal'?0:i%4],8));
   if(type==='goal')rect(85+w*goal/cap,y-4,2,24,ink);
   label(W-1,y+12,fmt(v),'end')
  })
 }else if(type==='line'||type==='column'){
  const step=(W-48)/n,x=i=>36+step*(i+.5),y=v=>148-v/cap*118;
  [0,.5,1].forEach(t=>{rect(36,y(t*cap),W-36,1,'var(--line,#e5e8eb)');label(30,y(t*cap)+4,String(+(t*cap).toFixed(2)),'end','var(--muted,#6b7684)')});
  if(type==='line'){
   const points=values.map((v,i)=>x(i)+','+y(v)).join(' ');
   draw('polygon',{points:x(0)+',148 '+points+' '+x(n-1)+',148',fill:blue,opacity:.11});
   draw('polyline',{points:values.map((v,i)=>x(i)+','+y(v)).join(' '),stroke:blue,'stroke-linejoin':'round','stroke-width':3,fill:'none'});
  }
  values.forEach((v,i)=>{
   if(type==='column')raised(rect(x(i)-step*.26,y(v),step*.52,148-y(v),upright,8));
   else draw('circle',{cx:x(i),cy:y(v),r:6,fill:paints[0],stroke:'white','stroke-width':2});
   label(x(i),y(v)-11,fmt(v),'middle');label(x(i),172,labels[i],'middle')
  })
 }else{
  if(n>4)throw Error('구성비는 최대 4개 항목을 사용하세요.');
  let start=0;
  if(type==='stack'){
   const clip=draw('clipPath',{id:id+'clip'});
   defs.append(clip);clip.append(rect(0,10,W,30,'white',15))
  }else raised(draw('circle',{cx:80,cy:92,r:62,fill:'none',stroke:gray,'stroke-width':24}));
  values.forEach((v,i)=>{
   const part=v/total,color=paints[i],pct=+(part*100).toFixed(1)+'%';
   if(type==='donut'){
    draw('circle',{cx:80,cy:92,r:62,fill:'none',stroke:color,'stroke-width':24,pathLength:100,'stroke-dasharray':(part*100)+' '+(100-part*100),'stroke-dashoffset':-start*100,transform:'rotate(-90 80 92)'});
    const y=96+(i-(n-1)/2)*32;
    rect(174,y-10,10,10,color,5);label(192,y,labels[i]);label(W-1,y,fmt(v)+' · '+pct,'end')
   }else{
    rect(start*W,10,W*part,30,color).setAttribute('clip-path','url(#'+id+'clip)');
    rect(i*W/n,59,10,10,color,5);label(i*W/n+16,69,labels[i]+' '+fmt(v)+' · '+pct)
   }
   start+=part
  });
  if(type==='donut'){label(80,85,'합계','middle');label(80,108,fmt(total),'middle').setAttribute('font-size',20)}
 }
 el.replaceChildren(svg)
}
document.querySelectorAll('[data-chart]').forEach(el=>{try{chart(el)}catch(e){el.textContent=e.message;el.classList.add('warn')}});
})();
