# 도표 17종 사용 안내

[charts.html](charts.html)은 A4 세로 5쪽짜리 도표 견본이다. 1쪽은 기존 6종, 2~5쪽은 새로 추가한 11종과 입력 요약표다. 모든 도표는 [assets/clay-charts.js](assets/clay-charts.js) 한 파일이 SVG로 그린다. 외부 라이브러리, 인터넷 연결, 추가 CSS 없이 문서 서식과 웹 페이지에서 똑같이 동작한다.

| 쪽 | 내용 |
|---|---|
| 1 | 01 가로 막대, 02 목표 대비, 03 세로 막대, 04 꺾은선, 05 누적 막대, 06 도넛 |
| 2 | 07 레이더, 08 히트맵, 09 누적 영역, 읽는 법 문단 |
| 3 | 10 피라미드, 11 사전·사후 비교, 12 게이지, 13 폭포 |
| 4 | 14 간트(JSON 스크립트), 15 생키, 사용 문단 |
| 5 | 16 버블, 17 픽토그램, 새 차트 입력 요약표 |

## 불러오기

```html
<script defer src="assets/clay-charts.js"></script>
```

문서를 열면 `[data-chart]`가 붙은 모든 요소를 한 번 그린다. 화면을 그린 뒤에 요소를 추가하거나 값을 바꿨다면 아래 함수로 다시 그린다. 같은 요소를 여러 번 그려도 된다.

```js
ClayCharts.render(element)    // 한 개. 성공하면 true
ClayCharts.renderAll(area)    // 영역 안 전체. 생략하면 문서 전체
ClayCharts.types              // 지원하는 17종 이름
```

도표의 폭은 그릴 때 요소의 폭을 따르고, 높이는 종류와 항목 수로 정한다. 창 크기가 바뀌어도 viewBox 비율대로 늘거나 줄어든다. 숨겨진 요소처럼 폭이 0이면 320px로 그린다.

## 공통 입력 규칙

- 항목은 `data-labels`, 값은 `data-values`에 같은 순서로 적고 `|`로 나눈다. 값에는 쉼표를 넣지 않는다.
- 여러 시리즈는 `data-series="사전|사후"`처럼 이름을 적고, 값 묶음은 `;`로 나눈다. `data-values="52|61|48;74|70|66"`는 사전 3개, 사후 3개다.
- 단위는 `data-unit`, 축 상한은 `data-max`에 적는다. 새 11종은 상한보다 큰 값이 있으면 그리지 않고 안내를 띄운다. 생략하면 가장 큰 값을 상한으로 쓴다.
- 확인되지 않은 값을 0으로 넣지 않는다. 그래프 대신 [자료 확인 필요]를 적는다.

### data-json

항목이 많거나 구조가 복잡하면 JSON 객체 하나로 적는다. 키 이름은 data 속성에서 `data-`를 빼고 낙타 표기로 바꾼다. `data-x-max`는 `xMax`, `data-y-title`은 `yTitle`이다. 같은 키가 둘 다 있으면 JSON 값을 쓴다. 문자열은 큰따옴표로 감싼다.

```html
<div data-chart="radar" data-json='{"labels":["의사소통","자기관리","대인관계"],
 "series":[{"name":"사전","values":[52,61,48]},{"name":"사후","values":[74,70,66]}],
 "unit":"점","max":100}'></div>
```

속성 안에 쓰기 길면 같은 문서에 JSON 스크립트를 두고 `#id`로 가리킨다. charts.html의 14번 간트가 이 방식이다. 쪽을 복제할 때 id도 새로 바꾼다.

```html
<div data-chart="gantt" data-json="#plan-2026"></div>
<script type="application/json" id="plan-2026">{"ticks":["3월","4월"],"tasks":[...]}</script>
```

## 종류별 입력

기존 6종(bar, goal, column, line, stack, donut)의 입력과 결과는 그대로다. [README.md](README.md)의 차트 데이터 표를 따른다.

| data-chart | 용도 | 필수 | 선택 |
|---|---|---|---|
| radar | 여러 기준의 균형 | labels 축 3~12개, values | series 4개 이내, max, unit |
| heatmap | 두 기준이 만나는 칸의 크기 | labels 행 14개 이내, cols 열 2~16개, values 행은 ; | max, unit |
| area | 구성 요소별 누적 추이 | labels 시점 2~24개, values | series 4개 이내, max(합계 기준), unit |
| pyramid | 두 집단의 구간별 분포 | labels 구간 2~20개, series 2개, values | max, unit |
| before-after | 항목별 전후 변화 | labels 12개 이내, series 2개, values | better="low", max, unit |
| gauge | 목표 대비 달성률 | values 1~4개 | labels, max(기본 100), goal, unit |
| waterfall | 시작값에서 증감을 거친 결과 | labels, values(첫 값은 시작값, 나머지는 증감) | total(마지막 막대 이름, 기본 합계), max, unit |
| gantt | 기간별 일정과 진행률 | ticks, labels와 values 또는 JSON tasks | progress, now |
| sankey | 단계별로 나뉘는 흐름 | links 40개 이내 | height(기본 260), unit |
| bubble | 세 지표의 관계 | labels, x, y 또는 JSON points | size, x-min, x-max, y-min, y-max, x-title, y-title, x-unit, y-unit, unit(크기) |
| pictogram | 비율을 아이콘 수로 | labels 1~4개, values | max(전체), icons(기본 20), icon="dot", rest(남은 몫 이름) |

