// 갤러리와 설치형 스킬이 같은 예시와 문구를 사용한다.
const thumbnailKit = (() => {
  const examples = [
    {"id":"qr","format":"wide","title":"QR로 의견 폭발!","scene":"빈 대학 강의실 뒷자리에서 정면을 바라본다. 왼쪽 아래 휴대폰이 스크린의 예시 QR을 스캔하자 칠판 가득 색색의 말풍선이 터져 나온다. 나무 책상과 짙은 초록 칠판을 따뜻한 조명으로 비춘다.","style":"칠판 오른쪽 위에 노란 분필로 힘 있게 쓴다."},
    {"id":"voice","format":"wide","title":"말하면 일지 완성","scene":"밤의 책상 왼쪽에 은빛 마이크를 크게 놓는다. 청록색 음성 파형이 오른쪽으로 흐르며 펼친 업무일지의 잉크로 바뀐다. 황동 스탠드의 따뜻한 빛과 어두운 청록 배경을 대비한다.","style":"마이크 위쪽에 흰색과 민트색 굵은 두 줄을 배치한다."},
    {"id":"zip","format":"wide","title":"ZIP 자동 압축 풀기","scene":"맑은 하늘에서 파란 다운로드 화살표가 노란 파일 가방에 꽂히는 순간을 낮은 시점으로 포착한다. 금속 지퍼가 활짝 열리며 종이 파일들이 양옆으로 튀어 오른다.","style":"하단에 검은 붓 자국을 깔고 흰색과 노란색으로 크게 쓴다. 우하단은 비운다."},
    {"id":"screen","format":"wide","title":"Wireless 2nd Screen","scene":"어두운 스튜디오에서 노트북과 태블릿을 정면으로 나란히 찍는다. 질주하는 스포츠카 한 대가 두 화면의 경계를 끊김 없이 가로지른다. 보라색 네온 궤적과 무선 신호를 강조한다.","style":"왼쪽 위에 굵은 이탤릭 두 줄을 흰색과 자홍색으로 쓴다."},
    {"id":"survey","format":"short","title":"설문 분석 막막할 때","scene":"코발트색 테이블의 흰 설문지에 빨간 체크가 있다. 종이의 한쪽 끝이 아코디언처럼 접혀 오른쪽 위로 점점 높아지는 주황색 막대그래프가 된다. 종이 결을 살린 매크로 사진.","style":"상단에 흰색과 노란색 두 줄을 쓰고 노란 붓 밑줄을 긋는다."},
    {"id":"deadline","format":"short","title":"팀 업무 마감 체크!","scene":"빨간 금속 알람시계가 미완료 업무 서류 위에서 울린다. 뒤의 주간 달력에는 마감일 하나가 빨간 원으로 표시된다. 주황색 역광과 깊은 그림자로 긴장감을 만든다.","style":"상단 첫 줄은 흰색으로, 강조 문구는 주황색 테이프 위에 검은색으로 쓴다."},
    {"id":"outing","format":"short","title":"외박 신청 아직도 종이로?","scene":"복숭아색 탁자 왼편에 검은 다이얼 전화기와 신청서 더미가 엉켜 있다. 흰 화살표가 오른쪽의 체크 표시가 있는 스마트폰을 향한다. 부드러운 자연광을 쓴다.","style":"상단에 흰색 브러시 배경과 검정·빨강 두 줄을 배치한다."},
    {"id":"journal","format":"short","title":"말로 쓰는 업무일지","scene":"해 질 무렵 창가에 놓인 스마트폰 녹음 화면에서 푸른 파형이 올라와 탁상 주간 일정표로 들어간다. 김이 오르는 커피잔과 주황빛 노을을 곁들인다.","style":"상단에 흰색 손글씨와 굵은 노란색 제목을 조합한다."},
    {"id":"office","format":"short","title":"한글 엑셀 한 창에!","scene":"분홍색 스튜디오 배경에 얇은 노트북을 사선으로 세운다. 파랑·초록·노랑 문서 폴더가 부채처럼 펼쳐지며 한 화면 안으로 들어간다. 선명한 팝아트 질감.","style":"상단에 노란색과 흰색을 사용하고 진한 그림자와 밑줄을 넣는다."},
    {"id":"link","format":"short","title":"신청서 공유 링크 7일","scene":"짙은 보라색 공간에서 숫자 7이 찍힌 탁상 달력의 낱장이 날린다. 하단의 신청 서류와 봉투를 금빛 쇠사슬로 연결한다. 금속의 반사광을 살린다.","style":"상단에 흰색 문구를 쓰고 기간을 노란색으로 크게 강조한다."},
    {"id":"signage","format":"short","title":"QR로 안내판 교체","scene":"출입구의 세로형 디지털 안내판을 아래에서 올려다본다. 파란 파도가 보이는 안내판의 예시 QR을 전경의 휴대폰으로 스캔한다. 맑은 햇빛과 나뭇잎을 곁들인다.","style":"상단 하늘에 QR은 노란색, 나머지 문구는 흰색으로 넣는다."},
    {"id":"privacy","format":"short","title":"AI가 거절해도 이미 전송?","scene":"검붉은 네트워크 공간에서 흰 전송 화살표를 떠난 메시지가 붉은 경고 삼각형으로 변한다. 속도감 있는 빛의 궤적과 미세한 글리치를 사용한다. 실제 대화 내용은 보이지 않는다.","style":"상단에 흰색과 경고등처럼 빛나는 빨간색을 두 줄로 쓴다."},
    {"id":"mirror","format":"short","title":"Mirror Your iPhone","scene":"주황색 노을 속에 작은 스마트폰과 큰 데스크톱 모니터를 놓는다. 같은 푸른 파도가 두 화면에 동시에 나타난다. 사이에 청록색 무선 신호가 빛난다.","style":"상단에 흰색과 노란색 영문 이탤릭 제목을 배치한다."},
    {"id":"tree","format":"short","title":"Family Tree in 3D","scene":"푸른 저녁 숲을 위에서 내려다본다. 하트 모양 언덕의 작은 집들이 황금빛 길로 이어져 가지를 뻗은 가족 나무를 이룬다. 미니어처의 깊이와 창문 불빛을 강조한다.","style":"상단에 흰색 세리프체를 쓰고 마지막 부분은 연두색 붓 터치 위에 짙은 색으로 강조한다."}
  ];
  function prompt({format, title, scene, style}) {
    const vertical = format === 'short';
    const size = vertical ? '유튜브 Shorts 세로형 9:16, 1080×1920' : '유튜브 일반 영상 가로형 16:9, 1280×720';
    const safe = vertical ? '오른쪽 버튼과 하단 설명 영역을 피해 핵심 요소를 중앙에 모은다.' : '오른쪽 아래 재생 시간 영역을 비운다.';
    return [
      size + ' 썸네일 한 장. 화면 전체를 채우는 광고 사진처럼 선명하고 입체적인 장면. 한 가지 동작에 시선을 모으고, 주제에 맞는 강한 색 대비와 빛으로 깊이를 만든다.',
      scene,
      title.trim() ? '제목은 “' + title.trim() + '”만 정확히 넣는다. ' + style + ' 모바일에서 한눈에 읽히는 두꺼운 글자와 짧은 한두 줄 구성을 사용한다.' : '글자 없이 제목을 넣을 여백을 남긴다.',
      safe + ' 인물, 캐릭터, 워터마크, 작은 설명문, 반복형 아이콘 카드와 분할 화면은 넣지 않는다.'
    ].join('\n\n');
  }
  return { examples, prompt };
})();
if (typeof module !== 'undefined' && module.exports) {
  module.exports = thumbnailKit;
  if (require.main === module) {
    const [id, title, scene, style] = process.argv.slice(2);
    const item = thumbnailKit.examples.find(entry => entry.id === id);
    if (!id) {
      for (const entry of thumbnailKit.examples) console.log(entry.id, entry.format, entry.title);
    } else if (!item) {
      console.error('목록에 있는 예시 ID를 선택하세요.');
      process.exitCode = 1;
    } else {
      console.log(thumbnailKit.prompt({ ...item, title: title ?? item.title, scene: scene ?? item.scene, style: style ?? item.style }));
    }
  }
}
