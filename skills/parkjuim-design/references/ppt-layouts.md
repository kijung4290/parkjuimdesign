# 레이아웃 칸 목록

`py deck.py --catalog`로 만든 표다. 칸 앞의 *는 꼭 넣어야 하는 칸이다. 모든 장에 `label`(왼쪽 위 이름표), `notes`(발표자 메모), `transition`, `animate`(false면 요소 효과 없음)를 쓸 수 있다.

## cover · 표지

발표 첫 장. 첫 줄 제목, 크게 강조할 말, 부제와 날짜.

- `title` *첫 줄 제목 (highlight가 없으면 두 줄까지)
- `highlight` 크게 강조할 말 (짧게)
- `subtitle` 부제
- `meta` 날짜·기관 등
- `person` 박주임 그림 번호 1~14 (기본 2), false면 빼고 도형만

## cover-photo · 사진 표지

어두운 바탕 위 사진 한 장을 가득 채운 표지.

- `title` *첫 줄 제목
- `highlight` 크게 강조할 말
- `subtitle` 부제
- `meta` 날짜·장소
- `photo` 사진 파일 경로 (없으면 교체용 자리)
- `focus` [가로, 세로] 사진에서 살릴 중심, 0~1 (기본 [0.77, 0.44])

## agenda · 목차

발표 순서 2~6개. current로 지금 다룰 순서를 강조하면 간지 대신 쓸 수 있다.

- `heading` 제목 (기본: 오늘 살펴볼 내용)
- `items` *[{title, desc, pages}] 2~6개
- `current` 강조할 순서 번호 (0부터)

## section · 간지

큰 번호와 장 제목. 뒤 장들의 왼쪽 위 이름표가 이 제목으로 바뀐다.

- `title` *장 제목
- `number` 큰 번호 (기본: 간지 순서 01, 02 …)
- `desc` 한두 문장 설명
- `dark` true면 어두운 바탕

## statement · 핵심 문장

결론 한 문장을 가운데 크게. 근거 한 줄과 출처.

- `text` *첫 줄
- `highlight` 강조할 둘째 줄 (없으면 text를 세 줄까지 나눔)
- `note` 근거 한 줄
- `source` 출처·기준

## closing · 마무리 질문

어두운 바탕의 마지막 질문이나 다짐.

- `text` *첫 줄
- `highlight` 강조할 둘째 줄
- `note` 설명 한두 문장
- `person` 박주임 그림 번호 (기본 4), false면 뺌

## qna · 질의응답

어두운 바탕의 질문 받기 장.

- `text` 첫 줄 (기본: 궁금한 점을)
- `highlight` 둘째 줄 (기본: 편하게 물어 주세요)
- `note` 안내 한 줄
- `contact` 담당·문의 방법
- `person` 박주임 그림 번호 (기본 2)

## kpi · 핵심 지표

대표 숫자 하나를 큰 판에, 보조 숫자 1~3개를 오른쪽에.

- `heading` *제목 (결론 문장)
- `main` *{label, value, note} 대표 지표
- `items` *[{label, value, note}] 1~3개

## kpi-cards · 지표 카드

같은 무게의 숫자 2~4개를 카드로 나란히.

- `heading` *제목
- `cards` *[{label, value, note, icon}] 2~4개 (icon은 아이콘 이름)

## big-number · 대형 숫자

숫자 하나가 결론일 때. 오른쪽에 비교 카드와 변화량을 둘 수 있다.

- `title` *숫자 위 설명
- `value` *큰 숫자 (짧게, 예: 79%)
- `desc` 숫자 아래 한 문장
- `source` 출처·기준
- `compare` {label, value, note} 비교 카드
- `change` {label, value} 변화량

## bar · 세로 막대

기간별 추이나 항목 크기 비교 (2~8개). 오른쪽에 요약 숫자를 둘 수 있다.

- `heading` *제목 (결론 문장)
- `labels` *항목 이름 2~8개
- `values` *값 (labels와 같은 개수)
- `unit` 단위 (명, 회, 만 원)
- `max` 축 최댓값 (기본: 자동)
- `series` 자료 이름 (PPTX 데이터 편집 창에 보임)
- `highlight` 강조할 막대 번호 (0부터). 없으면 시간 순서처럼 점점 진하게
- `side` {label, value, desc} 오른쪽 요약
- `source` 출처·기준

## hbar · 가로 막대

이름이 긴 항목이나 순위 비교 (2~8개). 기본으로 큰 값부터 정렬한다.

