# 박주임 클레이 모션그래픽

밝은 표지는 미색 바탕의 점토 마을과 하트 핀, 어두운 표지는 회청색 저녁 마을과 작은 전구 하트를 사용합니다. 원색과 네온 대신 채도를 낮춘 색을 씁니다. 표지에는 캐릭터나 통계 카드를 넣지 않습니다.

밝은 표지 예시 `references/thumbnail.png` · 어두운 표지 예시 `references/thumbnail-dark.png`

흰 배경 표지 예시 `references/thumbnail-white.png` · `npm run build:white`로 흰 표지와 밝은 본편을 만든 뒤 `npm run thumbnail`로 PNG를 저장합니다.

박주임 Clay Kit 웹앱 디자인의 무광 점토 질감, 3D 점토 캐릭터·아이콘, 최신 키네틱 벤토 모션그래픽을 결합한 32초 예제입니다. 첫 2초에는 표지 썸네일이 나타나고, 이어지는 6개 장면(낮 모드 5장면 + 밤 모드 피날레 1장면)은 각각 5초입니다.

[장면별 유튜브 자막 8종과 기존 클레이 자막 적용법](PIP_GUIDE.md)

## 편집과 출력

ZIP 전체를 새 폴더에 풉니다. Node.js(18 이상)와 FFmpeg, FFprobe가 필요합니다. 첫 실행 시 npm에서 HyperFrames CLI를 내려받을 수 있습니다. 프로젝트 폴더에서 아래 명령을 실행합니다.

```sh
npm run build
npm run check
npm run dev
```

- 공통 점토 토큰·UI 도우미는 `clay-motion.mjs`, 본문 6장면은 `build-editorial.mjs`, 표지와 전체 장면 시작 시각은 `build-thumbnail.mjs`에서 수정합니다.
- `npm run build`를 실행하면 `index.html`, `compositions/*.html`, `SCRIPT.md`, `index.motion.json`이 함께 재생성됩니다.
- 브라우저 미리보기(`npm run dev`)로 확인한 뒤 `npm run render`로 `renders/video.mp4`와 `renders/thumbnail.png`를 생성합니다. `references/`는 완성 예시이며 다시 렌더링해도 바뀌지 않습니다.
- 내레이션이 필요하면 `ELEVENLABS_NARRATION.md`를 읽고 2초 표지 이후에 음성 트랙을 연결합니다.

[예제 영상](https://kijung4290.github.io/parkjuimdesign/video/ko/references/example-video.mp4) · [모션 24선 프롬프트 팩](MOTION_24.md) · [직접 촬영 PiP 가이드](PIP_GUIDE.md) · [자산과 출처](ASSETS.md) · [디자인 기준](STYLE.md) · [움직임 기준](MOTION.md)

## 포함된 클레이 자산 (`assets/art/`)

- 주민 캐릭터 SVG 14종 (`neighbor-1.svg` ~ `neighbor-14.svg`)
- 업무 아이콘 SVG 24종 (`home.svg`, `people.svg`, `chat.svg`, `list.svg`, `heart.svg` 등)
- Pretendard Variable 글꼴 (`assets/fonts/PretendardVariable.woff2`)
- 로컬 GSAP 3.14.2 (`assets/gsap.min.js`)
