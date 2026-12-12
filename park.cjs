// Each inline portrait needs its own gradient IDs.
let serial=0
const versions=['기본','둥근 안경','윙크','활짝 웃음','집중','깜짝']
function portrait(n){
 const id='pj'+(++serial)+'-'
 const gradient=(key,a,b,c)=>`<radialGradient id="${id+key}" cx="34%" cy="26%" r="76%">
 <stop stop-color="#${a}"/><stop offset=".68" stop-color="#${b}"/><stop offset="1" stop-color="#${c}"/>
</radialGradient>`
 const fill=k=>'url(#'+id+k+')'
 const skin=fill('skin'),hair=fill('hair'),top=fill('top')
 const colors=[['c6c48c','95945a','595734'],['c6c48c','95945a','595734'],['a6ccff','528cf3','224497'],['ffdc89','ffaf43','b55418'],['8291ad','384461','161f39'],['ffb9a9','ef7567','ab403b']][n]
 const glasses=n===1||n===4
 const eye=(x,shut)=>shut?`<path d="M${x-6} 99q6-10 12 0" stroke="#342521" stroke-width="4" fill="none" stroke-linecap="round"/>`:`<ellipse cx="${x}" cy="96" rx="4.6" ry="${n===5?8:6.5}" fill="#302423"/><circle cx="${x-1.4}" cy="93" r="1.4" fill="#fff" opacity=".8"/>`
 return `<svg class="park" role="img" aria-label="박주임 ${versions[n]}" viewBox="0 0 200 210" xmlns="http://www.w3.org/2000/svg">
<defs>
${gradient('skin','ffe3bd','ffbd92','d47c57')}
${gradient('hair','52514b','302f2e','151517')}
${gradient('top',...colors)}
${gradient('pink','ffa18b','f78e7a','ea7963')}
</defs>
<ellipse cx="105" cy="197" rx="70" ry="7" opacity=".17" fill="#1a1d31"/>
<path d="M31 182Q38 153 78 149L122 149Q163 154 169 182Q174 202 100 201Q26 202 31 182" fill="${top}"/>
<rect x="68" y="137" width="64" height="31" rx="13" fill="${top}"/>
<ellipse cx="100" cy="145" rx="28" ry="10" fill="#332317" opacity=".36"/>
<g transform="rotate(${[0,-3,-10,6,0,9][n]} 100 138)">
<ellipse cx="100" cy="71" rx="74" ry="63" fill="${hair}"/>
<g fill="${skin}">
<ellipse cx="39" cy="103" rx="15" ry="19"/><ellipse cx="161" cy="103" rx="15" ry="19"/>
<rect x="40" y="33" width="120" height="118" rx="55"/>
</g>
<g fill="${fill('pink')}" opacity=".78">
<ellipse cx="61" cy="112" rx="11" ry="6"/><ellipse cx="139" cy="112" rx="11" ry="6"/>
</g>
<path d="M68 81q9-5 18 ${n===4?3:0}m28 0q9-6 18 -1" stroke="#432d25" stroke-width="4" stroke-linecap="round" fill="none"/>
${eye(77,n===3)}${eye(123,n===3||n===2)}
<ellipse cx="100" cy="109" rx="5" ry="6" fill="${skin}"/>
${n===5?'<ellipse cx="100" cy="126" rx="6" ry="8" fill="#542e29"/>':n===3?'<path d="M84 120Q100 124 116 120C115 143 85 143 84 120" fill="#47221c"/><path d="M90 132Q100 125 110 132Q100 141 90 132" fill="#fc8176"/>':`<path d="M87 123q13 ${n===4?2:10} 26 0" stroke="#592e24" stroke-width="3.5" stroke-linecap="round" fill="none"/>`}
${glasses?`<g stroke="${n===4?'#273451':'#392f2b'}" stroke-width="3.8" fill="#fff" fill-opacity=".09">
<rect x="57" y="78" width="37" height="35" rx="${n===4?9:17.5}"/>
<rect x="106" y="78" width="37" height="35" rx="${n===4?9:17.5}"/>
<path d="M94 94q6-4 12 0M57 93l-16-5m102 5 16-5" fill="none"/>
</g><path d="M63 92l7-8m43 8 7-8" stroke="#fff" opacity=".7" stroke-width="3" stroke-linecap="round"/>`:''}
<g fill="${hair}" style="filter:drop-shadow(0px 3px 2px #4f261841)">
<path d="M41 93Q7 69 32 43Q23 38 25 28Q37 36 49 20Q69 -3 102 12Q131 -6 154 22Q163 34 177 28Q178 37 170 42Q192 65 159 94L142 59L60 53Z"/>
<ellipse cx="59" cy="47" rx="24" ry="31" transform="rotate(32 59 47)"/>
<path d="M99 13C63 4 52 76 85 69Q99 64 99 13"/>
<path d="M119 12C82 4 72 81 111 71Q101 58 119 12"/>
<path d="M128 12C97 4 94 77 137 70Q127 52 128 12"/>
<ellipse cx="141" cy="44" rx="22" ry="32" transform="rotate(-36 141 44)"/>
</g></g></svg>`
}
module.exports={portrait,versions}