- `heading` *제목
- `labels` *항목 이름 2~8개
- `values` *값
- `unit` 단위
- `max` 축 최댓값 (기본: 자동)
- `sort` false면 입력 순서 그대로 (기본 큰 값부터)
- `highlight` 강조할 항목 이름
- `side` {label, value, desc} 오른쪽 요약
- `source` 출처·기준

## line · 꺾은선

시간에 따른 변화 (3~12개 시점, 계열 1~3개).

- `heading` *제목
- `labels` *시점 이름 3~12개
- `series` *[{name, values}] 1~3개
- `unit` 단위
- `max` 축 최댓값 (기본: 자동, %는 100)
- `side` {label, value, desc} 오른쪽 요약
- `source` 출처·기준

## donut · 도넛

전체에서 차지하는 비율 (2~5조각). 합계가 맞는 자료만 쓴다.

- `heading` *제목
- `total_label` 합계 이름 (기본: 합계)
- `total` 합계 표시 (기본: 값을 더해 단위를 붙임)
- `items` *[{label, value}] 2~5개
- `unit` 단위
- `source` 출처·기준

## compare-bars · 묶은 막대

같은 항목을 두세 집단·시점으로 비교 (사전·사후 등).

- `heading` *제목
- `labels` *항목 이름 2~6개
- `series` *[{name, values}] 2~3개
- `unit` 단위
- `max` 축 최댓값 (5점 척도면 5)
- `side` {label, value, desc} 오른쪽 요약
- `source` 출처·기준

## table · 표

정확한 수치 비교. 첫 줄은 머리글, total이 true면 마지막 줄을 합계로 강조.

- `heading` *제목
- `columns` *머리글 2~6칸
- `rows` *[[...]] 1~8줄 (columns와 같은 칸 수)
- `total` true면 마지막 줄이 합계
- `note` 표 아래 설명

## progress · 목표 달성률

목표 대비 실적 2~5개를 막대로.

- `heading` *제목
- `items` *[{label, value, target, unit, note}] 2~5개 (value·target은 숫자)

## funnel · 깔때기

단계마다 줄어드는 인원 (3~5단계, 위에서 아래로).

- `heading` *제목
- `stages` *[{label, value, note}] 3~5단계 (value는 숫자)
- `unit` 단위 (기본 명)

## split · 비대칭 분할

왼쪽 판에 주장, 오른쪽에 근거 2~4개.

- `kicker` 판 위 작은 제목
- `claim` *판에 크게 쓸 주장 (세 줄까지 자동으로 나눔)
- `note` 판 아래 출처
- `points` *[{title, desc}] 2~4개

## cards · 카드

같은 무게의 항목 2~4개를 아이콘·번호와 함께.

- `heading` *제목
- `cards` *[{icon, title, desc}] 2~4개 (icon이 없으면 번호)

## checklist · 확인 목록

할 일·준비물·점검 항목 3~8개. done으로 완료 여부를 표시.

- `heading` *제목
- `items` *[{title, desc, done}] 3~8개 (done: true 완료, false 남음, 없으면 번호)
- `columns` 1 또는 2 (기본: 5개 이상이면 2)

## compare · 문제와 해결

두 상황을 나란히: 문제와 해결, 지금과 다음, 안과 밖.

- `heading` *제목
- `left` *{tag, title, points[]} 왼쪽
- `right` *{tag, title, points[]} 오른쪽
- `tones` ["red","green"] (기본) 또는 ["blue","green"], ["gray","blue"]
- `arrow` false면 가운데 화살표를 뺌

## before-after · 전후 비교

같은 지표의 전과 후 2~4줄.

- `heading` *제목
- `before` 왼쪽 제목 (기본: 이전)
- `after` 오른쪽 제목 (기본: 이후)
- `rows` *[{label, before, after}] 2~4줄
- `note` 아래 설명·출처

## matrix · 2×2 매트릭스

두 기준으로 나눈 네 칸 (우선순위, 유형 분류).

- `heading` *제목
- `x` *[낮은 쪽, 높은 쪽, 축 이름] 가로축
- `y` *[낮은 쪽, 높은 쪽, 축 이름] 세로축
- `cells` *[{title, desc}] 4개: 왼쪽 위, 오른쪽 위, 왼쪽 아래, 오른쪽 아래
- `highlight` 강조할 칸 번호 0~3

## process · 운영 절차

차례대로 일어나는 단계 3~6개를 선 위에 번갈아.

- `heading` *제목
- `steps` *[{title, desc}] 3~6개
- `note` 아래 한 줄 설명

## steps · 단계 카드

카드와 화살표로 잇는 단계 3~5개. 단계마다 설명이 길 때.

- `heading` *제목
- `steps` *[{title, desc, icon}] 3~5개
- `note` 아래 한 줄 설명

