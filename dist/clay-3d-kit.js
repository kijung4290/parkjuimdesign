// 박주임 3D 오브젝트 디자인 키트 런타임 (Zero-WebGL · 오프라인 동작 · 낮/밤 조명 자동 연동)
// 사용법: <div data-clay-3d="torus" data-color="blue" data-motion="float" data-size="220"></div>
(function (global) {
  'use strict';

  const PALETTES = {
    blue:   { label: '클레이 블루', hex: '#3B86F7', rgb: [59, 134, 247],  night: [78, 148, 255] },
    yellow: { label: '웜 옐로',     hex: '#F5B82E', rgb: [245, 184, 46],  night: [246, 192, 66] },
    green:  { label: '민트 그린',   hex: '#22B573', rgb: [34, 181, 115],  night: [44, 194, 126] },
    red:    { label: '코랄 레드',   hex: '#EE5864', rgb: [238, 88, 100],  night: [238, 100, 112] },
    sky:    { label: '소프트 스카이', hex: '#70AEFF', rgb: [112, 174, 255], night: [120, 182, 255] },
    ivory:  { label: '점토 아이보리', hex: '#ECEFF5', rgb: [236, 239, 245], night: [214, 222, 236] },
  };

  const MOTIONS = {
    float:  { label: '부유 (Float)' },
    spin:   { label: '자전 (Spin)' },
    bounce: { label: '탄성 바운스 (Bounce)' },
    wobble: { label: '스톱모션 (Steps)' },
    still:  { label: '정지 (Still)' },
  };

  const OBJECTS = [
    { id: 'torus',         cat: 'basic',  name: '점토 토러스',       en: 'Clay Torus',        color: 'blue',   motion: 'float',  desc: '부드러운 무광 점토 도넛 링 · 히어로·배경 장식 기본형' },
    { id: 'cube',          cat: 'basic',  name: '베벨 점토 큐브',    en: 'Beveled Cube',      color: 'yellow', motion: 'float',  desc: '모서리를 둥글게 깎은 점토 큐브 · 강조 블록·카운트 포인트' },
    { id: 'sphere',        cat: 'basic',  name: '볼류메트릭 구체',   en: 'Clay Sphere',       color: 'sky',    motion: 'bounce', desc: '3점광 무광 점토 구체 · 궤도 위성·부유 오브젝트' },
    { id: 'capsule',       cat: 'basic',  name: '점토 캡슐 알약',    en: 'Clay Capsule',      color: 'green',  motion: 'float',  desc: '양 끝이 둥근 3D 알약 조형 · 태그·스위치·상태 연출' },
    { id: 'octa',          cat: 'shape',  name: '크리스털 다이아',   en: 'Clay Diamond',      color: 'red',    motion: 'spin',   desc: '8면 입체 다이아몬드 · 핵심 지표·성과 강조 배지' },
    { id: 'pyramid',       cat: 'shape',  name: '점토 피라미드',     en: 'Clay Pyramid',      color: 'yellow', motion: 'spin',   desc: '안정적인 사각뿔 조형 · 단계별 목표·구조 시각화' },
    { id: 'coin',          cat: 'shape',  name: '3D 점토 코인',      en: 'Clay Medallion',    color: 'blue',   motion: 'spin',   desc: '두께감이 살아 있는 원형 메달 · 예산·보상·인증 아이콘' },
    { id: 'star',          cat: 'shape',  name: '3D 입체 스타',      en: 'Clay Star',         color: 'yellow', motion: 'float',  desc: '입체 5각 별 조형 · 축하·만족도·하이라이트 포인트' },
    { id: 'orbit',         cat: 'motion', name: '3D 오비탈 허브',    en: 'Orbital Hub',       color: 'blue',   motion: 'spin',   desc: '기울어진 3D 링과 공전 위성 구체 · 네트워크·지역 연결' },
    { id: 'bounce-arc',    cat: 'motion', name: '바운스 궤적 큐브',  en: 'Bounce Arc Cube',   color: 'yellow', motion: 'bounce', desc: '3D 점선 포물선 위를 통통 튀는 큐브 · 모션그래픽 시그니처' },
    { id: 'stack',         cat: 'motion', name: '3D 레이어 슬랩',    en: 'Floating Layers',   color: 'blue',   motion: 'float',  desc: 'Z축으로 층층이 떠 있는 3단 점토 판 · 시스템·데이터 구조' },
    { id: 'bars',          cat: 'motion', name: '3D 입체 막대 차트', en: '3D Bar Cluster',    color: 'green',  motion: 'float',  desc: '4개의 입체 점토 기둥이 순차 상승 · 성과·성장 대시보드' },
    { id: 'ring-duo',      cat: 'prop',   name: '인터락 이중 링',    en: 'Interlocked Rings', color: 'blue',   motion: 'spin',   desc: '블루·옐로 링이 교차 회전 · 협업·파트너십 상징' },
    { id: 'heart',         cat: 'prop',   name: '3D 점토 하트',      en: 'Clay Heart',        color: 'red',    motion: 'bounce', desc: '통통하게 부푼 입체 하트 · 돌봄·복지·피날레 포인트' },
    { id: 'spring',        cat: 'prop',   name: '헬릭스 스프링',     en: 'Clay Helix Coil',   color: 'sky',    motion: 'float',  desc: '입체 나선 코일 조형 · 탄성·에너지·유연한 연결 표현' },
    { id: 'constellation', cat: 'prop',   name: '3D 점토 성좌',      en: 'Clay Constellation',color: 'blue',   motion: 'float',  desc: '토러스·위성 구체·점선 궤도 조합 · 히어로 배경·밤 모드 연출' },
    // 박주임 3D 캐릭터 4종
    { id: 'park-basic',    cat: 'char',   name: '3D 박주임 (인사)',   en: '3D Park Juim Wave',   color: 'blue',   motion: 'float',  desc: '한 손을 흔들며 인사하는 3D 무광 점토 박주임 피규어' },
    { id: 'park-glasses',  cat: 'char',   name: '3D 박주임 (안경)',   en: '3D Park Juim Glasses',color: 'green',  motion: 'float',  desc: '시그니처 3D 둥근 안경을 쓴 경청·안내 박주임 피규어' },
    { id: 'park-laptop',   cat: 'char',   name: '3D 박주임 (노트북)', en: '3D Park Juim Laptop', color: 'blue',   motion: 'float',  desc: '3D 노트북으로 실무를 처리하는 웹앱·대시보드용 박주임' },
    { id: 'park-cheer',    cat: 'char',   name: '3D 박주임 (하트)',   en: '3D Park Juim Heart',  color: 'yellow', motion: 'bounce', desc: '3D 점토 하트를 들고 응원하는 완료 모달·피날레용 박주임' },
    // 박주임 3D 업무 아이콘 8종
    { id: 'icon-home',     cat: 'icon',   name: '3D 복지관 집',      en: '3D Clay Home',        color: 'blue',   motion: 'float',  desc: '둥근 지붕과 따뜻한 창문이 있는 3D 복지관·홈 아이콘' },
    { id: 'icon-calendar', cat: 'icon',   name: '3D 일정 캘린더',    en: '3D Clay Calendar',    color: 'red',    motion: 'float',  desc: '링 바인더와 6개 날짜 도트가 입체로 살아 있는 일정 아이콘' },
    { id: 'icon-chat',     cat: 'icon',   name: '3D 대화 말풍선',    en: '3D Clay Chat',        color: 'blue',   motion: 'bounce', desc: '3D 말풍선 속 점 3개가 리듬 있게 움직이는 상담·소통 아이콘' },
    { id: 'icon-bell',     cat: 'icon',   name: '3D 알림 종',        en: '3D Clay Bell',        color: 'yellow', motion: 'wobble', desc: '빨간 알림 배지 구슬이 달린 3D 종 · 공지·알림 포인트' },
    { id: 'icon-folder',   cat: 'icon',   name: '3D 서류 폴더',      en: '3D Clay Folder',      color: 'yellow', motion: 'float',  desc: '화이트 문서 시트가 살짝 나온 3D 자료실·문서취합 아이콘' },
    { id: 'icon-search',   cat: 'icon',   name: '3D 돋보기 검색',    en: '3D Clay Search',      color: 'blue',   motion: 'float',  desc: '3D 토러스 렌즈 테와 원통 손잡이로 만든 검색·분석 아이콘' },
    { id: 'icon-gift',     cat: 'icon',   name: '3D 후원 선물상자',  en: '3D Clay Gift',        color: 'red',    motion: 'bounce', desc: '노란 십자 리본이 묶인 3D 선물상자 · 나눔·후원·이벤트용' },
    { id: 'icon-location', cat: 'icon',   name: '3D 위치 핀',        en: '3D Clay Pin',         color: 'red',    motion: 'bounce', desc: '입체 원뿔 핀과 중앙 링으로 표현한 골목·현장 방문 아이콘' },
  ];

  // ── 3D 벡터 수학 ──
  function norm(v) {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];
  }
  function rot(v, rx, ry, rz) {
    let x = v[0], y = v[1], z = v[2];
    if (rx) { const c = Math.cos(rx), s = Math.sin(rx); const ny = y * c - z * s; z = y * s + z * c; y = ny; }
    if (ry) { const c = Math.cos(ry), s = Math.sin(ry); const nx = x * c + z * s; z = -x * s + z * c; x = nx; }
    if (rz) { const c = Math.cos(rz), s = Math.sin(rz); const nx = x * c - y * s; y = x * s + y * c; x = nx; }
    return [x, y, z];
  }

  function shadeRgb(rgb, k, rim, spec, night) {
    const rimCol = night ? [102, 174, 255] : [255, 246, 232];
    const r = Math.min(255, Math.max(0, Math.round(rgb[0] * k + rim * rimCol[0] * 0.34 + spec * 115)));
    const g = Math.min(255, Math.max(0, Math.round(rgb[1] * k + rim * rimCol[1] * 0.34 + spec * 115)));
    const b = Math.min(255, Math.max(0, Math.round(rgb[2] * k + rim * rimCol[2] * 0.38 + spec * 120)));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  // ── 3D 메시 생성기 (1회 캐시) ──
  function makeTorus(R, r, segU, segV) {
    const quads = [];
    for (let i = 0; i < segU; i++) {
      const u0 = (i / segU) * Math.PI * 2;
      const u1 = ((i + 1) / segU) * Math.PI * 2;
      for (let j = 0; j < segV; j++) {
        const v0 = (j / segV) * Math.PI * 2;
        const v1 = ((j + 1) / segV) * Math.PI * 2;
        const pt = (u, v) => [(R + r * Math.cos(v)) * Math.cos(u), (R + r * Math.cos(v)) * Math.sin(u), r * Math.sin(v)];
        quads.push([pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1)]);
      }
    }
    return quads;
  }

  function makeBox(sx, sy, sz, bevel) {
    const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
    const b = bevel == null ? 0.72 : bevel;
    const quads = [];
    const faces = [
      { n: [0, 0, 1],  u: [1, 0, 0],  v: [0, 1, 0],  hn: hz, hu: hx, hv: hy },
      { n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0],  hn: hz, hu: hx, hv: hy },
      { n: [1, 0, 0],  u: [0, 0, -1], v: [0, 1, 0],  hn: hx, hu: hz, hv: hy },
      { n: [-1, 0, 0], u: [0, 0, 1],  v: [0, 1, 0],  hn: hx, hu: hz, hv: hy },
      { n: [0, 1, 0],  u: [1, 0, 0],  v: [0, 0, -1], hn: hy, hu: hx, hv: hz },
      { n: [0, -1, 0], u: [1, 0, 0],  v: [0, 0, 1],  hn: hy, hu: hx, hv: hz },
    ];
    const pt = (f, dn, du, dv) => [
      f.n[0] * dn + f.u[0] * du + f.v[0] * dv,
      f.n[1] * dn + f.u[1] * du + f.v[1] * dv,
      f.n[2] * dn + f.u[2] * du + f.v[2] * dv,
    ];
    for (const f of faces) {
      const c0 = pt(f, f.hn, -f.hu * b, -f.hv * b);
      const c1 = pt(f, f.hn,  f.hu * b, -f.hv * b);
      const c2 = pt(f, f.hn,  f.hu * b,  f.hv * b);
      const c3 = pt(f, f.hn, -f.hu * b,  f.hv * b);
      quads.push([c0, c1, c2, c3]);
      const e = 0.86;
      const o0 = pt(f, f.hn * e, -f.hu * e, -f.hv * e);
      const o1 = pt(f, f.hn * e,  f.hu * e, -f.hv * e);
      const o2 = pt(f, f.hn * e,  f.hu * e,  f.hv * e);
      const o3 = pt(f, f.hn * e, -f.hu * e,  f.hv * e);
      quads.push([o0, o1, c1, c0], [o1, o2, c2, c1], [o2, o3, c3, c2], [o3, o0, c0, c3]);
    }
    return quads;
  }

  function makeOcta(s) {
    const T = [0, -s * 1.12, 0], B = [0, s * 1.12, 0];
    const R = [[s, 0, 0], [0, 0, s], [-s, 0, 0], [0, 0, -s]];
    const tris = [];
    for (let i = 0; i < 4; i++) {
      const a = R[i], b = R[(i + 1) % 4];
      tris.push([T, b, a], [B, a, b]);
    }
    return tris;
  }

  function makePyramid(base, h) {
    const T = [0, -h * 0.62, 0];
    const y = h * 0.44;
    const r = base * 0.68;
    const B = [[-r, y, -r], [r, y, -r], [r, y, r], [-r, y, r]];
    return [
      [T, B[1], B[0]], [T, B[2], B[1]], [T, B[3], B[2]], [T, B[0], B[3]],
      [B[0], B[1], B[2], B[3]],
    ];
  }

  function makeCylinder(radius, height, segs) {
    const polys = [];
    const hy = height * 0.5;
    const topRing = [], botRing = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const x = Math.cos(a) * radius, z = Math.sin(a) * radius;
      topRing.push([x, -hy, z]);
      botRing.push([x, hy, z]);
    }
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % segs;
      polys.push([topRing[i], topRing[j], botRing[j], botRing[i]]);
      polys.push([[0, -hy, 0], topRing[j], topRing[i]]);
      polys.push([[0, hy, 0], botRing[i], botRing[j]]);
    }
    return polys;
  }

  function makeCapsule(radius, halfLen, segU, segV) {
    const polys = [];
    const rings = [];
    const totalV = segV * 2 + 1;
    for (let j = 0; j <= totalV; j++) {
      let y, r;
      if (j <= segV) {
        const a = (j / segV) * (Math.PI * 0.5);
        y = -halfLen - Math.cos(a) * radius;
        r = Math.sin(a) * radius;
      } else {
        const a = ((j - segV - 1) / segV) * (Math.PI * 0.5);
        y = halfLen + Math.sin(a) * radius;
        r = Math.cos(a) * radius;
      }
      const ring = [];
      for (let i = 0; i < segU; i++) {
        const u = (i / segU) * Math.PI * 2;
        ring.push([Math.cos(u) * r, y, Math.sin(u) * r]);
      }
      rings.push(ring);
    }
    for (let j = 0; j < rings.length - 1; j++) {
      for (let i = 0; i < segU; i++) {
        const ni = (i + 1) % segU;
        polys.push([rings[j][i], rings[j][ni], rings[j + 1][ni], rings[j + 1][i]]);
      }
    }
    return polys;
  }

  function makeStar(outerR, innerR, depth) {
    const polys = [];
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI * 0.5;
      const r = i % 2 === 0 ? outerR : innerR;
      pts.push([Math.cos(a) * r, Math.sin(a) * r, 0]);
    }
    const F = [0, 0, depth], B = [0, 0, -depth];
    for (let i = 0; i < 10; i++) {
      const a = pts[i], b = pts[(i + 1) % 10];
      polys.push([F, a, b]);
      polys.push([B, b, a]);
    }
    return polys;
  }

  function makeHeart() {
    const polys = [];
    const segU = 34;
    const outline = [];
    for (let i = 0; i < segU; i++) {
      const a = (i / segU) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(a), 3) / 11.5;
      const y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 11.5;
      outline.push([x, y]);
    }
    const layers = [
      { s: 0.0, z: 0.62 },
      { s: 0.48, z: 0.56 },
      { s: 0.84, z: 0.36 },
      { s: 1.0, z: 0.0 },
      { s: 0.84, z: -0.36 },
      { s: 0.48, z: -0.56 },
      { s: 0.0, z: -0.62 },
    ];
    for (let l = 0; l < layers.length - 1; l++) {
      const L0 = layers[l], L1 = layers[l + 1];
      for (let i = 0; i < segU; i++) {
        const j = (i + 1) % segU;
        const p00 = [outline[i][0] * L0.s, outline[i][1] * L0.s, L0.z];
        const p01 = [outline[j][0] * L0.s, outline[j][1] * L0.s, L0.z];
        const p11 = [outline[j][0] * L1.s, outline[j][1] * L1.s, L1.z];
        const p10 = [outline[i][0] * L1.s, outline[i][1] * L1.s, L1.z];
        if (L0.s === 0) polys.push([p00, p10, p11]);
        else if (L1.s === 0) polys.push([p00, p10, p01]);
        else polys.push([p00, p10, p11, p01]);
      }
    }
    return polys;
  }

  function makeHelix(R, tubeR, turns, height, segU, segV) {
    const polys = [];
    const rings = [];
    for (let i = 0; i <= segU; i++) {
      const u = i / segU;
      const a = u * Math.PI * 2 * turns;
      const cx = Math.cos(a) * R;
      const cy = (u - 0.5) * height;
      const cz = Math.sin(a) * R;
      const rad = [Math.cos(a), 0, Math.sin(a)];
      const up = [0, 1, 0];
      const ring = [];
      for (let j = 0; j < segV; j++) {
        const v = (j / segV) * Math.PI * 2;
        const cv = Math.cos(v) * tubeR, sv = Math.sin(v) * tubeR;
        ring.push([cx + rad[0] * cv + up[0] * sv, cy + rad[1] * cv + up[1] * sv, cz + rad[2] * cv + up[2] * sv]);
      }
      rings.push(ring);
    }
    for (let i = 0; i < segU; i++) {
      for (let j = 0; j < segV; j++) {
        const nj = (j + 1) % segV;
        polys.push([rings[i][j], rings[i + 1][j], rings[i + 1][nj], rings[i][nj]]);
      }
    }
    return polys;
  }

  function makeCone(radius, height, segs, invert) {
    const polys = [];
    const tipY = invert ? height * 0.5 : -height * 0.5;
    const baseY = invert ? -height * 0.5 : height * 0.5;
    const tip = [0, tipY, 0];
    const center = [0, baseY, 0];
    const ring = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      ring.push([Math.cos(a) * radius, baseY, Math.sin(a) * radius]);
    }
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % segs;
      if (invert) {
        polys.push([tip, ring[i], ring[j]]);
        polys.push([center, ring[j], ring[i]]);
      } else {
        polys.push([tip, ring[j], ring[i]]);
        polys.push([center, ring[i], ring[j]]);
      }
    }
    return polys;
  }

  function makeBell(segsU, segsV) {
    const polys = [];
    const rings = [];
    for (let j = 0; j <= segsV; j++) {
      const u = j / segsV;
      const y = -0.82 + u * 1.56;
      let r;
      if (u < 0.25) r = Math.sin((u / 0.25) * Math.PI * 0.5) * 0.62;
      else if (u < 0.78) r = 0.62 + (u - 0.25) * 0.35;
      else r = 0.805 + Math.pow((u - 0.78) / 0.22, 1.5) * 0.36;
      const ring = [];
      for (let i = 0; i < segsU; i++) {
        const a = (i / segsU) * Math.PI * 2;
        ring.push([Math.cos(a) * r, y, Math.sin(a) * r]);
      }
      rings.push(ring);
    }
    for (let j = 0; j < segsV; j++) {
      for (let i = 0; i < segsU; i++) {
        const ni = (i + 1) % segsU;
        polys.push([rings[j][i], rings[j][ni], rings[j + 1][ni], rings[j + 1][i]]);
      }
    }
    return polys;
  }

  const GEO = {
    torus: makeTorus(1.12, 0.42, 42, 18),
    torusSlim: makeTorus(1.42, 0.16, 48, 12),
    torusRing: makeTorus(1.05, 0.22, 38, 14),
    glassesRim: makeTorus(0.28, 0.055, 22, 10),
    cube: makeBox(1.52, 1.52, 1.52, 0.72),
    cubeSmall: makeBox(0.95, 0.95, 0.95, 0.72),
    slab: makeBox(2.25, 0.28, 1.55, 0.78),
    bar: makeBox(0.42, 1.0, 0.42, 0.72),
    torso: makeBox(1.12, 0.95, 0.72, 0.68),
    calBody: makeBox(1.66, 1.48, 0.44, 0.78),
    calTop: makeBox(1.7, 0.44, 0.48, 0.78),
    chatBox: makeBox(1.88, 1.24, 0.56, 0.7),
    folderBack: makeBox(1.82, 1.32, 0.18, 0.78),
    folderFront: makeBox(1.86, 1.04, 0.22, 0.78),
    folderTab: makeBox(0.76, 0.34, 0.18, 0.78),
    sheet: makeBox(1.52, 1.1, 0.1, 0.82),
    giftBox: makeBox(1.42, 1.12, 1.42, 0.76),
    giftLid: makeBox(1.58, 0.36, 1.58, 0.76),
    ribbonX: makeBox(1.62, 1.24, 0.24, 0.8),
    ribbonZ: makeBox(0.24, 1.24, 1.62, 0.8),
    houseBody: makeBox(1.46, 1.16, 1.28, 0.76),
    houseDoor: makeBox(0.44, 0.66, 0.16, 0.78),
    laptopBase: makeBox(1.36, 0.12, 0.86, 0.78),
    laptopLid: makeBox(1.36, 0.84, 0.1, 0.78),
    capsule: makeCapsule(0.56, 0.72, 26, 7),
    arm: makeCapsule(0.18, 0.34, 16, 5),
    handle: makeCapsule(0.16, 0.58, 18, 5),
    octa: makeOcta(1.24),
    pyramid: makePyramid(1.65, 1.85),
    roof: makePyramid(1.56, 1.16),
    coneDown: makeCone(0.62, 1.12, 24, true),
    bell: makeBell(28, 14),
    coin: makeCylinder(1.28, 0.34, 34),
    star: makeStar(1.42, 0.64, 0.42),
    heart: makeHeart(),
    helix: makeHelix(0.84, 0.2, 2.75, 2.25, 56, 10),
  };

  function colorRgb(name, night) {
    const p = PALETTES[name] || PALETTES.blue;
    return night ? p.night : p.rgb;
  }

  // ── 메인 3D 프레임 렌더러 ──
  function renderFrame(canvas, opts) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const type = opts.type || 'torus';
    const color = opts.color || 'blue';
    const motion = opts.motion || 'float';
    const night = opts.theme === 'night' || (opts.theme == null && typeof document !== 'undefined' && document.body && document.body.classList.contains('night-mode'));
    const rawT = opts.time || 0;
    const t = motion === 'wobble' ? Math.floor(rawT * 7) / 7 : motion === 'still' ? 0 : rawT;

    const userYaw = opts.yaw || 0;
    const userPitch = opts.pitch || 0;

    // 모션 프리셋 오프셋 계산
    let mRx = 0, mRy = 0, mRz = 0, mY = 0, mScale = 1;
    if (motion === 'float') {
      mRx = Math.sin(t * 1.15) * 0.22;
      mRy = t * 0.85;
      mY = Math.sin(t * 1.65) * 0.14;
    } else if (motion === 'spin') {
      mRx = 0.24 + Math.sin(t * 0.9) * 0.14;
      mRy = t * 1.35;
      mRz = Math.cos(t * 0.8) * 0.08;
    } else if (motion === 'bounce') {
      const b = Math.abs(Math.sin(t * 2.5));
      mY = 0.26 - b * 0.56;
      mRy = t * 1.05;
      mRx = 0.2 + (1 - b) * 0.16;
      mScale = 1 + (b < 0.18 ? (0.18 - b) * 0.45 : 0);
    } else if (motion === 'wobble') {
      mRx = Math.sin(t * 2.2) * 0.26;
      mRy = t * 1.1;
      mRz = Math.cos(t * 2.2) * 0.14;
      mY = Math.sin(t * 3.0) * 0.12;
    } else {
      mRx = 0.32;
      mRy = 0.52;
    }

    const camZ = 6.2;
    const fov = Math.min(W, H) * 1.24;
    const keyDir = norm(night ? [-0.46, -0.62, 0.84] : [-0.52, -0.66, 0.84]);
    const fillDir = norm([0.68, 0.42, 0.58]);

    const proj = (wp) => {
      const dz = camZ - wp[2];
      if (dz <= 0.4) return null;
      const sc = fov / dz;
      return [W * 0.5 + wp[0] * sc, H * 0.5 + wp[1] * sc, dz, sc];
    };

    const drawList = [];
    const mainRgb = colorRgb(color, night);
    const accentYellow = colorRgb('yellow', night);
    const accentBlue = colorRgb('blue', night);
    const accentGreen = colorRgb('green', night);
    const accentRed = colorRgb('red', night);
    const accentSky = colorRgb('sky', night);
    const accentIvory = colorRgb('ivory', night);
    const skinRgb = [255, 202, 164];
    const hairRgb = night ? [58, 60, 68] : [44, 43, 46];
    const navyRgb = night ? [78, 92, 122] : [56, 68, 96];
    const cheekRgb = [248, 144, 130];
    const eyeRgb = [28, 30, 36];

    // 3D 박주임 캐릭터 공통 조형 빌더 (모든 파츠가 함께 3D 회전!)
    function pushParkCharacter(poseKind) {
      const swayRy = motion === 'spin' ? mRy : Math.sin(t * 1.1) * 0.44;
      const swayRx = 0.08 + mRx * 0.42;
      const baseY = mY * 0.65;
      const P = (v) => {
        const r = rot(v, swayRx, swayRy, 0);
        return [r[0], r[1] + baseY, r[2]];
      };
      // 상체 & 넥
      pushMesh(GEO.torso, P([0, 0.9, 0]), [swayRx, swayRy, 0], 1, mainRgb);
      pushSphere(P([0, 0.42, 0.02]), 0.26, skinRgb);
      // 머리 & 양 귀
      pushSphere(P([0, -0.34, 0.04]), 0.86, skinRgb);
      pushSphere(P([-0.82, -0.26, 0.02]), 0.22, skinRgb);
      pushSphere(P([0.82, -0.26, 0.02]), 0.22, skinRgb);
      // 둥근 점토 머리카락 (상단 돔 + 앞머리 3볼륨 + 뒷머리)
      pushSphere(P([0, -0.72, -0.1]), 0.86, hairRgb);
      pushSphere(P([-0.46, -0.82, 0.34]), 0.42, hairRgb);
      pushSphere(P([0.04, -0.92, 0.38]), 0.44, hairRgb);
      pushSphere(P([0.5, -0.8, 0.32]), 0.4, hairRgb);
      pushSphere(P([0, -0.45, -0.32]), 0.84, hairRgb);
      // 눈 · 볼터치 · 미소 입
      pushSphere(P([-0.28, -0.28, 0.81]), 0.095, eyeRgb);
      pushSphere(P([0.28, -0.28, 0.81]), 0.095, eyeRgb);
      pushSphere(P([-0.48, -0.06, 0.72]), 0.145, cheekRgb, 0.75);
      pushSphere(P([0.48, -0.06, 0.72]), 0.145, cheekRgb, 0.75);
      pushSphere(P([0, 0.04, 0.82]), 0.105, [222, 102, 92]);

      if (poseKind === 'glasses') {
        // 박주임 시그니처 3D 둥근 안경
        pushMesh(GEO.glassesRim, P([-0.29, -0.28, 0.84]), [swayRx, swayRy, 0], 0.96, navyRgb);
        pushMesh(GEO.glassesRim, P([0.29, -0.28, 0.84]), [swayRx, swayRy, 0], 0.96, navyRgb);
        pushSphere(P([0, -0.28, 0.86]), 0.055, navyRgb);
        // 양팔 단정하게 모으기
        pushMesh(GEO.arm, P([-0.72, 0.95, 0.18]), [swayRx + 0.25, swayRy, 0.35], 1, mainRgb);
        pushMesh(GEO.arm, P([0.72, 0.95, 0.18]), [swayRx + 0.25, swayRy, -0.35], 1, mainRgb);
        pushSphere(P([-0.6, 1.24, 0.34]), 0.18, skinRgb);
        pushSphere(P([0.6, 1.24, 0.34]), 0.18, skinRgb);
      } else if (poseKind === 'laptop') {
        // 3D 안경 + 앞쪽 3D 노트북
        pushMesh(GEO.glassesRim, P([-0.29, -0.28, 0.84]), [swayRx, swayRy, 0], 0.92, navyRgb);
        pushMesh(GEO.glassesRim, P([0.29, -0.28, 0.84]), [swayRx, swayRy, 0], 0.92, navyRgb);
        pushMesh(GEO.arm, P([-0.68, 0.94, 0.36]), [swayRx + 0.75, swayRy, 0.22], 0.95, mainRgb);
        pushMesh(GEO.arm, P([0.68, 0.94, 0.36]), [swayRx + 0.75, swayRy, -0.22], 0.95, mainRgb);
        pushMesh(GEO.laptopBase, P([0, 1.32, 0.86]), [swayRx, swayRy, 0], 1, accentIvory);
        pushMesh(GEO.laptopLid, P([0, 0.95, 1.24]), [swayRx - 0.22, swayRy, 0], 1, navyRgb);
        pushSphere(P([0, 0.96, 1.32]), 0.12, accentIvory);
      } else if (poseKind === 'cheer') {
        // 양팔 위로 응원 + 통통 튀는 3D 점토 하트
        const wave = Math.sin(t * 4.2) * 0.14;
        pushMesh(GEO.arm, P([-0.82, 0.62, 0.22]), [swayRx, swayRy, 0.95 + wave], 1, mainRgb);
        pushMesh(GEO.arm, P([0.82, 0.62, 0.22]), [swayRx, swayRy, -0.95 - wave], 1, mainRgb);
        pushSphere(P([-1.06, 0.36, 0.28]), 0.19, skinRgb);
        pushSphere(P([1.06, 0.36, 0.28]), 0.19, skinRgb);
        const hBeat = 0.44 + Math.abs(Math.sin(t * 2.8)) * 0.08;
        pushMesh(GEO.heart, P([0, -1.62 + Math.sin(t * 2.8) * 0.1, 0.2]), [swayRx, swayRy + t * 0.8, 0], hBeat, accentRed);
      } else {
        // 기본 인사: 오른손 흔들기
        const wave = Math.sin(t * 4.5) * 0.22;
        pushMesh(GEO.arm, P([-0.74, 0.98, 0.1]), [swayRx, swayRy, 0.26], 1, mainRgb);
        pushSphere(P([-0.82, 1.32, 0.14]), 0.18, skinRgb);
        pushMesh(GEO.arm, P([0.86, 0.56, 0.22]), [swayRx, swayRy, -1.1 + wave], 1, mainRgb);
        pushSphere(P([1.14, 0.24 - wave * 0.35, 0.28]), 0.2, skinRgb);
      }
    }

    function pushMesh(polys, pos, rxyz, scaleVec, rgb, alpha) {
      const a = alpha == null ? 1 : alpha;
      const sx = Array.isArray(scaleVec) ? scaleVec[0] : scaleVec;
      const sy = Array.isArray(scaleVec) ? scaleVec[1] : scaleVec;
      const sz = Array.isArray(scaleVec) ? scaleVec[2] : scaleVec;
      for (let i = 0; i < polys.length; i++) {
        const poly = polys[i];
        const wp = new Array(poly.length);
        for (let k = 0; k < poly.length; k++) {
          const v = poly[k];
          let rv = rot([v[0] * sx, v[1] * sy, v[2] * sz], rxyz[0], rxyz[1], rxyz[2]);
          rv = [rv[0] + pos[0], rv[1] + pos[1], rv[2] + pos[2]];
          rv = rot(rv, userPitch, userYaw, 0);
          wp[k] = rv;
        }
        const n = norm(cross(sub(wp[1], wp[0]), sub(wp[2], wp[0])));
        const cx = (wp[0][0] + wp[2][0]) * 0.5;
        const cy = (wp[0][1] + wp[2][1]) * 0.5;
        const cz = (wp[0][2] + wp[2][2]) * 0.5;
        const view = norm([-cx, -cy, camZ - cz]);
        const nv = dot(n, view);
        if (nv <= -0.06) continue;
        const pts = [];
        let zSum = 0, ok = true;
        for (let k = 0; k < wp.length; k++) {
          const p = proj(wp[k]);
          if (!p) { ok = false; break; }
          pts.push(p);
          zSum += p[2];
        }
        if (!ok) continue;
        const diff = Math.max(0, dot(n, keyDir));
        const fill = Math.max(0, dot(n, fillDir));
        const rim = Math.pow(1 - Math.max(0, Math.min(1, nv)), 2.1);
        const half = norm([keyDir[0] + view[0], keyDir[1] + view[1], keyDir[2] + view[2]]);
        const spec = Math.pow(Math.max(0, dot(n, half)), 14) * (night ? 0.52 : 0.36);
        const kLight = (night ? 0.44 : 0.56) + diff * 0.44 + fill * 0.16;
        drawList.push({ z: zSum / pts.length, type: 'poly', pts, color: shadeRgb(rgb, kLight, rim, spec, night), alpha: a });
      }
    }

    function pushSphere(pos, radius, rgb, alpha) {
      const wp = rot(pos, userPitch, userYaw, 0);
      const p = proj(wp);
      if (!p) return;
      drawList.push({ z: p[2], type: 'sphere', x: p[0], y: p[1], r: radius * p[3], rgb, alpha: alpha == null ? 1 : alpha });
    }

    function pushDot(pos, radius, rgb, alpha) {
      const wp = rot(pos, userPitch, userYaw, 0);
      const p = proj(wp);
      if (!p) return;
      drawList.push({ z: p[2] + 0.04, type: 'dot', x: p[0], y: p[1], r: Math.max(2, radius * p[3]), color: 'rgb(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ')', alpha: alpha == null ? 0.55 : alpha });
    }

    // ── 16종 오브젝트 지오메트리 배치 ──
    if (type === 'torus') {
      pushMesh(GEO.torus, [0, mY, 0], [0.55 + mRx, 0.35 + mRy, mRz], mScale, mainRgb);
    } else if (type === 'cube') {
      pushMesh(GEO.cube, [0, mY, 0], [0.48 + mRx, 0.62 + mRy, 0.12 + mRz], mScale, mainRgb);
    } else if (type === 'sphere') {
      pushSphere([0, mY, 0], 1.18 * mScale, mainRgb);
      // 궤도 보조 미니 구체 2개
      const a = t * 1.4;
      pushSphere([Math.cos(a) * 1.55, mY + Math.sin(a) * 0.42, Math.sin(a) * 0.95], 0.24, accentYellow);
      pushSphere([Math.cos(a + 3.14) * 1.48, mY - Math.sin(a) * 0.36, Math.sin(a + 3.14) * 0.9], 0.19, accentGreen);
    } else if (type === 'capsule') {
      pushMesh(GEO.capsule, [0, mY, 0], [0.42 + mRx, 0.35 + mRy, 0.65 + mRz], mScale, mainRgb);
    } else if (type === 'octa') {
      pushMesh(GEO.octa, [0, mY, 0], [0.22 + mRx, 0.4 + mRy, mRz], mScale, mainRgb);
    } else if (type === 'pyramid') {
      pushMesh(GEO.pyramid, [0, mY + 0.05, 0], [0.25 + mRx, 0.55 + mRy, mRz], mScale, mainRgb);
    } else if (type === 'coin') {
      pushMesh(GEO.coin, [0, mY, 0], [1.28 + mRx * 0.55, 0.28 + mRy, 0.18 + mRz], mScale * 0.92, mainRgb);
      pushMesh(GEO.torusRing, [0, mY, 0], [0.28 + mRx * 0.55, 0.28 + mRy, 0.18 + mRz], mScale * 1.12, accentYellow);
    } else if (type === 'star') {
      const starRy = motion === 'spin' ? (0.32 + mRy) : (Math.sin(t * 1.15) * 0.52);
      pushMesh(GEO.star, [0, mY, 0], [0.18 + mRx * 0.7, starRy, mRz * 0.5], mScale, mainRgb);
    } else if (type === 'orbit') {
      pushSphere([0, mY, 0], 0.68 * mScale, mainRgb);
      pushMesh(GEO.torusSlim, [0, mY, 0], [1.12 + mRx * 0.5, 0.3 + mRy * 0.7, 0.2], 0.98, accentSky, 0.88);
      pushMesh(GEO.torusSlim, [0, mY, 0], [-1.05 + mRx * 0.4, -0.4 - mRy * 0.55, 0.45], 1.18, mainRgb, 0.45);
      const a = t * 1.45;
      pushSphere([Math.cos(a) * 1.48, mY + Math.sin(a) * 0.55, Math.sin(a) * 0.98], 0.24, accentYellow);
      pushSphere([Math.cos(a + 2.2) * 1.52, mY - Math.sin(a + 2.2) * 0.5, Math.sin(a + 2.2) * 0.95], 0.22, accentGreen);
      pushSphere([Math.cos(a + 4.3) * 1.4, mY + Math.sin(a + 4.3) * 0.4, Math.sin(a + 4.3) * 1.0], 0.2, accentRed);
    } else if (type === 'bounce-arc') {
      for (let i = 0; i < 16; i++) {
        const u = i / 15;
        const ax = -1.55 + u * 3.1;
        const ay = 0.85 - Math.abs(Math.sin(u * Math.PI * 2)) * 1.38;
        const az = -0.35 + Math.sin(u * Math.PI) * 0.5;
        pushDot([ax, ay, az], 0.068, night ? [138, 178, 240] : [126, 142, 170], 0.55);
      }
      const phase = (t * 0.48) % 1;
      const bx = -1.35 + phase * 2.7;
      const by = 0.72 - Math.abs(Math.sin(phase * Math.PI * 2)) * 1.32;
      pushMesh(GEO.cubeSmall, [bx, by, 0.15], [0.5 + t * 1.5, 0.4 + t * 1.9, 0.2], 0.88, mainRgb);
      pushSphere([-1.42, 0.72, -0.1], 0.26, accentBlue);
      pushSphere([1.42, 0.72, -0.1], 0.26, accentGreen);
    } else if (type === 'stack') {
      const gap = 0.62 + Math.sin(t * 1.6) * 0.08;
      const rx = 0.42 + mRx * 0.5, ry = 0.55 + mRy * 0.45;
      pushMesh(GEO.slab, [0, mY + gap, 0], [rx, ry, 0], 0.96, colorRgb('ivory', night));
      pushMesh(GEO.slab, [0, mY, 0], [rx, ry + 0.12, 0], 0.92, accentSky);
      pushMesh(GEO.slab, [0, mY - gap, 0], [rx, ry + 0.24, 0], 0.88, mainRgb);
    } else if (type === 'bars') {
      const heights = [0.75, 1.2, 1.65, 2.15];
      const cols = [accentSky, accentBlue, mainRgb, accentYellow];
      const ry = 0.36 + Math.sin(t * 0.9) * 0.28;
      const rx = 0.22 + mRx * 0.4;
      for (let i = 0; i < 4; i++) {
        const wave = motion === 'still' ? 1 : (0.85 + Math.sin(t * 2.2 - i * 0.6) * 0.16);
        const h = heights[i] * wave;
        const bx = -0.96 + i * 0.64;
        const by = 0.95 - h * 0.5 + mY * 0.35;
        pushMesh(GEO.bar, [bx, by, 0], [rx, ry, 0], [1, h, 1], cols[i]);
      }
    } else if (type === 'ring-duo') {
      pushMesh(GEO.torusRing, [-0.36, mY, 0], [0.55 + mRx, 0.4 + mRy, 0.25], 0.95, mainRgb);
      pushMesh(GEO.torusRing, [0.36, mY, 0], [-0.55 - mRx, 1.2 - mRy * 0.85, 0.6], 0.95, accentYellow);
    } else if (type === 'heart') {
      const beat = motion === 'still' ? 1 : (1 + Math.pow(Math.max(0, Math.sin(t * 2.8)), 4) * 0.11);
      pushMesh(GEO.heart, [0, mY, 0], [0.18 + mRx * 0.65, 0.32 + mRy * 0.75, mRz * 0.4], beat, mainRgb);
    } else if (type === 'spring') {
      pushMesh(GEO.helix, [0, mY, 0], [0.28 + mRx * 0.7, 0.35 + mRy, 0.18 + mRz], mScale, mainRgb);
    } else if (type === 'constellation') {
      pushMesh(GEO.torusRing, [0, mY, -0.15], [0.7 + mRx, 0.4 + mRy * 0.8, 0.2], 0.92, mainRgb);
      const a = t * 1.1;
      pushSphere([Math.cos(a) * 1.48, -0.78 + Math.sin(a) * 0.28, Math.sin(a) * 0.95], 0.34, accentYellow);
      pushSphere([Math.cos(a + 2.3) * 1.45, 0.85 + Math.cos(a) * 0.24, Math.sin(a + 2.3) * 0.85], 0.28, accentGreen);
      pushMesh(GEO.cubeSmall, [Math.cos(a + 4.4) * 1.35, 0.15 + Math.sin(a * 1.4) * 0.3, Math.sin(a + 4.4) * 0.85], [0.5 + t, 0.3 + t * 1.2, 0.2], 0.56, accentRed);
      for (let i = 0; i < 14; i++) {
        const u = (i / 14) * Math.PI * 2;
        pushDot([Math.cos(u) * 1.68, Math.sin(u) * 0.58, Math.sin(u) * 0.95], 0.045, night ? [136, 184, 255] : [132, 148, 178], 0.48);
      }
    } else if (type === 'park-basic') {
      pushParkCharacter('basic');
    } else if (type === 'park-glasses') {
      pushParkCharacter('glasses');
    } else if (type === 'park-laptop') {
      pushParkCharacter('laptop');
    } else if (type === 'park-cheer') {
      pushParkCharacter('cheer');
    } else if (type === 'icon-home') {
      const ry = motion === 'spin' ? mRy : (0.38 + Math.sin(t * 1.1) * 0.36);
      const rx = 0.2 + mRx * 0.45;
      const P = (v) => { const r = rot(v, rx, ry, 0); return [r[0], r[1] + mY, r[2]]; };
      pushMesh(GEO.houseBody, P([0, 0.42, 0]), [rx, ry, 0], mScale, accentIvory);
      pushMesh(GEO.roof, P([0, -0.52, 0]), [rx, ry, 0], mScale, mainRgb);
      pushMesh(GEO.houseDoor, P([0, 0.66, 0.64]), [rx, ry, 0], mScale, mainRgb);
      pushSphere(P([0.46, 0.25, 0.66]), 0.14 * mScale, accentYellow);
    } else if (type === 'icon-calendar') {
      const ry = motion === 'spin' ? mRy : (0.32 + Math.sin(t * 1.05) * 0.38);
      const rx = 0.16 + mRx * 0.45;
      const P = (v) => { const r = rot(v, rx, ry, 0); return [r[0], r[1] + mY, r[2]]; };
      pushMesh(GEO.calBody, P([0, 0.18, 0]), [rx, ry, 0], mScale, accentIvory);
      pushMesh(GEO.calTop, P([0, -0.58, 0.02]), [rx, ry, 0], mScale, mainRgb);
      pushMesh(GEO.arm, P([-0.46, -0.92, 0.02]), [rx, ry, 0], 0.58 * mScale, navyRgb);
      pushMesh(GEO.arm, P([0.46, -0.92, 0.02]), [rx, ry, 0], 0.58 * mScale, navyRgb);
      const pts = [[-0.44, 0.08], [0, 0.08], [0.44, 0.08], [-0.44, 0.52], [0, 0.52], [0.44, 0.52]];
      pts.forEach(([px, py], idx) => {
        pushSphere(P([px, py, 0.26]), 0.11 * mScale, idx === 4 ? accentGreen : accentBlue);
      });
    } else if (type === 'icon-chat') {
      const ry = motion === 'spin' ? mRy : (0.28 + Math.sin(t * 1.2) * 0.36);
      const rx = 0.14 + mRx * 0.45;
      const P = (v) => { const r = rot(v, rx, ry, 0); return [r[0], r[1] + mY, r[2]]; };
      pushMesh(GEO.chatBox, P([0, -0.08, 0]), [rx, ry, 0], mScale, mainRgb);
      pushMesh(GEO.coneDown, P([-0.42, 0.78, 0.02]), [rx, ry, 0.32], 0.54 * mScale, mainRgb);
      for (let i = 0; i < 3; i++) {
        const hop = motion === 'still' ? 0 : Math.sin(t * 4.2 - i * 0.85) * 0.1;
        pushSphere(P([-0.42 + i * 0.42, -0.08 + hop, 0.34]), 0.145 * mScale, accentIvory);
      }
    } else if (type === 'icon-bell') {
      const swing = motion === 'still' ? 0.16 : Math.sin(t * 4.0) * 0.24;
      const ry = motion === 'spin' ? mRy : 0.32;
      const rx = 0.14 + mRx * 0.35;
      const P = (v) => { const r = rot(v, rx, ry, swing); return [r[0], r[1] + mY, r[2]]; };
      pushMesh(GEO.bell, P([0, 0.04, 0]), [rx, ry, swing], mScale, mainRgb);
      pushSphere(P([0, -0.96, 0]), 0.18 * mScale, mainRgb);
      pushSphere(P([0, 0.92, 0]), 0.26 * mScale, navyRgb);
      pushSphere(P([0.78, -0.66, 0.36]), 0.28 * mScale, accentRed);
    } else if (type === 'icon-folder') {
      const ry = motion === 'spin' ? mRy : (0.36 + Math.sin(t * 1.1) * 0.36);
      const rx = 0.16 + mRx * 0.45;
      const P = (v) => { const r = rot(v, rx, ry, 0); return [r[0], r[1] + mY, r[2]]; };
      pushMesh(GEO.folderBack, P([0, 0.04, -0.24]), [rx, ry, 0], mScale, mainRgb);
      pushMesh(GEO.folderTab, P([-0.52, -0.66, -0.24]), [rx, ry, 0], mScale, mainRgb);
      pushMesh(GEO.sheet, P([0, -0.14 + Math.sin(t * 2.2) * 0.06, -0.02]), [rx, ry, 0], mScale, accentIvory);
      pushMesh(GEO.folderFront, P([0, 0.24, 0.24]), [rx - 0.14, ry, 0], mScale, mainRgb);
    } else if (type === 'icon-search') {
      const ry = motion === 'spin' ? mRy : (0.3 + Math.sin(t * 1.1) * 0.4);
      const rx = 0.16 + mRx * 0.45;
      const P = (v) => { const r = rot(v, rx, ry, 0); return [r[0], r[1] + mY, r[2]]; };
      pushMesh(GEO.torusRing, P([-0.24, -0.26, 0]), [rx, ry, 0], 0.88 * mScale, mainRgb);
      pushSphere(P([-0.24, -0.26, -0.05]), 0.68 * mScale, accentSky, 0.36);
      pushMesh(GEO.handle, P([0.66, 0.64, 0.05]), [rx, ry, -0.78], 0.92 * mScale, navyRgb);
    } else if (type === 'icon-gift') {
      const ry = motion === 'spin' ? mRy : (0.45 + Math.sin(t * 1.1) * 0.4);
      const rx = 0.2 + mRx * 0.45;
      const P = (v) => { const r = rot(v, rx, ry, 0); return [r[0], r[1] + mY, r[2]]; };
      pushMesh(GEO.giftBox, P([0, 0.34, 0]), [rx, ry, 0], mScale, mainRgb);
      pushMesh(GEO.giftLid, P([0, -0.34, 0]), [rx, ry, 0], mScale, mainRgb);
      pushMesh(GEO.ribbonX, P([0, 0.26, 0]), [rx, ry, 0], mScale, accentYellow);
      pushMesh(GEO.ribbonZ, P([0, 0.26, 0]), [rx, ry, 0], mScale, accentYellow);
      pushMesh(GEO.glassesRim, P([-0.28, -0.72, 0]), [rx + 0.3, ry, 0.55], 1.15 * mScale, accentYellow);
      pushMesh(GEO.glassesRim, P([0.28, -0.72, 0]), [rx + 0.3, ry, -0.55], 1.15 * mScale, accentYellow);
    } else if (type === 'icon-location') {
      const ry = motion === 'spin' ? mRy : (0.35 + Math.sin(t * 1.2) * 0.45);
      const rx = 0.14 + mRx * 0.4;
      const P = (v) => { const r = rot(v, rx, ry, 0); return [r[0], r[1] + mY, r[2]]; };
      pushSphere(P([0, -0.38, 0]), 0.84 * mScale, mainRgb);
      pushMesh(GEO.coneDown, P([0, 0.64, 0]), [rx, ry, 0], mScale, mainRgb);
      pushSphere(P([0, -0.38, 0.66]), 0.34 * mScale, accentIvory);
    }

    drawList.sort((a, b) => b.z - a.z);

    for (let i = 0; i < drawList.length; i++) {
      const it = drawList[i];
      ctx.save();
      ctx.globalAlpha = it.alpha;
      if (it.type === 'poly') {
        ctx.beginPath();
        ctx.moveTo(it.pts[0][0], it.pts[0][1]);
        for (let k = 1; k < it.pts.length; k++) ctx.lineTo(it.pts[k][0], it.pts[k][1]);
        ctx.closePath();
        ctx.fillStyle = it.color;
        ctx.fill();
        ctx.strokeStyle = it.color;
        ctx.lineWidth = 0.75;
        ctx.stroke();
      } else if (it.type === 'sphere') {
        ctx.beginPath();
        ctx.arc(it.x + it.r * 0.15, it.y + it.r * 0.2, it.r * 0.96, 0, Math.PI * 2);
        ctx.fillStyle = night ? 'rgba(0,0,0,0.34)' : 'rgba(25,35,52,0.13)';
        ctx.fill();
        const g = ctx.createRadialGradient(it.x - it.r * 0.34, it.y - it.r * 0.36, it.r * 0.07, it.x, it.y, it.r);
        g.addColorStop(0, shadeRgb(it.rgb, 1.2, 0.18, 0.52, night));
        g.addColorStop(0.55, shadeRgb(it.rgb, 0.96, 0.06, 0, night));
        g.addColorStop(1, shadeRgb(it.rgb, night ? 0.5 : 0.62, 0.18, 0, night));
        ctx.beginPath();
        ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      } else if (it.type === 'dot') {
        ctx.beginPath();
        ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2);
        ctx.fillStyle = it.color;
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // ── 투명 1024x1024 PNG 내보내기 ──
  function toDataURL(opts) {
    const size = (opts && opts.size) || 1024;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    renderFrame(off, Object.assign({ time: 0.75 }, opts));
    return off.toDataURL('image/png');
  }

  function downloadPng(opts, filename) {
    const url = toDataURL(opts);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || ('parkjuim-3d-' + (opts.type || 'torus') + '-' + (opts.color || 'blue') + '.png');
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  // ── 인터랙티브 위젯 마운트 & 글로벌 애니메이션 루프 ──
  const instances = new Set();
  let rafId = 0;
  let t0 = 0;
  const reducedMotion = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function tick(now) {
    if (!t0) t0 = now;
    const elapsed = (now - t0) / 1000;
    instances.forEach((inst) => {
      if (!inst.el.isConnected) {
        instances.delete(inst);
        return;
      }
      if (inst.paused) return;
      renderFrame(inst.canvas, {
        type: inst.state.type,
        color: inst.state.color,
        motion: reducedMotion ? 'still' : inst.state.motion,
        theme: inst.state.theme,
        time: elapsed * (inst.state.speed || 1),
        yaw: inst.state.yaw,
        pitch: inst.state.pitch,
      });
    });
    if (instances.size > 0 && !reducedMotion) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  }

  function ensureLoop() {
    if (!rafId && !reducedMotion && instances.size > 0) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function mount(el, customOpts) {
    if (!el) return null;
    const size = parseInt((customOpts && customOpts.size) || el.dataset.size || '220', 10);
    const dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
    let canvas = el.querySelector('canvas.pj-3d-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'pj-3d-canvas';
      canvas.style.display = 'block';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.cursor = 'grab';
      canvas.style.touchAction = 'none';
      el.innerHTML = '';
      el.appendChild(canvas);
    }
    if (!el.style.width && el.dataset.size) {
      el.style.width = size + 'px';
      el.style.height = size + 'px';
    }
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);

    const attrType = el.getAttribute('data-clay-3d');
    const objMeta = OBJECTS.find((o) => o.id === ((customOpts && customOpts.type) || attrType)) || OBJECTS[0];
    const state = {
      type: objMeta.id,
      color: (customOpts && customOpts.color) || el.dataset.color || objMeta.color,
      motion: (customOpts && customOpts.motion) || el.dataset.motion || objMeta.motion,
      theme: (customOpts && customOpts.theme) || el.dataset.theme || null,
      speed: parseFloat((customOpts && customOpts.speed) || el.dataset.speed || '1'),
      yaw: 0,
      pitch: 0,
    };

    const inst = {
      el,
      canvas,
      state,
      paused: false,
      update(next) {
        Object.assign(state, next);
        renderFrame(canvas, Object.assign({}, state, { motion: reducedMotion ? 'still' : state.motion, time: t0 ? ((performance.now() - t0) / 1000) * state.speed : 0.75 }));
      },
      redraw() {
        renderFrame(canvas, Object.assign({}, state, { motion: reducedMotion ? 'still' : state.motion, time: t0 ? ((performance.now() - t0) / 1000) * state.speed : 0.75 }));
      },
    };

    // 360도 드래그 회전 인터랙션
    let dragging = false, lx = 0, ly = 0;
    canvas.addEventListener('pointerdown', (e) => {
      dragging = true; lx = e.clientX; ly = e.clientY;
      canvas.style.cursor = 'grabbing';
      try { canvas.setPointerCapture(e.pointerId); } catch {}
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      state.yaw += (e.clientX - lx) * 0.012;
      state.pitch = Math.max(-1.2, Math.min(1.2, state.pitch + (e.clientY - ly) * 0.012));
      lx = e.clientX; ly = e.clientY;
      inst.redraw();
    });
    const endDrag = () => { dragging = false; canvas.style.cursor = 'grab'; };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    instances.add(inst);
    inst.redraw();
    ensureLoop();
    return inst;
  }

  function mountAll(root) {
    const scope = root || document;
    scope.querySelectorAll('[data-clay-3d]').forEach((el) => {
      if (!el.getAttribute('data-clay-3d-mounted')) {
        el.setAttribute('data-clay-3d-mounted', '1');
        mount(el);
      }
    });
  }

  function redrawAll() {
    instances.forEach((inst) => inst.redraw());
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => mountAll());
    } else {
      mountAll();
    }
  }

  global.ParkJuim3D = {
    OBJECTS,
    PALETTES,
    MOTIONS,
    renderFrame,
    toDataURL,
    downloadPng,
    mount,
    mountAll,
    redrawAll,
  };
})(typeof window !== 'undefined' ? window : globalThis);
