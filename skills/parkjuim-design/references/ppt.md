# 박주임 발표 서식

## 요청을 명세로 옮기기

“디지털 교육 결과를 포레스트 템플릿, 페이드 전환, 떠오르기 효과로 만들어 줘”라고 하면 명세 최상위에 `"template":"forest", "transition":"fade", "animation":"lift"`를 넣는다. 아래 한국어 이름도 그대로 쓸 수 있다. 장수는 요청과 내용에 맞춘다. 디자인을 고른 후 표지·본문·차트·표 등 필요한 레이아웃만 조합한다.

| 구분 | 선택할 수 있는 값 |
|---|---|
| template | 클레이(clay), 네이비 브리핑(navy), 포레스트(forest), 코랄 포스터(coral), 모노 에디토리얼(mono), 라일락 스튜디오(iris), 오션 웨이브(ocean), 레몬 노트(lemon), 로즈 레터(rose), 브릭 아카이브(brick) |
| transition | 페이드(fade), 밀어내기(push), 가운데 열기(split), 닦아내기(wipe), 다이아몬드(diamond), 덮기(cover), 확대(zoom), 없음(none) |
| animation | 자동(auto), 떠오르기(lift), 옆으로 이동(slide), 강조 확대(focus), 회전(spin), 없음(none) |

기본은 클레이, 페이드, 자동이다. 전환을 생략한 경우에만 간지는 밀어내기를 쓴다. 자동은 레이아웃별 기존 효과를 유지한다. 요소 효과를 지정하면 각 장의 기존 강조 대상과 순서를 유지하며 동작을 바꾼다. 장별 transition과 animation이 전체 설정보다 우선한다. animate가 false이면 요소 효과가 꺼진다. 여러 전환이나 여러 요소 효과를 요청하면 해당 장에 나눠 지정한다.

## 새 발표 자료: JSON 명세 → deck.py

새 발표는 JSON 명세 한 개로 만든다. 레이아웃 39종이 기존 클레이 색·그림자·Pretendard·쪽번호·전환과 요소 효과를 그대로 쓰고, 글이 칸보다 길면 줄을 나누거나 글자를 줄인다. 편집 가능한 PPTX(차트는 데이터 편집 가능)와 같은 좌표의 웹 미리보기 HTML이 함께 나온다.

1. `node scripts/install-assets.js ppt DIR`로 서식을 설치한다. DIR에 deck.py, clay.py, preview.py, templates.html(템플릿 10종), gallery.html(장별 구성 39종), sample.json(12장 예시 명세), art/(박주임 그림·아이콘)가 생긴다.
2. 자료를 읽고 장마다 독자가 얻을 답 한 가지를 정한다. 제목(heading)은 주제어가 아니라 결론 문장으로 쓴다(“월별 참여 현황” 대신 “6월 연인원은 3월보다 12명 늘었습니다”).
3. references/selection.md로 표현을 고르고 references/ppt-layouts.md에서 레이아웃과 칸을 확인해 `발표.json`을 쓴다. sample.json을 복사해 고치는 것이 가장 빠르다.
4. `py deck.py 발표.json`을 실행한다. 명세 옆 `발표/` 폴더에 발표.pptx, 발표.html, assets/가 생긴다. 명세 오류는 몇 번째 장의 어느 칸인지 한국어로 알려 준다.
5. 출력의 “확인할 점”을 모두 처리한다: 넘침(글을 줄이거나 장을 나눔), 축소(제목·숫자가 크게 줄었으면 글을 줄임), 채울 자리(대괄호), 교체할 사진 자리, 같은 레이아웃 세 장 연속.
6. `py preview.py 발표/발표.pptx --check`로 PowerPoint 화면을 PNG로 만들고 글자 넘침을 PowerPoint 글꼴로 다시 잰다. `preview/contact.png`를 열어 전체 흐름을, 걸리는 장은 slide-NN.png를 직접 본다. PowerPoint가 없으면 LibreOffice로 그림만 만들고, 둘 다 없으면 발표.html을 브라우저로 연다.
7. 사용자에게 PPTX와 HTML 경로, 남은 대괄호·사진 자리를 알린다.

### 명세 형식

```json
{
  "title": "어르신 디지털 배움터 운영 결과",
  "kind": "사업 결과 보고",
  "brand": "기관 이름   /   발표 종류",
  "footer": "기관  ·  자료 기준     /     발표 제목",
  "transition": "fade",
  "slides": [
    {"layout": "cover", "title": "손안의 세상을 여는", "highlight": "디지털 배움터", "subtitle": "…", "meta": "2026년 4월~9월"},
    {"layout": "kpi", "heading": "어르신 48명이 12주 과정을 마쳤습니다", "main": {"label": "수료자", "value": "48명"}, "items": [{"label": "운영 회차", "value": "24회"}], "notes": "발표자 메모"}
  ]
}
```

