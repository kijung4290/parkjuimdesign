// 박주임 클레이 3D 모션 엔진 (Zero-WebGL · 100% 결정론적 · HyperFrames seek-safe)
// 실시간 3D 원근 카메라, Z-소팅 폴리곤(토러스·큐브·캡슐), 볼류메트릭 점토 구체, 3D 점선 궤적을 그린다.
(function (global) {
  'use strict';

  const W = 1920;
  const H = 1080;

  // 수학 유틸리티
  function norm(v) {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  }
  function dot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }
  function sub(a, b) {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  }
  function cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];
  }
  function rot(v, rx, ry, rz) {
    let x = v[0], y = v[1], z = v[2];
    if (rx) {
      const c = Math.cos(rx), s = Math.sin(rx);
      const ny = y * c - z * s;
      z = y * s + z * c;
      y = ny;
    }
    if (ry) {
      const c = Math.cos(ry), s = Math.sin(ry);
      const nx = x * c + z * s;
      z = -x * s + z * c;
      x = nx;
    }
    if (rz) {
      const c = Math.cos(rz), s = Math.sin(rz);
      const nx = x * c - y * s;
      y = x * s + y * c;
      x = nx;
    }
    return [x, y, z];
  }

  // 이징 함수 (#6 이즈 아웃, #8 이즈 인 아웃, #9 스프링, #10 바운스)
  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function easeOutQuart(x) { const t = clamp01(x); return 1 - Math.pow(1 - t, 4); }
  function easeInOutCubic(x) {
    const t = clamp01(x);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  function easeOutBack(x, s) {
    const t = clamp01(x);
    const c1 = s == null ? 1.70158 : s;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
  function easeOutBounce(x) {
    let t = clamp01(x);
    const n1 = 7.5625, d1 = 2.75;
    if (t < 1 / d1) return n1 * t * t;
    if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
    if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
    return n1 * (t -= 2.625 / d1) * t + 0.984375;
  }
  function pulseAt(t, at, dur) {
    if (t < at || t > at + dur) return 0;
    const u = (t - at) / dur;
    return Math.sin(u * Math.PI) * Math.pow(1 - u, 0.65);
  }

  // 지오메트리 캐시 (1회 생성)
  function makeTorus(R, r, segU, segV) {
    const quads = [];
    for (let i = 0; i < segU; i++) {
      const u0 = (i / segU) * Math.PI * 2;
      const u1 = ((i + 1) / segU) * Math.PI * 2;
      for (let j = 0; j < segV; j++) {
        const v0 = (j / segV) * Math.PI * 2;
        const v1 = ((j + 1) / segV) * Math.PI * 2;
        const pt = (u, v) => [
          (R + r * Math.cos(v)) * Math.cos(u),
          (R + r * Math.cos(v)) * Math.sin(u),
          r * Math.sin(v),
        ];
        quads.push([pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1)]);
      }
    }
    return quads;
  }

  // 둥근 모서리 느낌을 내는 세분화 3D 점토 큐브 (24개 베벨+면)
  function makeChamferCube(size) {
    const h = size * 0.5;
    const b = size * 0.36; // 베벨 안쪽 면 반경
    const quads = [];
    const faces = [
      { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] },
      { n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0] },
      { n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0] },
      { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0] },
      { n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1] },
      { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },
    ];
    const add = (a, b2, c) => [a[0] + b2[0] + c[0], a[1] + b2[1] + c[1], a[2] + b2[2] + c[2]];
    const mul = (v, k) => [v[0] * k, v[1] * k, v[2] * k];
    for (const f of faces) {
      const c0 = add(mul(f.n, h), mul(f.u, -b), mul(f.v, -b));
      const c1 = add(mul(f.n, h), mul(f.u, b), mul(f.v, -b));
      const c2 = add(mul(f.n, h), mul(f.u, b), mul(f.v, b));
      const c3 = add(mul(f.n, h), mul(f.u, -b), mul(f.v, b));
      quads.push([c0, c1, c2, c3]);
      // 베벨 경사 테두리 4개
      const e = h * 0.96;
      const o0 = add(mul(f.n, e * 0.88), mul(f.u, -e * 0.88), mul(f.v, -e * 0.88));
      const o1 = add(mul(f.n, e * 0.88), mul(f.u, e * 0.88), mul(f.v, -e * 0.88));
      const o2 = add(mul(f.n, e * 0.88), mul(f.u, e * 0.88), mul(f.v, e * 0.88));
      const o3 = add(mul(f.n, e * 0.88), mul(f.u, -e * 0.88), mul(f.v, e * 0.88));
      quads.push([o0, o1, c1, c0]);
      quads.push([o1, o2, c2, c1]);
      quads.push([o2, o3, c3, c2]);
      quads.push([o3, o0, c0, c3]);
    }
    return quads;
  }

  // 3D 점토 팔면체 다이아몬드(하이라이트 배지용)
  function makeOcta(s) {
    const T = [0, -s, 0], B = [0, s, 0];
    const R = [[s, 0, 0], [0, 0, s], [-s, 0, 0], [0, 0, -s]];
    const tris = [];
    for (let i = 0; i < 4; i++) {
      const a = R[i], b = R[(i + 1) % 4];
      tris.push([T, b, a]);
      tris.push([B, a, b]);
    }
    return tris;
  }

  const GEO = {
    torusBig: makeTorus(1.18, 0.36, 44, 18),
    torusSlim: makeTorus(2.05, 0.14, 56, 12),
    torusOrbit: makeTorus(2.75, 0.085, 60, 10),
    cube: makeChamferCube(1.02),
    octa: makeOcta(0.68),
  };

  // 박주임 Clay Kit 무광 점토 팔레트
  const PAL = {
    blue: [59, 134, 247],
    sky: [112, 174, 255],
    yellow: [245, 184, 46],
    green: [34, 181, 115],
    red: [238, 88, 100],
    ivory: [246, 248, 252],
    nightBlue: [78, 148, 255],
    nightGold: [246, 192, 66],
  };

  function shadeRgb(rgb, k, rim, spec, night) {
    const rimCol = night ? [92, 165, 255] : [255, 246, 232];
    const r = Math.min(255, Math.max(0, Math.round(rgb[0] * k + rim * rimCol[0] * 0.34 + spec * 115)));
    const g = Math.min(255, Math.max(0, Math.round(rgb[1] * k + rim * rimCol[1] * 0.34 + spec * 115)));
    const b = Math.min(255, Math.max(0, Math.round(rgb[2] * k + rim * rimCol[2] * 0.38 + spec * 120)));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function render(canvas, preset, t, theme) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    const night = theme === 'night';
    const keyDir = norm(night ? [-0.45, -0.62, 0.85] : [-0.52, -0.66, 0.84]);
    const fillDir = norm(night ? [0.7, 0.45, 0.55] : [0.68, 0.42, 0.6]);

    // 기본 3D 카메라 (장면별 동적 패닝·돌리 줌 적용)
    let camZ = 9.4;
    let fovScale = 1320;
    let camYaw = 0;
    let camPitch = 0;
    let camX = 0;
    let camY = 0;

    if (preset === 'people') {
      camYaw = -0.05 + easeInOutCubic(t / 5) * 0.1;
      camPitch = 0.03 - easeInOutCubic(t / 5) * 0.05;
    } else if (preset === 'listen') {
      camYaw = Math.sin(t * 0.7) * 0.06;
      camPitch = Math.cos(t * 0.55) * 0.03;
    } else if (preset === 'gather') {
      camYaw = -0.04 + (t / 5) * 0.08;
      camPitch = 0.025;
    } else if (preset === 'connect') {
      camYaw = Math.sin(t * 0.55) * 0.07;
      camPitch = -0.02 + Math.cos(t * 0.5) * 0.03;
      if (t > 4.6) {
        const u = easeInOutCubic((t - 4.6) / 0.4);
        camZ = 9.4 - u * 3.8;
      }
    } else if (preset === 'act') {
      camYaw = 0.04 - (t / 5) * 0.08;
      if (t >= 2.12 && t < 3.68) {
        const inU = easeOutQuart((t - 2.12) / 0.12);
        const outU = t > 3.36 ? easeInOutCubic((t - 3.36) / 0.32) : 0;
        const punch = inU * (1 - outU);
        camZ = 9.4 - punch * 1.45;
        camYaw -= punch * 0.08;
      }
    } else if (preset === 'together') {
      // #18 진짜 3D 돌리 줌 (카메라 후퇴 + 초점거리 확대를 동시 보정)
      const u = easeInOutCubic(clamp01((t - 0.15) / 4.5));
      camZ = 8.4 + u * 3.6;
      fovScale = 1140 + u * 480;
      camYaw = -0.06 + u * 0.12;
      camPitch = 0.035 - u * 0.06;
    }

    const proj = (wp) => {
      const rel = rot([wp[0] - camX, wp[1] - camY, wp[2]], camPitch, camYaw, 0);
      const dz = camZ - rel[2];
      if (dz <= 0.4) return null;
      const sc = fovScale / dz;
      return [W * 0.5 + rel[0] * sc, H * 0.5 + rel[1] * sc, dz, sc];
    };

    const drawList = [];

    function pushMesh(polys, pos, rxyz, scale, rgb, alpha) {
      if (scale <= 0.01 || (alpha != null && alpha <= 0.01)) return;
      const a = alpha == null ? 1 : alpha;
      for (let i = 0; i < polys.length; i++) {
        const poly = polys[i];
        const wp = new Array(poly.length);
        for (let k = 0; k < poly.length; k++) {
          const v = poly[k];
          const rv = rot([v[0] * scale, v[1] * scale, v[2] * scale], rxyz[0], rxyz[1], rxyz[2]);
          wp[k] = [rv[0] + pos[0], rv[1] + pos[1], rv[2] + pos[2]];
        }
        const n = norm(cross(sub(wp[1], wp[0]), sub(wp[2], wp[0])));
        const cx = (wp[0][0] + wp[2][0]) * 0.5;
        const cy = (wp[0][1] + wp[2][1]) * 0.5;
        const cz = (wp[0][2] + wp[2][2]) * 0.5;
        const view = norm([camX - cx, camY - cy, camZ - cz]);
        const nv = dot(n, view);
        if (nv <= -0.06) continue;
        const pts = [];
        let zSum = 0;
        let ok = true;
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
        const baseAmb = night ? 0.44 : 0.56;
        const kLight = baseAmb + diff * 0.44 + fill * 0.16;
        drawList.push({
          z: zSum / pts.length,
          type: 'poly',
          pts,
          color: shadeRgb(rgb, kLight, rim, spec, night),
          alpha: a,
        });
      }
    }

    function pushSphere(pos, radius, rgb, alpha) {
      if (radius <= 0.01 || (alpha != null && alpha <= 0.01)) return;
      const p = proj(pos);
      if (!p) return;
      drawList.push({
        z: p[2],
        type: 'sphere',
        x: p[0],
        y: p[1],
        r: radius * p[3],
        rgb,
        alpha: alpha == null ? 1 : alpha,
      });
    }

    function pushDottedArc(fn, count, dotR, rgb, alpha) {
      for (let i = 0; i < count; i++) {
        const u = i / (count - 1);
        const pt = fn(u);
        const p = proj(pt);
        if (!p) continue;
        drawList.push({
          z: p[2] + 0.05,
          type: 'dot',
          x: p[0],
          y: p[1],
          r: Math.max(2.5, dotR * p[3]),
          color: 'rgb(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ')',
          alpha: (alpha == null ? 0.5 : alpha) * (0.45 + 0.55 * Math.sin(u * Math.PI)),
        });
      }
    }

    // ── 장면별 3D 클레이 오브젝트 연출 ──
    if (preset === 'people') {
      const enter = easeOutBack(t / 0.9, 1.5);
      // 좌하단 넓은 여백: 3D 점선 바운스 궤적 + 회전하는 3D 점토 노란 큐브
      pushDottedArc(
        (u) => [-5.9 + u * 2.8, 2.55 - Math.abs(Math.sin(u * Math.PI * 1.5)) * 0.95, -1.2 + u * 0.7],
        18, 0.055, [130, 146, 174], 0.45 * clamp01(t / 0.6)
      );
      const bounceY = 2.3 - Math.abs(Math.sin(t * 2.15)) * 0.65;
      pushMesh(GEO.cube, [-5.35, bounceY, -0.75], [0.55 + t * 0.95, 0.35 + t * 1.35, 0.25], 0.82 * enter, PAL.yellow, 0.95);
      // 우상단·우하단 카드 모서리 뒤에서 입체적으로 솟는 3D 블루 토러스 & 그린 구체
      const torusEnter = easeOutBack((t - 0.18) / 0.85, 1.45);
      pushMesh(GEO.torusBig, [6.25, -2.8 + Math.sin(t * 1.1) * 0.22, -1.6], [0.75 + t * 0.65, 0.45 + t * 0.95, 0.2], 0.88 * torusEnter, PAL.blue, 0.92);
      pushSphere([-1.4, -2.9 + Math.cos(t * 1.3) * 0.2, -1.9], 0.46 * enter, PAL.sky, 0.88);
      pushSphere([6.15, 2.75 + Math.sin(t * 1.5) * 0.24, -0.8], 0.52 * torusEnter, PAL.green, 0.92);
      pushSphere([-0.15, -2.55 + Math.sin(t * 1.2) * 0.16, -2.1], 0.36 * enter, PAL.red, 0.86);
    } else if (preset === 'listen') {
      const enter = easeOutBack(t / 0.85, 1.45);
      const beat1 = pulseAt(t, 0.55, 0.55);
      const beat2 = pulseAt(t, 1.08, 0.55);
      const beat3 = pulseAt(t, 1.65, 0.75);
      // 상단 중앙 여백(좌측 헤드라인과 우측 피드 사이)에 3D 블루 토러스 배치
      pushMesh(GEO.torusBig, [-1.55, -2.55 + Math.sin(t * 1.2) * 0.2, -1.8], [0.8 + t * 0.7, t * 0.95, 0.3], 0.72 * enter, PAL.sky, 0.88);
      pushSphere([-5.95, 2.75 + Math.cos(t * 1.4) * 0.2, -0.9], (0.46 + beat1 * 0.14) * enter, PAL.yellow, 0.92);
      pushMesh(GEO.cube, [6.25, -2.8 + Math.sin(t * 1.35) * 0.2, -1.3], [0.4 + t * 0.9, 0.6 + t * 1.15, 0.2], (0.72 + beat2 * 0.14) * enter, PAL.green, 0.92);
      pushSphere([6.15, 2.75 - Math.sin(t * 1.6) * 0.22, -0.6], (0.5 + beat3 * 0.16) * enter, PAL.blue, 0.94);
      pushDottedArc(
        (u) => [-5.6 + u * 2.4, 2.85 - Math.sin(u * Math.PI) * 0.55, -1.4 + u * 0.5],
        14, 0.048, [120, 145, 185], 0.38 * clamp01(t / 0.5)
      );
    } else if (preset === 'gather') {
      const enter = easeOutBack(t / 0.8, 1.4);
      const p1 = pulseAt(t, 1.12, 0.52);
      const p2 = pulseAt(t, 2.02, 0.52);
      const p3 = pulseAt(t, 2.92, 0.75);
      const spinBoost = (t > 1.12 ? 0.6 : 0) + (t > 2.02 ? 0.7 : 0) + (t > 2.92 ? 1.0 : 0);
      pushMesh(GEO.cube, [-6.2, -2.65 - p1 * 0.45 + Math.sin(t * 1.2) * 0.16, -1.3], [0.5 + t * 0.85 + spinBoost, 0.4 + t * 1.2 + spinBoost, 0.2], (0.74 + p1 * 0.16) * enter, PAL.green, 0.92);
      pushMesh(GEO.torusBig, [6.25, -2.75 - p2 * 0.4 + Math.cos(t * 1.1) * 0.2, -1.5], [0.65 + t * 0.75 + p2 * 0.9, 0.5 + t * 1.05, 0.2], (0.82 + p2 * 0.14) * enter, PAL.blue, 0.9);
      pushSphere([6.15, 2.75 - p3 * 0.55, -0.7], (0.5 + p3 * 0.18) * enter, PAL.yellow, 0.94);
      pushMesh(GEO.octa, [-6.15, 2.75 - p3 * 0.45 + Math.sin(t * 1.6) * 0.18, -0.9], [0.3 + t * 1.1, t * 1.6 + p3 * 1.5, 0.2], (0.72 + p3 * 0.16) * enter, PAL.red, 0.9);
    } else if (preset === 'connect') {
      const enter = easeOutBack((t - 0.1) / 0.85, 1.45);
      const exitZoom = t > 4.62 ? easeInOutCubic((t - 4.62) / 0.38) : 0;
      const hubY = 0.42;
      pushMesh(
        GEO.torusSlim,
        [0, hubY, -0.4 + exitZoom * 2.8],
        [1.18 + Math.sin(t * 0.7) * 0.14, 0.35 + t * 0.55, 0.22 + t * 0.35],
        (1.06 + exitZoom * 0.45) * enter,
        PAL.sky,
        0.72 * (1 - exitZoom * 0.4)
      );
      pushMesh(
        GEO.torusOrbit,
        [0, hubY, -0.8],
        [-1.08 + Math.cos(t * 0.6) * 0.12, -0.45 - t * 0.42, 0.4],
        1.02 * enter,
        PAL.blue,
        0.48 * (1 - exitZoom)
      );
      const sats = [
        { ang: t * 1.25 + 0.3, rx: 2.55, ry: 0.98, rz: 1.55, r: 0.32, col: PAL.yellow },
        { ang: t * 1.25 + 2.4, rx: 2.65, ry: -0.92, rz: 1.45, r: 0.3, col: PAL.green },
        { ang: t * 1.25 + 4.5, rx: 2.4, ry: 0.72, rz: 1.65, r: 0.28, col: PAL.red },
        { ang: -t * 0.95 + 1.2, rx: 3.25, ry: -1.2, rz: 1.85, r: 0.24, col: PAL.blue },
      ];
      for (const s of sats) {
        const sx = Math.cos(s.ang) * s.rx;
        const sy = hubY + Math.sin(s.ang) * s.ry;
        const sz = Math.sin(s.ang) * s.rz - 0.4;
        pushSphere([sx, sy, sz], s.r * enter * (1 - exitZoom * 0.8), s.col, 0.94 * (1 - exitZoom));
      }
      pushMesh(GEO.cube, [-5.9, -2.55 + Math.sin(t * 1.1) * 0.2, -1.8], [0.6 + t * 0.8, 0.4 + t * 1.1, 0.2], 0.62 * enter, PAL.yellow, 0.88 * (1 - exitZoom));
      pushMesh(GEO.cube, [5.95, -2.45 + Math.cos(t * 1.1) * 0.2, -1.8], [0.4 + t * 0.9, 0.7 + t * 1.0, 0.2], 0.62 * enter, PAL.green, 0.88 * (1 - exitZoom));
    } else if (preset === 'act') {
      const matchIn = easeOutQuart(t / 0.55);
      const punch = pulseAt(t, 2.12, 0.65);
      const tx = 0 + matchIn * 6.2;
      const ty = 0.2 - matchIn * 2.95;
      const tz = 1.6 - matchIn * 3.1;
      pushMesh(GEO.torusBig, [tx, ty + Math.sin(t * 1.3) * 0.18, tz], [0.6 + t * 0.95, 0.5 + t * 1.25, 0.2], (1.28 - matchIn * 0.42 + punch * 0.18), PAL.blue, 0.9);
      const enter = easeOutBack((t - 0.25) / 0.75, 1.5);
      pushMesh(GEO.cube, [-1.3, -2.55 + Math.sin(t * 1.4) * 0.2, -1.2], [0.5 + t * 1.0, 0.5 + t * 1.3, 0.3], (0.68 + punch * 0.15) * enter, PAL.green, 0.92);
      pushSphere([-6.05, 2.75 - punch * 0.35 + Math.cos(t * 1.5) * 0.18, -0.8], (0.48 + punch * 0.14) * enter, PAL.yellow, 0.94);
      pushDottedArc(
        (u) => [3.8 + u * 2.4, 2.85 - easeOutBounce(u) * 0.8, -1.5 + u * 0.8],
        15, 0.048, [92, 134, 210], 0.36 * clamp01((t - 0.3) / 0.6)
      );
      pushSphere([6.15, 2.7 - punch * 0.35 + Math.sin(t * 1.6) * 0.2, -0.7], (0.48 + punch * 0.15) * enter, PAL.sky, 0.92);
    } else if (preset === 'together') {
      // ★ 나이트 클레이 피날레: 어두운 스튜디오 조명 아래 3D 돌리 줌 + 공전하는 3D 점토 별자리
      const enter = easeOutBack(t / 0.95, 1.4);
      pushMesh(GEO.torusBig, [-5.45, -2.1 + Math.sin(t * 0.9) * 0.24, -2.2], [0.85 + t * 0.55, 0.4 + t * 0.82, 0.25], 0.95 * enter, PAL.nightBlue, 0.92);
      pushMesh(GEO.torusBig, [5.55, -2.25 + Math.cos(t * 0.85) * 0.24, -2.6], [0.5 + t * 0.65, -0.4 - t * 0.78, 0.35], 0.88 * enter, PAL.nightGold, 0.88);
      pushMesh(GEO.cube, [-5.65, 2.15 + Math.cos(t * 1.1) * 0.22, -1.4], [0.45 + t * 0.85, 0.6 + t * 1.1, 0.2], 0.76 * enter, PAL.green, 0.92);
      pushMesh(GEO.octa, [5.65, 2.2 + Math.sin(t * 1.2) * 0.22, -1.2], [0.3 + t * 0.9, 0.5 + t * 1.4, 0.2], 0.78 * enter, PAL.red, 0.92);
      // 후경 3D 성좌 점토 구체들 (돌리 줌 시 시차가 크게 벌어짐)
      pushSphere([-3.3, -2.75 + Math.sin(t * 1.1) * 0.18, -3.4], 0.44 * enter, PAL.nightGold, 0.84);
      pushSphere([3.4, -2.65 + Math.cos(t * 1.0) * 0.18, -3.6], 0.4 * enter, PAL.sky, 0.82);
      pushSphere([0.0, -3.05 + Math.sin(t * 0.95) * 0.15, -4.2], 0.34 * enter, PAL.red, 0.74);
      pushDottedArc(
        (u) => [-5.6 + u * 11.2, -2.65 + Math.sin(u * Math.PI) * 0.65, -3.6 + Math.cos(u * Math.PI * 2) * 0.8],
        28, 0.042, [132, 182, 255], 0.32 * clamp01(t / 0.8)
      );
    }

    // Z 깊이 정렬 (원경 → 근경)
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
        // 부드러운 투영 그림자
        ctx.beginPath();
        ctx.arc(it.x + it.r * 0.16, it.y + it.r * 0.22, it.r * 0.96, 0, Math.PI * 2);
        ctx.fillStyle = night ? 'rgba(0,0,0,0.34)' : 'rgba(25,35,52,0.13)';
        ctx.fill();
        // 볼류메트릭 무광 점토 그라데이션
        const g = ctx.createRadialGradient(
          it.x - it.r * 0.34,
          it.y - it.r * 0.36,
          it.r * 0.07,
          it.x,
          it.y,
          it.r
        );
        g.addColorStop(0, shadeRgb(it.rgb, 1.2, 0.18, 0.5, night));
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

  global.Clay3D = { render };
})(typeof window !== 'undefined' ? window : globalThis);
