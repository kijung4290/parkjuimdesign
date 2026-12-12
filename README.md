# 박주임 Clay Kit

[웹에서 보기](https://kijung4290.github.io/parkjuimdesign/) · [박주임 SVG 6종](avatars/)

<img src="avatars/park-1.svg" width="150" alt="기본"> <img src="avatars/park-2.svg" width="150" alt="안경">

index.html을 열어 예제를 직접 조작한다. 정적 호스팅에는 이 파일 하나만 올리면 된다. Pretendard를 CDN에서 불러오며 연결이 없으면 시스템 글꼴로 표시한다.

## 예제 사용법

- 코드 보기에서 HTML, CSS, JavaScript 중 필요한 부분을 복사한다. 정적인 예제에는 JavaScript 탭이 없다.
- 전체 코드 또는 HTML 저장을 선택하면 현재 테마를 적용한 단독 페이지를 얻는다. 상단 전체 다운로드는 초기 상태의 라이브러리를 저장한다.
- examples 폴더에는 기본 테마로 만든 39개 독립 HTML 파일이 있다. 작업 완료, 저장, 화면 전환 등의 동작은 로컬 시연용이다.
- 기존 프로젝트에 합칠 때는 공통 CSS 변수와 노이즈 SVG, 알림 팝업, 바텀 시트를 한 번씩만 둔다. 전역 body 여백과 최대 너비는 해당 프로젝트 레이아웃에 맞춘다. 중복된 id와 전역 함수 이름은 분리한다.

## 다음 화면을 위한 디자인 규칙

1. 23~25번 예제로 색, 글자, 깊이를 정한다. 밝은 회색 바탕 위에 흰 점토를 얹고, 왼쪽 위에 빛을 준다. 양각은 clay-surface, 안쪽으로 파인 입력 영역은 clay-sunken을 쓴다. 야간에는 body에 night-mode를 추가한다.
2. 제목은 굵기 800, 본문은 500 전후, 숫자는 num으로 숫자 폭을 맞춘다. 상태는 색과 텍스트를 함께 쓴다.
3. 01번 버튼의 btn-primary를 핵심 행동에 쓰고 보조 행동에는 btn-weak 또는 btn-secondary를 쓴다. 눌릴 때 오른쪽 아래로 약 2px 움직인다.
4. [스마트워커 박주임](https://blog.naver.com/parkjuim90) 프로필을 참고한 SVG는 02·05번과 29~34번에서 확인한다. park.cjs의 portrait(0)부터 portrait(5)까지 기본, 둥근 안경, 윙크, 활짝 웃음, 집중, 깜짝 표정을 만든다. 함께 사용할 때 SVG 내부 그라디언트 ID가 겹치지 않게 한다.
5. 로딩에는 18·21번, 데이터가 없을 때는 22번, 짧은 확인에는 19번을 쓴다. 선택을 다시 확인해야 할 때 20번을 쓴다.
6. 27·28번 조합을 참고해 화면을 만들고 좁은 화면의 줄바꿈, 키보드 포커스, 야간 모드, 동작 줄이기를 확인한다.

## [웹앱 통계 대시보드](https://kijung4290.github.io/parkjuimdesign/#dashboard)

35번은 전체 대시보드, 36~39번은 숫자 지표와 선·도넛·막대 차트다. 예시 데이터를 바꾸려면 dashboard.js에서 weeks 배열을 수정한다. 이번 주부터 최근 3주 순으로 입력하고, views는 월요일부터 일요일까지의 조회 수를 사용한다. 전주 대비 증감률은 선택한 주와 직전 주를 비교한다. devices는 모바일, PC, 태블릿 비율이며 합계는 100이다. pages는 홈, 문서, 갤러리, 설정 조회 수이며 합계는 해당 주의 전체 조회 수와 같다.

## 소스 관리

작업 폴더의 build.cjs는 같은 폴더 design.html의 현재 줄 범위를 참조한다. 원본 구조가 바뀌면 범위를 갱신한다. node build.cjs로 index.html을 다시 생성한다. check.cjs는 로컬 Chrome과 Playwright로 테스트하고 examples를 생성한다.

