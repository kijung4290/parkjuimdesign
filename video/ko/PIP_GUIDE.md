# 직접 촬영 영상 · 클레이 PiP (화면 속 화면) 가이드

웹캠·스마트폰·카메라로 직접 촬영한 발표 영상이나 현장 영상을 박주임 클레이 모션그래픽과 결합할 때 사용하는 표준 규격입니다. 기준 화면은 `references/pip-example.png`, 실행 가능한 데모 장면은 `compositions/pip-demo.html`(`build-pip.mjs`)입니다.

## 1. 지원하는 4가지 PiP 레이아웃

| 프리셋 | 용도 | 사용하는 클래스 / 함수 |
| --- | --- | --- |
| **코너 라운드 카드 (`card`)** | 웹앱·구글 시트·PPT 시연 위 우하단/좌하단 촬영자 영상 | `pipFrame({ shape: 'card', corner: 'bottom-right' })` |
| **원형 웹캠 버블 (`circle`)** | 자료 가림을 최소화하는 1:1 동그란 발표자 버블 | `pipFrame({ shape: 'circle', corner: 'bottom-right' })` |
| **좌·우 분할 (`pip-split-box`)** | 좌측 직접 촬영 영상(42%) + 우측 클레이 핵심 요약/화면(58%) | `.pip-shell.pip-split-box` |
| **풀스크린 촬영 + 클레이 오버레이** | 직접 촬영한 현장·발표 풀화면 + 상단 챕터 알약 · 하단 자막 알약 · 코너 정보 카드 | `<video class="clip">` + `topbar()` + `captionPill()` |

## 2. 내 촬영 영상 바로 넣기 (3단계)

1. 촬영한 영상 파일(`MP4` 권장, H.264/AAC)을 프로젝트 `assets/` 폴더에 복사합니다. (예: `assets/my-talk.mp4`)
2. 장면 코드에서 `clay-motion.mjs`의 `pipFrame()`을 호출합니다.

```js
import { pipFrame, pipCaptionPill, pipEnterMotion } from './clay-motion.mjs';

const pipHtml = pipFrame({
  id: 'pip-host',
  src: 'assets/my-talk.mp4',   // 실제 촬영 파일 경로
  label: '직접 촬영 · 박주임',
  camBadge: 'REC · 1080p',
  shape: 'card',               // 'card' (16:9) 또는 'circle' (1:1)
  corner: 'bottom-right',      // 'bottom-right' | 'bottom-left' | 'top-right'
  start: 0,
  duration: 12,
  mediaStart: 0,               // 촬영본 시작 오프셋(초)
  hasAudio: true,              // 촬영본 원본 음성 유지 (무음이면 false)
  speaking: true               // 파란 발화 링 강조
});
```

3. 하단 자막은 `captionPill()` 대신 **`pipCaptionPill()`**을 사용하면 우하단 PiP 창과 겹치지 않게 좌측으로 자동 정렬됩니다.

## 3. HyperFrames `<video>` 필수 규칙 (PiP 충돌 방지)

- **래퍼와 `<video>` 역할 분리**: `data-start`, `data-duration`, `data-media-start`, `data-track-index`는 **내부 `<video>`**에만 붙입니다. 바깥 `.pip-shell` 래퍼에는 `data-start`를 붙이지 않고 위치·크기·등장 애니메이션(`pipEnterMotion`)만 담당합니다.
- **원본 음성 유지**: 촬영자의 목소리를 그대로 쓸 때는 `<video data-has-audio="true" playsinline>`을 사용합니다. 별도 내레이션이나 BGM을 깔고 촬영 영상 소리를 끌 때만 `muted`를 넣습니다.
- **배경 제거(인물 누끼) 팁**: 발표자 뒤에 큰 제목을 깔고 싶으면 `npx hyperframes remove-background assets/my-talk.mp4 -o assets/my-talk.webm`으로 투명 WebM을 만들어 얹을 수 있습니다.
- **직접 호출 금지**: 스크립트에서 `video.play()`, `video.pause()`, `currentTime = ...`을 직접 호출하지 않습니다. HyperFrames가 타임라인에 맞춰 프레임 단위로 자동 탐색합니다.
- **개인정보 주의**: 촬영 영상에 이용자 얼굴·이름·연락처가 노출되지 않았는지 반드시 확인하고, 비공개 현장 영상은 저장소나 GitHub에 커밋하지 않습니다.
