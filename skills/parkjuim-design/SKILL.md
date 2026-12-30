---
name: parkjuim-design
description: 박주임 디자인, Clay Kit, docs_set을 요청할 때 웹앱 UI·대시보드 또는 Pretendard A4 문서, PPT 발표 자료(템플릿 10종과 공통 효과를 조합해 장별 레이아웃 39종의 편집 가능한 PPTX와 웹 미리보기 생성), 한국어·영어 클레이 모션그래픽 영상, 흰 배경·얇은 글씨·스크린캐스트로 만드는 미니멀 영상과 점토 도표를 제작한다. 박주임 스타일 발표·PPT·슬라이드·영상·사업 보고 발표를 요청하면 사용한다. 박주임 영상 썸네일, 유튜브 썸네일, 쇼츠 썸네일·표지 요청에는 영상별 핵심 키워드를 캐릭터 없는 한 장면으로 그린다. 일반 문서나 다른 브랜드 요청에는 자동 적용하지 않는다.
---

스킬 폴더 기준으로 필요한 모드만 선택한다. Node.js로 scripts/install-assets.js를 실행한다. 대상은 작업 프로젝트 안의 새 폴더로 지정한다. 다른 내용의 기존 파일은 덮어쓰지 않는다. 전체 갤러리와 SVG 원문을 읽지 않는다.

작업을 시작할 때 references/selection.md의 선택 기준을 적용한다. 자료의 목적과 분량에 맞춰 표현을 고르고 사용자 요청을 우선한다. 기존 클레이 색과 질감, 서체를 유지한다.

## 영상

### 영상 썸네일

유튜브 맞춤 썸네일과 Shorts 표지는 [영상 썸네일 제작법](references/video-thumbnail.md)을 먼저 읽는다. 갤러리와 공유하는 `references/thumbnails.js`에서 같은 형식의 예시를 골라 `references/thumbnails/<id>.jpg`를 확인한다. 영상마다 고유한 동작과 배경, 굵은 제목과 강한 색 대비를 설계한다. 프롬프트만 요청한 경우를 제외하면 이미지 생성 도구로 최종 JPG 또는 PNG까지 만들고 검수한다. 썸네일만 요청하면 영상 프로젝트 설치와 렌더링을 생략한다. 영상 안의 첫 2초 표지나 기존 흰색·노란색·야경 템플릿을 지정하면 아래 영상 제작 지침을 따른다.

### 영상 제작

클레이 모션그래픽은 요청한 언어를 우선하고 그다음 시청자 언어, 요청문 언어 순서로 고른다. 스킬 폴더에서 `node scripts/install-assets.js video DIR ko` (미색 표지), `node scripts/install-assets.js video DIR ko white` (흰 표지) 또는 `node scripts/install-assets.js video DIR ko dark` (회청색 저녁 표지와 밤 모드)를 실행한다(영어는 `en` / `en white` / `en dark`). 프로젝트 안에서도 `npm run build:light` / `npm run build:white` / `npm run build:dark`로 미색, 흰색, 저녁 표지를 즉시 전환할 수 있다. 두 언어가 필요하면 별도 폴더에 각각 설치한다. 프로젝트의 README.md와 STYLE.md, MOTION.md, PIP_GUIDE.md 및 스킬의 `references/video-kit.md`(말하는 주민 캐릭터 14종 립싱크 PiP · 유튜브 상황별 자막 8종 · 기존 6종 · 고정 및 모션 효과 7종)를 읽고 HyperFrames 작업 지침을 따른다.