- 덱 칸: `title`(웹 제목·기본 바닥글), `kind`(표지 이름표), `brand`(오른쪽 위, 없으면 비움), `footer`, `transition`(생략 시 fade, 간지는 push), `animate`(false면 요소 효과 없음), `output`(파일 이름).
- 장 칸: `layout`, `label`(왼쪽 위 이름표. 없으면 마지막 간지 제목 → 레이아웃 이름), `heading`, `notes`(발표자 메모), `transition`(fade, push, split, wipe, diamond, cover, zoom, none), `animate`.
- 사진은 명세 파일 기준 경로로 넣는다(`"photo": "사진/모임.jpg"`). 칸 비율에 맞게 잘리며 `focus: [가로, 세로]`(0~1)로 살릴 곳을 정한다. 사진이 없으면 ‘그림 바꾸기’로 바꿀 자리가 들어간다.
- 숫자 칸(values, value·target)은 JSON 숫자로, 보여 줄 숫자(value: "24명")는 글자로 쓴다. 막대·도넛 값은 0 이상이어야 한다.

### 구성 원칙

- 10~15분 발표는 8~12장이 알맞다. 표지 → 목차(또는 핵심 문장) → 장마다 결론 하나 → 마무리 질문이나 질의응답 순서를 기본으로 한다.
- 같은 레이아웃을 세 장 잇지 않는다. 숫자는 kpi·big-number·bar 등, 글은 split·cards·compare·steps 등으로 번갈아 쓴다. 장이 7장 이상이면 section 간지나 agenda(current)로 위치를 알려 준다.
- 한 장에는 숫자 카드·차트·표 중 하나만 크게 둔다. 같은 숫자를 다른 장에서 되풀이하지 않는다.
- 차트는 bar(시간 순서), hbar(이름이 긴 항목·순위), line(시점 6개 이상·여러 계열), donut(합계가 맞는 구성비 2~5조각), compare-bars(사전·사후), table(정확한 값), progress(목표 대비)에서 고른다. 단위와 출처(source)를 넣는다.
- 실제 자료에 없는 수치·인용·사진 설명은 만들지 않고 `[자료 확인 필요]`처럼 대괄호로 남긴다. quote에는 확인한 원문만 넣는다. 실명·연락처·상담 내용은 넣지 않는다.
- 글은 짧게: 제목 한 줄(45px, 길면 38px까지 줄고 그다음 두 줄), 카드 설명 두세 줄. “축소” 보고가 많으면 글을 줄이거나 장을 나눈다.
- 레이아웃에 없는 장이 꼭 필요하면 아래의 build.py 방식(clay.py 함수 text·para·box·chart 등)으로 한 장을 따로 만들거나, deck.py에 `@layout`을 더한다.

## 기존 예제 서식
- 기본 8장과 별개로 layouts.html 및 layouts.pptx에서 15가지 서식을 고른다. 사진형 표지, 비대칭 분할, 핵심 문장, 대형 숫자, 인터뷰, 문제와 해결, 전후 비교, 순환, 피라미드, 연혁, 사진 분할, 벤다이어그램, 연구 결과, 질문, QR 안내 순서다. 실제 자료가 없는 사진과 인용은 대체할 위치를 확인한다.
- plots.pptx에서 필요한 도표를 복사한다. 레이더, 게이지, 누적 영역, 인구 피라미드, 버블, 전후 비교는 데이터 편집이 가능하다. 피라미드 왼쪽 값은 음수로 넣는다. 히트맵, 워터폴, 간트, 생키, 아이콘은 도형과 숫자를 함께 수정한다. 예시 수치와 본문이 일치하는지 확인한다.
- 16:9 원본은 표지, 목차, 핵심 지표, 세로 막대, 도넛, 예산표, 절차, 마무리 질문 8장이다. 요청에 필요한 장만 사용하고 수치와 출처를 모두 교체한다. 실제값이 없으면 임의로 채우지 않는다.
- 설치 폴더의 build.py를 편집하고 python build.py로 parkjuim.pptx와 index.html을 함께 생성한다. python-pptx 1.0 이상이 필요하다. 재생성은 두 파일을 덮어쓰므로 사용자가 수정한 기존 자료는 보존한다. 슬라이드 수가 바뀌면 쪽번호, 배경과 레이아웃도 확인한다.
- 좌표계는 1280×720이다. text, box, person, chart, table로 원본 폰트와 점토 스타일을 유지한다. 차트는 예시 축 범위와 데이터 개수에 맞춰져 있으므로 데이터가 달라지면 웹 표시와 PPTX 축 및 범례를 함께 조정한다.
- 브라우저 글꼴은 로컬 Pretendard다. PPTX는 설치된 Pretendard를 사용한다. 실제 장수, 슬라이드 밖으로 넘치는 요소, 차트의 근거와 단위, PPTX 내 편집 가능 여부를 확인한다.

- build.py의 effects 목록으로 장별 전환을 지정한다. fade, push, split, wipe, diamond, cover, zoom, none 중 고른다. 목록은 순환하며 PPTX와 웹 기본값에 함께 반영된다. 웹에서 고른 효과는 다운로드 파일에 저장되지 않는다.
- 장 전환과 별도로 build.py에서 대상 생성 직후 cue(kind, delay, count)를 호출한다. delay는 밀리초, count는 직전에 생성한 PPT 개체 수다. 카드 묶음은 lift, 핵심 숫자는 number, 문구는 focus, 캐릭터는 float, 표는 budget, 차트는 graph 또는 ring으로 지정한다. 웹에서 여러 요소를 사용하는 차트는 parts로 실제 웹 요소 수를 전달한다. 웹 전용 도넛 조각 분리와 밑줄은 PPTX에서 차트 전체 이동 및 텍스트 확대에 대응한다. 차트나 표를 이미지로 변환하지 않는다.
