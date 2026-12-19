# 박주임 발표 서식

- 새 발표 자료를 처음부터 만들 때는 JSON 명세와 `py deck.py 명세.json`을 우선 사용한다. 39종 레이아웃 예시(gallery.html·gallery.pptx·gallery.json)와 레이아웃별 칸 목록(references/ppt-layouts.md, `py deck.py --list` 또는 `--catalog`)을 참고해 명세를 작성하면 편집 가능한 PPTX와 웹 미리보기 HTML을 같은 좌표로 함께 생성한다.
- 생성한 PPTX는 `py preview.py 발표.pptx --check`로 슬라이드별 PNG·모아 보기(contact.png)와 PowerPoint 글자 넘침을 점검한다.
- 기본 8장과 별개로 layouts.html 및 layouts.pptx에서 15가지 서식을 고른다. 사진형 표지, 비대칭 분할, 핵심 문장, 대형 숫자, 인터뷰, 문제와 해결, 전후 비교, 순환, 피라미드, 연혁, 사진 분할, 벤다이어그램, 연구 결과, 질문, QR 안내 순서다. 실제 자료가 없는 사진과 인용은 대체할 위치를 확인한다.
- plots.pptx에서 필요한 도표를 복사한다. 레이더, 게이지, 누적 영역, 인구 피라미드, 버블, 전후 비교는 데이터 편집이 가능하다. 피라미드 왼쪽 값은 음수로 넣는다. 히트맵, 워터폴, 간트, 생키, 아이콘은 도형과 숫자를 함께 수정한다. 예시 수치와 본문이 일치하는지 확인한다.
- 16:9 원본은 표지, 목차, 핵심 지표, 세로 막대, 도넛, 예산표, 절차, 마무리 질문 8장이다. 요청에 필요한 장만 사용하고 수치와 출처를 모두 교체한다. 실제값이 없으면 임의로 채우지 않는다.
- 설치 폴더의 build.py를 편집하고 python build.py로 parkjuim.pptx와 index.html을 함께 생성한다. python-pptx 1.0 이상이 필요하다. 재생성은 두 파일을 덮어쓰므로 사용자가 수정한 기존 자료는 보존한다. 슬라이드 수가 바뀌면 쪽번호, 배경과 레이아웃도 확인한다.
- 좌표계는 1280×720이다. text, box, person, chart, table로 원본 폰트와 점토 스타일을 유지한다. 차트는 예시 축 범위와 데이터 개수에 맞춰져 있으므로 데이터가 달라지면 웹 표시와 PPTX 축 및 범례를 함께 조정한다.
- 브라우저 글꼴은 로컬 Pretendard다. PPTX는 설치된 Pretendard를 사용한다. 실제 장수, 슬라이드 밖으로 넘치는 요소, 차트의 근거와 단위, PPTX 내 편집 가능 여부를 확인한다.

- build.py의 effects 목록으로 장별 전환을 지정한다. fade, push, split, wipe, diamond, cover, zoom, none 중 고른다. 목록은 순환하며 PPTX와 웹 기본값에 함께 반영된다. 웹에서 고른 효과는 다운로드 파일에 저장되지 않는다.
- 장 전환과 별도로 build.py에서 대상 생성 직후 cue(kind, delay, count)를 호출한다. delay는 밀리초, count는 직전에 생성한 PPT 개체 수다. 카드 묶음은 lift, 핵심 숫자는 number, 문구는 focus, 캐릭터는 float, 표는 budget, 차트는 graph 또는 ring으로 지정한다. 웹에서 여러 요소를 사용하는 차트는 parts로 실제 웹 요소 수를 전달한다. 웹 전용 도넛 조각 분리와 밑줄은 PPTX에서 차트 전체 이동 및 텍스트 확대에 대응한다. 차트나 표를 이미지로 변환하지 않는다.