설치한 프로젝트의 `clay-motion.mjs`, `assets/clay-3d.js`(Zero-WebGL 실시간 3D 점토 오브젝트·오비탈 링·3D 돌리 줌 엔진), `assets/talk-rig.js`(주민 캐릭터 14종 립싱크·눈 깜빡임·포즈 전환 리깅 엔진), `MOTION_24.md`, `assets/art/`(주민 캐릭터 14종 `neighbor-1~14` · 업무 아이콘 24종), `assets/audio/`(BGM·미키마우징 SFX)를 기준으로 Clay Kit 웜 그레이 점토 바탕(`#ECEEF2`), CSS 3D 원근 스테이지(`card3dEnter`·`flip3dPop`·`camera3dOrbit`·`hardCutPunch3d`·`dollyZoom3d`), 3중 점토 입체 카드, Pretendard Variable 키네틱 타이포그래피, 상황별 유튜브 자막 8종(`assets/yt-captions.js`), 기존 클레이 자막 6종(`captionBar`: `karaoke-pill`·`clay-dark`·`clay-glass`·`highlight-slab`·`editorial-bar`·`speech-bubble`)과 고정과 모션 효과 7종(`captionMotion`: `still`· `word-karaoke`·`word-pop`·`blur-reveal`·`typewriter`·`mask-slide`·`bounce-stamp`), 밤 모드 피날레 구성을 유지한다. 모션은 `MOTION_24.md`의 24가지 기법(리니어 이징 금지 · 이즈 인 아웃 기본 · 디즈니 12원칙 스쿼시&스트레치 · 스태거+블러 · 3단 패럴랙스 · 스피드 램프 · 0.1초 하드 컷 펀치 인 · 돌리 줌 · 매치 컷 · 타입라이터 · 모션 블러 · 비네팅 · 스톱모션 프레임 드랍 · 피치 변주 미키마우징 SFX · BGM 오디오 더킹)을 주제에 맞게 적용한다. PiP(화면 속 화면)는 직접 촬영한 영상이 없으면 `talkingPip()` + `talkingMotion()`으로 주민 캐릭터 14종이 대본 모음이나 내레이션 음성에 맞춰 입 모양·표정·동작을 바꾸며 발표하게 하고, 직접 촬영한 영상(웹캠·카메라·현장 영상)이 있으면 표준 폴더 `assets/footage/`(`presenter.mp4`, `screen.mp4`, `broll-01.mp4`)에 두고 `PIP_GUIDE.md`의 `pipFrame()`(16:9 카드형 · 1:1 원형 버블형 · 분할형)과 `captionBar(..., { pipSafe: true })`로 자막과 겹치지 않게 배치한다. 32초 예제는 표지 2초와 장면 6개(BGM 더킹·효과음·말하는 캐릭터 PiP·상황별 자막 적용)로 구성된다. 새 영상은 주제와 지정 시간에 맞게 조정하고, 별도 요청이 없으면 대상 언어의 내레이션을 준비한다. 실명과 비공개 기록은 외부로 보내지 않는다.

미니멀 영상(순백색 배경, 화면 가운데 Pretendard Thin·ExtraLight 단어, 정지된 설명 구간, 줌·자막·화살표 없이 커서만 움직이는 스크린캐스트, 생활코딩 오리엔테이션 스타일)을 요청하면 클레이 템플릿 대신 `node scripts/install-assets.js video DIR minimal`(영어는 `minimal en`)을 실행한다. `references/video-minimal.md`와 설치한 프로젝트의 README.md, STYLE.md를 읽고 `script.json`만 고친 뒤 `npm run build`로 장면을 생성한다. 화면 녹화는 `assets/screencast.mp4`, 내레이션은 `assets/voice/<장면id>.mp3`에 두면 장면 길이가 그 길이에 맞춰진다. 클레이 질감·캐릭터·자막 효과·배경음악을 섞지 않는다.

