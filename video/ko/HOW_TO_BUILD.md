# 박주임 클레이 모션그래픽 제작 안내

복지관 지역조직화를 주제로 한 32초 무음 예제입니다. 첫 2초에는 표지 썸네일이 나타나고, 이어지는 여섯 장면(낮 모드 5장면 + 밤 모드 피날레 1장면)은 각각 5초입니다. 새 영상은 주제와 지정 시간에 맞춰 편집하세요.

## 편집과 출력

ZIP 전체를 새 폴더에 풉니다. Node.js(18 이상)와 FFmpeg, FFprobe가 필요합니다. 프로젝트 폴더에서 아래 명령을 실행합니다.

```sh
npm run build
npm run check
npm run dev
```

- 공통 점토 토큰·배경·컴포넌트 도우미는 `clay-motion.mjs`에 있습니다.
- 본문 6장면은 `build-editorial.mjs`, 표지와 전체 장면 시작 시각은 `build-thumbnail.mjs`에서 수정합니다.
- `npm run build`를 실행하면 `index.html`, `compositions/*.html`, `SCRIPT.md`, `index.motion.json`이 다시 생성됩니다.
- 미리보기(`npm run dev`)로 확인한 뒤 `npm run render`로 `renders/video.mp4`와 `renders/thumbnail.png`를 만듭니다. `references/`는 완성 예시입니다.
- 내레이션이 필요하면 `ELEVENLABS_NARRATION.md`를 읽고 2초 표지 이후에 음성 트랙을 연결합니다.

[예제 영상](https://kijung4290.github.io/parkjuimdesign/video/ko/references/example-video.mp4) · [자산과 출처](ASSETS.md) · [디자인 기준](STYLE.md) · [움직임 기준](MOTION.md)