## cycle · 순환

되풀이되는 단계 3~5개를 고리로. 오른쪽에 단계 설명.

- `heading` *제목
- `center` 고리 가운데 글자 (기본: 순환)
- `steps` *[{title, desc}] 3~5개

## timeline · 연혁

해마다·달마다 있었던 일 3~6줄. 한 줄을 강조.

- `heading` *제목
- `rows` *[{when, title, desc}] 3~6줄
- `highlight` 강조할 줄 번호 (기본 마지막)

## roadmap · 로드맵

기간별 계획 3~4단계. 지금 단계를 강조.

- `heading` *제목
- `phases` *[{period, title, items[]}] 3~4단계
- `current` 지금 단계 번호 (0부터)

## gantt · 일정표

여러 일이 겹치는 기간 (2~8줄, 기간 3~12칸).

- `heading` *제목
- `periods` *기간 이름 3~12칸 (예: 3월, 4월)
- `tasks` *[{name, start, end, owner}] 2~8줄 (start·end는 periods 번호, 0부터, 끝 칸 포함)
- `now` 지금 칸 번호 (빨간 선)

## pyramid · 피라미드

아래가 넓은 단계 구조 3~4층. levels는 꼭대기부터 적는다.

- `heading` *제목
- `levels` *[{label, title, desc}] 3~4층, 꼭대기부터 아래로 (label은 도형 안 짧은 말)

## venn · 벤다이어그램

두세 주체가 겹치는 곳. 가운데에 함께 만드는 것.

- `heading` *제목
- `sets` *[{name, desc}] 2~3개
- `center` 겹친 곳 이름 (짧게)
- `conclusion` 오른쪽 아래 결론 한 줄

## quote · 인터뷰

확인한 원문 인용과 말한 사람. 사진이나 박주임 그림과 함께.

- `quote` *확인한 원문 그대로 (없으면 [원문 확인 필요]처럼 대괄호로 남김)
- `speaker` 말한 사람 (익명·비식별 가능)
- `photo` 사진 경로 (없으면 교체용 자리)
- `person` 사진 대신 쓸 박주임 그림 번호
- `note_title` 아래 상자 제목
- `note` 아래 상자 설명 (녹취 날짜·동의 여부 등)

## photo-split · 사진 분할

현장 사진 1~3장과 짧은 설명.

- `heading` *제목
- `photos` *[{src, caption, focus}] 1~3장 (src가 없으면 교체용 자리)

## photo-text · 사진과 설명

사진 한 장 옆에 제목·문단·짧은 항목.

- `heading` *제목
- `photo` 사진 경로 (없으면 교체용 자리)
- `caption` 사진 위 짧은 설명
- `title` 오른쪽 작은 제목
- `text` 문단
- `points` 짧은 항목 배열 (4개까지)
- `side` right면 사진을 오른쪽에 (기본 left)
- `focus` [가로, 세로] 사진 중심

## people · 사람 소개

함께하는 사람·역할 2~4명. 사진 대신 박주임 그림을 쓸 수 있다.

- `heading` *제목
- `people` *[{name, role, desc, photo, person}] 2~4명 (photo 또는 person 번호)

## qr · QR 안내

QR 코드와 여는 방법 1~3단계.

- `heading` *제목
- `url` *QR에 담을 주소 (62바이트까지)
- `show` 아래 상자에 보일 주소 (기본: url에서 https:// 뺀 값)
- `steps` [{title, desc}] 1~3단계 (기본: 카메라 → 주소 열기 → 자료 보기)

## schedule · 행사 일정

시간표 3~7줄. 지금 순서를 강조.

- `heading` *제목
- `rows` *[{time, title, desc, who}] 3~7줄
- `current` 강조할 줄 번호

## text · 본문

설명이 필요한 장. 문단 1~3개와 오른쪽 강조 상자(또는 박주임 그림).

- `heading` *제목
- `paragraphs` *문단 1~3개 (글자 배열)
- `callout` {label, value, note} 오른쪽 강조 상자
- `person` 오른쪽 박주임 그림 번호 (callout이 없을 때)

아이콘 이름: approve, bell, book, budget, calculator, calendar, camera, chart, chat, clock, document, folder, gift, goal, heart, help, home, idea, list, location, mail, people, person, search

박주임 그림 번호: 1 기본, 2 둥근 안경, 3 윙크, 4 활짝 웃음, 5 집중, 6 깜짝, 7 노트북 업무, 8 발표, 9 고민, 10 서류 확인, 11 돋보기 검색, 12 엄지 척, 13 안내, 14 커피 휴식

