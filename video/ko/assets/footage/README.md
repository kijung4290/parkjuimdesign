# 직접 촬영 영상 보관 폴더 (`assets/footage/`)

추후 웹캠·스마트폰·카메라로 직접 촬영한 영상과 화면 녹화본을 이 폴더에 넣습니다.

## 표준 파일 이름 규칙

| 파일 경로 | 용도 | 권장 배치 (`clay-motion.mjs`) |
| --- | --- | --- |
| `assets/footage/presenter.mp4` | 직접 촬영한 발표자·토킹헤드 영상 | `pipFrame({ src: 'assets/footage/presenter.mp4', shape: 'card' \| 'circle', corner: 'bottom-right', hasAudio: true })` |
| `assets/footage/screen.mp4` | 웹앱·구글 시트·슬라이드 화면 녹화 | 메인 `.clay-card-strong` 브라우저 프레임 내부 `<video class="clip">` |
| `assets/footage/broll-01.mp4` | 복지관 현장 스케치·보조 촬영본 | 풀스크린 배경 `<video class="clip" muted>` + 클레이 자막·챕터 오버레이 |
| `assets/footage/narration.mp3` | 별도 녹음한 음성·내레이션 (선택) | 루트 `index.html`의 `<audio id="vo" class="clip" data-start="2" ...>` |

## 촬영 및 보안 주의사항

- **해상도·형식**: 1920×1080(또는 1080×1080 원형용), 30fps, H.264 MP4 + AAC 오디오를 권장합니다.
- **개인정보 보호**: 실제 촬영본(`*.mp4`, `*.mov`, `*.mp3`)에 이용자 얼굴·성명·연락처가 포함될 수 있으므로 공개 GitHub 저장소에 올리지 않고 로컬 작업 폴더에서만 렌더링합니다.
- 자세한 PiP 배치 좌표와 코드 예시는 프로젝트 루트의 `PIP_GUIDE.md`를 참고하세요.