### radar 레이더

축이 3개 이상일 때 쓴다. 시리즈가 하나면 축 이름 옆에 값을 함께 적고, 둘 이상이면 아래에 범례를 둔다. 축 순서를 바꾸면 모양이 달라지므로 비교하는 도표끼리 순서를 맞춘다.

### heatmap 히트맵

```html
<div data-chart="heatmap" data-labels="오전|오후" data-cols="월|화|수"
     data-values="12|18|15;22|26|24" data-unit="명"></div>
```

옅은 파랑에서 진한 남색으로 갈수록 값이 크다. 칸이 좁아 숫자가 들어가지 않으면 숫자를 생략하고 마우스를 올렸을 때 보여 준다. 칸 너비가 24px보다 좁아지면 열을 줄이라는 안내를 띄운다.

### area 누적 영역

첫 시리즈가 맨 아래에 쌓인다. 꼭짓점 위 숫자는 시점별 합계이며, 칸이 좁으면 처음과 끝만 적는다. data-max는 합계의 상한이다.

### pyramid 피라미드

첫 시리즈가 왼쪽, 둘째가 오른쪽이다. data-labels는 위에서 아래 순서로 그리므로 높은 연령대부터 적는 것이 일반적이다.

### before-after 사전·사후 비교

회색 점이 첫 시리즈(기본 이름 이전), 파란 점이 둘째(이후)다. 연결선과 오른쪽 숫자는 개선이면 초록, 악화면 주황이며 ▲▼ 기호를 함께 붙인다. 우울감처럼 낮을수록 좋은 지표는 `data-better="low"`를 넣는다.

### gauge 게이지

```html
<div data-chart="gauge" data-labels="상담|교육" data-values="92|74"
     data-unit="%" data-goal="80"></div>
```

data-max를 생략하면 100이다. 100보다 큰 값이 있으면 data-max를 반드시 적는다. data-goal이 있으면 검은 눈금과 함께 ‘목표 80% 달성’ 또는 ‘목표까지 6%’를 글자로 적는다.

### waterfall 폭포

```html
<div data-chart="waterfall" data-labels="전년 이월|후원금|운영비"
     data-values="420|180|-310" data-unit="만원" data-total="연말 잔액"></div>
```

첫 값은 시작액, 다음 값은 증감액이다. 감소는 음수로 적는다. 마지막 막대는 자동으로 계산한 합계다. 중간에 누적액이 0보다 작아지면 그리지 않는다.

### gantt 간트

속성으로 적을 때는 `data-ticks`에 기간, `data-labels`에 일정, `data-values`에 `시작-끝`을 적는다. 시작과 끝은 기간 이름이나 1부터 세는 순번이다. `data-progress="100|45|0"`으로 진행률을, `data-now="7월"`로 현재 시점을 표시한다.

```html
<div data-chart="gantt" data-ticks="3월|4월|5월|6월" data-labels="모집|운영"
     data-values="3월-4월|2-4" data-progress="100|30" data-now="5월"></div>
```

JSON의 tasks는 `{"label":"중간 점검","from":"7월","milestone":true}`처럼 적는다. to를 생략하면 한 기간짜리 일정이고, milestone은 마름모로 그린다.

### sankey 생키

```html
<div data-chart="sankey" data-unit="명"
     data-links="동 행정복지센터>사례관리:20|사례관리>서비스 연계:22"></div>
```

`출발>도착:값`을 `|`로 이어 적는다. JSON은 `"links":[["상담","연계",12]]` 또는 `{"source","target","value"}` 객체 배열이다. 단계는 흐름 순서로 자동 배치하고, 더 나가는 흐름이 없는 마지막 항목은 오른쪽 끝에 모은다. 흐름이 앞 단계로 되돌아가거나 자기 자신을 가리키면 그리지 않는다. 단계가 많아 폭이 부족하면 한 단 전체를 쓰라는 안내를 띄운다.

### bubble 버블

가로·세로 위치와 원 넓이로 세 값을 보여 준다. 원의 지름이 아니라 넓이가 크기에 비례한다. 축은 기본으로 0부터 시작하며, 값이 좁은 구간에 몰려 있으면 `data-y-min="3"`처럼 하한을 정하고 캡션에 밝힌다. 점이 겹치면 큰 원을 먼저 그려 작은 원이 위에 보인다.

