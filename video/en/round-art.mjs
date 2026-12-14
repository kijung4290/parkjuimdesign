// 박주임 Clay Kit의 park-1 얼굴 비율을 유지하고 그림마다 둥근 선을 사용한다.
const path = (d, attrs='') => `<path d="${d}" ${attrs}/>`;
const rect = (x,y,w,h,r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
const group = (transform,art,cls='') => `<g class="${cls}" transform="${transform}">${art}</g>`;
const dots = xs => xs.map(x=>`<circle cx="${x}" cy="39" r="5" fill="black" stroke="none"/>`).join('');
const heart = path('M0 16C-5 12-23 1-19-10Q-13-23 0-12Q13-23 19-10C23 1 5 12 0 16Z');
const badge = (x,y,s=1)=>group(`translate(${x} ${y}) scale(${s})`,heart);
const smile = path('M87 123q13 11 26 0M98 105q-5 7 4 7','fill="none" stroke-width="3.5"');
const eyes = [77,123].map(x=>`<ellipse cx="${x}" cy="96" rx="5" ry="7" fill="black" stroke="none"/><circle cx="${x-1}" cy="93" r="1.6" stroke="none"/>`).join('');
const cheeks = path('M56 110l-3 5m11-5-3 5m78-5-3 5m11-5-3 5','stroke-width="3"');
const hair = [
 'M41 90Q8 67 32 42Q23 36 25 26Q38 34 49 20Q69 0 102 12Q131-3 154 22Q163 34 177 28Q178 37 170 42Q192 65 159 90L147 62Q131 77 113 64Q95 77 81 65Q67 76 53 64Z',
 'M42 90Q16 74 31 45Q42 10 87 15Q142-3 166 47Q179 69 158 90L146 59Q103 76 78 54Q74 70 48 68Z',
 'M40 94Q15 37 72 17Q153-9 167 64L159 93Q144 82 134 52Q103 76 52 69Z'
];
function person(type=0){
 const back = type===2 ? path('M24 93Q10 22 82 13Q170-4 175 89Q174 129 188 140Q194 162 153 160H43Q5 159 15 138Q27 117 24 93Z') : '';
 const body = path('M31 182Q38 151 78 148H122Q163 152 169 182Q174 202 100 201Q26 202 31 182Z')+
  (type===0 ? rect(68,137,64,30,13)+path('M78 156v5m44-5v5','stroke-width="3"') :
   type===1 ? path('M72 149Q100 191 128 149M100 171v26','fill="none"') : badge(100,177,.56))+
  path('M57 181v16m86-16v16','stroke-width="3.5"');
 const head = '<ellipse cx="39" cy="103" rx="15" ry="17"/><ellipse cx="161" cy="103" rx="15" ry="17"/>'+rect(40,33,120,118,55)+path(hair[type])+
  (!type ? path('M81 65Q73 59 80 43M113 64Q101 56 107 38M147 62Q135 57 132 43','fill="none" stroke-width="3.5"'):'')+
  path('M68 81q9-5 18 0m28 0q9-6 18 0','fill="none" stroke-width="3.5"')+
  group('translate(0 0)',eyes,'eyes')+cheeks+smile+
  (type===1?'<g fill="none" stroke-width="3.5"><circle cx="77" cy="96" r="17"/><circle cx="123" cy="96" r="17"/><path d="M94 95q6-4 12 0"/></g>':'');
 return back+body+group('translate(0 0)',head,'head');
}
const talk = group('translate(0 70) scale(.86)',person(1))+group('translate(156 70) scale(.86)',person(2))+
 group('translate(0 0)',path('M136 10H192Q219 10 219 38Q219 65 192 65H170L145 80L148 65H136Q110 65 110 38Q110 10 136 10Z')+dots([142,165,188]),'bubble');
const windows = [45,87,129].map(x=>rect(x,83,26,28,8)).join('');
const center = rect(24,63,152,111,18)+path('M19 53L85 14Q100 5 115 14L181 53Q197 69 174 71H26Q3 69 19 53Z')+badge(100,45,.72)+windows+
 rect(78,128,44,46,10)+path('M100 130V174M13 175H187')+rect(39,133,21,23,7)+rect(140,133,21,23,7);
const shop = rect(25,65,150,109,16)+rect(44,100,60,48,10)+rect(122,99,35,75,10)+
 path('M13 175H187M58 125l11-11m-4 22 17-17M133 137v6')+
 [0,1,2,3,4].map(i=>path(`M${30+i*28} 25h28L${46+i*36} 60v8a18 18 0 0 1-36 0v-8Z`,i%2?'fill="black"':'')).join('')+rect(27,14,146,17,8);
const plan = group('rotate(-7 100 100)',rect(32,22,136,169,20)+rect(66,9,68,31,12)+path('M90 24h20')+
 [64,106,148].map(y=>group('translate(53 '+y+')',rect(0,0,24,24,7)+path('M47 12h46')+group('translate(0 0)',path('M6 10l7 7L29-3','fill="none"'),'tick'))).join(''));
const plant = path('M83 123Q76 75 99 39M84 108L51 78M83 109l44-37','fill="none"')+
 path('M88 60Q63 9 113 9Q133 50 88 60ZM66 95Q13 102 10 52Q66 47 66 95ZM103 96Q107 57 152 56Q161 102 103 96Z')+
 path('M37 133H133L126 176Q123 192 109 192H61Q46 192 44 176Z')+rect(30,117,110,22,10)+badge(85,164,.62)+
 group('translate(177 116)',group('translate(0 0)',path('M0-21Q-26 9 0 12Q26 9 0-21Z'),'drop'));
const hands = group('translate(0 0)',badge(150,43,1.55),'love')+
 path('M20 121Q24 106 39 112L82 139L68 120C60 100 80 94 92 110L129 144Q142 155 140 183H76Q52 170 20 137Q15 130 20 121Z')+
 path('M280 121Q276 106 261 112L218 139L232 120C240 100 220 94 208 110L171 144Q158 155 160 183H224Q248 170 280 137Q285 130 280 121Z')+
 path('M82 139l14 13M218 139l-14 13M83 66l14 6M100 34l10 10M217 66l-14 6M200 34l-10 10','fill="none"')+rect(69,174,74,18,8)+rect(157,174,74,18,8);
const art = {worker:[200,210,person()],talk:[328,250,talk],plan:[200,200,plan],center:[200,185,center],shop:[200,185,shop],plant:[200,200,plant],hands:[300,200,hands]};
export function svg(key){
 const [w,h,body]=art[key];
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" height="100%" fill="white" stroke="black" stroke-width="${key==='talk'?5.4:4.5}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}
export function asset(id,key,x,y,w){
 const [width,height]=art[key];
 return `<div id="${id}" class="illustration" style="left:${x}px;top:${y}px;width:${w}px;height:${w*height/width}px">${svg(key)}</div>`;
}

