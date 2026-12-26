# 박주임 Clay Kit

무광 점토 느낌으로 맞춘 디자인 키트입니다. 웹앱 UI 57종, A4 문서 서식, 발표 템플릿, 카드뉴스·홍보포스터, 캐릭터 14종과 아이콘 24종, 영상 템플릿을 브라우저에서 바로 보고 가져다 쓸 수 있습니다.

[![박주임 디자인 첫 화면](preview.jpg)](https://kijung4290.github.io/parkjuimdesign/)

| 하고 싶은 일 | 바로 가기 |
|---|---|
| 둘러보기 | [웹에서 보기](https://kijung4290.github.io/parkjuimdesign/) |
| 영상 썸네일 | [썸네일 14종과 프롬프트 보기](https://kijung4290.github.io/parkjuimdesign/video/thumbnails/) · [제작 가이드](skills/parkjuim-design/references/video-thumbnail.md) |
| AI 도구에 스킬로 설치하기 | [스킬 ZIP 받기(약 38MB)](https://github.com/kijung4290/parkjuimdesign/releases/latest/download/parkjuim-design.zip) · [설치 방법](#codex에서-사용하기) |
| 영상 편집본 받기 | [한국어](https://github.com/kijung4290/parkjuimdesign/releases/latest/download/ko.zip) · [English](https://github.com/kijung4290/parkjuimdesign/releases/latest/download/en.zip) · [미니멀](https://github.com/kijung4290/parkjuimdesign/releases/latest/download/minimal.zip) |
| 컴포넌트 하나만 보기 | 주소 뒤에 번호를 붙입니다. 예: [45번 월간 캘린더](https://kijung4290.github.io/parkjuimdesign/#c45) |

[웹에서 보기](https://kijung4290.github.io/parkjuimdesign/) · [캐릭터 14종과 아이콘 24종](art.html) · [3D 레퍼런스 · 캐릭터 · 아이콘 28종](3d.html) · [카드뉴스 키트 8종](cardnews.html) · [홍보포스터 키트 12종](poster.html)

<img src="avatars/park-1.svg" width="150" alt="기본"> <img src="avatars/park-2.svg" width="150" alt="안경">

[PPT 템플릿 10종](https://kijung4290.github.io/parkjuimdesign/docs_set/ppt/templates.html) · [장별 레이아웃 PPTX](docs_set/ppt/gallery.pptx) · [문서 서식](https://kijung4290.github.io/parkjuimdesign/docs_set/index.html) · [사업계획서](docs_set/plan.html) · [원페이지 기획서](https://kijung4290.github.io/parkjuimdesign/docs_set/onepage.html) · [회의록](docs_set/minutes.html) · [주민 안내문](docs_set/invite.html) · [도표 17종](https://kijung4290.github.io/parkjuimdesign/docs_set/charts.html) · [A4 인쇄 예시](docs_set/preview.pdf) · [Codex 스킬 ZIP](https://github.com/kijung4290/parkjuimdesign/releases/latest/download/parkjuim-design.zip)

## 영상

[클레이 모션그래픽 한국어](video/index.html#ko) · [English](video/index.html#en) · [미니멀 영상(흰 배경·스크린캐스트)](video/index.html#minimalSection) · [편집용 프로젝트 사용법](video/README.md)

웹앱 키트와 같은 무광 점토 질감, 3D 점토 박주임 캐릭터 14종·아이콘 24종, 음성·대본 모음에 맞춰 입 모양·눈 깜빡임·동작을 바꾸는 **토킹 박주임 PiP(`talkingParkPip`)**, **[유튜브 상황별 자막 8종](video/index.html#youtubeCaptions)**과 기존 클레이 6종, 고정·모션 효과 7종, 24가지 모션그래픽 기법(`MOTION_24.md`: 디즈니 12원칙·스태거+블러·패럴랙스·하드 컷·돌리 줌·매치 컷·타입라이터·모션 블러·비네팅·스톱모션 프레임 드랍), 피치 변주 미키마우징 효과음과 BGM 오디오 더킹, 직접 촬영 영상용 클레이 PiP(`assets/footage/`)와 유튜브 고클릭률 썸네일이 담긴 32초 예제를 확인하고 언어별 MP4·썸네일·편집용 ZIP을 내려받을 수 있다. 두 언어 모두 1920×1080, 초당 30프레임이다. 처음 2초는 표지이고 이어지는 여섯 장면은 5초씩이다.

**미니멀 영상 템플릿**은 순백색 배경 정중앙에 Pretendard Thin·ExtraLight 단어 1~2개만 띄운 정지 제목 카드와 줌·자막·화살표 없이 커서 이동과 클릭만 보이는 스크린캐스트로 구성한다(생활코딩 오리엔테이션 스타일). `script.json` 하나로 장면을 만들고, `assets/screencast.mp4`와 `assets/voice/*.mp3`를 넣으면 장면 길이가 녹화·음성에 맞춰진다. [안내](video/minimal/README.md) · [스타일 기준과 AI 프롬프트](video/minimal/STYLE.md)

## 새로 추가한 서식

- [실무 도구 43~57번](index.html#tools)은 검색, 일정, 입력, 파일 선택, 서명, 칸반보드, 채팅을 브라우저 안에서 시연한다. 개인 자료를 넣지 않고 가상 데이터로 확인한다.
- [문단과 각주](docs_set/patterns.html)는 자동 목차, 사진과 캡션, 인용, 비교표와 부록을 담은 A4 3쪽 예시다.
[발표 템플릿 10종](docs_set/ppt/templates.html)에서 표지를 선택하고 내용·전환·요소 효과를 지정해 요청문을 복사한다. 기관 소개·안건 회의·사업 제안·행사 안내·조사 결과·참여 워크숍·사업 성과보고·실습 교육·후원 제안·연간 결산마다 발표 순서와 예시 JSON이 다르다. PPT에 박주임 캐릭터는 넣지 않는다. [장별 레이아웃 39종](docs_set/ppt/gallery.html)은 모든 템플릿에 공통으로 쓸 수 있다. 상황별 10종에서 전환 재생과 강조 재생(R)을 확인한 후 **효과 적용 PPTX**를 누르면 선택한 동작이 저장된다. 입력한 주제는 요청문에만 사용한다.

‘강조’에서 맞춤 강조를 고르면 제목에 밑줄을 긋고, 도표를 확대하고, 핵심 숫자를 0부터 올린다. 도표 펼치기와 형광펜도 따로 선택할 수 있다. [사업 성과보고로 강조 체험](docs_set/ppt/demo-ocean.html?emphasis=smart&animation=none&play=highlight)에서 R 키로 반복 재생한다.
- [자료에 맞는 표현 선택](skills/parkjuim-design/references/selection.md)은 문단, 도표, 슬라이드를 고르는 스킬의 기준이다.
- [클레이 홍보포스터 키트 12종](poster.html)은 `dist/clay-poster.js`로 캐릭터 없이 깔끔한 에디토리얼 타이포그래피·점토 카드·3D 아이콘/도형과 타이포그래피·콜라주·티켓 등 새 레이아웃으로 행사·모집·특강·캠페인·공지·밤모드 포스터를 실시간 편집하고 A4/A3 인쇄(`1240×1754`)·SNS(`1080×1440`) 고화질 PNG 및 PDF 인쇄를 지원한다. `node scripts/install-assets.js poster DIR`로 설치한다.
- [클레이 카드뉴스 키트 8종](cardnews.html)은 `dist/clay-cardnews.js`로 캐릭터 없이 깔끔한 인스타그램(4:5 · 1080×1350)과 정사각형(1:1 · 1080×1080) 8장 카드뉴스(표지·공감·핵심수치·3단계·전후비교·체크리스트·일정안내·밤모드 마무리)를 브라우저에서 실시간 편집하고 고화질 PNG로 1클릭 일괄 저장한다. `node scripts/install-assets.js cardnews DIR`로 설치한다.
- [3D 디자인 레퍼런스 · 오브젝트 키트 28종](3d.html)은 `dist/clay-3d-kit.js`(Zero-WebGL · 오프라인)로 웹앱·영상·도표·캐릭터·아이콘 실전 레퍼런스 12종과 3D 박주임 캐릭터 4종, 3D 업무 아이콘 8종, 3D 기하·모션 조형 16종(6색·5종 모션·360° 회전·1024px 투명 PNG·낮/밤 조명 자동 연동)을 제공한다. `node scripts/install-assets.js web DIR 3d` 또는 `assets DIR 3d`로 설치한다.
- [캐릭터와 아이콘](art.html)은 SVG와 투명 PNG를 함께 제공한다. 저장소에서 `node art.cjs`로 동작과 아이콘 SVG를 생성하고 `node render-art.cjs`로 PNG를 내보낸다. 먼저 `node build.cjs`로 얼굴 6종을 생성한다.

## Codex에서 사용하기

ZIP 안의 parkjuim-design 폴더를 사용자 홈의 .codex/skills 아래에 푼다. SKILL.md와 assets, scripts가 같은 폴더 안에 있어야 한다. 새 세션에서 아래와 같이 요청한다. 자산 복사에는 Node.js 18 이상을 사용한다.

- `$parkjuim-design으로 주간 업무 대시보드를 만들고 안경 쓴 박주임을 넣어줘.`
- `$parkjuim-design으로 첨부 자료를 A4 결과 보고서로 작성하고 차트와 PDF를 만들어줘.`

스킬은 짧은 사용 지침과 컴포넌트 목록만 먼저 읽고 설치 스크립트로 파일을 복사한다. 저장소를 복제했다면 아래 명령으로 직접 사용할 수 있다.

```sh
node skills/parkjuim-design/scripts/install-assets.js web my-app 01 35 park-2
node skills/parkjuim-design/scripts/install-assets.js assets my-components 01 35
node skills/parkjuim-design/scripts/install-assets.js doc my-report results
node skills/parkjuim-design/scripts/install-assets.js ppt my-slides
node skills/parkjuim-design/scripts/install-assets.js web my-tools 43 45 48 park-7 icon-calendar
node skills/parkjuim-design/scripts/install-assets.js doc my-example patterns
node skills/parkjuim-design/scripts/install-assets.js video my-film-ko ko
node skills/parkjuim-design/scripts/install-assets.js video my-film-en en
```

- ppt는 16:9 발표 자료, web은 새 웹 페이지, assets는 기존 프로젝트용 파일, doc은 독립적인 문서와 로컬 글꼴을 만든다. 대상 파일이 있으면 다른 내용으로 덮어쓰지 않는다.
- [컴포넌트 번호](skills/parkjuim-design/references/components.md)와 [사용법](skills/parkjuim-design/references/web.md)을 참조한다.
- [문서 작성 가이드](docs_set/README.md)에 따라 작성 예시의 문구와 가상 수치를 실제 자료로 바꾼다. 문서용 CSS와 웹앱용 CSS는 분리돼 있다.
- 공개 갤러리의 웹앱 예제는 Pretendard CDN을 사용한다. 문서와 스킬로 생성한 웹 페이지는 로컬 폰트를 사용한다.

## [웹앱 화면 예시](https://kijung4290.github.io/parkjuimdesign/#apps)

40번 메인 페이지에서 모임을 신청하고 같은 예제 안에서 관리자 모드로 전환해 승인한다. 내 신청에서 상태를 확인하고 신청을 취소할 수 있다. 41번은 관리자 모드, 42번은 마이페이지에서 시작한다. 예제별로 가상 데이터를 독립적으로 관리하며 초기화하거나 새로고침하면 원래대로 돌아간다. 실제 사용자 인증과 서버 저장은 포함하지 않는다.

`node skills/parkjuim-design/scripts/install-assets.js web my-workshop 40`으로 세 화면을 포함한 웹앱 예제를 만들 수 있다.

## 예제 사용법

- 코드 보기에서 HTML, CSS, JavaScript 중 필요한 부분을 복사한다. 정적인 예제에는 JavaScript 탭이 없다.
- 전체 코드 또는 HTML 저장을 선택하면 현재 테마를 적용한 단독 페이지를 얻는다. 상단 UI 다운로드는 초기 상태의 라이브러리를 저장한다.
- examples 폴더에는 기본 테마로 만든 57개 독립 HTML 파일이 있다. 작업 완료, 저장, 화면 전환 등의 동작은 로컬 시연용이다.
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


node build.cjs는 dist와 스킬의 컴포넌트 목록도 생성한다. Chrome과 Playwright 환경에서 node check-skill.cjs로 웹, 문서, 자산 복사를 점검한다. 빈 임시 폴더를 만들고 node check-docs.cjs 임시폴더로 서식을 검사한다. PyMuPDF가 설치된 Python으로 python package-skill.py 임시폴더를 실행하면 PDF와 스킬 ZIP을 갱신한다. 인수를 생략하면 영상 편집용 ZIP 세 개와 스킬 ZIP을 `release/`에 만든다. 스킬 ZIP에는 완성 예제 영상 네 개를 넣지 않는다.

첫 화면의 메뉴와 소개는 `layout.html`, 스타일은 `site.css`, 동작은 `site.js`에서 고친다. `index.html`은 빌드 결과라 직접 고치면 다음 빌드에서 사라진다. 흰 글씨를 얹는 배경에는 `--clay-blue-btn`·`--clay-red-btn`을 쓰고, 밝은 `--clay-blue`·`--clay-red`는 장식과 차트에 쓴다.

### ZIP 배포

ZIP은 저장소에 커밋하지 않고 GitHub Releases에 올린다. 사이트의 내려받기 단추는 항상 최신 릴리스를 가리키므로 **릴리스마다 ZIP 네 개를 모두 올린다.** 예전 ZIP 주소는 `404.html`이 최신 릴리스로 보내 준다.

```sh
py -3 package-skill.py
gh release create v1.0.1 release/parkjuim-design.zip release/ko.zip release/en.zip release/minimal.zip --title "v1.0.1"
```

추가 검사는 `node check-site.cjs`, `node check-tools.cjs`, `node check-charts.cjs`, `node check-layouts.cjs`, `node check-deck.cjs`, `node check-kit.cjs`로 실행한다. 마지막 검사는 인수로 압축을 푼 parkjuim-design 폴더 경로를 전달해 설치본도 확인할 수 있다. 발표 서식 폴더에서 `python layouts.py`는 선택형 15장, `python plots.py`는 편집 가능한 도표 11장, `python deck.py 명세.json`은 JSON 명세 기반 발표 자료를 만든다.

## 라이선스

[MIT](LICENSE)입니다. 저작권과 라이선스 문구를 함께 두면 상업적 용도를 포함해 자유롭게 쓰고 고치고 나눌 수 있습니다. 아래 자산은 각자의 조건을 따릅니다.

| 자산 | 조건 |
|---|---|
| Pretendard 글꼴 | [SIL Open Font License 1.1](docs_set/assets/LICENSE.txt) |
| GSAP (`video/*/assets/gsap.min.js`) | [GreenSock Standard License](https://gsap.com/standard-license/) |
| fflate (`docs_set/ppt/fflate.js`) | [MIT, Arjun Barrett](docs_set/ppt/fflate-LICENSE.txt) |
| 미니멀 영상의 예제 내레이션 (`video/minimal/assets/voice`) | ElevenLabs로 만든 음성이며 [ElevenLabs 약관](https://elevenlabs.io/terms-of-use)을 따름 |
