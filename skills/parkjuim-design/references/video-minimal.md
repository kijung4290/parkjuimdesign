# 미니멀 타이포그래피 & 스크린캐스트 영상

클레이 모션그래픽과 별도인 두 번째 영상 템플릿이다. 원본은 `video/minimal/`, 설치는 `node scripts/install-assets.js video DIR minimal [ko|en]`.

## 언제 고르나

- "미니멀", "생활코딩 스타일", "흰 배경에 글씨만", "효과 없이 화면 녹화", "강의 오리엔테이션", "자기소개 영상"처럼 장식을 빼 달라는 요청
- 실제 작업 화면 녹화가 중심이고 내레이션으로 설명하는 영상
- 화려한 모션·캐릭터·자막을 원하면 클레이 템플릿(`video DIR ko`)을 쓴다

## 규칙

| 항목 | 기준 |
|---|---|
| 배경 | `#FFFFFF` 단색 |
| 제목 카드 | 화면 정중앙 단어 1~2개, Pretendard, `#000000`, 굵기 100(Thin) 또는 200(ExtraLight), 정지 |
| 시연 | 녹화 원본 그대로. 줌·자막 바·화살표·커서 강조 원 없음. 커서 이동과 클릭만 |
| 전환 | 하드 컷 |
| 소리 | 내레이션만. 배경음악·효과음 없음 |

## 작업 순서

1. 설치 → `script.json`에서 장면 `word`, `narration`, `duration`을 고친다.
2. 화면 녹화가 있으면 `assets/screencast.mp4`로 넣는다. 없으면 흑백 브라우저 시연이 들어간다(`demo` 항목의 글자를 바꾼다).
3. 내레이션: 직접 녹음은 `assets/voice/<장면id>.mp3`, 또는 `ELEVENLABS_API_KEY`를 설정하고 `npm run tts`.
4. `npm run build` → `npm run check` → `npm run dev`로 확인 → `npm run render`.

`index.html`, `compositions/`, `SCRIPT.md`는 빌드 산출물이라 직접 고치지 않는다. 녹화 전 알림·개인 탭·실명·연락처가 화면에 보이지 않게 정리한다.

## 기본 구성 (자기소개, 1분 45초)

INTRO 15초(고정) → WORK 30초(고정) → 포트폴리오 화면 녹화 45초 → THANK YOU 15초(고정). 음성을 넣으면 각 장면이 `0.4초 + 음성 + 0.8초`로 바뀐다.