### pictogram 픽토그램

```html
<div data-chart="pictogram" data-labels="신규 신청|재신청" data-values="18|12"
     data-max="40" data-icons="40" data-rest="남은 자리" data-unit="명"></div>
```

data-max가 전체 크기다. 항목 합계가 전체보다 작으면 남은 몫을 회색 아이콘과 data-rest 이름으로 보여 준다. 아이콘 수는 최대 나머지 방식으로 반올림하므로 합계가 항상 data-icons와 같다. 사람이 아닌 금액이나 건수에는 `data-icon="dot"`을 쓴다.

## 오류 표시

입력에 문제가 있으면 SVG 대신 원인을 주황색 글자로 적고 요소에 `warn` 클래스를 붙인다. 다른 도표는 영향을 받지 않는다. 고친 뒤 새로고침하거나 `ClayCharts.render`를 다시 부르면 안내가 사라진다. 주요 안내는 다음과 같다.

- 값의 개수가 항목 수와 다를 때: ‘1번째 시리즈의 값은 2개입니다. 항목 3개와 같아야 합니다.’
- 숫자가 아닐 때: ‘오전의 ‘많음’을(를) 숫자로 읽을 수 없습니다.’
- 상한을 넘을 때: ‘값 130이(가) data-max 100보다 큽니다.’
- JSON 문법이 틀릴 때, #id 요소가 없을 때, 지원하지 않는 종류일 때
- 차트별 조건: 레이더 축 수, 피라미드·전후 비교의 시리즈 2개, 폭포의 음수 누적, 간트의 시작과 끝 순서, 생키의 순환, 픽토그램의 합계 초과, 좁은 폭

문서 서식의 넘침 경고와 같은 `warn` 클래스를 쓰므로, 인쇄하기 전에 화면에 주황색 글자가 남아 있지 않은지 확인한다.

## 접근성

- 모든 SVG에 `role="img"`와 값 전체를 문장으로 옮긴 `aria-label`을 둔다. 예: ‘전후 비교, 높을수록 좋음. 자기효능감 사전 54점, 사후 68점, +14점 개선.’
- 막대, 점, 칸, 띠에는 `title`을 달아 마우스를 올리면 값을 보여 준다.
- 색만으로 구분하지 않는다. 증감은 +/−와 ▲▼, 목표는 ‘달성’ 문구, 시리즈는 범례 글자를 함께 쓴다. 상태 글자는 흰 바탕 대비 4.5:1 이상인 초록(#15803d)과 주황(--orange)을 쓴다.
- 도형 위에 놓이는 이름표에는 흰 테두리를 둘러 겹쳐도 읽히게 한다.
- 글자색과 격자선은 `--ink`, `--muted`, `--line` 변수를 따르므로 웹 라이브러리의 야간 모드 변수에도 맞춰진다.

## 인쇄

charts.html은 A4 세로 5쪽이다. 쪽마다 본문 끝을 1033px 이내로, 푸터와의 간격을 20px 이상으로 맞췄다. 인쇄 버튼에서 A4 세로, 배율 100%, 여백 없음, 배경 그래픽 켜기, 머리글·바닥글 끄기로 저장한다. 도표는 SVG라 배율과 관계없이 선명하고, 동작 효과가 없어 인쇄 화면과 웹 화면이 같다.

새 문서에 옮길 때는 figure 전체를 복사하고 h3, 속성, figcaption을 함께 바꾼다. 한 쪽에 넣을 높이는 대략 다음과 같다. 반 단 레이더 약 320px, 한 단 누적 영역·폭포 약 290px, 게이지 약 250px, 간트 일정 6개 약 300px, 생키 약 330px.

## 검증

Chrome과 Playwright가 있는 환경에서 저장소 루트에서 실행한다.

```sh
node check-charts.cjs 출력폴더
```

출력 폴더를 생략하면 시스템 임시 폴더의 parkjuim-charts를 쓴다. 다음을 확인하고 쪽별 PNG와 charts.pdf를 남긴다.

1. 17종 샘플이 모두 SVG로 그려지고 aria-label, viewBox가 올바른지, 속성에 NaN이나 Infinity가 없는지
2. 글자가 SVG 밖으로 잘리거나 서로 겹치지 않는지, 문서 안 id가 중복되지 않는지
3. 쪽마다 본문 끝 1033px 이내, 푸터 간격 20px 이상인지
4. 잘못된 입력 26가지가 각각 알맞은 안내를 띄우고, 고친 뒤 다시 그려지는지
5. 340px 폭에서도 숫자 오류 없이 그리거나 폭 안내를 띄우는지
6. 인쇄 PDF 쪽 수가 문서의 쪽 수와 같은지
7. 기존 6종의 SVG가 기준 커밋(기본 2809215, 환경 변수 CHART_BASE로 변경)의 렌더러와 똑같은지
