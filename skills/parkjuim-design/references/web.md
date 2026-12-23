# 웹앱 적용
- clay.css를 로드하고 UI를 .pj 컨테이너 안에 둔다. .pj.night-mode로 야간 색상을 적용한다. CSS @scope 지원 브라우저를 쓴다. 글꼴은 제공된 PretendardVariable.woff2를 @font-face로 등록하고 LICENSE.txt를 유지한다.
- 인터랙션은 clay.js를 defer로 한 번 로드한다. btn btn-primary, btn btn-weak, clay-surface, clay-sunken, clay-input, badge badge-blue를 조합한다. 색은 --clay-blue, --clay-green, --clay-yellow, --clay-red를 사용한다. 흰 글씨를 얹는 배경에는 대비를 맞춘 --clay-blue-btn, --clay-red-btn을 쓰고, 연한 배경 위 글씨에는 --clay-blue-text, --clay-green-text, --clay-yellow-text, --clay-red-text를 쓴다.
- 40번 메인 페이지, 41번 관리자 모드, 42번 마이페이지 중 하나를 선택하면 세 화면이 연결된 모임 신청 예제가 생성된다. webapp.css와 webapp.js를 추가한다. 가상 데이터는 각 예제에서만 유지한다. 관리자 모드는 화면 시연용이며 실제 서비스에는 서버 측 권한 검사가 필요하다.
- 35~39번은 dashboard.js를 추가한다. weeks의 예시 값을 교체한다. 같은 기간의 페이지별 합계와 요일별 합계가 같아야 한다. 35번은 전체 화면이고 36~39번은 개별 시각화다.
- park-1부터 park-6까지 기본, 둥근 안경, 윙크, 활짝 웃음, 집중, 깜짝 SVG다. img로 참조한다.
- charts를 지정하면 문서와 같은 17종 SVG 렌더러를 복사한다. figure 안의 data-chart에 bar, goal, column, line, stack, donut을 쓴다. 추가 11종은 설치본 assets/docs_set/charts.html의 해당 figure와 연결된 JSON을 함께 복사한다. 데이터 변경 뒤 ClayCharts.render(요소)를 호출한다. data-labels와 data-values는 |로 나누고 data-unit에 단위를 둔다. goal에는 data-goal과 data-max도 둔다.
- 43~57번은 `tools.css`와 `tools.js`를 불러온다. 웹 모드에서는 설치 스크립트가 자동으로 연결한다. 파일 선택과 서명, 채팅은 로컬 예시이며 서버로 전송하지 않는다.
- 박주임 동작은 park-7부터 park-14까지 노트북 업무, 발표, 고민, 서류 확인, 돋보기 검색, 엄지 척, 안내, 커피 휴식 순서다. 아이콘은 icon- 다음에 document, folder, calendar, clock, search, approve, chart, person, home, heart, chat, mail, bell, idea, list, calculator, location, budget, camera, book, people, goal, help, gift를 붙인다. 예를 들어 `assets DIR park-7 icon-clock`은 SVG와 PNG를 함께 복사한다.
- 정적 HTML 예제는 한 페이지에서 각 ID를 한 번만 사용한다. 프레임워크에서는 이벤트와 상태를 프로젝트 방식에 맞게 연결한다. 작은 화면, 포커스와 실제 데이터 변경을 검증한다.
