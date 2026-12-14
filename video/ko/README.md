# 박주임 흑백 모션그래픽

복지관 지역조직화를 설명하는 32초 무음 예제입니다. 첫 2초에는 썸네일이 나타나고, 이어지는 여섯 장면은 각각 5초입니다. 새 영상은 요청된 시간에 맞추어 편집하세요.

## 편집과 출력

ZIP 전체를 새 폴더에 풉니다. Node.js와 FFmpeg, FFprobe가 필요합니다. 첫 실행은 npm에서 Node 22와 HyperFrames 0.9.35를 내려받을 수 있습니다. 프로젝트 폴더에서 아래 명령을 실행합니다.

```sh
npm run build
npm run check
npm run dev
```

본문은 build-editorial.mjs에서, 표지와 전체 장면 시작 시각은 build-thumbnail.mjs에서 수정합니다. 빌드하면 index.html, compositions 폴더 안의 장면, SCRIPT.md와 index.motion.json이 다시 생성됩니다. 장면 HTML을 직접 수정했다면 다시 빌드하기 전에 수정 사항을 보관하세요. 시간을 바꾼 경우 원고와 각 장면 길이, 표지 두 번째 초 이후의 전환을 대조하세요.

브라우저에서 확인한 후 `npm run render`로 renders/video.mp4와 renders/thumbnail.png를 만듭니다. references는 완성 예시이며 다시 렌더링해도 바뀌지 않습니다. 내레이션이 필요하면 ELEVENLABS_NARRATION.md를 읽고 편집 단계에서 음성을 연결합니다.

[예제 영상](references/example-video.mp4) · [그림과 글꼴](ASSETS.md) · [스타일](STYLE.md) · [움직임](MOTION.md)

그림은 `round-art.mjs`에서 수정하고 `npm run build`로 표지와 본문을 갱신합니다. `person()`은 박주임과 주민의 얼굴을 공유합니다. 얼굴 너비는 120, 눈 간격은 46, 기본 선 굵기는 4.5입니다. 둥근 선 끝과 모서리, 흰색 내부를 유지합니다. 정지 이미지용 PNG는 별도 내보내기 자료입니다.
