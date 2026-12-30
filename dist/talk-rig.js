/* 말하는 주민 캐릭터 & 립싱크 엔진 (외부 의존 없음 · HyperFrames 탐색 안전 + Web Audio 실시간 반응)
 * 서로 다른 주민 6명(neighbor-1~6)과 업무 동작 8종(neighbor-7~14)을 SVG로 그리고,
 * 1) 한국어·영어 대본의 모음 또는 오디오 볼륨 배열로 입 모양·눈 깜빡임·고개·손동작·이퀄라이저를 움직인다.
 *    같은 시각에는 항상 같은 그림이 나오므로 프레임 단위로 탐색해도 안전하다.
 * 2) 브라우저의 <audio>·마이크 음성에도 실시간으로 반응한다.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TalkRig = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  let uidSeq = 0;

  // 동작이 이어지는 장면에서 사람이 바뀌지 않도록 동작마다 인물(person)을 고정한다.
  // swap은 같은 인물의 다른 모습이라 poses로 이어 쓸 때 고른다.
  const CHARACTERS = [
    { id: 'neighbor-1', kind: 'face', person: 0, swap: 'neighbor-7', ko: '단발머리 주민', en: 'Bob Haircut' },
    { id: 'neighbor-2', kind: 'face', person: 1, swap: 'neighbor-14', ko: '파마머리 어르신', en: 'Curly-Haired Elder' },
    { id: 'neighbor-3', kind: 'face', person: 2, swap: 'neighbor-10', ko: '모자 쓴 가게 주인', en: 'Shopkeeper' },
    { id: 'neighbor-4', kind: 'face', person: 3, swap: 'neighbor-12', ko: '올림머리 청년', en: 'Top Knot' },
    { id: 'neighbor-5', kind: 'face', person: 4, swap: 'neighbor-13', ko: '짧은 머리 청년', en: 'Short Hair' },
    { id: 'neighbor-6', kind: 'face', person: 5, swap: 'neighbor-11', ko: '양 갈래 어린이', en: 'Pigtails' },
    { id: 'neighbor-7', kind: 'pose', poseIdx: 0, person: 0, swap: 'neighbor-1', ko: '노트북 업무', en: 'Laptop Work' },
    { id: 'neighbor-8', kind: 'pose', poseIdx: 1, person: 3, swap: 'neighbor-12', ko: '발표 · 차트', en: 'Presenting' },
    { id: 'neighbor-9', kind: 'pose', poseIdx: 2, person: 4, swap: 'neighbor-13', ko: '고민 · 질문', en: 'Thinking' },
    { id: 'neighbor-10', kind: 'pose', poseIdx: 3, person: 2, swap: 'neighbor-3', ko: '서류 확인', en: 'Checklist' },
    { id: 'neighbor-11', kind: 'pose', poseIdx: 4, person: 5, swap: 'neighbor-6', ko: '돋보기 검색', en: 'Searching' },
    { id: 'neighbor-12', kind: 'pose', poseIdx: 5, person: 3, swap: 'neighbor-8', ko: '엄지 척', en: 'Thumbs Up' },
    { id: 'neighbor-13', kind: 'pose', poseIdx: 6, person: 4, swap: 'neighbor-5', ko: '친절 안내', en: 'Guiding' },
    { id: 'neighbor-14', kind: 'pose', poseIdx: 7, person: 1, swap: 'neighbor-2', ko: '커피 휴식', en: 'Coffee Break' },
  ];

  const PEOPLE = [
    { skin: ['ffe9d3', 'f6c6a2', 'cf8f6a'], hair: ['b08a6a', '85604a', '4f3628'], top: ['f0d2c4', 'd6a08a', 'a06a55'], brow: '#6e4c39', tilt: -2 },
    { skin: ['ffe6d2', 'f2c3a4', 'c98d6e'], hair: ['ffffff', 'dddcd8', 'a6a5a4'], top: ['d9d3e4', 'aba0c0', '756a8e'], brow: '#a9a5a0', tilt: 3 },
    { skin: ['f8d6b8', 'dfa67d', 'aa7250'], hair: ['8d8a86', '65625f', '3d3b3a'], top: ['f7f1e6', 'e2d8c6', 'b3a68f'], cap: ['c3d2bd', '8fa889', '5f7759'], brow: '#55514e', tilt: 0 },
    { skin: ['f3cfae', 'd39b72', '9a6644'], hair: ['7a5a4a', '533a2f', '2f201a'], top: ['f7e6bd', 'e3c27c', 'ad8a45'], brow: '#432e25', tilt: -3 },
    { skin: ['ffe3cb', 'f3bf9b', 'c78a66'], hair: ['c79a6b', '9c7046', '644526'], top: ['c9dbe6', '92b0c3', '5e7d91'], brow: '#7d5836', tilt: 3 },
    { skin: ['ffeadb', 'fbcdb0', 'd5987a'], hair: ['a87a5c', '7a523a', '4a2f20'], top: ['d3e3d0', '9dbf9b', '688a67'], brow: '#6b4632', tilt: 4 },
  ];

  const CLAY_PAL = {
    b: ['a6d4ff', '438afa', '2057b8'],
    g: ['a2f4cf', '26ba7c', '10714e'],
    y: ['fff0a9', 'ffc84a', 'ce7915'],
    w: ['ffffff', 'eef3fc', 'adc0d7'],
    n: ['8291ad', '384461', '161f39'],
    c: ['d5956c', '94512c', '573327'],
  };

  const E = (x, y, rx, ry, c, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${extra}/>`;
  const P = (d, c, extra = '') => `<path d="${d}" fill="${c}" ${extra}/>`;
  const L = (d, c, w, extra = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none" ${extra}/>`;
  const SOFT = 'style="filter:drop-shadow(0 2.5px 2px rgba(70,45,30,.22))"';

  // 머리 뒤쪽(back)·어깨(shoulders)·얼굴과 앞머리(front)를 나눠 그린다. 머리 두 층은 고개와 함께 움직인다.
  function buildPerson(n, pfx, still) {
    const p = PEOPLE[n];
    const grad = (k, c) => `<radialGradient id="${pfx}${k}" cx="34%" cy="24%" r="80%"><stop stop-color="#${c[0]}"/><stop offset=".64" stop-color="#${c[1]}"/><stop offset="1" stop-color="#${c[2]}"/></radialGradient>`;
    const f = (k) => `url(#${pfx}${k})`;
    const S = f('skin'), H = f('hair'), T = f('top'), C = f('cap');
    const curls = (list) => list.map(([x, y, r]) => E(x, y, r, r, H)).join('');
    const ears = (y) => E(49, y, 10, 13, S) + E(151, y, 10, 13, S);
    const skull = (x, y, w, h, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${S}"/>`;
    const eyeY = [100, 101, 101, 100, 100, 103][n];
    const cheekY = [113, 115, 114, 113, 113, 116][n];

    const back = [
      E(100, 86, 66, 66, H) + P('M36 88Q34 140 50 150Q66 156 68 136L68 90ZM164 88Q166 140 150 150Q134 156 132 136L132 90Z', H),
      curls([[48, 82, 21], [152, 82, 21], [45, 62, 22], [155, 62, 22]]),
      P('M50 78h100v26q-4-12-8-16H58q-4 4-8 16Z', H),
      E(100, 26, 21, 19, H) + E(100, 76, 57, 52, H),
      E(100, 75, 51, 47, H),
      E(35, 101, 16, 25, H, 'transform="rotate(14 35 101)"') + E(165, 101, 16, 25, H, 'transform="rotate(-14 165 101)"') + E(44, 79, 6.5, 6.5, '#e6b4a4') + E(156, 79, 6.5, 6.5, '#e6b4a4') + E(100, 78, 57, 52, H),
    ][n];

    const collar = [
      `<rect x="78" y="146" width="44" height="17" rx="8.5" fill="${T}" ${SOFT}/>`,
      L('M100 163V199', '#756a8e', 2.4, 'opacity=".5"') + E(100, 176, 3.4, 3.4, '#f7f3ea') + E(100, 189, 3.4, 3.4, '#f7f3ea'),
      P('M70 160Q100 172 130 160L134 201Q100 204 66 201Z', C) + L('M73 163Q75 157 82 154M127 163Q125 157 118 154', '#6f8769', 5),
      '',
      P('M80 152L100 172 88 178 72 157ZM120 152L100 172 112 178 128 157Z', '#eef4f7'),
      '',
    ][n];
    const shoulders =
      E(103, 198, 66, 6.5, '#1a1d31', 'opacity=".14"') +
      P('M36 184Q42 158 80 153L120 153Q158 158 164 184Q168 202 100 201Q32 202 36 184', T) +
      `<rect x="84" y="134" width="32" height="28" rx="14" fill="${S}"/>` +
      E(100, 146, 17, 7, '#5a3422', 'opacity=".22"') + collar;

    const skin = [
      skull(51, 46, 98, 98, 47),
      ears(105) + skull(50, 50, 100, 94, 46),
      ears(104) + skull(52, 48, 96, 98, 43),
      ears(103) + skull(51, 45, 98, 100, 47),
      ears(101) + skull(52, 49, 96, 97, 42),
      ears(106) + skull(50, 48, 100, 96, 48),
    ][n];
    const cheeks = E(64, cheekY, 9.5, 5.6, '#ee9280', 'opacity=".42"') + E(136, cheekY, 9.5, 5.6, '#ee9280', 'opacity=".42"');
    const brows = n === 4 ? L('M69 86l16-1M115 85l16 1', p.brow, 4) : L('M70 87q8-4 15 0M115 87q7-4 15 0', p.brow, 3.4);
    const openEye = (x) =>
      n === 1
        ? L(`M${x - 7} ${eyeY}q7-8 14 0`, '#3a2a26', 3.8)
        : E(x, eyeY, 4.2, 5.4, '#3a2a26') + `<circle cx="${x - 1.3}" cy="${eyeY - 2}" r="1.3" fill="#fff" opacity=".85"/>`;
    const shutEye = (x) => L(`M${x - 6} ${eyeY}q6 5 12 0`, '#3a2a26', 3.6);
    const nose = n === 2 ? E(100, 110, 6.4, 5.6, S) : n === 5 ? E(100, 111, 4, 4, S) : E(100, 109, 4.6, 4.8, S);
    const wrinkle = n === 1 ? L('M62 103q-4 1-6 4M138 103q4 1 6 4', '#b97f62', 2, 'opacity=".55"') : '';
    const moustache = n === 2 ? P('M100 116Q88 112 80 121Q90 127 100 122Q110 127 120 121Q112 112 100 116', H) : '';
    // 콧수염이 있는 인물은 입을 조금 아래에 둔다.
    const my = n === 2 ? 6 : 0;
    const laugh = P('M86 118Q100 121 114 118C113 137 87 137 86 118', '#5b2c26') + P('M91 128Q100 122 109 128Q100 136 91 128', '#ee8f84');
    const smile = n === 2 ? L('M92 129q8 5 16 0', '#6a392e', 3) : L(`M${n === 1 ? 87 : 88} 121q${n === 1 ? 13 : 12} ${n === 1 ? 11 : n === 4 ? 7 : 9} ${n === 1 ? 26 : 24} 0`, '#6a392e', 3.4);
    const mouth = `<g class="pj-rig-mouth">
          <g class="pj-v-rest">${still && (n === 3 || n === 5) ? laugh : smile}</g>
          <g class="pj-v-sm" style="display:none">${E(100, 124 + my, 7.6, 5, '#5b2c26')}${E(100, 126.6 + my, 4.8, 2.2, '#ee8f84')}</g>
          <g class="pj-v-open" style="display:none"><g transform="translate(0 ${my})">${laugh}</g></g>
          <g class="pj-v-oh" style="display:none">${E(100, 125 + my, 5.8, 7.6, '#5b2c26')}${E(100, 128.6 + my, 3.6, 2.6, '#ee8f84')}</g>
        </g>`;
    const bangs = [
      P('M46 96Q42 34 100 27Q158 34 154 96Q150 74 128 60Q112 74 84 73Q58 74 46 96', H),
      curls([[58, 47, 21], [81, 34, 22], [108, 31, 22], [134, 42, 21], [70, 58, 14], [94, 53, 15], [118, 54, 14], [140, 61, 12]]),
      P('M46 76Q44 24 100 21Q156 24 154 76Q100 62 46 76', C) + P('M47 74Q100 56 153 74Q160 88 146 86Q100 71 54 86Q40 88 47 74', C),
      P('M48 90Q44 33 100 29Q156 33 152 90Q146 62 118 50Q84 58 66 63Q52 70 48 90', H),
      P('M50 80Q42 46 64 34Q70 18 90 24Q104 10 120 22Q142 20 144 38Q158 52 150 80Q146 62 134 57Q100 62 66 57Q54 62 50 80', H),
      P('M47 88Q46 32 100 29Q154 32 153 88Q148 70 134 68Q122 74 100 73Q78 74 66 68Q52 70 47 88', H),
    ][n];
    const extra = [ '', '', E(100, 23, 5, 4, C), L('M83 38Q100 31 117 38', '#e3c27c', 5.5), '', L('M100 30V48', '#5b3a28', 2, 'opacity=".45"') ][n];

    const layer = (inner) => `<g class="pj-rig-head" data-base-tilt="${p.tilt}" transform="rotate(${p.tilt} 100 138)">${inner}</g>`;
    return {
      defs: `<defs>${grad('skin', p.skin)}${grad('hair', p.hair)}${grad('top', p.top)}${p.cap ? grad('cap', p.cap) : ''}</defs>`,
      back: layer(back),
      shoulders,
      front: layer(`${skin}${cheeks}${brows}
        <g class="pj-eyes-open">${openEye(80)}${openEye(120)}</g>
        <g class="pj-eyes-shut" style="display:none">${shutEye(80)}${shutEye(120)}</g>
        ${wrinkle}${nose}${moustache}${mouth}<g ${SOFT}>${bangs}</g>${extra}`),
    };
  }

  function buildPoseSvg(poseIdx, n, pfx, label, still) {
    const person = PEOPLE[n];
    const F = (k) => `url(#${pfx}c-${k})`;
    const rect = (x, y, w, h, k, r = 9) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${F(k)}"/>`;
    const dot = (x, y, r, k) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${F(k)}"/>`;
    const path = (d, k) => `<path d="${d}" fill="${F(k)}"/>`;
    const line = (d, k = 'w', width = 6) => L(d, F(k), width);
    const grp = (t, s) => `<g transform="${t}">${s}</g>`;

    const clayDefs = Object.entries({ ...CLAY_PAL, s: person.skin, t: person.top, a: person.cap || person.top })
      .map(
        ([k, [a, b, c]]) =>
          `<radialGradient id="${pfx}c-${k}" cx="32%" cy="20%" r="84%"><stop stop-color="#${a}"/><stop offset=".68" stop-color="#${b}"/><stop offset="1" stop-color="#${c}"/></radialGradient>`
      )
      .join('');

    const arm = (d) => line(d, 't', 23);
    const hand = (x, y) => dot(x, y, 12, 's');
    const bars = rect(13, 52, 20, 33, 'g') + rect(40, 33, 20, 52, 'b') + rect(67, 13, 20, 72, 'y');
    const helpIco = dot(50, 49, 40, 'b') + line('M36 36C36 18 67 19 64 37C62 48 50 46 50 56', 'w', 9) + dot(50, 71, 5, 'w');
    const listIco =
      rect(16, 15, 68, 74, 'w') +
      rect(34, 9, 32, 16, 'b') +
      [39, 57, 75].map((y) => line('M27 ' + y + 'l4 4 7 -8', 'g', 4) + line('M47 ' + y + 'h22', 'n', 4)).join('');

    const props = [
      arm('M86 151L64 181M154 151L173 181') + rect(58, 152, 124, 64, 'n') + dot(120, 183, 9, 'w') + rect(50, 211, 140, 9, 'w', 4),
      rect(141, 60, 95, 98, 'w') + grp('translate(164 71) scale(.68)', bars) + arm('M88 150L70 183M146 147L178 162') + line('M176 161L213 98', 'n', 5) + hand(175, 161) + hand(70, 185),
      arm('M87 148L72 187 116 170M153 147L146 183 112 136') + hand(116, 170) + hand(111, 135) + grp('translate(172 14) scale(.56)', helpIco),
      arm('M86 148L61 170M151 148L181 174') + grp('translate(66 131) scale(1.07)', listIco) + hand(80, 181) + hand(159, 176),
      arm('M84 149L68 182M155 150L183 159') + hand(68, 184) + line('M154 107L190 163', 'n', 13) + hand(185, 156) + `<circle cx="142" cy="88" r="32" fill="#c5ebff" fill-opacity=".23" stroke="${F('b')}" stroke-width="9"/>` + line('M122 85Q123 72 138 68', 'w', 4),
      arm('M86 151L71 187M154 150L189 160') + hand(71, 189) + path('M177 158L177 128Q187 119 190 103C192 90 206 98 201 121H214Q229 121 221 142L216 155Q214 165 196 163Z', 's') + rect(167, 130, 13, 33, 'w', 6),
      arm('M86 151L56 177M154 151L184 177') + rect(38, 145, 164, 61, 'b', 15) + line('M89 175H151M133 159L151 175 133 191', 'w', 10) + hand(42, 179) + hand(198, 179),
      arm('M83 153L104 183M153 146L177 178') + line('M165 155C201 148 199 193 165 184', 'w', 10) + rect(106, 146, 65, 52, 'w', 16) + `<ellipse cx="138" cy="149" rx="30" ry="7" fill="${F('c')}"/>` + hand(107, 182) + hand(181, 177) + line('M182 135q-8 -8 0 -16t0 -15M195 130q-7 -7 0 -16', 'w', 4),
    ];

    const face = buildPerson(n, pfx + 'f-', still);
    const base =
      `<ellipse cx="120" cy="217" rx="77" ry="9" fill="#1a1d31" opacity=".14"/>` +
      rect(82, 170, 32, 45, 'n', 15) +
      rect(126, 170, 32, 45, 'n', 15) +
      rect(71, 199, 44, 19, 'w') +
      rect(125, 199, 44, 19, 'w') +
      rect(77, 115, 86, 73, 't', 29) +
      (person.cap ? rect(92, 134, 56, 52, 'a', 12) : '');

    const at = poseIdx === 1 ? 'translate(-3 5) scale(.86)' : 'translate(34 5) scale(.86)';
    const backWrap = `<g transform="${at}">${face.back}</g>`;
    const headWrap = `<g transform="${at}">${face.front}</g>`;
    const propWrap = `<g class="pj-rig-prop">${props[poseIdx]}</g>`;

    return `<svg class="pj-rig-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 244 234" role="img" aria-label="${label}">
      ${face.defs}
      <defs>${clayDefs}<filter id="${pfx}depth" x="-25%" y="-25%" width="150%" height="160%"><feDropShadow dx="1.5" dy="3" stdDeviation="2.4" flood-color="#1b305a" flood-opacity=".22"/></filter></defs>
      <g class="pj-rig-body" filter="url(#${pfx}depth)">
        ${backWrap}${base}
        ${poseIdx === 1 ? propWrap + headWrap : headWrap + propWrap}
      </g>
    </svg>`;
  }

  // still: 정지 그림(assets/art)용. 말하는 화면에서는 입을 다문 표정에서 시작한다.
  function renderCharacterSvg(charId = 'neighbor-8', opts = {}) {
    const meta = CHARACTERS.find((c) => c.id === charId) || CHARACTERS[7];
    const pfx = (opts.uid || 'pjr' + ++uidSeq) + '-';
    const label = opts.label || meta.ko;
    if (meta.kind === 'pose') return buildPoseSvg(meta.poseIdx, meta.person, pfx, label, opts.still);
    const f = buildPerson(meta.person, pfx, opts.still);
    return `<svg class="pj-rig-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 210" role="img" aria-label="${label}">
        ${f.defs}
        <g class="pj-rig-body">${f.back}${f.shoulders}${f.front}</g>
      </svg>`;
  }

  // 한글·영어 글자 하나에서 입 모양(viseme)과 발화 에너지(amp)를 결정론적으로 추출
  function charToViseme(ch, idx) {
    if (!ch || /[\s,.·!?;:—\-~'"()[\]]/.test(ch)) return { v: 'rest', amp: 0, durWeight: ch === ' ' ? 0.55 : 1.15 };
    const code = ch.charCodeAt(0);
    // 한글 가~힣 (U+AC00 ~ U+D7A3): 중성(모음) 인덱스 분해
    if (code >= 0xac00 && code <= 0xd7a3) {
      const jung = Math.floor(((code - 0xac00) % 588) / 28);
      // ㅏ(0), ㅐ(1), ㅑ(2), ㅒ(3), ㅘ(9), ㅙ(10) -> 활짝 벌린 open
      if (jung === 0 || jung === 1 || jung === 2 || jung === 3 || jung === 9 || jung === 10) {
        return { v: 'open', amp: 0.92, durWeight: 1.05 };
      }
      // ㅗ(8), ㅚ(11), ㅛ(12), ㅜ(13), ㅟ(16), ㅠ(17) -> 동그란 oh
      if (jung === 8 || jung === 11 || jung === 12 || jung === 13 || jung === 16 || jung === 17) {
        return { v: 'oh', amp: 0.78, durWeight: 1.0 };
      }
      // ㅓ, ㅔ, ㅕ, ㅖ, ㅝ, ㅞ, ㅡ, ㅢ, ㅣ -> 중간 벌림 sm
      return { v: 'sm', amp: 0.64, durWeight: 0.95 };
    }
    // 영문·숫자
    const low = ch.toLowerCase();
    if ('ae'.includes(low)) return { v: 'open', amp: 0.88, durWeight: 0.75 };
    if ('ouqw'.includes(low)) return { v: 'oh', amp: 0.76, durWeight: 0.72 };
    if ('iy'.includes(low)) return { v: 'sm', amp: 0.62, durWeight: 0.68 };
    if (/[0-9]/.test(low)) return { v: idx % 2 === 0 ? 'open' : 'oh', amp: 0.82, durWeight: 0.9 };
    return { v: idx % 3 === 0 ? 'sm' : 'rest', amp: 0.42, durWeight: 0.55 };
  }

  // 대본(script)을 시간 구간별 비젬 스케줄로 변환 (100% 결정론적)
  function textToSchedule(text, { start = 0.32, duration = 3.9 } = {}) {
    const clean = String(text || '').trim();
    if (!clean) return [];
    const tokens = Array.from(clean).map((ch, i) => charToViseme(ch, i));
    const totalW = tokens.reduce((s, x) => s + x.durWeight, 0) || 1;
    let cursor = start;
    const frames = [];
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      const segDur = (tok.durWeight / totalW) * duration;
      // 같은 입모양이 연속될 때 자연스러운 입 다묾 미세 클로저 삽입
      if (tok.v !== 'rest' && segDur > 0.11) {
        frames.push({ t0: cursor, t1: cursor + segDur * 0.76, v: tok.v, amp: tok.amp });
        frames.push({ t0: cursor + segDur * 0.76, t1: cursor + segDur, v: 'sm', amp: tok.amp * 0.45 });
      } else {
        frames.push({ t0: cursor, t1: cursor + segDur, v: tok.v, amp: tok.amp });
      }
      cursor += segDur;
    }
    return frames;
  }

  // 오디오 볼륨 배열(0~1)을 비젬 스케줄로 변환
  function envelopeToSchedule(envelope = [], { start = 0, step = 1 / 30 } = {}) {
    const frames = [];
    for (let i = 0; i < envelope.length; i++) {
      const amp = Math.max(0, Math.min(1, Number(envelope[i]) || 0));
      let v = 'rest';
      if (amp > 0.66) v = i % 3 === 1 ? 'oh' : 'open';
      else if (amp > 0.36) v = i % 4 === 0 ? 'oh' : 'sm';
      else if (amp > 0.14) v = 'sm';
      frames.push({ t0: start + i * step, t1: start + (i + 1) * step, v, amp });
    }
    return frames;
  }

  function applyVisemeState(container, state) {
    if (!container) return;
    const { viseme = 'rest', amp = 0, t = 0, blink = false } = state;

    // 1. 입 비젬 전환
    const map = {
      rest: container.querySelector('.pj-v-rest'),
      sm: container.querySelector('.pj-v-sm'),
      open: container.querySelector('.pj-v-open'),
      oh: container.querySelector('.pj-v-oh'),
    };
    for (const k of ['rest', 'sm', 'open', 'oh']) {
      if (map[k]) map[k].style.display = k === viseme ? '' : 'none';
    }

    // 2. 눈 깜빡임
    const eyesOpen = container.querySelector('.pj-eyes-open');
    const eyesShut = container.querySelector('.pj-eyes-shut');
    if (eyesOpen && eyesShut) {
      eyesOpen.style.display = blink ? 'none' : '';
      eyesShut.style.display = blink ? '' : 'none';
    }

    // 3. 고개 까딱임 + 발화 탄성 호흡 + 소품 제스처
    for (const head of container.querySelectorAll('.pj-rig-head')) {
      const baseTilt = Number(head.getAttribute('data-base-tilt') || 0);
      const nod = amp > 0.1 ? Math.sin(t * 11.5) * 2.8 * amp + Math.cos(t * 5.2) * 1.6 * amp : Math.sin(t * 1.8) * 0.9;
      const dy = amp > 0.1 ? -Math.abs(Math.sin(t * 9.5)) * 2.6 * amp : Math.sin(t * 2.1) * 0.8;
      head.setAttribute('transform', `translate(0 ${dy.toFixed(2)}) rotate(${(baseTilt + nod).toFixed(2)} 100 138)`);
    }

    const body = container.querySelector('.pj-rig-body');
    if (body) {
      const bounceY = amp > 0.1 ? -Math.abs(Math.sin(t * 8.4)) * 3.2 * amp : Math.sin(t * 2.0) * 1.1;
      const sy = 1 + amp * 0.018 * Math.sin(t * 14);
      const sx = 1 - amp * 0.012 * Math.sin(t * 14);
      body.style.transformOrigin = '50% 92%';
      body.style.transform = `translateY(${bounceY.toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
    }

    const prop = container.querySelector('.pj-rig-prop');
    if (prop) {
      const pRot = amp > 0.15 ? Math.sin(t * 9.2) * 2.4 * amp : 0;
      const pY = amp > 0.15 ? -Math.abs(Math.cos(t * 8.8)) * 2.4 * amp : 0;
      prop.style.transformOrigin = '55% 65%';
      prop.style.transform = `translateY(${pY.toFixed(2)}px) rotate(${pRot.toFixed(2)}deg)`;
    }

    // 4. 음성 파형 이퀄라이저 막대 & 발화 링 반응
    const eqBars = container.querySelectorAll('.pip-eq-bar');
    if (eqBars.length) {
      eqBars.forEach((bar, idx) => {
        const wave = amp > 0.08 ? 0.25 + 0.75 * amp * (0.55 + 0.45 * Math.abs(Math.sin(t * (11 + idx * 2.7) + idx * 0.9))) : 0.18;
        bar.style.transform = `scaleY(${Math.min(1, wave).toFixed(3)})`;
      });
    }

    const shell = container.closest('.pip-shell') || container;
    if (shell && shell.classList.contains('pip-talk-reactive')) {
      const glow = (0.22 + amp * 0.42).toFixed(3);
      const ringW = (3.5 + amp * 4.5).toFixed(2);
      shell.style.boxShadow = `0 0 0 ${ringW}px rgba(59,134,247,${glow}), 16px 24px 48px var(--shadow-deep, rgba(25,35,52,0.24)), inset 4px 5px 10px var(--inner-light, rgba(255,255,255,0.85)), inset -5px -7px 14px var(--inner-shade, rgba(140,152,172,0.28))`;
    }
  }

  // HyperFrames 타임라인 탐색 안전 프레임 적용 (순수 t 함수)
  function applyFrame(container, t, schedule = [], opts = {}) {
    if (!container) return;
    // 포즈 전환 스케줄 지원: [{ at: 0, pose: 'neighbor-8' }, { at: 2.3, pose: 'neighbor-12' }]
    if (Array.isArray(opts.poses) && opts.poses.length > 0) {
      let activePose = opts.poses[0].pose;
      for (const p of opts.poses) {
        if (t >= p.at) activePose = p.pose;
      }
      const stage = container.querySelector('.pj-rig-mount') || container;
      if (stage.getAttribute('data-current-pose') !== activePose) {
        stage.setAttribute('data-current-pose', activePose);
        stage.innerHTML = renderCharacterSvg(activePose, { uid: (container.id || 'pip') + '-' + activePose });
      }
    }

    let viseme = 'rest';
    let amp = 0;
    for (let i = 0; i < schedule.length; i++) {
      const seg = schedule[i];
      if (t >= seg.t0 && t < seg.t1) {
        viseme = seg.v;
        amp = seg.amp;
        break;
      }
    }
    // 자연스러운 결정론적 눈 깜빡임 (약 2.3초 간격 + 비대칭 오프셋)
    const cycle = (t + (opts.blinkOffset || 0.65)) % 2.45;
    const blink = cycle > 2.31 && cycle < 2.43;
    applyVisemeState(container, { viseme, amp, t, blink });
  }

  // 브라우저 실시간 Web Audio API 연동 (<audio> 엘리먼트 또는 MediaStream 마이크 입력)
  function attachWebAudio(container, source, audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx || !container || !source) return () => {};
    const ctx = audioCtx || new Ctx();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.68;

    let srcNode;
    if (source instanceof HTMLMediaElement) {
      srcNode = ctx.createMediaElementSource(source);
      srcNode.connect(analyser);
      analyser.connect(ctx.destination);
    } else {
      srcNode = ctx.createMediaStreamSource(source);
      srcNode.connect(analyser);
    }

    const freq = new Uint8Array(analyser.frequencyBinCount);
    let rafId = 0;
    const startT = performance.now();

    function loop() {
      analyser.getByteFrequencyData(freq);
      let sum = 0;
      let lowSum = 0;
      let highSum = 0;
      const n = Math.min(48, freq.length);
      for (let i = 1; i < n; i++) {
        const v = freq[i] / 255;
        sum += v;
        if (i < 12) lowSum += v;
        else highSum += v;
      }
      const amp = Math.min(1, (sum / n) * 2.35);
      const lowRatio = lowSum / Math.max(0.001, lowSum + highSum);
      let viseme = 'rest';
      if (amp > 0.42) viseme = lowRatio > 0.58 ? 'oh' : 'open';
      else if (amp > 0.16) viseme = lowRatio > 0.64 ? 'oh' : 'sm';

      const t = (performance.now() - startT) / 1000;
      const blink = t % 2.6 > 2.46;
      applyVisemeState(container, { viseme, amp, t, blink });
      rafId = requestAnimationFrame(loop);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    loop();

    return function stop() {
      cancelAnimationFrame(rafId);
      applyVisemeState(container, { viseme: 'rest', amp: 0, t: 0, blink: false });
    };
  }

  return {
    CHARACTERS,
    renderCharacterSvg,
    textToSchedule,
    envelopeToSchedule,
    applyVisemeState,
    applyFrame,
    attachWebAudio,
  };
});
