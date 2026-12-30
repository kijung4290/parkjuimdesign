// 갤러리와 설치형 스킬이 같은 예시와 문구를 사용한다.
const thumbnailKit = (() => {
  const examples = [
    {"id":"qr","format":"wide","title":"QR로 의견 폭발!","scene":"미색 바탕 오른쪽에 스마트폰이 살짝 기울어 서 있고 화면에 예시 QR 무늬가 보인다. 그 둘레로 점토 말풍선 다섯 개가 퍼져 나온다. 말풍선은 세이지, 살구, 모래, 회청, 크림색이다.","style":"왼쪽 여백에 먹색과 짙은 세이지색 두 줄을 쓴다."},
    {"id":"voice","format":"wide","title":"말하면 일지 완성","scene":"펼친 업무일지 뒤에 크림색 스튜디오 마이크가 서 있다. 세이지색 음성 막대가 왼쪽 쪽에서 솟아 점점 낮아지며 오른쪽 쪽의 글줄로 이어진다.","style":"왼쪽 여백에 먹색과 짙은 세이지색 두 줄을 쓴다."},
    {"id":"zip","format":"wide","title":"ZIP 자동 압축 풀기","scene":"베이지색 천 파우치의 지퍼가 열리고 서류 다섯 장이 부채꼴로 솟아오른다. 가운데 서류에는 작은 막대그래프가 있다. 파우치 앞에는 ZIP이라고 쓴 흰 이름표가 붙어 있다.","style":"왼쪽 여백에 먹색과 짙은 황토색 두 줄을 쓴다. 우하단은 비운다."},
    {"id":"screen","format":"wide","title":"Wireless 2nd Screen","scene":"노트북과 태블릿이 나란히 놓이고 세이지색 언덕 풍경이 두 화면에 이어진다. 살구색 장난감 자동차가 두 화면의 경계를 건넌다. 위에는 작은 무선 신호가 떠 있다.","style":"왼쪽 여백에 먹색과 테라코타색 영문 두 줄을 쓴다."},
    {"id":"survey","format":"short","title":"설문 분석 막막할 때","scene":"흰 설문지 위에 체크 표시와 연필이 있고, 종이에서 막대그래프 네 개가 점점 높게 솟는다. 막대는 크림색에서 테라코타색으로 짙어진다.","style":"상단에 먹색과 테라코타색 두 줄을 쓴다."},
    {"id":"deadline","format":"short","title":"팀 업무 마감 체크!","scene":"쌓인 업무 서류 위에 테라코타색 알람시계가 서 있다. 뒤의 탁상 달력에는 마감일 하나에 동그라미가 그려져 있다.","style":"상단에 먹색과 테라코타색 두 줄을 쓴다."},
    {"id":"outing","format":"short","title":"외박 신청 아직도 종이로?","scene":"왼쪽에는 삐뚤빼뚤 쌓인 종이 신청서, 오른쪽에는 체크 표시 세 개가 보이는 스마트폰이 있다. 살구색 점토 화살표가 종이에서 화면으로 넘어간다.","style":"상단에 먹색과 테라코타색 두 줄을 쓴다."},
    {"id":"journal","format":"short","title":"말로 쓰는 업무일지","scene":"책상에 놓인 스마트폰의 녹음 화면에서 세이지색 음성 막대가 비스듬히 올라가 뒤쪽 주간 일정표로 들어간다. 옆에 크림색 커피잔이 있다.","style":"상단에 먹색과 짙은 세이지색 두 줄을 쓴다."},
    {"id":"office","format":"short","title":"한글 엑셀 한 창에!","scene":"열린 노트북 화면 앞으로 회청, 세이지, 모래색 폴더 세 개가 부채처럼 모인다. 폴더에는 문서, 표, 발표라고 적혀 있다.","style":"상단에 먹색과 회청색 두 줄을 쓴다."},
    {"id":"link","format":"short","title":"신청서 공유 링크 7일","scene":"숫자 7이 크게 적힌 탁상 달력에서 낱장이 떨어진다. 앞쪽의 신청서 클립보드와 크림색 봉투를 무광 금색 고리가 잇는다.","style":"상단에 먹색과 테라코타색 두 줄을 쓴다."},
    {"id":"signage","format":"short","title":"QR로 안내판 교체","scene":"언덕 풍경과 예시 QR 무늬가 보이는 세로형 안내판이 서 있고, 앞의 스마트폰 화면에 같은 무늬가 잡힌다. 옆에 작은 화분을 둔다.","style":"상단에 먹색과 짙은 세이지색 두 줄을 쓴다."},
    {"id":"privacy","format":"short","title":"AI가 거절해도 이미 전송?","scene":"스마트폰 대화창에서 보낸 말풍선이 거절 표시를 받았지만 흰 종이비행기는 이미 화면 밖으로 날아가고 있다. 앞에 테라코타색 경고 삼각형을 둔다. 실제 대화 내용은 보이지 않는다.","style":"상단에 먹색과 테라코타색 두 줄을 쓴다."},
    {"id":"mirror","format":"short","title":"Mirror Your iPhone","scene":"작은 스마트폰과 큰 모니터에 같은 세이지색 언덕 풍경이 동시에 나타난다. 스마트폰 위로 살구색 무선 신호가 퍼진다.","style":"상단에 먹색과 테라코타색 영문 두 줄을 쓴다."},
    {"id":"tree","format":"short","title":"Family Tree in 3D","scene":"둥근 연두색 언덕을 비스듬히 내려다본다. 크림색 길이 아래쪽 집 한 채에서 두 채, 네 채로 갈라지며 가족 나무를 이룬다. 지붕 색은 집마다 다르고 모두 차분하다.","style":"상단에 먹색과 짙은 풀색 영문 두 줄을 쓴다."}
  ];
  function prompt({format, title, scene, style}) {
    const vertical = format === 'short';
    const size = vertical ? '유튜브 Shorts 세로형 9:16, 1080×1920' : '유튜브 일반 영상 가로형 16:9, 1280×720';
    const safe = vertical ? '오른쪽 버튼과 하단 설명 영역을 피해 핵심 요소를 중앙에 모은다.' : '오른쪽 아래 재생 시간 영역을 비운다.';
    return [
      size + ' 썸네일 한 장. 흰색이나 따뜻한 미색 바탕에 무광 점토와 종이로 만든 소품을 놓고 찍은 제품 사진 같은 장면. 왼쪽 위 창문에서 들어오는 부드러운 자연광과 옅은 그림자를 쓴다. 한 가지 동작에 시선을 모은다.',
      '색은 세이지, 모래, 살구, 테라코타, 회청처럼 채도를 낮춘 자연스러운 색만 쓴다. 형광색, 네온, 순수한 빨강·파랑·노랑, 짙은 단색 배경은 쓰지 않는다.',
      scene,
      title.trim() ? '제목은 “' + title.trim() + '”만 정확히 넣는다. ' + style + ' 모바일에서 한눈에 읽히는 두꺼운 고딕 글자로 짧게 한두 줄만 쓴다. 글자 외곽선, 그림자, 붓 밑줄은 넣지 않는다.' : '글자 없이 제목을 넣을 여백을 남긴다.',
      safe + ' 박주임 캐릭터, 워터마크, 작은 설명문, 반복형 아이콘 카드와 분할 화면은 넣지 않는다.'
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
