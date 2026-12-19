// 박주임 클레이 홍보포스터 렌더링 엔진 (A4/A3 인쇄 1240×1754 · SNS 3:4 1080×1440 · 캐릭터 제외)
// 의존: window.ParkJuim3D (3D 아이콘·기하 도형만 합성, 캐릭터 제외)
(function (global) {
  'use strict';

  const TEMPLATES = {
    event:       { label: '01 행사 · 축제 홍보',   desc: '대형 타이틀 · 노란 강조 슬랩 · 3D 오브제 · 2×2 일시·장소 보드' },
    recruit:     { label: '02 참여자 · 봉사자 모집', desc: '모집 배지 · 3줄 체크리스트 · 일정·장소·신청 3칸 요약' },
    lecture:     { label: '03 특강 · 교육 안내',   desc: '강좌 제목 · 3회차 커리큘럼 타임라인 · 2×2 운영 정보' },
    campaign:    { label: '04 캠페인 · 나눔 후원', desc: '슬로건 · 대형 목표 지표 카드 · 3단계 참여 안내' },
    notice:      { label: '05 공지 · 운영 안내',   desc: '정보 중심 공지 · 3행 안내 표 · 유의사항·문의처' },
    'dark-hero': { label: '06 특별 행사 (밤 모드)', desc: '다크 클레이 스튜디오 · 골드 강조 슬랩 · 3D 성좌 연출' },
  };

  const PRESETS = [
    {
      id: 'event',
      template: 'event',
      host: '원주종합사회복지관 · 2026 마을축제',
      badge: '참가비 무료',
      title: '우리 동네\n함께 여는 봄날 축제',
      highlight: '5월 16일(토) 11:00–16:00',
      subtitle: '이웃과 함께 나누는 체험 부스, 동네 장터, 작은 음악회가 열립니다.',
      obj: 'orbit',
      color: 'blue',
      accentColor: 'blue',
      points: [
        '체험 부스 | 가족·아이와 함께하는 무광 점토 공예·친환경 체험',
        '동네 장터 | 지역 가게 8곳과 주민이 준비한 따뜻한 나눔 마켓',
        '작은 음악회 | 우리 동네 동아리·청소년이 꾸미는 야외 공연',
      ],
      info: [
        '일시 | 2026. 5. 16.(토) 11:00–16:00',
        '장소 | 원주종합사회복지관 앞마당',
        '대상 | 원주시민 누구나 (선착순 체험)',
        '문의 | 지역조직팀 033-000-0000',
      ],
      cta: '사전 신청 없이 당일 현장 참여 가능 · 문의 033-000-0000',
      footer: '주최 · 원주종합사회복지관  |  후원 · 지역 협력 기관',
    },
    {
      id: 'recruit',
      template: 'recruit',
      host: '원주종합사회복지관 · 주민모임',
      badge: '모집 중',
      title: '우리 골목 변화,\n함께할 주민을 찾습니다',
      highlight: '2026 주민모임 참여자 상시 모집',
      subtitle: '거창한 계획이 없어도 동네를 아끼는 마음이면 누구나 시작할 수 있습니다.',
      obj: 'star',
      color: 'yellow',
      accentColor: 'green',
      points: [
        '우리 동네에 필요한 작은 변화를 이웃과 함께 이야기하고 싶은 분',
        '안전·돌봄·환경·문화 등 관심 주제로 3~5명 모임을 꾸리고 싶은 분',
        '모임 공간, 소정의 활동비, 지역 네트워크 연계를 무료로 지원합니다',
      ],
      info: [
        '모집 기간 | 매월 상시 접수 (연중 운영)',
        '활동 장소 | 복지관 및 우리 동네 골목',
        '지원 내용 | 공간·활동비·코디네이터 지원',
        '신청 방법 | 전화 033-000-0000 / 방문 접수',
      ],
      cta: '전화·방문·카카오채널 중 편한 방법으로 가볍게 문의하세요',
      footer: '원주종합사회복지관 지역조직팀',
    },
    {
      id: 'lecture',
      template: 'lecture',
      host: '원주종합사회복지관 · 주민 아카데미',
      badge: '선착순 30명',
      title: '비개발자도 바로 쓰는\nAI 업무 자동화 특강',
      highlight: '실습 중심 3회 완성 과정',
      subtitle: '구글 시트, 문서 정리, 카드뉴스 제작까지 실무에 바로 적용하는 무료 강좌입니다.',
      obj: 'stack',
      color: 'blue',
      accentColor: 'blue',
      points: [
        '1회차 · 문서 자동화 | 반복 보고서·공문 초안을 5분 만에 정리하는 프롬프트',
        '2회차 · 시트·도표 | 구글 시트 데이터 집계와 한눈에 읽히는 차트 만들기',
        '3회차 · 홍보물 제작 | 카드뉴스·포스터·안내문을 일관된 톤으로 완성하기',
      ],
      info: [
        '일시 | 2026. 6. 4.~18. (매주 목) 14:00',
        '장소 | 복지관 3층 정보화교육실',
        '대상 | 지역 주민 및 실무자 30명',
        '문의 | 교육문화팀 033-000-0000',
      ],
      cta: '수강료 전액 무료 · 개인 노트북 지참 권장 · 온라인 신청',
      footer: '원주종합사회복지관 교육문화팀',
    },
    {
      id: 'campaign',
      template: 'campaign',
      host: '원주종합사회복지관 · 이웃돌봄 캠페인',
      badge: '나눔 캠페인',
      title: '혼자 계신 어르신께\n따뜻한 안부를 전해요',
      highlight: '목표 128가구',
      subtitle: '이웃의 작은 안부 인사와 정성 어린 나눔이 우리 골목의 든든한 울타리가 됩니다.',
      obj: 'icon-gift',
      color: 'red',
      accentColor: 'red',
      points: [
        '안부 살피기 | 주 1회 전화·방문으로 어르신의 건강한 일상을 확인합니다',
        '생필품 나눔 | 동네 가게와 함께 계절 식료품·생활용품 꾸러미를 전합니다',
        '소식 공유 | 캠페인 포스터를 주변 이웃에게 공유해 참여를 넓혀주세요',
      ],
      info: [
        '기간 | 2026. 5. 1. ~ 6. 30. (2개월)',
        '참여 | 정기·일시 후원 및 물품 나눔',
        '혜택 | 기부금 영수증 발급 가능',
        '문의 | 후원홍보팀 033-000-0000',
      ],
      cta: '작은 나눔이 어르신의 하루를 바꿉니다 · 후원 문의 033-000-0000',
      footer: '원주종합사회복지관 · 지역 나눔 네트워크',
    },
    {
      id: 'notice',
      template: 'notice',
      host: '원주종합사회복지관 · 운영 안내',
      badge: '필독 공지',
      title: '2026 하반기\n복지관 시설 운영시간 안내',
      highlight: '이용 전 운영시간을 꼭 확인해 주세요',
      subtitle: '주민 여러분의 편의를 위해 주요 공간별 이용 시간과 휴관일을 안내드립니다.',
      obj: 'icon-bell',
      color: 'yellow',
      accentColor: 'blue',
      points: [
        '평일 운영 | 월–금 09:00 ~ 18:00 (점심시간 12:00 ~ 13:00 상담 가능)',
        '토요 개방 | 매주 토요일 09:00 ~ 13:00 (열린 도서관·주민 공유공간)',
        '정기 휴관 | 일요일 및 법정 공휴일 (긴급 돌봄 연계는 당직 안내)',
      ],
      info: [
        '위치 | 강원 원주시 복지관길 00',
        '주차 | 지하 1층 무료 주차 (2시간)',
        '셔틀 | 오전 9시·오후 1시 순환 운행',
        '대표전화 | 033-000-0000',
      ],
      cta: '시설 대관 및 프로그램 이용 문의는 1층 안내데스크로 방문해 주세요',
      footer: '원주종합사회복지관 운영지원팀',
    },
    {
      id: 'dark-hero',
      template: 'dark-hero',
      host: '원주종합사회복지관 · 연말 성과공유회',
      badge: 'SPECIAL NIGHT',
      title: '우리가 함께 만든\n2026 마을의 밤',
      highlight: '11월 20일(금) 오후 6시 30분',
      subtitle: '한 해 동안 골목을 밝혀 주신 주민 활동가, 동네 가게, 협력 기관을 초대합니다.',
      obj: 'constellation',
      color: 'blue',
      accentColor: 'blue',
      points: [
        '성과 상영 | 6개 마을 모임의 생생한 변화를 담은 클레이 영상 상영',
        '감사 나눔 | 이웃과 공간을 나눠 주신 동네 가게·파트너 감사패 전달',
        '네트워킹 | 따뜻한 다과와 함께 내년 마을 계획을 나누는 교류의 시간',
      ],
      info: [
        '일시 | 2026. 11. 20.(금) 18:30–20:30',
        '장소 | 복지관 2층 대강당',
        '초대 | 주민 활동가 · 후원자 · 협력기관',
        '문의 | 지역조직팀 033-000-0000',
      ],
      cta: '참석 회신 및 문의 · 033-000-0000 (11월 15일까지)',
      footer: '원주종합사회복지관 · Clay Kit Night Studio',
    },
  ];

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
        redSoft: '#44262B',
        redText: '#FF8A93',
        ink: '#F2F4F8',
        sec: '#B4BDCB',
        muted: '#7C8594',
        shadow: 'rgba(4, 7, 14, 0.5)',
        light: 'rgba(255, 224, 185, 0.14)',
        shade: 'rgba(6, 9, 14, 0.58)',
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
      redSoft: '#FDE2E4',
      redText: '#C63B47',
      ink: '#191F28',
      sec: '#4E5968',
      muted: '#8B95A1',
      shadow: 'rgba(25, 35, 52, 0.14)',
      light: 'rgba(255, 255, 255, 0.88)',
      shade: 'rgba(140, 152, 172, 0.28)',
      dot: 'rgba(25, 35, 52, 0.065)',
    };
  }

  function accentOf(T, key) {
    if (key === 'green') return { main: T.green, soft: T.greenSoft, text: T.greenText };
    if (key === 'red') return { main: T.red, soft: T.redSoft, text: T.redText };
    if (key === 'yellow') return { main: T.yellow, soft: T.yellowSoft, text: T.yellowText };
    return { main: T.blue, soft: T.blueSoft, text: T.blueText };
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
    ctx.shadowBlur = o.blur != null ? o.blur : 34;
    ctx.shadowOffsetX = o.ox != null ? o.ox : 10;
    ctx.shadowOffsetY = o.oy != null ? o.oy : 16;
    rrect(ctx, x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();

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
    const paras = String(text || '').split('\n');
    const lines = [];
    for (const para of paras) {
      const words = para.split(' ');
      let cur = '';
      for (const w of words) {
        const test = cur ? cur + ' ' + w : w;
        if (ctx.measureText(test).width <= maxW) cur = test;
        else {
          if (cur) lines.push(cur);
          cur = w;
        }
      }
      if (cur) lines.push(cur);
    }
    return maxLines ? lines.slice(0, maxLines) : lines;
  }

  function drawLines(ctx, lines, x, y, lh, align) {
    ctx.textAlign = align || 'left';
    for (let i = 0; i < lines.length; i++) ctx.fillText(lines[i], x, y + i * lh);
    return y + lines.length * lh;
  }

  function parsePair(line, fallback) {
    const p = String(line || '').split('|');
    return p.length >= 2 ? [p[0].trim(), p.slice(1).join('|').trim()] : [fallback || '', String(line || '').trim()];
  }

  // 캐릭터 제외: 기하·아이콘·모션 오브젝트만 허용
  function safeObj(id) {
    if (!id || id === 'none' || String(id).startsWith('park-')) return null;
    return id;
  }

  function draw3dProp(ctx, objId, color, themeName, cx, cy, size) {
    const id = safeObj(objId);
    if (!global.ParkJuim3D || !id) return;
    const off = document.createElement('canvas');
    off.width = Math.round(size);
    off.height = Math.round(size);
    global.ParkJuim3D.renderFrame(off, {
      type: id,
      color: color || 'blue',
      motion: 'still',
      theme: themeName,
      time: 0.72,
      yaw: 0,
      pitch: 0,
    });
    ctx.drawImage(off, cx - size / 2, cy - size / 2, size, size);
  }

  function renderPoster(canvas, data, opts) {
    if (!canvas || !data) return;
    const sizeMode = (opts && opts.size) || 'a4'; // 'a4' (1240x1754) | 'sns' (1080x1440)
    const W = sizeMode === 'sns' ? 1080 : 1240;
    const H = sizeMode === 'sns' ? 1440 : 1754;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isNight = data.template === 'dark-hero' ? true : (opts && opts.theme === 'night');
    const T = getTheme(isNight);
    const A = accentOf(T, data.accentColor || 'blue');
    const themeName = T.night ? 'night' : 'day';
    const sx = W / 1240;
    const sy = H / 1754;
    const fontFam = '"Pretendard Variable", "Pretendard", -apple-system, BlinkMacSystemFont, sans-serif';

    ctx.save();
    ctx.scale(sx, sy);

    // 1240 x 1754 기준 가상 좌표계로 균일하게 렌더링
    const VW = 1240, VH = 1754, pad = 76, CW = VW - pad * 2;

    // 1. 배경 + 방향성 스튜디오 광원 + 도트 그리드
    ctx.fillStyle = T.bg;
    ctx.fillRect(0, 0, VW, VH);

    const g1 = ctx.createRadialGradient(VW * 0.14, VH * 0.1, 20, VW * 0.14, VH * 0.1, VW * 0.72);
    g1.addColorStop(0, T.night ? 'rgba(255,184,108,0.18)' : 'rgba(255,244,224,0.92)');
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, VW, VH);

    const g2 = ctx.createRadialGradient(VW * 0.88, VH * 0.88, 20, VW * 0.88, VH * 0.88, VW * 0.72);
    g2.addColorStop(0, T.night ? 'rgba(74,144,248,0.26)' : 'rgba(59,134,247,0.16)');
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, VW, VH);

    ctx.fillStyle = T.dot;
    for (let gx = 40; gx < VW; gx += 42) {
      for (let gy = 40; gy < VH; gy += 42) {
        ctx.beginPath();
        ctx.arc(gx, gy, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 배경 여백 3D 악센트 (제목·정보 비가림 위치)
    if (data.template === 'dark-hero') {
      draw3dProp(ctx, 'torus', 'blue', 'night', 1125, 290, 260);
      draw3dProp(ctx, 'ring-duo', 'blue', 'night', 130, 1480, 210);
    } else {
      draw3dProp(ctx, 'torus', 'sky', themeName, 1155, 230, 220);
    }

    // 2. 상단 주최 배지 + 상태 뱃지
    const topY = 74;
    ctx.font = '800 26px ' + fontFam;
    const hostTxt = data.host || '원주종합사회복지관';
    const hostW = Math.min(760, ctx.measureText(hostTxt).width + 66);
    drawClayBox(ctx, pad, topY, hostW, 62, 31, T.strong, T, { blur: 18, ox: 5, oy: 8 });
    ctx.fillStyle = A.main;
    ctx.beginPath();
    ctx.arc(pad + 30, topY + 31, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = T.ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(hostTxt, pad + 52, topY + 32);

    const badgeTxt = data.badge || '안내';
    ctx.font = '900 25px ' + fontFam;
    const badgeW = Math.min(300, ctx.measureText(badgeTxt).width + 58);
    drawClayBox(ctx, VW - pad - badgeW, topY, badgeW, 62, 31, A.main, T, { blur: 20, ox: 5, oy: 9, rimColor: 'rgba(255,255,255,0.42)' });
    ctx.fillStyle = data.accentColor === 'yellow' ? '#141A26' : '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(badgeTxt, VW - pad - badgeW / 2, topY + 32);

    // 3. 메인 헤드라인 + 우측 3D 아이콘/도형(캐릭터 제외)
    const headY = 162;
    const hasRightHeroObj = data.template !== 'campaign';
    const titleMaxW = hasRightHeroObj ? CW - 310 : CW;
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = T.ink;
    ctx.font = '900 84px ' + fontFam;
    const tLines = wrapLines(ctx, data.title, titleMaxW, 2);
    const afterTitleY = drawLines(ctx, tLines, pad, headY + 86, 102, 'left');

    if (hasRightHeroObj) {
      draw3dProp(ctx, data.obj || 'orbit', data.color || 'blue', themeName, VW - pad - 148, headY + 144, 300);
    }

    // 틸트 강조 슬랩 (캠페인 제외 · 캠페인은 대형 블루 카드에 수치 표시)
    let curY = afterTitleY + 14;
    if (data.highlight && data.template !== 'campaign') {
      ctx.save();
      ctx.font = '900 42px ' + fontFam;
      const hw = Math.min(titleMaxW + 40, ctx.measureText(data.highlight).width + 62);
      const hh = 76;
      ctx.translate(pad + hw / 2, curY + hh / 2);
      ctx.rotate(-0.016);
      drawClayBox(ctx, -hw / 2, -hh / 2, hw, hh, 24, '#F5B82E', T, { blur: 24, ox: 8, oy: 14, rimColor: 'rgba(255,255,255,0.62)' });
      ctx.fillStyle = '#141A26';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(data.highlight, 0, 2);
      ctx.restore();
      curY += 106;
    } else {
      curY += 14;
    }

    // 부제 설명
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = T.sec;
    ctx.font = '700 31px ' + fontFam;
    const subLines = wrapLines(ctx, data.subtitle, CW - (hasRightHeroObj ? 120 : 0), 2);
    curY = drawLines(ctx, subLines, pad, curY + 22, 44, 'left') + 14;

    // 4. 템플릿별 중앙 핵심 블록 (부제 아래 18px + infoY=1192 위 28px 여백 보장)
    const points = Array.isArray(data.points) ? data.points : [];
    const info = Array.isArray(data.info) ? data.info : [];
    const infoY = 1192;
    const midY = Math.max(curY + 8, 560);
    const availH = infoY - midY - 28;

    if (data.template === 'campaign') {
      const kpiH = Math.min(252, Math.floor(availH * 0.46));
      drawClayBox(ctx, pad, midY, CW, kpiH, 38, A.main, T, { blur: 34, ox: 10, oy: 18, rimColor: 'rgba(255,255,255,0.4)' });
      draw3dProp(ctx, data.obj || 'icon-gift', data.color || 'red', 'night', VW - pad - 175, midY + kpiH / 2, 230);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 98px ' + fontFam;
      ctx.fillText(data.highlight || '목표 128가구', pad + 52, midY + Math.round(kpiH * 0.57));
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = '800 29px ' + fontFam;
      ctx.fillText('함께할수록 더 커지는 우리 동네 나눔의 힘', pad + 56, midY + Math.round(kpiH * 0.82));

      const rowY = midY + kpiH + 24;
      const colW = (CW - 44) / 3;
      const colH = availH - kpiH - 24;
      for (let i = 0; i < Math.min(3, points.length); i++) {
        const cx = pad + i * (colW + 22);
        const [ptTitle, ptDesc] = parsePair(points[i], '참여 ' + (i + 1));
        drawClayBox(ctx, cx, rowY, colW, colH, 28, T.strong, T);
        rrect(ctx, cx + 24, rowY + 22, 60, 40, 20);
        ctx.fillStyle = A.soft;
        ctx.fill();
        ctx.fillStyle = A.text;
        ctx.font = '900 21px ' + fontFam;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('0' + (i + 1), cx + 54, rowY + 43);

        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = T.ink;
        ctx.font = '900 27px ' + fontFam;
        ctx.fillText(ptTitle, cx + 24, rowY + 104);
        ctx.fillStyle = T.sec;
        ctx.font = '700 22px ' + fontFam;
        drawLines(ctx, wrapLines(ctx, ptDesc, colW - 48, 3), cx + 24, rowY + 144, 32, 'left');
      }
    } else if (data.template === 'recruit') {
      const boardH = availH;
      drawClayBox(ctx, pad, midY, CW, boardH, 36, T.card, T);
      ctx.fillStyle = T.ink;
      ctx.font = '900 30px ' + fontFam;
      ctx.fillText('이런 분과 함께하고 싶어요', pad + 40, midY + 58);
      const innerTop = midY + 86;
      const gap = 16;
      const rowH = Math.floor((boardH - 114 - gap * 2) / 3);
      for (let i = 0; i < Math.min(3, points.length); i++) {
        const ry = innerTop + i * (rowH + gap);
        drawClayBox(ctx, pad + 34, ry, CW - 68, rowH, 22, T.strong, T, { blur: 16, ox: 4, oy: 7 });
        const boxSz = Math.min(54, rowH - 30);
        drawClayBox(ctx, pad + 58, ry + (rowH - boxSz) / 2, boxSz, boxSz, 16, T.green, T, { blur: 10, ox: 2, oy: 4, rimColor: 'rgba(255,255,255,0.4)' });
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 28px ' + fontFam;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✓', pad + 58 + boxSz / 2, ry + rowH / 2 + 1);

        ctx.textAlign = 'left';
        ctx.fillStyle = T.ink;
        ctx.font = '800 26px ' + fontFam;
        const pLines = wrapLines(ctx, points[i], CW - 220, 2);
        drawLines(ctx, pLines, pad + 136, ry + rowH / 2 - ((pLines.length - 1) * 34) / 2, 34, 'left');
      }
    } else {
      const boardH = availH;
      drawClayBox(ctx, pad, midY, CW, boardH, 36, T.card, T);
      const stepCols = [T.blue, T.green, T.yellow];
      const padIn = 26;
      const gap = 18;
      const rowH = Math.floor((boardH - padIn * 2 - gap * 2) / 3);
      for (let i = 0; i < Math.min(3, points.length); i++) {
        const ry = midY + padIn + i * (rowH + gap);
        const [ptTitle, ptDesc] = parsePair(points[i], '포인트 ' + (i + 1));
        drawClayBox(ctx, pad + 32, ry, CW - 64, rowH, 24, T.strong, T, { blur: 16, ox: 4, oy: 7 });
        const badgeSz = Math.min(66, rowH - 36);
        drawClayBox(ctx, pad + 56, ry + (rowH - badgeSz) / 2, badgeSz, badgeSz, 20, stepCols[i % 3], T, { blur: 12, ox: 3, oy: 6, rimColor: 'rgba(255,255,255,0.4)' });
        ctx.fillStyle = i === 2 ? '#141A26' : '#FFFFFF';
        ctx.font = '900 26px ' + fontFam;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('0' + (i + 1), pad + 56 + badgeSz / 2, ry + rowH / 2 + 1);

        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = T.ink;
        ctx.font = '900 29px ' + fontFam;
        ctx.fillText(ptTitle, pad + 148, ry + Math.round(rowH * 0.44));
        ctx.fillStyle = T.sec;
        ctx.font = '700 24px ' + fontFam;
        drawLines(ctx, wrapLines(ctx, ptDesc, CW - 236, 2), pad + 148, ry + Math.round(rowH * 0.74), 32, 'left');
      }
    }

    // 5. 하단 2×2 핵심 운영 정보 그리드 (일시·장소·대상·문의)
    const cellW = (CW - 28) / 2;
    const cellH = 176;
    const badgePalette = [
      [T.blueSoft, T.blueText],
      [T.greenSoft, T.greenText],
      [T.yellowSoft, T.yellowText],
      [T.blueSoft, T.blueText],
    ];
    for (let i = 0; i < Math.min(4, info.length); i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const cx = pad + col * (cellW + 28);
      const cy = infoY + row * (cellH + 24);
      const [lbl, val] = parsePair(info[i], '안내');
      drawClayBox(ctx, cx, cy, cellW, cellH, 28, T.strong, T);
      ctx.font = '900 22px ' + fontFam;
      const bw = ctx.measureText(lbl).width + 38;
      rrect(ctx, cx + 28, cy + 26, bw, 42, 21);
      ctx.fillStyle = badgePalette[i][0];
      ctx.fill();
      ctx.fillStyle = badgePalette[i][1];
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(lbl, cx + 47, cy + 48);

      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = T.ink;
      ctx.font = '800 29px ' + fontFam;
      drawLines(ctx, wrapLines(ctx, val, cellW - 56, 2), cx + 28, cy + 114, 38, 'left');
    }

    // 6. 하단 CTA 안내 바 + 푸터
    const ctaY = 1582;
    drawClayBox(ctx, pad, ctaY, CW, 82, 41, T.night ? '#F8F9FB' : '#191F28', T, { blur: 24, ox: 6, oy: 12, rimColor: T.night ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.16)' });
    ctx.fillStyle = T.night ? '#191F28' : '#FFFFFF';
    ctx.font = '800 28px ' + fontFam;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(data.cta || '문의 및 신청 · 033-000-0000', VW / 2, ctaY + 42);

    ctx.fillStyle = T.muted;
    ctx.font = '700 22px ' + fontFam;
    ctx.fillText(data.footer || '원주종합사회복지관 · Clay Kit Poster', VW / 2, 1712);

    ctx.restore();
  }

  function downloadPosterPng(data, opts, filename) {
    const off = document.createElement('canvas');
    renderPoster(off, data, opts);
    const a = document.createElement('a');
    a.href = off.toDataURL('image/png');
    const sz = (opts && opts.size) === 'sns' ? '1080x1440' : 'A4';
    const th = (opts && opts.theme) === 'night' || data.template === 'dark-hero' ? 'dark' : 'light';
    a.download = filename || `parkjuim-poster-${data.template || 'event'}-${sz}-${th}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  global.ParkJuimPoster = {
    TEMPLATES,
    PRESETS,
    renderPoster,
    downloadPosterPng,
  };
})(typeof window !== 'undefined' ? window : globalThis);
