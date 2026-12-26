# 박주임 클레이 모션그래픽

[한국어](index.html#ko) · [English](index.html#en)

웹앱 키트(Clay Kit)와 동일한 무광 점토 질감(`#ECEEF2` 웜 그레이 스튜디오 바탕 · 3중 점토 입체 그림자 · 낮/밤 모드), 3D 점토 박주임 캐릭터 14종 · 업무 아이콘 24종, Pretendard Variable 타이포그래피, **24가지 모션그래픽 핵심 기법(`MOTION_24.md`)**, **미키마우징 효과음·BGM 오디오 더킹**, **직접 촬영 영상용 클레이 PiP(`assets/footage/`)**와 **캐릭터 없는 유튜브 썸네일 3종(흰 배경·노란 지도·어두운 야경)**을 결합한 영상 템플릿입니다. 첫 2초의 표지 썸네일과 5초씩 여섯 장면(낮 모드 5장면 + 밤 모드 피날레 1장면)을 합친 32초 예제입니다.

## 영상 썸네일

영상의 핵심 키워드를 한 장면으로 보여 주는 [박주임 영상 썸네일 제작법](../skills/parkjuim-design/references/video-thumbnail.md)을 참고한다. 일반 영상과 Shorts의 구도, 제목, 소재를 각각 기획한다.

![일반 영상과 Shorts의 장면별 예시](../skills/parkjuim-design/references/video-thumbnail.png)

## 미니멀 템플릿 (흰 배경 · 스크린캐스트)

클레이와 별도로, 순백색 배경 가운데 Pretendard 얇은 글씨 단어만 띄우는 정지 제목 카드와 효과 없는 화면 녹화로 만드는 강의·자기소개 영상 템플릿을 제공한다. 줌·자막 바·화살표 없이 마우스 커서만으로 시선을 이끈다. [미니멀 템플릿 안내](minimal/README.md) · [스타일 기준과 AI 프롬프트](minimal/STYLE.md) · [예제 영상](minimal/references/example-video.mp4) · [편집본 ZIP](https://github.com/kijung4290/parkjuimdesign/releases/latest/download/minimal.zip)

```sh
node skills/parkjuim-design/scripts/install-assets.js video my-intro minimal
node skills/parkjuim-design/scripts/install-assets.js video my-intro-en minimal en
```

## 자막 고르기

[상황별 자막 미리보기](index.html#youtubeCaptions)에서 장면을 고르면 추천 효과가 적용된다. 대사·내레이션·인터뷰·쇼츠·반전·속마음·강의·브이로그 8종과 기존 클레이 자막 6종을 제공한다. [한국어 적용법](ko/PIP_GUIDE.md)과 [영어 적용법](en/PIP_GUIDE.md)에서 영상 코드에 넣을 스타일과 효과를 확인할 수 있다.

## 새 프로젝트

[한국어 편집본](https://github.com/kijung4290/parkjuimdesign/releases/latest/download/ko.zip) 또는 [English project](https://github.com/kijung4290/parkjuimdesign/releases/latest/download/en.zip)를 새 폴더에 풀거나 저장소 루트에서 아래 명령 중 하나를 실행한다.

```sh
node skills/parkjuim-design/scripts/install-assets.js video my-film-ko ko
node skills/parkjuim-design/scripts/install-assets.js video my-film-en en
```

설치한 스킬에서는 스킬 폴더에서 `node scripts/install-assets.js video my-film ko`를 실행한다. 생성된 폴더의 [한국어 안내](ko/README.md)나 [English guide](en/README.md)를 확인한다. 원본 폴더에서 렌더링하지 않는다. 두 판 모두 로컬에 Pretendard Variable 글꼴, 클레이 SVG 38종(`assets/art/`), GSAP를 포함한다.

## 관리

언어별 프로젝트 파일은 `ko`와 `en`에서 관리한다. `manifest.json`에 두 언어 공통으로 배포할 상대 경로만 등록한다. 저장소 루트에서 `py -3 package-skill.py`를 실행하면 `release/`에 언어별 ZIP(`ko.zip`, `en.zip`, `minimal.zip`)과 전체 스킬 ZIP(`parkjuim-design.zip`)이 생긴다. 웹과 언어별 ZIP은 완성 예제 MP4를 제공하고, 전체 스킬 ZIP은 크기를 줄이기 위해 클레이 예제 4편을 넣지 않는다. ZIP은 커밋하지 않고 GitHub Releases에 올린다. 배포 전 `node check-video.cjs`로 확인한다.
