// 박주임 클레이 카드뉴스 렌더링 엔진 (1080x1350 4:5 · 1080x1080 1:1 · 오프라인 고화질 PNG 내보내기)
// 의존: window.ParkJuim3D (선택 · 있으면 3D 캐릭터/아이콘/오브젝트를 카드 위에 직접 합성)
(function (global) {
  'use strict';

  const LAYOUTS = {
    cover:     { label: '01 표지 (Cover)',       desc: '시선을 끄는 대형 타이틀 · 틸트 강조 슬랩 · 3D 오브젝트' },
    empathy:   { label: '02 공감·질문 (Empathy)', desc: '독자의 고민 3가지를 점토 말풍선 카드로 정리' },
    kpi:       { label: '03 핵심 수치 (KPI)',     desc: '초대형 성과 숫자 + 보조 지표 2칸 요약' },
    steps:     { label: '04 3단계 안내 (Steps)',  desc: '01 → 02 → 03 순서대로 읽히는 프로세스 카드' },
    compare:   { label: '05 전후 비교 (Compare)', desc: '기존 방식 vs 바뀐 모습 2단 점토 비교' },
    checklist: { label: '06 체크리스트 (Check)',  desc: '대상·준비물·혜택을 체크박스 4줄로 한눈에' },
    info:      { label: '07 일정·안내 (Info)',    desc: '일시·장소·대상·문의 2×2 안내 그리드' },
    outro:     { label: '08 마무리·CTA (Outro)',  desc: '밤 모드 대비 엔딩 · 문의처·저장·공유 유도' },
  };

  const DEFAULT_DECK = [
    {
      layout: 'cover',
      kicker: '원주종합사회복지관 · 지역조직화',
      title: '우리 동네 변화는',
      highlight: '이웃의 연결에서',
      body: '기관 안에서 기다리지 않고 먼저 골목으로 찾아가는 주민 모임 이야기',
      obj: 'orbit',
      color: 'blue',
      items: ['옆으로 넘겨보세요 →'],
      footer: '원주종합사회복지관 · @wonju_welfare',
    },
    {
      layout: 'empathy',
      kicker: '02 · 동네의 고민',
      title: '이런 생각, 한 번쯤\n해보셨나요?',
      highlight: '혼자서는 막막한 우리 동네 이야기',
      body: '주민들이 일상에서 가장 먼저 꺼내 놓은 세 가지 목소리입니다.',
      obj: 'icon-chat',
      color: 'blue',
      items: [
        '앞집 이웃 | 저녁 골목길이 어두워 조금 불안해요',
        '학부모 주민 | 아이들이 안전하게 놀 공간이 필요해요',
        '통장님 | 혼자 계신 어르신 안부를 나누고 싶어요',
      ],
      footer: '원주종합사회복지관 · 지역조직화',
    },
    {
      layout: 'kpi',
      kicker: '03 · 함께 만든 변화',
      title: '6개월 만에 이렇게\n달라졌습니다',
      highlight: '128+',
      body: '골목에서 먼저 만나 연결된 이웃 수 (명)',
      obj: 'star',
      color: 'yellow',
      items: [
        '12곳 | 찾아간 마을 골목',
        '92% | 주민 계획 실천 달성률',
      ],
      footer: '2026 상반기 지역조직화 활동 기준',
    },
    {
      layout: 'steps',
      kicker: '04 · 참여 방법',
      title: '딱 3단계면\n주민 모임 시작!',
      highlight: '어렵지 않아요',
      body: '복지관 사회복지사가 처음부터 끝까지 곁에서 함께 돕습니다.',
      obj: 'stack',
      color: 'blue',
      items: [
        '01 현장 경청 | 동네에서 바꾸고 싶은 작은 의제 나누기',
        '02 이웃 모임 | 관심사가 같은 주민 3~5명 함께 모이기',
        '03 작은 실천 | 날짜와 역할을 정해 첫 활동 시작하기',
      ],
      footer: '원주종합사회복지관 · 지역조직화',
    },
    {
      layout: 'compare',
      kicker: '05 · 전후 비교',
      title: '기다리던 복지에서\n함께 만드는 마을로',
      highlight: 'BEFORE → AFTER',
      body: '주민이 직접 기획하고 실행할 때 변화가 오래 남습니다.',
      obj: 'orbit',
      color: 'blue',
      items: [
        '기존 방식 | 기관 중심 프로그램 · 일회성 행사 위주 · 참여자 수동적 역할',
        '바뀐 모습 | 주민 주도 의제 발굴 · 동네 가게·기관 연결 · 매달 이어지는 실천',
      ],
      footer: '원주종합사회복지관 · 지역조직화',
    },
    {
      layout: 'checklist',
      kicker: '06 · 이런 분을 찾습니다',
      title: '우리 골목 모임,\n누구나 함께해요',
      highlight: '100% 무료 · 상시 모집',
      body: '거창한 계획이 없어도 동네를 아끼는 마음이면 충분합니다.',
      obj: 'icon-chat',
      color: 'blue',
      items: [
        '우리 동네에 필요한 작은 변화를 이야기하고 싶은 주민',
        '이웃과 반갑게 인사하고 안부를 나누고 싶은 분',
        '동네 가게·공간을 이웃과 나누고 싶은 소상공인',
        '아이 돌봄·환경·안전 등 관심 주제로 모이고 싶은 분',
      ],
      footer: '원주종합사회복지관 · 주민모임 지원',
    },
    {
      layout: 'info',
      kicker: '07 · 모집 및 안내',
      title: '주민모임 참여\n일정 한눈에 보기',
      highlight: '지금 바로 신청하세요',
      body: '전화·방문·카카오채널 중 편한 방법으로 가볍게 문의해 주세요.',
      obj: 'icon-calendar',
      color: 'red',
      items: [
        '모집 기간 | 매월 상시 접수 (연중 운영)',
        '활동 장소 | 원주종합사회복지관 & 우리 동네 골목',
        '지원 내용 | 모임 공간·활동비·네트워크 연계',
        '문의 전화 | 지역조직팀 033-000-0000',
      ],
      footer: '원주종합사회복지관 · 지역조직팀',
    },
    {
      layout: 'outro',
      kicker: '08 · 함께해요',
      title: '이웃이 이웃을 돕는\n따뜻한 원주 마을',
      highlight: '저장하고 이웃에게 공유해 주세요!',
      body: '작은 관심 하나가 우리 골목의 큰 변화를 만듭니다.',
      obj: 'heart',
      color: 'red',
      items: ['문의 · 원주종합사회복지관 지역조직팀', '♥ 좋아요 · 저장 · 이웃 공유'],
      footer: '원주종합사회복지관 · Clay Kit Card News',
    },
  ];

  // 테마 토큰
  function getTheme(isNight) {
    if (isNight) {
      return {
        night: true,
        bg: '#1B1F27',
        card: '#262B36',
        strong: '#2E3544',
        sub: '#1F242E',
        blue: '#4A90F8',
        blueSoft: '#243754',
        blueText: '#84B6FF',
        green: '#2CC27E',
        greenSoft: '#1E3A2F',
        greenText: '#5EE8A8',
        yellow: '#F5B82E',
        yellowSoft: '#413720',
        yellowText: '#FFD470',
        red: '#E85D68',
        ink: '#F2F4F8',
        sec: '#B4BDCB',
        muted: '#7C8594',
        shadow: 'rgba(4, 7, 14, 0.48)',
        light: 'rgba(255, 224, 185, 0.14)',
        shade: 'rgba(6, 9, 14, 0.56)',
        dot: 'rgba(242, 244, 248, 0.065)',
      };
    }
    return {
      night: false,
      bg: '#ECEEF2',
      card: '#F8F9FB',
      strong: '#FFFFFF',
      sub: '#E5E8EE',
      blue: '#3B86F7',
      blueSoft: '#DCE9FE',
      blueText: '#2266CC',
      green: '#22B573',
      greenSoft: '#D7F5E7',
      greenText: '#168A55',
      yellow: '#F5B82E',
      yellowSoft: '#FEF1D1',
      yellowText: '#9A6500',
      red: '#EE5864',
      ink: '#191F28',
      sec: '#4E5968',
      muted: '#8B95A1',
      shadow: 'rgba(25, 35, 52, 0.14)',
      light: 'rgba(255, 255, 255, 0.88)',
      shade: 'rgba(140, 152, 172, 0.28)',
      dot: 'rgba(25, 35, 52, 0.065)',
    };
  }

  function rrect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawClayBox(ctx, x, y, w, h, r, fill, T, opts) {
    const o = opts || {};
    ctx.save();
    ctx.shadowColor = o.shadowColor || T.shadow;
    ctx.shadowBlur = o.blur != null ? o.blur : 32;
    ctx.shadowOffsetX = o.ox != null ? o.ox : 10;
    ctx.shadowOffsetY = o.oy != null ? o.oy : 16;
    rrect(ctx, x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();

    // 상단 좌측 내부 하이라이트 림
    ctx.save();
    rrect(ctx, x + 2, y + 2, w - 4, h - 4, Math.max(4, r - 2));
    ctx.strokeStyle = o.rimColor || T.light;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  function drawSunkenBox(ctx, x, y, w, h, r, T) {
    ctx.save();
    rrect(ctx, x, y, w, h, r);
    ctx.fillStyle = T.sub;
    ctx.fill();
    ctx.strokeStyle = T.shade;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }

  function wrapLines(ctx, text, maxW, maxLines) {
    const rawParas = String(text || '').split('\n');
    const lines = [];
    for (const para of rawParas) {
      const words = para.split(' ');
      let cur = '';
      for (const w of words) {
        const test = cur ? cur + ' ' + w : w;
        if (ctx.measureText(test).width <= maxW) {
          cur = test;
        } else {
          if (cur) lines.push(cur);
          cur = w;
        }
      }
      if (cur) lines.push(cur);
    }
    return maxLines ? lines.slice(0, maxLines) : lines;
  }

  function drawTextLines(ctx, lines, x, y, lineH, align) {
    ctx.textAlign = align || 'left';
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], x, y + i * lineH);
    }
    return y + lines.length * lineH;
  }

  function draw3dProp(ctx, objId, color, themeName, cx, cy, size) {
    if (!global.ParkJuim3D || !objId || objId === 'none') return;
    const off = document.createElement('canvas');
    off.width = Math.round(size);
    off.height = Math.round(size);
    global.ParkJuim3D.renderFrame(off, {
      type: objId,
      color: color || 'blue',
      motion: 'still',
      theme: themeName,
      time: 0.72,
      yaw: 0,
      pitch: 0,
    });
    ctx.drawImage(off, cx - size / 2, cy - size / 2, size, size);
  }

  function parsePair(line, fallbackTag) {
    const parts = String(line || '').split('|');
    if (parts.length >= 2) return [parts[0].trim(), parts.slice(1).join('|').trim()];
    return [fallbackTag || '', String(line || '').trim()];
  }

  function renderSlide(canvas, slide, opts) {
    if (!canvas || !slide) return;
    const ratio = (opts && opts.ratio) || '4:5';
    const W = 1080;
    const H = ratio === '1:1' ? 1080 : 1350;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const index = (opts && opts.index) || 0;
    const total = (opts && opts.total) || 8;
    const forceNight = slide.layout === 'outro' ? true : (opts && opts.theme === 'night');
    const T = getTheme(forceNight);
    const themeName = T.night ? 'night' : 'day';
    const fontFam = '"Pretendard Variable", "Pretendard", -apple-system, BlinkMacSystemFont, sans-serif';
    const isSq = ratio === '1:1';

    // 1. 바탕 + 방향성 스튜디오 광원 + 도트 그리드
    ctx.fillStyle = T.bg;
    ctx.fillRect(0, 0, W, H);

    const g1 = ctx.createRadialGradient(W * 0.14, H * 0.1, 20, W * 0.14, H * 0.1, W * 0.65);
    g1.addColorStop(0, T.night ? 'rgba(255,184,108,0.16)' : 'rgba(255,244,224,0.88)');
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    const g2 = ctx.createRadialGradient(W * 0.88, H * 0.9, 20, W * 0.88, H * 0.9, W * 0.65);
    g2.addColorStop(0, T.night ? 'rgba(74,144,248,0.24)' : 'rgba(59,134,247,0.15)');
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = T.dot;
    for (let gx = 36; gx < W; gx += 40) {
      for (let gy = 36; gy < H; gy += 40) {
        ctx.beginPath();
        ctx.arc(gx, gy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. 상단 챕터 알약 & 페이지 번호
    const padX = 72;
    const topY = isSq ? 52 : 66;
    ctx.textBaseline = 'middle';

    // 키커 알약
    ctx.font = '800 24px ' + fontFam;
    const kickerText = slide.kicker || '박주임 디자인';
    const kW = Math.min(640, ctx.measureText(kickerText).width + 58);
    drawClayBox(ctx, padX, topY, kW, 56, 28, T.strong, T, { blur: 18, ox: 5, oy: 8 });
    ctx.fillStyle = T.blue;
    ctx.beginPath();
    ctx.arc(padX + 28, topY + 28, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = T.ink;
    ctx.textAlign = 'left';
    ctx.fillText(kickerText, padX + 46, topY + 29);

    // 페이지 배지 (01 / 08)
    const numLabel = String(index + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
    drawClayBox(ctx, W - padX - 134, topY, 134, 56, 28, T.blueSoft, T, { blur: 14, ox: 4, oy: 6 });
    ctx.fillStyle = T.blueText;
    ctx.font = '900 24px ' + fontFam;
    ctx.textAlign = 'center';
    ctx.fillText(numLabel, W - padX - 67, topY + 29);

    // 3. 레이아웃별 본문 콘텐츠
    const contentTop = topY + (isSq ? 92 : 114);
    const contentW = W - padX * 2;
    const items = Array.isArray(slide.items) ? slide.items : [];
    ctx.textBaseline = 'alphabetic';

    if (slide.layout === 'cover') {
      // 표지: 대형 2줄 제목 + 노란 하이라이트 슬랩 + 부제 + 대형 3D 무대
      ctx.fillStyle = T.ink;
      ctx.font = '900 ' + (isSq ? 74 : 84) + 'px ' + fontFam;
      const tLines = wrapLines(ctx, slide.title, contentW, 2);
      const afterTitleY = drawTextLines(ctx, tLines, padX, contentTop + (isSq ? 66 : 78), isSq ? 90 : 102, 'left');

      // 틸트 노란 하이라이트 슬랩
      if (slide.highlight) {
        ctx.save();
        ctx.font = '900 ' + (isSq ? 64 : 74) + 'px ' + fontFam;
        const hw = Math.min(contentW, ctx.measureText(slide.highlight).width + 68);
        const hh = isSq ? 98 : 112;
        const hy = afterTitleY + 6;
        ctx.translate(padX + hw / 2, hy + hh / 2);
        ctx.rotate(-0.025);
        drawClayBox(ctx, -hw / 2, -hh / 2, hw, hh, 30, '#F5B82E', T, { blur: 28, ox: 10, oy: 16, rimColor: 'rgba(255,255,255,0.62)' });
        ctx.fillStyle = '#141A26';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(slide.highlight, 0, 3);
        ctx.restore();
      }

      // 부제
      const bodyY = afterTitleY + (isSq ? 148 : 172);
      ctx.fillStyle = T.sec;
      ctx.font = '700 ' + (isSq ? 30 : 34) + 'px ' + fontFam;
      const bLines = wrapLines(ctx, slide.body, contentW, 2);
      drawTextLines(ctx, bLines, padX, bodyY, isSq ? 44 : 50, 'left');

      // 하단 대형 클레이 3D 스테이지
      const stageY = isSq ? 556 : 695;
      const stageH = isSq ? 390 : 505;
      drawClayBox(ctx, padX, stageY, contentW, stageH, 38, T.card, T);
      drawSunkenBox(ctx, padX + 28, stageY + 28, contentW - 56, stageH - 56, 28, T);
      draw3dProp(ctx, 'torus', 'sky', themeName, padX + 165, stageY + 135, 165);
      draw3dProp(ctx, 'cube', 'yellow', themeName, W - padX - 155, stageY + stageH - 130, 155);
      draw3dProp(ctx, slide.obj || 'orbit', slide.color || 'blue', themeName, W / 2, stageY + stageH / 2 - 12, isSq ? 320 : 410);

      // 스와이프 알약
      const ctaTxt = items[0] || '옆으로 넘겨보세요 →';
      ctx.font = '800 26px ' + fontFam;
      const cw = ctx.measureText(ctaTxt).width + 64;
      drawClayBox(ctx, W - padX - cw - 36, stageY + stageH - 92, cw, 64, 32, T.blue, T, { blur: 20, ox: 6, oy: 10, rimColor: 'rgba(255,255,255,0.4)' });
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ctaTxt, W - padX - cw / 2 - 36, stageY + stageH - 59);

    } else if (slide.layout === 'empathy') {
      ctx.fillStyle = T.ink;
      ctx.font = '900 ' + (isSq ? 60 : 68) + 'px ' + fontFam;
      const tLines = wrapLines(ctx, slide.title, contentW - 210, 2);
      const afterY = drawTextLines(ctx, tLines, padX, contentTop + 62, isSq ? 76 : 86, 'left');
      ctx.fillStyle = T.sec;
      ctx.font = '700 28px ' + fontFam;
      drawTextLines(ctx, wrapLines(ctx, slide.body, contentW - 220, 2), padX, afterY + 14, 40, 'left');

      draw3dProp(ctx, slide.obj || 'icon-chat', slide.color || 'blue', themeName, W - padX - 108, contentTop + 112, 225);

      const listY = contentTop + (isSq ? 245 : 310);
      const cardH = isSq ? 156 : 196;
      const gap = isSq ? 24 : 30;
      const tagCols = [
        [T.yellowSoft, T.yellowText],
        [T.blueSoft, T.blueText],
        [T.greenSoft, T.greenText],
      ];
      for (let i = 0; i < Math.min(3, items.length); i++) {
        const cy = listY + i * (cardH + gap);
        const [who, quote] = parsePair(items[i], '이웃 ' + (i + 1));
        drawClayBox(ctx, padX, cy, contentW, cardH, 30, T.strong, T);
        // 발화자 배지
        ctx.font = '800 22px ' + fontFam;
        const bw = ctx.measureText(who).width + 38;
        rrect(ctx, padX + 34, cy + 28, bw, 42, 21);
        ctx.fillStyle = tagCols[i % 3][0];
        ctx.fill();
        ctx.fillStyle = tagCols[i % 3][1];
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(who, padX + 53, cy + 50);

        ctx.fillStyle = T.ink;
        ctx.font = '800 ' + (isSq ? 30 : 34) + 'px ' + fontFam;
        ctx.textBaseline = 'alphabetic';
        drawTextLines(ctx, wrapLines(ctx, '“' + quote + '”', contentW - 72, 2), padX + 34, cy + (isSq ? 114 : 132), 44, 'left');
      }

    } else if (slide.layout === 'kpi') {
      ctx.fillStyle = T.ink;
      ctx.font = '900 ' + (isSq ? 60 : 68) + 'px ' + fontFam;
      const tLines = wrapLines(ctx, slide.title, contentW, 2);
      const afterY = drawTextLines(ctx, tLines, padX, contentTop + 62, isSq ? 76 : 86, 'left');

      // 메인 KPI 블루 클레이 카드
      const heroY = afterY + (isSq ? 26 : 44);
      const heroH = isSq ? 310 : 410;
      drawClayBox(ctx, padX, heroY, contentW, heroH, 38, T.blue, T, { blur: 36, ox: 12, oy: 18, rimColor: 'rgba(255,255,255,0.42)' });
      draw3dProp(ctx, slide.obj || 'star', slide.color || 'yellow', 'night', W - padX - 175, heroY + heroH / 2, isSq ? 260 : 320);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 ' + (isSq ? 132 : 164) + 'px ' + fontFam;
      ctx.textAlign = 'left';
      ctx.fillText(slide.highlight || '128+', padX + 48, heroY + (isSq ? 174 : 226));

      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = '800 ' + (isSq ? 30 : 34) + 'px ' + fontFam;
      drawTextLines(ctx, wrapLines(ctx, slide.body, contentW - 340, 2), padX + 52, heroY + (isSq ? 236 : 302), 44, 'left');

      // 보조 KPI 2칸
      const subY = heroY + heroH + (isSq ? 28 : 38);
      const subH = isSq ? 210 : 285;
      const colW = (contentW - 28) / 2;
      for (let i = 0; i < 2; i++) {
        const cx = padX + i * (colW + 28);
        const [val, lbl] = parsePair(items[i] || '0 | 지표', '지표');
        drawClayBox(ctx, cx, subY, colW, subH, 32, T.strong, T);
        ctx.fillStyle = i === 0 ? T.blueText : T.greenText;
        ctx.font = '900 ' + (isSq ? 66 : 82) + 'px ' + fontFam;
        ctx.fillText(val, cx + 38, subY + (isSq ? 108 : 138));
        ctx.fillStyle = T.sec;
        ctx.font = '700 ' + (isSq ? 26 : 30) + 'px ' + fontFam;
        drawTextLines(ctx, wrapLines(ctx, lbl, colW - 72, 2), cx + 38, subY + (isSq ? 158 : 204), 38, 'left');
      }

    } else if (slide.layout === 'steps') {
      ctx.fillStyle = T.ink;
      ctx.font = '900 ' + (isSq ? 58 : 66) + 'px ' + fontFam;
      const afterY = drawTextLines(ctx, wrapLines(ctx, slide.title, contentW - 220, 2), padX, contentTop + 60, isSq ? 74 : 84, 'left');
      ctx.fillStyle = T.sec;
      ctx.font = '700 28px ' + fontFam;
      drawTextLines(ctx, wrapLines(ctx, slide.body, contentW - 220, 2), padX, afterY + 12, 40, 'left');
      draw3dProp(ctx, slide.obj || 'stack', slide.color || 'blue', themeName, W - padX - 110, contentTop + 108, 228);

      const listY = contentTop + (isSq ? 248 : 316);
      const cardH = isSq ? 156 : 196;
      const gap = isSq ? 22 : 28;
      const stepCols = [T.blue, T.green, T.yellow];
      for (let i = 0; i < Math.min(3, items.length); i++) {
        const cy = listY + i * (cardH + gap);
        const [stepTitle, stepDesc] = parsePair(items[i], '0' + (i + 1) + ' 단계');
        drawClayBox(ctx, padX, cy, contentW, cardH, 30, T.strong, T);
        // 번호 원형 배지
        drawClayBox(ctx, padX + 32, cy + (cardH - 86) / 2, 86, 86, 26, stepCols[i % 3], T, { blur: 16, ox: 4, oy: 8, rimColor: 'rgba(255,255,255,0.4)' });
        ctx.fillStyle = i === 2 ? '#141A26' : '#FFFFFF';
        ctx.font = '900 32px ' + fontFam;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('0' + (i + 1), padX + 75, cy + cardH / 2 + 2);

        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = T.ink;
        ctx.font = '900 ' + (isSq ? 30 : 34) + 'px ' + fontFam;
        ctx.fillText(stepTitle.replace(/^0\d\s*/, ''), padX + 146, cy + (isSq ? 72 : 86));
        ctx.fillStyle = T.sec;
        ctx.font = '700 ' + (isSq ? 24 : 28) + 'px ' + fontFam;
        drawTextLines(ctx, wrapLines(ctx, stepDesc, contentW - 180, 2), padX + 146, cy + (isSq ? 114 : 134), 38, 'left');
      }

    } else if (slide.layout === 'compare') {
      ctx.fillStyle = T.ink;
      ctx.font = '900 ' + (isSq ? 58 : 66) + 'px ' + fontFam;
      const afterY = drawTextLines(ctx, wrapLines(ctx, slide.title, contentW - 210, 2), padX, contentTop + 60, isSq ? 74 : 84, 'left');
      ctx.fillStyle = T.sec;
      ctx.font = '700 28px ' + fontFam;
      drawTextLines(ctx, wrapLines(ctx, slide.body, contentW - 210, 2), padX, afterY + 12, 40, 'left');
      draw3dProp(ctx, slide.obj || 'orbit', slide.color || 'blue', themeName, W - padX - 108, contentTop + 108, 224);

      const boxY = contentTop + (isSq ? 250 : 326);
      const boxH = isSq ? 520 : 640;
      const colW = (contentW - 28) / 2;

      const [bTitle, bBody] = parsePair(items[0] || 'BEFORE | 기존 방식', 'BEFORE');
      const [aTitle, aBody] = parsePair(items[1] || 'AFTER | 바뀐 모습', 'AFTER');

      // BEFORE (음각)
      drawSunkenBox(ctx, padX, boxY, colW, boxH, 34, T);
      rrect(ctx, padX + 34, boxY + 34, 150, 46, 23);
      ctx.fillStyle = T.card;
      ctx.fill();
      ctx.fillStyle = T.muted;
      ctx.font = '900 22px ' + fontFam;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('BEFORE', padX + 109, boxY + 58);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = T.sec;
      ctx.font = '900 34px ' + fontFam;
      ctx.fillText(bTitle, padX + 34, boxY + 138);
      const bBullets = bBody.split('·').map((s) => s.trim()).filter(Boolean);
      ctx.font = '700 26px ' + fontFam;
      bBullets.forEach((line, idx) => {
        drawTextLines(ctx, wrapLines(ctx, '• ' + line, colW - 68, 2), padX + 34, boxY + 206 + idx * (isSq ? 96 : 118), 38, 'left');
      });

      // AFTER (양각 블루 강조)
      const ax = padX + colW + 28;
      drawClayBox(ctx, ax, boxY, colW, boxH, 34, T.strong, T);
      rrect(ctx, ax + 34, boxY + 34, 150, 46, 23);
      ctx.fillStyle = T.blue;
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 22px ' + fontFam;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('AFTER', ax + 109, boxY + 58);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = T.blueText;
      ctx.font = '900 34px ' + fontFam;
      ctx.fillText(aTitle, ax + 34, boxY + 138);
      const aBullets = aBody.split('·').map((s) => s.trim()).filter(Boolean);
      ctx.fillStyle = T.ink;
      ctx.font = '800 26px ' + fontFam;
      aBullets.forEach((line, idx) => {
        drawTextLines(ctx, wrapLines(ctx, '✓ ' + line, colW - 68, 2), ax + 34, boxY + 206 + idx * (isSq ? 96 : 118), 38, 'left');
      });

    } else if (slide.layout === 'checklist') {
      ctx.fillStyle = T.ink;
      ctx.font = '900 ' + (isSq ? 58 : 66) + 'px ' + fontFam;
      const afterY = drawTextLines(ctx, wrapLines(ctx, slide.title, contentW - 200, 2), padX, contentTop + 60, isSq ? 74 : 84, 'left');
      ctx.fillStyle = T.sec;
      ctx.font = '700 28px ' + fontFam;
      drawTextLines(ctx, wrapLines(ctx, slide.body, contentW - 200, 2), padX, afterY + 12, 40, 'left');
      draw3dProp(ctx, slide.obj || 'icon-chat', slide.color || 'blue', themeName, W - padX - 102, contentTop + 102, 210);

      const boardY = contentTop + (isSq ? 240 : 302);
      const boardH = isSq ? 540 : 684;
      drawClayBox(ctx, padX, boardY, contentW, boardH, 36, T.card, T);
      // 진행 바
      drawSunkenBox(ctx, padX + 34, boardY + 34, contentW - 68, 20, 10, T);
      rrect(ctx, padX + 38, boardY + 38, (contentW - 76) * 0.88, 12, 6);
      ctx.fillStyle = T.green;
      ctx.fill();

      const rowH = isSq ? 102 : 130;
      const gap = isSq ? 16 : 20;
      for (let i = 0; i < Math.min(4, items.length); i++) {
        const ry = boardY + 80 + i * (rowH + gap);
        drawClayBox(ctx, padX + 34, ry, contentW - 68, rowH, 22, T.strong, T, { blur: 16, ox: 4, oy: 7 });
        drawClayBox(ctx, padX + 58, ry + (rowH - 52) / 2, 52, 52, 16, T.green, T, { blur: 10, ox: 2, oy: 4, rimColor: 'rgba(255,255,255,0.4)' });
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 28px ' + fontFam;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✓', padX + 84, ry + rowH / 2 + 1);

        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = T.ink;
        ctx.font = '800 ' + (isSq ? 25 : 29) + 'px ' + fontFam;
        const rLines = wrapLines(ctx, items[i], contentW - 210, 2);
        const startY = ry + rowH / 2 - ((rLines.length - 1) * 34) / 2;
        drawTextLines(ctx, rLines, padX + 132, startY, 34, 'left');
      }

    } else if (slide.layout === 'info') {
      ctx.fillStyle = T.ink;
      ctx.font = '900 ' + (isSq ? 58 : 66) + 'px ' + fontFam;
      const afterY = drawTextLines(ctx, wrapLines(ctx, slide.title, contentW - 210, 2), padX, contentTop + 60, isSq ? 74 : 84, 'left');
      ctx.fillStyle = T.sec;
      ctx.font = '700 28px ' + fontFam;
      drawTextLines(ctx, wrapLines(ctx, slide.body, contentW - 210, 2), padX, afterY + 12, 40, 'left');
      draw3dProp(ctx, slide.obj || 'icon-calendar', slide.color || 'red', themeName, W - padX - 104, contentTop + 104, 218);

      const gridY = contentTop + (isSq ? 250 : 326);
      const cellW = (contentW - 26) / 2;
      const cellH = isSq ? 236 : 298;
      const badgeColors = [
        [T.blueSoft, T.blueText],
        [T.greenSoft, T.greenText],
        [T.yellowSoft, T.yellowText],
        [T.blueSoft, T.blueText],
      ];
      for (let i = 0; i < Math.min(4, items.length); i++) {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const cx = padX + col * (cellW + 26);
        const cy = gridY + row * (cellH + 26);
        const [lbl, val] = parsePair(items[i], '안내 ' + (i + 1));
        drawClayBox(ctx, cx, cy, cellW, cellH, 30, T.strong, T);
        ctx.font = '800 22px ' + fontFam;
        const bw = ctx.measureText(lbl).width + 38;
        rrect(ctx, cx + 30, cy + 30, bw, 44, 22);
        ctx.fillStyle = badgeColors[i][0];
        ctx.fill();
        ctx.fillStyle = badgeColors[i][1];
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(lbl, cx + 49, cy + 53);

        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = T.ink;
        ctx.font = '800 ' + (isSq ? 28 : 32) + 'px ' + fontFam;
        drawTextLines(ctx, wrapLines(ctx, val, cellW - 60, 3), cx + 30, cy + (isSq ? 128 : 148), 44, 'left');
      }

    } else if (slide.layout === 'outro') {
      // 밤 모드 피날레 카드
      ctx.fillStyle = T.ink;
      ctx.font = '900 ' + (isSq ? 66 : 76) + 'px ' + fontFam;
      const tLines = wrapLines(ctx, slide.title, contentW, 2);
      const afterY = drawTextLines(ctx, tLines, W / 2, contentTop + 76, isSq ? 84 : 96, 'center');

      ctx.fillStyle = T.sec;
      ctx.font = '700 30px ' + fontFam;
      drawTextLines(ctx, wrapLines(ctx, slide.body, contentW - 80, 2), W / 2, afterY + 16, 44, 'center');

      const stageY = afterY + (isSq ? 96 : 132);
      const stageH = isSq ? 420 : 540;
      drawClayBox(ctx, padX, stageY, contentW, stageH, 40, T.card, T);
      draw3dProp(ctx, 'constellation', 'blue', 'night', padX + 185, stageY + 150, 210);
      draw3dProp(ctx, 'ring-duo', 'blue', 'night', W - padX - 175, stageY + stageH - 155, 195);
      draw3dProp(ctx, slide.obj || 'heart', slide.color || 'red', 'night', W / 2, stageY + stageH / 2 - 26, isSq ? 300 : 370);

      // 하단 CTA 알약
      const ctaMain = slide.highlight || '저장하고 공유해 주세요!';
      ctx.font = '900 30px ' + fontFam;
      const cw = Math.min(contentW - 60, ctx.measureText(ctaMain).width + 80);
      drawClayBox(ctx, (W - cw) / 2, stageY + stageH - 96, cw, 72, 36, T.blue, T, { blur: 24, ox: 6, oy: 12, rimColor: 'rgba(255,255,255,0.4)' });
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ctaMain, W / 2, stageY + stageH - 59);
    }

    // 4. 하단 푸터 & 인디케이터 점
    const footY = H - 52;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = T.muted;
    ctx.font = '700 22px ' + fontFam;
    ctx.fillText(slide.footer || '박주임 디자인 · Clay Kit', padX, footY);

    const dotGap = 18;
    const dotsW = (total - 1) * dotGap;
    const startX = W - padX - dotsW;
    for (let i = 0; i < total; i++) {
      ctx.beginPath();
      ctx.arc(startX + i * dotGap, footY, i === index ? 6.5 : 4.2, 0, Math.PI * 2);
      ctx.fillStyle = i === index ? T.blue : T.muted;
      ctx.globalAlpha = i === index ? 1 : 0.45;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function downloadSlidePng(slide, opts, filename) {
    const off = document.createElement('canvas');
    renderSlide(off, slide, opts);
    const a = document.createElement('a');
    a.href = off.toDataURL('image/png');
    const idx = String(((opts && opts.index) || 0) + 1).padStart(2, '0');
    const ratioTag = (opts && opts.ratio) === '1:1' ? '1x1' : '4x5';
    const themeTag = (opts && opts.theme) === 'night' ? 'dark' : 'light';
    a.download = filename || `parkjuim-cardnews-${idx}-${slide.layout}-${ratioTag}-${themeTag}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function downloadAllPngs(slides, opts) {
    for (let i = 0; i < slides.length; i++) {
      downloadSlidePng(slides[i], Object.assign({}, opts, { index: i, total: slides.length }));
      await new Promise((r) => setTimeout(r, 220));
    }
  }

  global.ParkJuimCardNews = {
    LAYOUTS,
    DEFAULT_DECK,
    renderSlide,
    downloadSlidePng,
    downloadAllPngs,
  };
})(typeof window !== 'undefined' ? window : globalThis);