## 웹앱
references/components.md에서 번호를 골라 `node scripts/install-assets.js web DIR 01 35 park-2`처럼 실행한다. 기존 앱에는 `assets DIR 01 35`로 선택한 조각과 공통 파일만 복사한다. 3D 점토 오브젝트(웹앱·영상·도표·캐릭터·아이콘 12종 레퍼런스 및 28종 키트, 새 3D 모양 확장 규칙)는 `references/3d.md`를 먼저 읽고 `node scripts/install-assets.js web DIR 3d` 또는 `assets DIR 3d`로 `clay-3d-kit.js`를 설치해 적용한다. 카드뉴스(캐릭터 제외, 인스타 4:5·정사각 1:1, 8종 레이아웃, 고화질 PNG 내보내기)는 `references/cardnews.md`를 읽고 `node scripts/install-assets.js cardnews DIR`로 설치한다. 홍보포스터(캐릭터 제외, A4/A3 인쇄·SNS 3:4, 12종 템플릿, PNG·PDF 인쇄)는 `references/poster.md`를 읽고 `node scripts/install-assets.js poster DIR`로 설치한다. 사용법은 references/web.md를 따른다. 실제 데이터가 없으면 예시임을 명시한다.

## PPT 발표 자료
16:9 발표에는 `node scripts/install-assets.js ppt DIR`로 새 폴더에 서식을 복사한다. references/ppt.md에서 요청한 상황에 맞는 demo-*.json을 선택하고 그 발표 순서에 맞춰 내용을 구성한다. PPT에는 박주임 캐릭터를 넣지 않는다. 내용에 맞춰 장수를 정하고 요청의 전환과 요소 효과를 각각 transition, animation으로 지정한다. 도표 확대, 선 긋기, 숫자 카운트업은 references/ppt.md의 emphasis로 지정한다. 한국어 이름과 예시는 references/ppt.md에 있다. 새 발표는 references/ppt.md의 작업 순서대로 JSON 명세를 쓰고 `py deck.py 명세.json`으로 만든 뒤 `py preview.py 결과.pptx --check`로 PowerPoint 화면을 보고 고친다. 레이아웃 39종의 칸은 references/ppt-layouts.md, 예시는 gallery.html과 sample.json에 있다.

## A4 문서

본문은 주제별 문단으로 작성한다. 결론과 근거를 문장으로 연결하고 카드나 항목 나열로 대체하지 않는다. 핵심 숫자는 단위와 함께 문장 안에서 강조하고, 추이와 비교가 필요할 때만 그래프나 표를 쓴다. 직접 인용은 확인한 원문에만 따옴표를 붙인다. 인용 출처와 용어 풀이, 집계 기준 등 보충 설명은 본문에 번호를 달고 같은 쪽 하단 각주에 적는다. 인용 원문이 없으면 발언을 만들지 않는다.
설치본 assets/docs_set 또는 저장소 루트의 docs_set에서 README.md와 요청에 가장 가까운 HTML 한 개를 먼저 읽는다. index(슈퍼비전), project(사업 소개), results(결과 보고), meeting(회의 자료), plan(사업계획서), onepage(여러 쪽을 핵심만 추린 원페이지 기획서), minutes(회의록), invite(주민 안내문), charts(차트), patterns(문단과 각주 예시), guide(가이드) 중 선택해 `node scripts/install-assets.js doc DIR results`처럼 실행한다. 업무 문서 8종은 가상 사례로 작성한 완성 예시다. 새 index.html의 제목, 기관, 러닝헤드, 본문, 수치, 자료 출처와 예시 표시를 실제 자료에 맞게 교체한다. 가상 데이터를 실제 수치로 쓰지 말고 미확인 값은 [자료 확인 필요]로 남긴다.

원본 판형과 본문, 글꼴 및 쪽번호 구조를 유지한다. 웹 CSS를 문서에 적용하지 않는다. 차트는 data-chart와 레이블, 값, 단위로 작성하고 합계와 축 범위를 확인한다. 폰트 로드 후 인쇄 화면에서 A4 세로 쪽 수, 하단 여백, 푸터, 레이블 겹침을 점검한다. PDF가 필요하면 브라우저 머리글·바닥글 없이 배경 그래픽을 포함해 저장한다.
