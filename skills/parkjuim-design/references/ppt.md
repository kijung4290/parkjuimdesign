# 박주임 발표 서식
- 16:9 원본은 표지, 목차, 핵심 지표, 세로 막대, 도넛, 예산표, 절차, 마무리 질문 8장이다. 요청에 필요한 장만 사용하고 수치와 출처를 모두 교체한다. 실제값이 없으면 임의로 채우지 않는다.
- 설치 폴더의 build.py를 편집하고 python build.py로 parkjuim.pptx와 index.html을 함께 생성한다. python-pptx 1.0 이상이 필요하다. 재생성은 두 파일을 덮어쓰므로 사용자가 수정한 기존 자료는 보존한다. 슬라이드 수가 바뀌면 쪽번호, 배경과 레이아웃도 확인한다.
- 좌표계는 1280×720이다. text, box, person, chart, table로 원본 폰트와 점토 스타일을 유지한다. 차트는 예시 축 범위와 데이터 개수에 맞춰져 있으므로 데이터가 달라지면 웹 표시와 PPTX 축 및 범례를 함께 조정한다.
- 브라우저 글꼴은 로컬 Pretendard다. PPTX는 설치된 Pretendard를 사용한다. 실제 장수, 슬라이드 밖으로 넘치는 요소, 차트의 근거와 단위, PPTX 내 편집 가능 여부를 확인한다.

- build.py의 effects 목록으로 장별 전환을 지정한다. fade, push, split, wipe, diamond, cover, zoom, none 중 고른다. 목록은 순환하며 PPTX와 웹 기본값에 함께 반영된다. 웹에서 고른 효과는 다운로드 파일에 저장되지 않는다.
- 장 전환과 별도로 build.py에서 대상 생성 직후 cue(kind, delay, count)를 호출한다. delay는 밀리초, count는 직전에 생성한 PPT 개체 수다. 카드 묶음은 lift, 핵심 숫자는 number, 문구는 focus, 캐릭터는 float, 표는 budget, 차트는 graph 또는 ring으로 지정한다. 웹에서 여러 요소를 사용하는 차트는 parts로 실제 웹 요소 수를 전달한다. 웹 전용 도넛 조각 분리와 밑줄은 PPTX에서 차트 전체 이동 및 텍스트 확대에 대응한다. 차트나 표를 이미지로 변환하지 않는다.
