// 기존 박주임 얼굴과 같은 광원으로 동작과 업무 아이콘을 그린다.
const {portrait,versions}=require('./park.cjs')
const fs=require('node:fs')
const colors={
 b:['a6d4ff','438afa','2057b8'], g:['a2f4cf','26ba7c','10714e'],
 y:['fff0a9','ffc84a','ce7915'], r:['ffbeb6','f55f6b','b52a45'],
 w:['ffffff','eef3fc','adc0d7'], n:['8291ad','384461','161f39'],
 s:['ffe3bd','ffbd92','d47c57'], c:['d5956c','94512c','573327']
}
const F=k=>'url(#clay-'+k+')'
const rect=(x,y,w,h,k,r=9)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${F(k)}"/>`
const dot=(x,y,r,k)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${F(k)}"/>`
const path=(d,k)=>`<path d="${d}" fill="${F(k)}"/>`
const line=(d,k='w',width=6)=>`<path d="${d}" stroke="${F(k)}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`
const group=(t,svg)=>`<g transform="${t}">${svg}</g>`
function asset(label,body,w=100,h=100){
 const defs=Object.entries(colors).map(([k,[a,b,c]])=>`<radialGradient id="clay-${k}" cx="32%" cy="20%" r="84%"><stop stop-color="#${a}"/><stop offset=".68" stop-color="#${b}"/><stop offset="1" stop-color="#${c}"/></radialGradient>`).join('')
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"><defs>${defs}<filter id="depth" x="-25%" y="-25%" width="150%" height="160%"><feDropShadow dx="1.5" dy="3" stdDeviation="2.4" flood-color="#1b305a" flood-opacity=".22"/></filter></defs><g filter="url(#depth)">${body}</g></svg>`
}
const heart=path('M50 85C39 77 10 56 10 35C10 12 38 7 50 26C62 7 90 12 90 35C90 56 61 77 50 85Z','r')
const tick=line('M29 51L44 66 72 35','w',10)
const paper=rect(19,10,62,78,'w',12)+line('M34 34H65M34 49H65M34 64H53','b',6)
const clock=dot(50,48,39,'b')+dot(50,48,31,'w')+line('M50 27V49L65 57','n',7)
const glass=line('M60 60L82 82','n',15)+dot(41,40,32,'b')+dot(41,40,23,'w')+line('M27 38Q28 29 38 26','b',4)
const bars=rect(13,52,20,33,'g')+rect(40,33,20,52,'b')+rect(67,13,20,72,'y')
const person=dot(50,31,21,'y')+path('M13 76Q15 52 50 52Q85 52 87 76C89 92 11 92 13 76','b')
const icons=[
 ['document','문서',paper],
 ['folder','폴더',path('M9 27Q9 17 20 17H37L48 27H80Q90 27 90 39V69Q90 82 77 82H22Q9 82 9 70Z','y')+rect(16,32,67,42,'w')+rect(8,39,84,44,'y',12)],
 ['calendar','일정',rect(10,18,80,68,'w',13)+rect(10,16,80,24,'r',10)+line('M30 12V24M70 12V24','n',8)+[31,50,69].map(x=>dot(x,53,5,'b')+dot(x,70,5,'b')).join('')],
 ['clock','시간',clock],
 ['search','검색',glass],
 ['approve','승인',dot(50,49,39,'g')+tick],
 ['chart','통계',bars],
 ['person','사람',person],
 ['home','집',rect(21,37,58,49,'w')+rect(40,56,20,30,'b')+line('M13 47L50 15 87 47','b',14)],
 ['heart','돌봄',heart],
 ['chat','대화',path('M10 33Q10 14 32 14H68Q90 14 90 33V54Q90 72 70 72H50L30 88V72Q10 72 10 54Z','b')+[32,50,68].map(x=>dot(x,44,5,'w')).join('')],
 ['mail','메일',rect(9,19,82,61,'b',12)+line('M17 30L50 54 83 30','w',7)],
 ['bell','알림',dot(50,77,11,'n')+dot(50,15,7,'y')+path('M15 65C30 54 15 17 50 17S70 54 85 65Q91 76 74 76H26Q9 76 15 65','y')+dot(76,25,12,'r')],
 ['idea','아이디어',rect(36,62,28,26,'n')+dot(50,39,32,'y')+line('M40 41L50 51 60 41M50 51V66','w',5)],
 ['list','체크리스트',rect(16,15,68,74,'w')+rect(34,9,32,16,'b')+[39,57,75].map(y=>line('M27 '+y+'l4 4 7 -8','g',4)+line('M47 '+y+'h22','n',4)).join('')],
 ['calculator','계산기',rect(18,8,64,81,'b',13)+rect(27,18,46,17,'w',5)+[34,50,66].map(x=>[46,61,76].map(y=>dot(x,y,5,x===66?'y':'w')).join('')).join('')],
 ['location','위치',path('M50 90C39 76 17 55 17 39A33 33 0 1 1 83 39C83 55 61 76 50 90','r')+dot(50,39,15,'w')],
 ['budget','예산',dot(50,49,41,'y')+dot(50,49,32,'y')+line('M29 34L39 64 50 36 61 64 71 34M24 48H76','c',5)],
 ['camera','사진',rect(32,13,36,21,'n')+rect(9,25,82,56,'b',14)+dot(50,53,22,'w')+dot(50,53,16,'n')+dot(44,48,5,'w')+dot(78,36,4,'y')],
 ['book','교육',rect(9,17,82,66,'g')+path('M50 25Q36 15 15 20V72Q35 67 50 78Q65 67 85 72V20Q64 15 50 25','w')+line('M50 26V75','g',4)],
 ['people','모임',group('translate(1 16) scale(.62)',person)+group('translate(37 16) scale(.62)',person)+group('translate(14 25) scale(.72)',person)],
 ['goal','목표',dot(46,53,37,'r')+dot(46,53,27,'w')+dot(46,53,16,'r')+line('M46 53L83 16M69 15V30H85','n',6)],
 ['help','도움말',dot(50,49,40,'b')+line('M36 36C36 18 67 19 64 37C62 48 50 46 50 56','w',9)+dot(50,71,5,'w')],
 ['gift','후원',rect(17,36,66,50,'r')+rect(10,27,80,20,'r')+line('M50 31C13 32 28 -6 50 30C72 -6 87 32 50 31V83','y',8)]
]
const actions=['노트북 업무','발표','고민','서류 확인','돋보기 검색','엄지 척','안내','커피 휴식']
function pose(i){
 const face=portrait([4,1,5,4,1,2,3,0][i]).replace(/^.*?<defs>/s,'<defs>').replace(/<ellipse cx="105"[\s\S]*?(?=<g transform="rotate)/,'').replace('</svg>','')
 const shirt=['n','b','r','n','b','g','y','g'][i]
 const arm=d=>line(d,shirt,23)
 const hand=(x,y)=>dot(x,y,12,'s')
 const prop=[
  arm('M86 151L64 181M154 151L173 181')+rect(58,152,124,64,'n')+dot(120,183,9,'w')+rect(50,211,140,9,'w',4),
  rect(141,60,95,98,'w')+group('translate(164 71) scale(.68)',bars)+arm('M88 150L70 183M146 147L178 162')+line('M176 161L213 98','n',5)+hand(175,161)+hand(70,185),
  arm('M87 148L72 187 116 170M153 147L146 183 112 136')+hand(116,170)+hand(111,135)+group('translate(172 14) scale(.56)',icons[22][2]),
  arm('M86 148L61 170M151 148L181 174')+group('translate(66 131) scale(1.07)',icons[14][2])+hand(80,181)+hand(159,176),
  arm('M84 149L68 182M155 150L183 159')+hand(68,184)+line('M154 107L190 163','n',13)+hand(185,156)+`<circle cx="142" cy="88" r="32" fill="#c5ebff" fill-opacity=".23" stroke="${F('b')}" stroke-width="9"/>`+line('M122 85Q123 72 138 68','w',4),
  arm('M86 151L71 187M154 150L189 160')+hand(71,189)+path('M177 158L177 128Q187 119 190 103C192 90 206 98 201 121H214Q229 121 221 142L216 155Q214 165 196 163Z','s')+rect(167,130,13,33,'w',6),
  arm('M86 151L56 177M154 151L184 177')+rect(38,145,164,61,'b',15)+line('M89 175H151M133 159L151 175 133 191','w',10)+hand(42,179)+hand(198,179),
  arm('M83 153L104 183M153 146L177 178')+line('M165 155C201 148 199 193 165 184','w',10)+rect(106,146,65,52,'w',16)+`<ellipse cx="138" cy="149" rx="30" ry="7" fill="${F('c')}"/>`+hand(107,182)+hand(181,177)+line('M182 135q-8 -8 0 -16t0 -15M195 130q-7 -7 0 -16','w',4)
 ][i]
 const base=`<ellipse cx="120" cy="217" rx="77" ry="9" fill="#1a1d31" opacity=".14"/>`+rect(82,170,32,45,'n',15)+rect(126,170,32,45,'n',15)+rect(71,199,44,19,'w')+rect(125,199,44,19,'w')+rect(77,115,86,73,shirt,29)
 const head=group(i===1?'translate(-3 3) scale(.86)':'translate(34 3) scale(.86)',face)
 return asset('박주임 '+actions[i],base+(i===1?prop+head:head+prop),244,234)
}
module.exports={icons,actions}
if(require.main===module){
 fs.mkdirSync('icons',{recursive:true})
 icons.forEach(([name,label,body])=>fs.writeFileSync('icons/'+name+'.svg',asset(label,body)))
 actions.forEach((name,i)=>fs.writeFileSync('avatars/park-'+(7+i)+'.svg',pose(i)))
}
