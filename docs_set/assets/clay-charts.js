(()=>{
let serial=0;
const NS='http://www.w3.org/2000/svg';
const colors=['#3B86F7','#22B573','#F5B82E','#EE5864'];
const ink='var(--ink,#191f28)',muted='var(--muted,#6b7684)',rule='var(--line,#e5e8eb)',gray='#e5e8ee';
const good='#15803d',bad='var(--orange,#c2410c)';
const CLASSIC=['bar','line','column','donut','stack','goal'];
const fail=m=>{throw Error(m)};
const split=s=>String(s).split('|').map(x=>x.trim());
// 글자 폭 어림값: 한글은 1em, 숫자와 영문은 약 0.6em
const est=(t,size=12)=>[...String(t)].reduce((s,c)=>{const k=c.charCodeAt(0);return s+size*(k>=0x1100&&k<0x1200||k>=0x2e80?1:c===' '?.3:.62)},0);
function num(x,what){
 const t=typeof x==='string'?x.trim():x;
 const v=t===''||t===null||t===undefined||typeof t==='boolean'?NaN:Number(t);
 if(!Number.isFinite(v))fail(what+'의 ‘'+x+'’을(를) 숫자로 읽을 수 없습니다.');
 return v
}
const r2=v=>+v.toFixed(2);
// 범례 배치: 한 줄에 넘치는 항목은 다음 줄로 보낸다
function flow(items,width){
 let x=0,dy=0;
 return items.map(it=>{
  const w=(it.fill?16:0)+est(it.name)+16;
  if(x>0&&x+w-16>width){x=0;dy+=20}
  const p={...it,x,dy};x+=w;return p
 })
}
function nice(v){
 if(!(v>0))return 1;
 const p=10**Math.floor(Math.log10(v));
 return [1,2,2.5,5,10].map(m=>m*p).find(m=>m>=v)
}

// 공통 SVG 도구. 그라디언트 생성 순서는 기존 6종의 출력과 같게 유지한다.
function canvas(W,H,aria){
 const svg=document.createElementNS(NS,'svg');
 svg.setAttribute('viewBox',[0,0,W,H].join(' '));svg.setAttribute('role','img');
 svg.setAttribute('aria-label',aria);
 function draw(tag,attrs,text,parent=svg){
  const o=document.createElementNS(NS,tag);
  for(const [k,v] of Object.entries(attrs))o.setAttribute(k,v);
  if(text!==undefined)o.textContent=text;parent.append(o);return o
 }
 const id='clayPlot'+(++serial)+'-';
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
 const upright=gradient('up',colors[0],true),track=gradient('track','#e5e8ee');
 const raised=node=>{node.style.filter='drop-shadow(1px 2px 1px #19233429)';return node};
 const rect=(x,y,width,height,fill,r=0,parent)=>draw('rect',{x,y,width,height,fill,rx:r},undefined,parent);
 const label=(x,y,t,anchor='start',fill=ink,parent)=>draw('text',{x,y,'text-anchor':anchor,fill},t,parent);
 const small=(x,y,t,anchor='start',fill=muted,size=11,parent)=>{const o=label(x,y,t,anchor,fill,parent);o.setAttribute('font-size',size);return o};
 const tip=(node,text)=>{draw('title',{},text,node);return node};
 // 도형 위에 놓이는 글자는 흰 테두리로 읽기 쉽게 한다
 const halo=t=>{for(const [k,v] of Object.entries({stroke:'white','stroke-width':3,'paint-order':'stroke','stroke-linejoin':'round'}))t.setAttribute(k,v);return t};
 const group=(attrs={},parent)=>draw('g',attrs,undefined,parent);
 function legend(items,y,x0=0,width=W){
  const placed=flow(items,width);
  placed.forEach(({name,fill,x,dy})=>{
   if(fill)rect(x0+x,y+dy-9,10,10,fill,5);
   label(x0+x+(fill?16:0),y+dy,name,'start',fill?ink:muted)
  });
  return placed[placed.length-1].dy+20
 }
 return {svg,W,H,id,draw,defs,gradient,paints,upright,track,raised,rect,label,small,tip,halo,group,legend}
}

function classic(el){
 const {chart:type,unit='',max,goal}=el.dataset;
 if(el.dataset.labels===undefined||el.dataset.values===undefined)fail('data-labels와 data-values를 모두 적어 주세요.');
 const labels=el.dataset.labels.split('|'),values=el.dataset.values.split('|').map(Number);
 const n=labels.length,total=values.reduce((a,b)=>a+b,0);
 const cap=Number(max)||Math.max(...values,Number(goal)||0,1);
 if(n!==values.length||!n||values.some(v=>!Number.isFinite(v)||v<0||v>cap)||!(cap>0)||el.dataset.values.split('|').some(x=>!x.trim())||(['donut','stack'].includes(type)&&!total)||(['line','column'].includes(type)&&n<2)||(type==='goal'&&!(+goal>0&&+goal<=cap)))throw Error('차트 항목, 값, 목표와 축 범위를 확인하세요.');
 const W=el.clientWidth||320,H=type==='stack'?76:['bar','goal'].includes(type)?n*30+8:184;
 const {svg,draw,id,defs,paints,upright,track,raised,rect,label}=canvas(W,H,labels.map((l,i)=>l+' '+values[i]+unit).join(', ')+(goal?' 목표 '+goal+unit:''));
 const blue=colors[0];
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
 return svg
}

// data-* 속성과 data-json을 합쳐 읽는다. data-json 값이 우선한다.
function spec(el){
 const d=el.dataset;let j={};
 if(d.json!==undefined){
  let src=d.json.trim();
  if(src[0]==='#'){
   const s=document.getElementById(src.slice(1));
   if(!s)fail('data-json이 가리키는 '+src+' 요소를 찾을 수 없습니다.');
   src=s.textContent
  }
  try{j=JSON.parse(src)}catch(e){fail('data-json의 JSON 문법을 확인하세요. 문자열은 큰따옴표로 감쌉니다.')}
  if(!j||typeof j!=='object'||Array.isArray(j))fail('data-json은 { }로 감싼 객체여야 합니다.')
 }
 const opt=k=>j[k]!==undefined&&j[k]!==null?j[k]:d[k];
 const attr=k=>'data-'+k.replace(/[A-Z]/g,m=>'-'+m.toLowerCase());
 const list=(...keys)=>{
  for(const k of keys){
   const v=opt(k);
   if(v===undefined)continue;
   const arr=Array.isArray(v)?v.map(x=>String(x??'').trim()):split(v);
   if(arr.some(x=>!x))fail(attr(k)+'에 빈 항목이 있습니다.');
   return arr
  }
 };
 const number=(k,dflt)=>{const v=opt(k);return v===undefined||v===''?dflt:num(v,attr(k))};
 const unit=String(opt('unit')??'');
 const fmtN=v=>(+v.toFixed(2)).toLocaleString('ko-KR',{maximumFractionDigits:2});
 const fmt=(v,u=unit)=>fmtN(v)+u;
 const signed=v=>(v>0?'+':v<0?'−':'')+fmt(Math.abs(v));
 function series(n,{min=1,max=4,allowNegative=false,names=[]}={}){
  let raw=j.series;
  if(raw===undefined){
   const vals=j.values!==undefined?j.values:d.values;
   if(vals===undefined)fail('data-values 또는 data-json의 series가 필요합니다.');
   const groups=Array.isArray(vals)?(Array.isArray(vals[0])?vals:[vals]):String(vals).split(';');
   const given=d.series!==undefined?split(d.series):Array.isArray(j.names)?j.names:[];
   if(given.length&&given.length!==groups.length)fail('data-series의 이름 '+given.length+'개와 ;로 나눈 값 묶음 '+groups.length+'개의 수가 다릅니다.');
   raw=groups.map((g,i)=>({name:given[i]??names[i],values:g}))
  }
  if(!Array.isArray(raw)||!raw.length)fail('series는 {"name":…, "values":[…]} 객체의 배열이어야 합니다.');
  if(raw.length<min||raw.length>max)fail(min===max?'이 차트는 시리즈 '+min+'개가 필요합니다. 현재 '+raw.length+'개입니다.':'시리즈는 '+min+'~'+max+'개까지 쓸 수 있습니다. 현재 '+raw.length+'개입니다.');
  return raw.map((s,i)=>{
   const v=Array.isArray(s)?s:s&&s.values;
   const arr=Array.isArray(v)?v:typeof v==='string'?split(v):fail((i+1)+'번째 시리즈의 values를 확인하세요.');
   if(n!==undefined&&arr.length!==n)fail((i+1)+'번째 시리즈의 값은 '+arr.length+'개입니다. 항목 '+n+'개와 같아야 합니다.');
   const name=String((!Array.isArray(s)&&s&&s.name!==undefined?s.name:names[i])??'').trim();
   return {name,values:arr.map(x=>{const v=num(x,name||(i+1)+'번째 시리즈');if(v<0&&!allowNegative)fail('음수 '+v+'은(는) 이 차트에 쓸 수 없습니다.');return v})}
  })
 }
 function cap(values,fallback=1){
  const top=Math.max(...values);
  const m=opt('max');
  if(m===undefined||m==='')return top>0?top:fallback;
  const c=num(m,'data-max');
  if(!(c>0))fail('data-max는 0보다 커야 합니다.');
  if(top>c)fail('값 '+fmtN(top)+'이(가) data-max '+fmtN(c)+'보다 큽니다.');
  return c
 }
 return {d,j,opt,list,number,unit,fmt,fmtN,signed,series,cap}
}
const named=(S,fallback)=>S.map((s,i)=>s.name||fallback[i]||'시리즈 '+(i+1));
const axisY=(c,o,cap,y,left,right)=>[0,.5,1].forEach(t=>{c.rect(left,y(t*cap),right-left,1,rule);c.label(left-6,y(t*cap)+4,o.fmtN(t*cap),'end',muted)});

const RENDER={
radar(o,W){
 const axes=o.list('labels');
 if(!axes||axes.length<3||axes.length>12)fail('레이더 차트는 data-labels에 축을 3~12개 적어야 합니다.');
 const S=o.series(axes.length),all=S.flatMap(s=>s.values),cap=o.cap(all),n=axes.length;
 const names=named(S,[]),showLegend=S.length>1||!!S[0].name;
 const R=Math.max(48,Math.min((W-150)/2,96)),cx=W/2,cy=R+28,H=Math.round(cy+R+(showLegend?52:30));
 const c=canvas(W,H,'레이더 차트, 축 최대 '+o.fmt(cap)+'. '+S.map((s,k)=>(S.length>1||s.name?names[k]+': ':'')+axes.map((a,i)=>a+' '+o.fmt(s.values[i])).join(', ')).join('. '));
 const at=(i,r)=>{const a=-Math.PI/2+i*2*Math.PI/n;return [cx+r*Math.cos(a),cy+r*Math.sin(a)]};
 const ring=r=>axes.map((_,i)=>at(i,r).map(v=>+v.toFixed(2)).join(',')).join(' ');
 c.raised(c.draw('polygon',{points:ring(R),fill:'#f6f8fc',stroke:rule}));
 [.25,.5,.75].forEach(t=>c.draw('polygon',{points:ring(R*t),fill:'none',stroke:rule}));
 axes.forEach((a,i)=>{
  const [x,y]=at(i,R);c.draw('line',{x1:cx,y1:cy,x2:x,y2:y,stroke:rule});
  const ang=-Math.PI/2+i*2*Math.PI/n,cos=Math.cos(ang),sin=Math.sin(ang);
  const [lx,ly]=at(i,R+12);
  c.label(lx,ly+(sin>.5?10:sin<-.5?-2:4),S.length===1?a+' '+o.fmt(S[0].values[i]):a,cos>.25?'start':cos<-.25?'end':'middle')
 });
 S.forEach((s,k)=>{
  const pts=s.values.map((v,i)=>at(i,R*v/cap).map(v=>+v.toFixed(2)).join(',')).join(' ');
  c.draw('polygon',{points:pts,fill:colors[k],'fill-opacity':.16,stroke:colors[k],'stroke-width':2.5,'stroke-linejoin':'round'});
  s.values.forEach((v,i)=>{const [x,y]=at(i,R*v/cap);c.tip(c.draw('circle',{cx:x,cy:y,r:4,fill:c.paints[k],stroke:'white','stroke-width':1.5}),(s.name?s.name+' · ':'')+axes[i]+' '+o.fmt(v))})
 });
 [.5,1].forEach(t=>c.halo(c.small(cx+5,cy-R*t+12,o.fmtN(t*cap),'start',muted,10)));
 if(showLegend){const items=S.map((s,k)=>({name:names[k],fill:c.paints[k]}));const w=items.reduce((a,i)=>a+est(i.name)+32,-16);c.legend(items,H-8,Math.max(0,(W-w)/2))}
 return c.svg
},
heatmap(o,W){
 const rows=o.list('rows','labels'),cols=o.list('cols');
 if(!rows||rows.length<1||rows.length>14)fail('히트맵은 data-labels에 행 이름을 1~14개 적어야 합니다.');
 if(!cols||cols.length<2||cols.length>16)fail('히트맵은 data-cols에 열 이름을 2~16개 적어야 합니다.');
 const S=o.series(cols.length,{max:99,names:rows}).map((s,i)=>({...s,name:rows[i]}));
 if(S.length!==rows.length)fail('히트맵 값은 ;로 나눈 행 '+S.length+'개입니다. data-labels의 행 '+rows.length+'개와 같아야 합니다.');
 const all=S.flatMap(s=>s.values),cap=o.cap(all);
 const lw=Math.min(110,Math.max(...rows.map(r=>est(r)))+12),top=22,ch=30,cw=(W-lw)/cols.length,H=top+rows.length*ch+34;
 if(cw<24)fail('히트맵 열이 너무 많습니다. 칸 너비가 24px 이상이 되도록 열을 줄이거나 한 단 전체를 쓰세요.');
 const c=canvas(W,H,'히트맵, 최대 '+o.fmt(cap)+'. '+S.map(s=>s.name+': '+cols.map((h,i)=>h+' '+o.fmt(s.values[i])).join(', ')).join('. '));
 const stops=[[238,244,253],[110,165,248],[27,74,150]];
 const heat=t=>{const k=t<.5?0:1,u=t<.5?t*2:t*2-1;return 'rgb('+stops[k].map((v,i)=>Math.round(v+(stops[k+1][i]-v)*u)).join(',')+')'};
 cols.forEach((h,i)=>c.small(lw+(i+.5)*cw,14,h,'middle'));
 const cells=c.raised(c.group());
 S.forEach((s,r)=>{
  const y=top+r*ch;c.label(0,y+ch/2+4,s.name);
  s.values.forEach((v,i)=>{
   const t=v/cap,x=lw+i*cw;
   c.tip(c.rect(x+2,y+2,cw-4,ch-4,heat(t),7,cells),s.name+' · '+cols[i]+' '+o.fmt(v));
   if(est(o.fmtN(v),11)<cw-6)c.small(x+cw/2,y+ch/2+4,o.fmtN(v),'middle',t>.5?'#ffffff':'#191f28')
  })
 });
 const g=c.draw('linearGradient',{id:c.id+'heat'});c.defs.append(g);
 [0,.5,1].forEach(t=>c.draw('stop',{offset:t,'stop-color':heat(t)},undefined,g));
 const lo=o.fmt(0),ly=H-8;
 c.small(lw,ly,lo);c.rect(lw+est(lo,11)+8,ly-8,120,8,'url(#'+c.id+'heat)',4);c.small(lw+est(lo,11)+136,ly,o.fmt(cap)+(o.opt('max')!==undefined?' (축 상한)':' (최댓값)'));
 return c.svg
},
gauge(o,W){
 const S=o.series(undefined,{max:1}),vals=S[0].values,n=vals.length;
 if(n<1||n>4)fail('게이지는 값을 1~4개 적어야 합니다.');
 const labels=o.list('labels');
 if(labels&&labels.length!==n)fail('게이지의 data-labels '+labels.length+'개와 값 '+n+'개의 수가 다릅니다.');
 const m=o.opt('max'),cap=m===undefined||m===''?(Math.max(...vals)>100?fail('100을 넘는 값이 있으면 data-max를 적어 주세요.'):100):o.cap(vals);
 const goal=o.number('goal');
 if(goal!==undefined&&!(goal>0&&goal<=cap))fail('data-goal은 0보다 크고 data-max 이하여야 합니다.');
 const cw=W/n,r=Math.max(36,Math.min(cw/2-24,84)),sw=Math.max(10,r*.24),cy=r+sw/2+8;
 const yScale=cy+sw/2+14,yName=yScale+(labels?18:0),H=Math.round(yName+(goal!==undefined?24:8));
 const c=canvas(W,H,'게이지, 최대 '+o.fmt(cap)+(goal!==undefined?', 목표 '+o.fmt(goal):'')+'. '+vals.map((v,i)=>(labels?labels[i]+' ':'')+o.fmt(v)+(goal!==undefined?(v>=goal?' 목표 달성':' 목표 미달'):'')).join(', '));
 vals.forEach((v,i)=>{
  const cx=cw*(i+.5),d='M'+(cx-r)+' '+cy+'A'+r+' '+r+' 0 0 1 '+(cx+r)+' '+cy;
  c.raised(c.draw('path',{d,fill:'none',stroke:gray,'stroke-width':sw,'stroke-linecap':'round'}));
  if(v>0)c.tip(c.raised(c.draw('path',{d,fill:'none',stroke:c.upright,'stroke-width':sw,'stroke-linecap':'round',pathLength:100,'stroke-dasharray':(v/cap*100)+' 100'})),(labels?labels[i]+' ':'')+o.fmt(v));
  if(goal!==undefined){
   const a=Math.PI+Math.PI*goal/cap,p=k=>[cx+k*Math.cos(a),cy+k*Math.sin(a)];
   const [x1,y1]=p(r-sw/2-4),[x2,y2]=p(r+sw/2+4);
   c.draw('line',{x1,y1,x2,y2,stroke:ink,'stroke-width':2.5,'stroke-linecap':'round'})
  }
  c.label(cx,cy-6,o.fmt(v),'middle').setAttribute('font-size',Math.round(Math.min(26,r*.34)));
  c.small(cx-r,yScale,o.fmtN(0),'middle',muted,10.5);c.small(cx+r,yScale,o.fmtN(cap),'middle',muted,10.5);
  if(labels)c.label(cx,yName,labels[i],'middle');
  if(goal!==undefined)c.small(cx,yName+19,v>=goal?'목표 '+o.fmt(goal)+' 달성':'목표까지 '+o.fmt(goal-v),'middle',v>=goal?good:bad,11.5).setAttribute('font-weight',700)
 });
 return c.svg
},
area(o,W){
 const labels=o.list('labels');
 if(!labels||labels.length<2||labels.length>24)fail('누적 영역 차트는 data-labels에 시점을 2~24개 적어야 합니다.');
 const n=labels.length,S=o.series(n),names=named(S,[]);
 const totals=labels.map((_,i)=>S.reduce((a,s)=>a+s.values[i],0)),cap=o.cap(totals);
 const H=184+(S.length>1||S[0].name?26:0);
 const c=canvas(W,H,'누적 영역 차트, 축 최대 '+o.fmt(cap)+'. '+labels.map((l,i)=>l+' 합계 '+o.fmt(totals[i])+(S.length>1?' ('+S.map((s,k)=>names[k]+' '+o.fmt(s.values[i])).join(', ')+')':'')).join('. '));
 const step=(W-48)/n,x=i=>+(36+step*(i+.5)).toFixed(2),y=v=>+(148-v/cap*118).toFixed(2);
 axisY(c,o,cap,y,36,W);
 let base=labels.map(()=>0);
 S.forEach((s,k)=>{
  const tops=base.map((b,i)=>b+s.values[i]);
  const pts=tops.map((v,i)=>x(i)+','+y(v)).concat(base.map((v,i)=>x(i)+','+y(v)).reverse()).join(' ');
  c.tip(c.draw('polygon',{points:pts,fill:c.paints[k],'fill-opacity':.92}),names[k]+': '+labels.map((l,i)=>l+' '+o.fmt(s.values[i])).join(', '));
  c.draw('polyline',{points:tops.map((v,i)=>x(i)+','+y(v)).join(' '),fill:'none',stroke:'white','stroke-width':1.5,'stroke-linejoin':'round'});
  base=tops
 });
 const wide=Math.max(...totals.map(t=>est(o.fmt(t))))<step-4;
 totals.forEach((t,i)=>{if(wide||i===0||i===n-1)c.label(x(i),y(t)-9,o.fmt(t),'middle')});
 labels.forEach((l,i)=>c.label(x(i),172,l,'middle'));
 if(S.length>1||S[0].name)c.legend(S.map((s,k)=>({name:names[k],fill:c.paints[k]})).reverse(),H-6,36,W-36);
 return c.svg
},
pyramid(o,W){
 const rows=o.list('labels');
 if(!rows||rows.length<2||rows.length>20)fail('피라미드는 data-labels에 구간을 2~20개 적어야 합니다.');
 const n=rows.length,S=o.series(n,{min:2,max:2}),names=named(S,['왼쪽','오른쪽']),cap=o.cap(S.flatMap(s=>s.values));
 const cw=Math.min(96,Math.max(48,...rows.map(r=>est(r)+16))),half=(W-cw)/2,barMax=half-50,top=26,rh=24,H=top+n*rh+2;
 if(barMax<40)fail('피라미드를 그리기에는 폭이 좁습니다. 한 단 전체를 쓰세요.');
 const c=canvas(W,H,'피라미드, 축 최대 '+o.fmt(cap)+'. '+rows.map((r,i)=>r+' '+names[0]+' '+o.fmt(S[0].values[i])+', '+names[1]+' '+o.fmt(S[1].values[i])).join('. '));
 c.rect(half-est(names[0])-22,4,10,10,c.paints[0],5);c.label(half-6,13,names[0],'end');
 c.rect(half+cw+6,4,10,10,c.paints[1],5);c.label(half+cw+22,13,names[1]);
 rows.forEach((r,i)=>{
  const y=top+i*rh+4,[a,b]=S.map(s=>s.values[i]),wa=barMax*a/cap,wb=barMax*b/cap;
  c.rect(half-barMax,y,barMax,16,c.track,8);c.rect(half+cw,y,barMax,16,c.track,8);
  c.tip(c.raised(c.rect(half-wa,y,wa,16,c.paints[0],8)),r+' '+names[0]+' '+o.fmt(a));
  c.tip(c.raised(c.rect(half+cw,y,wb,16,c.paints[1],8)),r+' '+names[1]+' '+o.fmt(b));
  c.label(W/2,y+12,r,'middle');
  c.label(half-barMax-6,y+12,o.fmt(a),'end');c.label(half+cw+barMax+6,y+12,o.fmt(b))
 });
 return c.svg
},
bubble(o,W){
 let P=o.j.points;
 if(P!==undefined){
  if(!Array.isArray(P))fail('points는 {"label","x","y","size"} 객체의 배열이어야 합니다.');
  P=P.map((p,i)=>({label:String(p&&p.label||'').trim()||fail((i+1)+'번째 점에 label이 없습니다.'),x:num(p.x,(i+1)+'번째 점의 x'),y:num(p.y,(i+1)+'번째 점의 y'),size:num(p.size??1,(i+1)+'번째 점의 size')}))
 }else{
  const labels=o.list('labels'),xs=o.list('x'),ys=o.list('y'),ss=o.list('size');
  if(!labels||!xs||!ys)fail('버블 차트는 data-labels, data-x, data-y가 필요합니다. data-size는 선택입니다.');
  if(xs.length!==labels.length||ys.length!==labels.length||ss&&ss.length!==labels.length)fail('버블 차트의 data-labels, data-x, data-y, data-size 개수를 맞춰 주세요.');
  P=labels.map((l,i)=>({label:l,x:num(xs[i],l+'의 x'),y:num(ys[i],l+'의 y'),size:ss?num(ss[i],l+'의 size'):1}))
 }
 if(!P.length||P.length>20)fail('버블 차트는 점을 1~20개 쓸 수 있습니다.');
 if(P.some(p=>p.size<0))fail('버블 차트의 size는 0 이상이어야 합니다.');
 const xMin=o.number('xMin')??Math.min(0,...P.map(p=>p.x)),yMin=o.number('yMin')??Math.min(0,...P.map(p=>p.y));
 const xMax=o.number('xMax')??xMin+nice(Math.max(...P.map(p=>p.x))-xMin),yMax=o.number('yMax')??yMin+nice(Math.max(...P.map(p=>p.y))-yMin);
 if(!(xMax>xMin&&yMax>yMin))fail('축의 최댓값(data-x-max, data-y-max)은 최솟값보다 커야 합니다.');
 if(P.some(p=>p.x<xMin||p.x>xMax||p.y<yMin||p.y>yMax))fail('축 범위(data-x-min~max, data-y-min~max) 밖에 있는 점이 있습니다.');
 const xu=String(o.opt('xUnit')??''),yu=String(o.opt('yUnit')??''),xt=String(o.opt('xTitle')??''),yt=String(o.opt('yTitle')??'');
 const H=250,L=44,T=24,Rr=W-14,B=H-38;
 const c=canvas(W,H,'버블 차트'+(xt?', 가로 '+xt:'')+(yt?', 세로 '+yt:'')+'. '+P.map(p=>p.label+': '+o.fmt(p.x,xu)+', '+o.fmt(p.y,yu)+', 크기 '+o.fmt(p.size)).join('. '));
 const x=v=>L+(v-xMin)/(xMax-xMin)*(Rr-L),y=v=>B-(v-yMin)/(yMax-yMin)*(B-T);
 [0,.5,1].forEach(t=>{
  const yv=yMin+t*(yMax-yMin),xv=xMin+t*(xMax-xMin);
  c.rect(L,y(yv),Rr-L,1,rule);c.label(L-6,y(yv)+4,o.fmtN(yv),'end',muted);
  c.rect(x(xv),T,1,B-T,rule);c.label(x(xv),B+16,o.fmtN(xv),'middle',muted)
 });
 c.small(0,10,(yt||'세로')+(yu?' ('+yu+')':''));c.small(Rr,H-3,(xt||'가로')+(xu?' ('+xu+')':''),'end');
 const smax=Math.max(...P.map(p=>p.size))||1,rMax=Math.min(28,(Rr-L)/10);
 const dots=P.map((p,i)=>({...p,i,cx:x(p.x),cy:y(p.y),r:Math.max(4,Math.sqrt(p.size/smax)*rMax)}));
 const layer=c.raised(c.group());
 [...dots].sort((a,b)=>b.r-a.r).forEach(p=>c.tip(c.draw('circle',{cx:p.cx,cy:p.cy,r:p.r,fill:c.paints[p.i%4],'fill-opacity':.9,stroke:'white','stroke-width':1.5},undefined,layer),p.label+' · '+o.fmt(p.x,xu)+', '+o.fmt(p.y,yu)+', 크기 '+o.fmt(p.size)));
 dots.forEach(p=>{
  const t=p.label+' '+o.fmt(p.size),w=est(t,11),lx=Math.min(Math.max(p.cx,w/2),W-w/2);
  c.halo(c.small(lx,p.cy-p.r-5<T+4?p.cy+p.r+13:p.cy-p.r-5,t,'middle',ink))
 });
 return c.svg
},
waterfall(o,W){
 const labels=o.list('labels');
 if(!labels||labels.length<2||labels.length>12)fail('폭포 차트는 data-labels에 시작값과 증감 항목을 합쳐 2~12개 적어야 합니다.');
 const vals=o.series(labels.length,{max:1,allowNegative:true})[0].values;
 if(vals[0]<0)fail('폭포 차트의 첫 값은 시작값이므로 0 이상이어야 합니다.');
 const run=[];vals.reduce((a,v,i)=>(run[i]=a+v),0);
 if(run.some(v=>v<0))fail('누적 값이 0보다 작아지는 구간이 있습니다. 시작값과 증감을 확인하세요.');
 const total=String(o.opt('total')??'합계'),cap=o.cap(run),bars=labels.concat(total),m=bars.length,end=run[run.length-1];
 const H=206,c=canvas(W,H,'폭포 차트. '+labels.map((l,i)=>l+' '+(i?o.signed(vals[i]):o.fmt(vals[i]))).join(', ')+', '+total+' '+o.fmt(end));
 const pos=c.gradient('upG',colors[1],true),neg=c.gradient('upR',colors[3],true);
 const step=(W-48)/m,x=i=>36+step*(i+.5),y=v=>148-v/cap*118,bw=step*.52;
 axisY(c,o,cap,y,36,W);
 bars.forEach((l,i)=>{
  const last=i===m-1,from=i===0||last?0:run[i-1],to=last?end:run[i],top=y(Math.max(from,to)),h=Math.abs(y(from)-y(to));
  const fill=i===0||last?c.upright:to>=from?pos:neg;
  c.tip(c.raised(c.rect(x(i)-bw/2,top,bw,Math.max(h,1),fill,Math.min(8,h/2))),l+' '+(i===0||last?o.fmt(to):o.signed(vals[i])));
  if(i<m-1)c.draw('line',{x1:x(i)+bw/2,x2:x(i+1)-bw/2,y1:y(run[i]),y2:y(run[i]),stroke:muted,'stroke-dasharray':'3 3'});
  c.label(x(i),top-9,i===0||last?o.fmt(to):o.signed(vals[i]),'middle',i===0||last?ink:to>=from?good:bad);
  c.label(x(i),172,l,'middle')
 });
 c.legend([{name:'시작 · '+total,fill:c.upright},{name:'증가(+)',fill:pos},{name:'감소(−)',fill:neg}],H-6,36,W-36);
 return c.svg
},
gantt(o,W){
 const ticks=o.list('ticks');
 if(!ticks||ticks.length<2||ticks.length>24)fail('간트 차트는 data-ticks에 기간을 2~24개 적어야 합니다.');
 const m=ticks.length;
 const pos=(v,what,frac=false)=>{
  const s=String(v??'').trim(),k=ticks.indexOf(s);
  if(k>=0)return k+1;
  const p=s===''?NaN:Number(s);
  if(!(frac?p>=.5&&p<=m+.5:Number.isInteger(p)&&p>=1&&p<=m))fail(what+' ‘'+s+'’은(는) data-ticks의 이름이나 1~'+m+' 사이의 순번이어야 합니다.');
  return p
 };
 let T=o.j.tasks;
 if(T!==undefined){
  if(!Array.isArray(T))fail('tasks는 {"label","from","to"} 객체의 배열이어야 합니다.');
  T=T.map((t,i)=>{
   const label=String(t&&t.label||'').trim()||fail((i+1)+'번째 일정에 label이 없습니다.');
   const from=pos(t.from,label+'의 from'),to=t.to===undefined?from:pos(t.to,label+'의 to');
   return {label,from,to,progress:t.progress,milestone:!!t.milestone}
  })
 }else{
  const labels=o.list('labels'),ranges=o.list('values');
  if(!labels||!ranges)fail('간트 차트는 data-labels와 data-values(예: 1-3|2-4) 또는 data-json의 tasks가 필요합니다.');
  if(labels.length!==ranges.length)fail('간트 차트의 일정 이름 '+labels.length+'개와 기간 '+ranges.length+'개의 수가 다릅니다.');
  const prog=o.list('progress');
  if(prog&&prog.length!==labels.length)fail('data-progress의 개수가 일정 수와 다릅니다.');
  T=labels.map((label,i)=>{const [a,b=a,...rest]=ranges[i].split('-');if(rest.length)fail(label+'의 기간은 ‘시작-끝’ 형식이어야 합니다.');return {label,from:pos(a,label+'의 시작'),to:pos(b,label+'의 끝'),progress:prog?prog[i]:undefined,milestone:false}})
 }
 if(!T.length||T.length>16)fail('간트 차트는 일정을 1~16개 쓸 수 있습니다.');
 T.forEach(t=>{
  if(t.from>t.to)fail(t.label+'의 시작이 끝보다 늦습니다.');
  if(t.progress!==undefined&&t.progress!==''){t.progress=num(t.progress,t.label+'의 진행률');if(t.progress<0||t.progress>100)fail(t.label+'의 진행률은 0~100이어야 합니다.')}else t.progress=undefined
 });
 const nowRaw=o.opt('now'),now=nowRaw===undefined||nowRaw===''?undefined:pos(nowRaw,'data-now',true);
 const lw=Math.min(120,Math.max(56,...T.map(t=>est(t.label)+14))),top=26,rh=30,cw=(W-lw)/m,n=T.length,H=top+n*rh+(now!==undefined?22:6);
 if(cw<22)fail('간트 차트의 기간이 너무 많습니다. 칸 너비가 22px 이상이 되도록 줄이세요.');
 const c=canvas(W,H,'간트 차트. '+T.map(t=>t.label+' '+ticks[t.from-1]+(t.to!==t.from?'~'+ticks[t.to-1]:'')+(t.milestone?' 이정표':'')+(t.progress!==undefined?' 진행률 '+t.progress+'%':'')).join(', ')+(now!==undefined?'. 현재 '+(ticks[Math.round(now)-1]||''):''));
 ticks.forEach((t,k)=>{if(k%2)c.rect(lw+k*cw,top-4,cw,n*rh+4,'#f4f6fa');c.small(lw+(k+.5)*cw,16,t,'middle')});
 T.forEach((t,i)=>{
  const y=top+i*rh,x0=lw+(t.from-1)*cw+3,x1=lw+t.to*cw-3,w=x1-x0,tipText=t.label+' '+ticks[t.from-1]+(t.to!==t.from?'~'+ticks[t.to-1]:'')+(t.progress!==undefined?' · '+t.progress+'%':'');
  c.rect(0,y+rh-1,W,1,rule);c.label(0,y+19,t.label);
  if(t.milestone){
   const cx=lw+(t.to-.5)*cw,cy=y+15;
   c.tip(c.raised(c.draw('path',{d:'M'+cx+' '+(cy-9)+'L'+(cx+9)+' '+cy+'L'+cx+' '+(cy+9)+'L'+(cx-9)+' '+cy+'Z',fill:c.paints[2],stroke:'white','stroke-width':1.5,'stroke-linejoin':'round'})),tipText+' 이정표');
   return
  }
  if(t.progress===undefined){c.tip(c.raised(c.rect(x0,y+7,w,16,c.paints[0],8)),tipText);return}
  c.tip(c.raised(c.rect(x0,y+7,w,16,'#d6e4fb',8)),tipText);
  if(t.progress>0)c.rect(x0,y+7,Math.max(w*t.progress/100,16),16,c.paints[0],8);
  const txt=t.progress+'%',tw=est(txt,11);
  if(x1+6+tw<=W)c.small(x1+6,y+19,txt);else c.small(x1-8,y+19,txt,'end','#ffffff')
 });
 if(now!==undefined){
  const x=lw+(now-.5)*cw;
  c.draw('line',{x1:x,x2:x,y1:top-6,y2:top+n*rh,stroke:bad,'stroke-width':1.5,'stroke-dasharray':'4 3'});
  c.small(x,top+n*rh+15,'현재','middle',bad,11).setAttribute('font-weight',700)
 }
 return c.svg
},
sankey(o,W){
 let raw=o.j.links;
 if(raw===undefined){
  const s=o.d.links;
  if(s===undefined)fail('생키 차트는 data-links(예: 상담>연계:12) 또는 data-json의 links가 필요합니다.');
  raw=split(s).map(x=>{const mt=x.match(/^(.+?)\s*>\s*(.+?)\s*:\s*([^:]+)$/);if(!mt)fail('‘'+x+'’은(는) ‘출발>도착:값’ 형식이 아닙니다.');return [mt[1],mt[2],mt[3]]})
 }
 if(!Array.isArray(raw)||!raw.length||raw.length>40)fail('생키 차트의 흐름은 1~40개여야 합니다.');
 const L=raw.map((l,i)=>{
  const [s,t,v]=Array.isArray(l)?l:[l&&(l.source??l.from),l&&(l.target??l.to),l&&l.value];
  const source=String(s??'').trim(),target=String(t??'').trim();
  if(!source||!target)fail((i+1)+'번째 흐름의 출발 또는 도착이 비어 있습니다.');
  if(source===target)fail(source+'에서 자기 자신으로 가는 흐름은 쓸 수 없습니다.');
  const value=num(v,source+'>'+target+'의 값');if(!(value>0))fail(source+'>'+target+'의 값은 0보다 커야 합니다.');
  return {source,target,value}
 });
 const names=[];L.forEach(l=>[l.source,l.target].forEach(k=>names.includes(k)||names.push(k)));
 const N=names.map((name,i)=>({name,i,in:0,out:0,depth:0,src:[],dst:[]})),by=Object.fromEntries(N.map(n=>[n.name,n]));
 L.forEach(l=>{l.s=by[l.source];l.t=by[l.target];l.s.out+=l.value;l.t.in+=l.value;l.s.dst.push(l);l.t.src.push(l)});
 // 가장 긴 경로로 단을 정하고, 순환이 있으면 멈춘다
 const indeg=N.map(n=>n.src.length),queue=N.filter(n=>!n.src.length);let seen=0;
 while(queue.length){const n=queue.shift();seen++;n.dst.forEach(l=>{l.t.depth=Math.max(l.t.depth,n.depth+1);if(!--indeg[l.t.i])queue.push(l.t)})}
 if(seen<N.length)fail('흐름이 순환합니다. 생키 차트는 한 방향으로만 흘러야 합니다.');
 const last=Math.max(...N.map(n=>n.depth));N.forEach(n=>{if(!n.dst.length)n.depth=last;n.value=Math.max(n.in,n.out)});
 const cols=[...Array(last+1)].map((_,k)=>N.filter(n=>n.depth===k));
 const tag=n=>o.fmt(n.value),side=col=>Math.min(120,Math.max(...col.map(n=>Math.max(est(n.name),est(tag(n),11))))+10);
 const Lm=side(cols[0]),Rm=side(cols[last]),nw=12,H=Number(o.opt('height'))||260,pad=14;
 if(W-Lm-Rm-nw<(last)*60)fail('생키 차트를 그리기에는 폭이 좁습니다. 한 단 전체를 쓰거나 단계를 줄이세요.');
 const k=Math.min(...cols.map(col=>(H-12-pad*(col.length-1))/col.reduce((a,n)=>a+n.value,0)));
 cols.forEach((col,ci)=>{
  const used=col.reduce((a,n)=>a+n.value*k,0)+pad*(col.length-1);let y=(H-used)/2;
  col.forEach(n=>{n.x=Lm+ci*(W-Lm-Rm-nw)/last;n.y=y;n.h=n.value*k;y+=n.h+pad})
 });
 const c=canvas(W,H,'생키 차트. '+L.map(l=>l.source+'에서 '+l.target+'로 '+o.fmt(l.value)).join(', '));
 N.forEach(n=>{n.dst.sort((a,b)=>a.t.y-b.t.y);n.src.sort((a,b)=>a.s.y-b.s.y);let a=n.y;n.dst.forEach(l=>{l.sy=a;a+=l.value*k});a=n.y;n.src.forEach(l=>{l.ty=a;a+=l.value*k})});
 L.forEach(l=>{
  const x0=l.s.x+nw,x1=l.t.x,xm=(x0+x1)/2,w=l.value*k;
  c.tip(c.draw('path',{d:'M'+r2(x0)+' '+r2(l.sy)+'C'+r2(xm)+' '+r2(l.sy)+' '+r2(xm)+' '+r2(l.ty)+' '+r2(x1)+' '+r2(l.ty)+'L'+r2(x1)+' '+r2(l.ty+w)+'C'+r2(xm)+' '+r2(l.ty+w)+' '+r2(xm)+' '+r2(l.sy+w)+' '+r2(x0)+' '+r2(l.sy+w)+'Z',fill:colors[l.s.i%4],'fill-opacity':.3}),l.source+' → '+l.target+' '+o.fmt(l.value))
 });
 N.forEach(n=>{
  c.tip(c.raised(c.rect(n.x,n.y,nw,Math.max(n.h,1),c.paints[n.i%4],3)),n.name+' '+tag(n));
  const left=n.depth===0,x=left?n.x-6:n.x+nw+6,anchor=left?'end':'start',cy=n.y+n.h/2;
  const halo=t=>n.depth&&n.depth<last?c.halo(t):t;
  halo(c.label(x,cy-1,n.name,anchor));halo(c.small(x,cy+13,tag(n),anchor))
 });
 return c.svg
},
pictogram(o,W){
 const labels=o.list('labels');
 if(!labels||labels.length<1||labels.length>4)fail('픽토그램은 data-labels에 항목을 1~4개 적어야 합니다.');
 const vals=o.series(labels.length,{max:1})[0].values,sum=vals.reduce((a,b)=>a+b,0);
 const m=o.opt('max'),cap=m===undefined||m===''?sum:num(m,'data-max');
 if(!(cap>0))fail('픽토그램의 합계 또는 data-max는 0보다 커야 합니다.');
 if(sum>cap)fail('항목 합계 '+o.fmt(sum)+'이(가) data-max '+o.fmt(cap)+'보다 큽니다.');
 const icons=o.number('icons',20);
 if(!Number.isInteger(icons)||icons<5||icons>200)fail('data-icons는 5~200 사이의 정수여야 합니다.');
 const shape=o.opt('icon')==='dot'?'dot':'person',rest=String(o.opt('rest')??'나머지'),per=cap/icons;
 // 최대 나머지 방식으로 아이콘 수를 나눠 합계를 정확히 맞춘다
 const parts=vals.concat(cap-sum).map(v=>v/per),counts=parts.map(Math.floor);
 parts.map((p,i)=>[p-counts[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,icons-counts.reduce((a,b)=>a+b,0)).forEach(([,i])=>counts[i]++);
 let cols=icons<=12?icons:W>=540&&icons%20===0?20:10;
 if(W/cols<22)cols=Math.floor(W/22);
 const cw=W/cols,s=Math.min(cw*.78,30),rh=s*1.24,rows=Math.ceil(icons/cols);
 const items=labels.map((l,i)=>({name:l+' '+o.fmt(vals[i])+' · '+(+(vals[i]/cap*100).toFixed(1))+'%'}));
 if(cap>sum)items.push({name:rest+' '+o.fmt(cap-sum)});
 const legendH=flow(items.map(x=>({...x,fill:1})),W).pop().dy+20;
 const y0=rows*rh+20,H=Math.round(y0+legendH+6);
 const c=canvas(W,H,'픽토그램, 전체 '+o.fmt(cap)+', 아이콘 '+icons+'개 중 '+labels.map((l,i)=>l+' '+counts[i]+'개('+o.fmt(vals[i])+')').join(', ')+(cap>sum?', '+rest+' '+counts[labels.length]+'개':'')+'. 아이콘 1개는 '+o.fmt(per)+'입니다.');
 const fills=labels.map((_,i)=>c.paints[i]).concat(c.track),all=c.raised(c.group());
 let k=0;
 counts.forEach((cnt,ci)=>{
  const g=c.group({},all);c.tip(g,items[ci].name);
  for(let q=0;q<cnt;q++,k++){
   const x=(k%cols+.5)*cw,y=Math.floor(k/cols)*rh+2;
   if(shape==='dot')c.draw('circle',{cx:x,cy:y+s/2,r:s*.42,fill:fills[ci]},undefined,g);
   else{
    const w=s*.62,r=s*.22,y1=y+s*.44,b=y+s,l=x-w/2,rr=x+w/2;
    c.draw('circle',{cx:x,cy:y+s*.2,r:s*.18,fill:fills[ci]},undefined,g);
    c.draw('path',{d:'M'+r2(l)+' '+r2(b)+'V'+r2(y1+r)+'Q'+r2(l)+' '+r2(y1)+' '+r2(l+r)+' '+r2(y1)+'H'+r2(rr-r)+'Q'+r2(rr)+' '+r2(y1)+' '+r2(rr)+' '+r2(y1+r)+'V'+r2(b)+'Z',fill:fills[ci]},undefined,g)
   }
  }
 });
 const used=c.legend(items.map((x,i)=>({...x,fill:fills[i]})),y0);
 c.small(0,y0+used,'아이콘 1개 = '+o.fmt(per)+' · 반올림으로 나눈 개수입니다.');
 return c.svg
},
'before-after'(o,W){
 const rows=o.list('labels');
 if(!rows||rows.length<1||rows.length>12)fail('전후 비교는 data-labels에 항목을 1~12개 적어야 합니다.');
 const n=rows.length,S=o.series(n,{min:2,max:2,names:['이전','이후']}),names=named(S,['이전','이후']),cap=o.cap(S.flatMap(s=>s.values));
 const better=o.opt('better')==='low'?'low':'high';
 const lw=Math.min(110,Math.max(56,...rows.map(r=>est(r)+14))),rw=128,tw=W-lw-rw,top=26,rh=32,H=top+n*rh+2;
 if(tw<80)fail('전후 비교를 그리기에는 폭이 좁습니다. 한 단 전체를 쓰세요.');
 const up=v=>better==='high'?v>0:v<0;
 const c=canvas(W,H,'전후 비교, '+(better==='high'?'높을수록':'낮을수록')+' 좋음. '+rows.map((r,i)=>{const a=S[0].values[i],b=S[1].values[i];return r+' '+names[0]+' '+o.fmt(a)+', '+names[1]+' '+o.fmt(b)+', '+(b===a?'변화 없음':o.signed(b-a)+(up(b-a)?' 개선':' 악화'))}).join('. '));
 c.legend([{name:names[0],fill:'#9aa5b5'},{name:names[1],fill:c.paints[0]},{name:'개선',fill:c.paints[1]},{name:'악화',fill:c.paints[3]}],13);
 rows.forEach((r,i)=>{
  const cy=top+i*rh+rh/2,a=S[0].values[i],b=S[1].values[i],xa=lw+tw*a/cap,xb=lw+tw*b/cap,d=b-a;
  c.label(0,cy+4,r);c.rect(lw,cy-3,tw,6,c.track,3);
  if(d)c.raised(c.rect(Math.min(xa,xb),cy-3,Math.abs(xb-xa),6,up(d)?c.paints[1]:c.paints[3],3));
  c.tip(c.raised(c.draw('circle',{cx:xa,cy,r:6,fill:'#9aa5b5',stroke:'white','stroke-width':2})),r+' '+names[0]+' '+o.fmt(a));
  c.tip(c.raised(c.draw('circle',{cx:xb,cy,r:7,fill:c.paints[0],stroke:'white','stroke-width':2})),r+' '+names[1]+' '+o.fmt(b));
  c.small(W-54,cy+4,o.fmtN(a)+' → '+o.fmt(b),'end',muted,11.5);
  c.label(W-1,cy+4,(d>0?'▲ ':d<0?'▼ ':'– ')+o.fmt(Math.abs(d)),'end',!d?muted:up(d)?good:bad)
 });
 return c.svg
}
};

function chart(el){
 const type=el.dataset.chart;
 if(CLASSIC.includes(type))return el.replaceChildren(classic(el));
 if(!Object.hasOwn(RENDER,type))fail('지원하지 않는 차트 종류입니다: ‘'+type+'’. charts.md의 17종 목록을 확인하세요.');
 el.replaceChildren(RENDER[type](spec(el),el.clientWidth||320))
}
function render(el){
 try{chart(el);el.classList.remove('warn');return true}
 catch(e){el.textContent=e.message;el.classList.add('warn');return false}
}
function renderAll(root=document){return [...root.querySelectorAll('[data-chart]')].map(render).every(Boolean)}
window.ClayCharts={render,renderAll,types:CLASSIC.concat(Object.keys(RENDER))};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>renderAll());else renderAll();
})();
