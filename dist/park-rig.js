/* 박주임 토킹 캐릭터 리깅 & 립싱크 엔진 (Zero-Dependency · HyperFrames 탐색 안전 + Web Audio 실시간 반응)
 * 웹앱 박주임 캐릭터 14종(표정 6종 park-1~6 + 업무 동작 8종 park-7~14)을 인라인 리깅 SVG로 생성하고,
 * 1) 한국어·영어 대본 음절 모음 분해(ㅏ/ㅐ→open, ㅗ/ㅜ→oh, ㅓ/ㅡ/ㅣ→sm) 또는 오디오 볼륨 엔벨로프 배열 기반의
 *    100% 결정론적(HyperFrames 프레임 탐색 안전) 립싱크·눈 깜빡임·고개 까딱임·손동작·이퀄라이저 구동
 * 2) 브라우저 실시간 <audio> / 마이크 Web Audio API 음성 반응 구동을 모두 지원합니다.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ParkJuimRig = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  let uidSeq = 0;

  const CHARACTERS = [
    { id: 'park-1', kind: 'face', faceIdx: 0, ko: '기본 미소', en: 'Smile' },
    { id: 'park-2', kind: 'face', faceIdx: 1, ko: '둥근 안경', en: 'Glasses' },
    { id: 'park-3', kind: 'face', faceIdx: 2, ko: '윙크', en: 'Wink' },
    { id: 'park-4', kind: 'face', faceIdx: 3, ko: '활짝 웃음', en: 'Big Laugh' },
    { id: 'park-5', kind: 'face', faceIdx: 4, ko: '집중 안경', en: 'Focused' },
    { id: 'park-6', kind: 'face', faceIdx: 5, ko: '깜짝', en: 'Surprised' },
    { id: 'park-7', kind: 'pose', poseIdx: 0, faceIdx: 4, ko: '노트북 업무', en: 'Laptop Work' },
    { id: 'park-8', kind: 'pose', poseIdx: 1, faceIdx: 1, ko: '발표 · 차트', en: 'Presenting' },
    { id: 'park-9', kind: 'pose', poseIdx: 2, faceIdx: 5, ko: '고민 · 질문', en: 'Thinking' },
    { id: 'park-10', kind: 'pose', poseIdx: 3, faceIdx: 4, ko: '서류 확인', en: 'Checklist' },
    { id: 'park-11', kind: 'pose', poseIdx: 4, faceIdx: 1, ko: '돋보기 검색', en: 'Searching' },
    { id: 'park-12', kind: 'pose', poseIdx: 5, faceIdx: 2, ko: '엄지 척', en: 'Thumbs Up' },
    { id: 'park-13', kind: 'pose', poseIdx: 6, faceIdx: 3, ko: '친절 안내', en: 'Guiding' },
    { id: 'park-14', kind: 'pose', poseIdx: 7, faceIdx: 0, ko: '커피 휴식', en: 'Coffee Break' },
  ];

  const CLAY_PAL = {
    b: ['a6d4ff', '438afa', '2057b8'],
    g: ['a2f4cf', '26ba7c', '10714e'],
    y: ['fff0a9', 'ffc84a', 'ce7915'],
    r: ['ffbeb6', 'f55f6b', 'b52a45'],
    w: ['ffffff', 'eef3fc', 'adc0d7'],
    n: ['8291ad', '384461', '161f39'],
    s: ['ffe3bd', 'ffbd92', 'd47c57'],
    c: ['d5956c', '94512c', '573327'],
  };

  const TOP_COLORS = [
    ['c6c48c', '95945a', '595734'],
    ['c6c48c', '95945a', '595734'],
    ['a6ccff', '528cf3', '224497'],
    ['ffdc89', 'ffaf43', 'b55418'],
    ['8291ad', '384461', '161f39'],
    ['ffb9a9', 'ef7567', 'ab403b'],
  ];

  function buildFaceRig(n, pfx, includeShoulders) {
    const grad = (key, a, b, c) =>
      `<radialGradient id="${pfx}${key}" cx="34%" cy="26%" r="76%"><stop stop-color="#${a}"/><stop offset=".68" stop-color="#${b}"/><stop offset="1" stop-color="#${c}"/></radialGradient>`;
    const f = (k) => `url(#${pfx}${k})`;
    const skin = f('skin');
    const hair = f('hair');
    const top = f('top');
    const pink = f('pink');
    const baseTilt = [0, -3, -8, 5, 0, 7][n] || 0;
    const glasses = n === 1 || n === 4;
    const winkRight = n === 2;
    const happySquint = n === 3;
    const wideEye = n === 5;

    const openEye = (x, forceArc) =>
      forceArc
        ? `<path d="M${x - 6} 99q6-10 12 0" stroke="#342521" stroke-width="4" fill="none" stroke-linecap="round"/>`
        : `<ellipse cx="${x}" cy="96" rx="4.6" ry="${wideEye ? 8 : 6.5}" fill="#302423"/><circle cx="${x - 1.4}" cy="93" r="1.4" fill="#fff" opacity=".82"/>`;

    const shutEye = (x) =>
      `<path d="M${x - 6} 98q6 5 12 0" stroke="#342521" stroke-width="3.8" fill="none" stroke-linecap="round"/>`;

    // 기본 휴지(rest) 입 모양은 캐릭터 개성을 살리고, 발화 중에는 sm / open / oh 비젬으로 전환
    const restMouth =
      n === 5
        ? `<ellipse cx="100" cy="125" rx="5.2" ry="6.4" fill="#542e29"/>`
        : n === 3
          ? `<path d="M86 122q14 13 28 0" stroke="#592e24" stroke-width="3.8" stroke-linecap="round" fill="none"/>`
          : `<path d="M87 123q13 ${n === 4 ? 3 : 10} 26 0" stroke="#592e24" stroke-width="3.6" stroke-linecap="round" fill="none"/>`;

    const defs = `<defs>${grad('skin', 'ffe3bd', 'ffbd92', 'd47c57')}${grad('hair', '52514b', '302f2e', '151517')}${grad('top', ...TOP_COLORS[n])}${grad('pink', 'ffa18b', 'f78e7a', 'ea7963')}</defs>`;

    const shoulders = includeShoulders
      ? `<ellipse cx="105" cy="197" rx="70" ry="7" opacity=".17" fill="#1a1d31"/>
         <path d="M31 182Q38 153 78 149L122 149Q163 154 169 182Q174 202 100 201Q26 202 31 182" fill="${top}"/>
         <rect x="68" y="137" width="64" height="31" rx="13" fill="${top}"/>
         <ellipse cx="100" cy="145" rx="28" ry="10" fill="#332317" opacity=".36"/>`
      : '';

    const headInner = `
      <g class="pj-rig-head" data-base-tilt="${baseTilt}" transform="rotate(${baseTilt} 100 138)">
        <ellipse cx="100" cy="71" rx="74" ry="63" fill="${hair}"/>
        <g fill="${skin}">
          <ellipse cx="39" cy="103" rx="15" ry="19"/>
          <ellipse cx="161" cy="103" rx="15" ry="19"/>
          <rect x="40" y="33" width="120" height="118" rx="55"/>
        </g>
        <g fill="${pink}" opacity=".78">
          <ellipse cx="61" cy="112" rx="11" ry="6"/>
          <ellipse cx="139" cy="112" rx="11" ry="6"/>
        </g>
        <path class="pj-rig-brows" d="M68 81q9-5 18 ${n === 4 ? 3 : 0}m28 0q9-6 18 -1" stroke="#432d25" stroke-width="4" stroke-linecap="round" fill="none"/>
        <g class="pj-eyes-open">${openEye(77, happySquint)}${openEye(123, happySquint || winkRight)}</g>
        <g class="pj-eyes-shut" style="display:none">${shutEye(77)}${shutEye(123)}</g>
        <ellipse cx="100" cy="109" rx="5" ry="6" fill="${skin}"/>
        <g class="pj-rig-mouth">
          <g class="pj-v-rest">${restMouth}</g>
          <g class="pj-v-sm" style="display:none">
            <ellipse cx="100" cy="125" rx="8.5" ry="6.2" fill="#47221c"/>
            <ellipse cx="100" cy="128.2" rx="5.4" ry="2.6" fill="#fc8176"/>
          </g>
          <g class="pj-v-open" style="display:none">
            <path d="M84 119Q100 123 116 119C115 142 85 142 84 119" fill="#47221c"/>
            <path d="M90 131Q100 124 110 131Q100 140 90 131" fill="#fc8176"/>
          </g>
          <g class="pj-v-oh" style="display:none">
            <ellipse cx="100" cy="125.5" rx="6.6" ry="9.2" fill="#47221c"/>
            <ellipse cx="100" cy="130" rx="4.2" ry="3.1" fill="#fc8176"/>
          </g>
        </g>
        ${
          glasses
            ? `<g stroke="${n === 4 ? '#273451' : '#392f2b'}" stroke-width="3.8" fill="#fff" fill-opacity=".09">
                <rect x="57" y="78" width="37" height="35" rx="${n === 4 ? 9 : 17.5}"/>
                <rect x="106" y="78" width="37" height="35" rx="${n === 4 ? 9 : 17.5}"/>
                <path d="M94 94q6-4 12 0M57 93l-16-5m102 5 16-5" fill="none"/>
              </g>
              <path d="M63 92l7-8m43 8 7-8" stroke="#fff" opacity=".7" stroke-width="3" stroke-linecap="round"/>`
            : ''
        }
        <g fill="${hair}" style="filter:drop-shadow(0px 3px 2px #4f261841)">
          <path d="M41 93Q7 69 32 43Q23 38 25 28Q37 36 49 20Q69 -3 102 12Q131 -6 154 22Q163 34 177 28Q178 37 170 42Q192 65 159 94L142 59L60 53Z"/>
          <ellipse cx="59" cy="47" rx="24" ry="31" transform="rotate(32 59 47)"/>
          <path d="M99 13C63 4 52 76 85 69Q99 64 99 13"/>
          <path d="M119 12C82 4 72 81 111 71Q101 58 119 12"/>
          <path d="M128 12C97 4 94 77 137 70Q127 52 128 12"/>
          <ellipse cx="141" cy="44" rx="22" ry="32" transform="rotate(-36 141 44)"/>
        </g>
      </g>`;

    return { defs, shoulders, headInner };
  }

  function buildPoseSvg(poseIdx, faceIdx, pfx, label) {
    const F = (k) => `url(#${pfx}c-${k})`;
    const rect = (x, y, w, h, k, r = 9) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${F(k)}"/>`;
    const dot = (x, y, r, k) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${F(k)}"/>`;
    const path = (d, k) => `<path d="${d}" fill="${F(k)}"/>`;
    const line = (d, k = 'w', width = 6) =>
      `<path d="${d}" stroke="${F(k)}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
    const grp = (t, s) => `<g transform="${t}">${s}</g>`;

    const clayDefs = Object.entries(CLAY_PAL)
      .map(
        ([k, [a, b, c]]) =>
          `<radialGradient id="${pfx}c-${k}" cx="32%" cy="20%" r="84%"><stop stop-color="#${a}"/><stop offset=".68" stop-color="#${b}"/><stop offset="1" stop-color="#${c}"/></radialGradient>`
      )
      .join('');

    const shirt = ['n', 'b', 'r', 'n', 'b', 'g', 'y', 'g'][poseIdx];
    const arm = (d) => line(d, shirt, 23);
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

    const face = buildFaceRig(faceIdx, pfx + 'f-', false);
    const base =
      `<ellipse cx="120" cy="217" rx="77" ry="9" fill="#1a1d31" opacity=".14"/>` +
      rect(82, 170, 32, 45, 'n', 15) +
      rect(126, 170, 32, 45, 'n', 15) +
      rect(71, 199, 44, 19, 'w') +
      rect(125, 199, 44, 19, 'w') +
      rect(77, 115, 86, 73, shirt, 29);

    const headWrap = `<g transform="${poseIdx === 1 ? 'translate(-3 3) scale(.86)' : 'translate(34 3) scale(.86)'}">${face.headInner}</g>`;
    const propWrap = `<g class="pj-rig-prop">${props[poseIdx]}</g>`;

    return `<svg class="pj-rig-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 244 234" role="img" aria-label="${label}">
      ${face.defs}
      <defs>${clayDefs}<filter id="${pfx}depth" x="-25%" y="-25%" width="150%" height="160%"><feDropShadow dx="1.5" dy="3" stdDeviation="2.4" flood-color="#1b305a" flood-opacity=".22"/></filter></defs>
      <g class="pj-rig-body" filter="url(#${pfx}depth)">
        ${base}
        ${poseIdx === 1 ? propWrap + headWrap : headWrap + propWrap}
      </g>
    </svg>`;
  }

  function renderCharacterSvg(charId = 'park-8', opts = {}) {
    const meta = CHARACTERS.find((c) => c.id === charId) || CHARACTERS[7];
    const pfx = (opts.uid || 'pjr' + ++uidSeq) + '-';
    const label = opts.label || '박주임 ' + meta.ko;
    if (meta.kind === 'face') {
      const f = buildFaceRig(meta.faceIdx, pfx, true);
      return `<svg class="pj-rig-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 210" role="img" aria-label="${label}">
        ${f.defs}
        <g class="pj-rig-body">${f.shoulders}${f.headInner}</g>
      </svg>`;
    }
    return buildPoseSvg(meta.poseIdx, meta.faceIdx, pfx, label);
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
    const head = container.querySelector('.pj-rig-head');
    if (head) {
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
    // 포즈 전환 스케줄 지원: [{ at: 0, pose: 'park-8' }, { at: 2.3, pose: 'park-12' }]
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
