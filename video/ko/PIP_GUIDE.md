# 토킹 박주임 캐릭터 · 직접 촬영 PiP & 6종 자막 이펙트 가이드

박주임 클레이 모션그래픽에서 **① 음성/대본에 맞춰 입 모양·눈 깜빡임·고개·동작이 움직이는 박주임 토킹 캐릭터 PiP(14종)**, **② 직접 촬영 웹캠·카메라 영상 PiP**, **③ 트렌디 자막 디자인 6종 × 모션 이펙트 6종**을 사용하는 표준 규격입니다. 기준 화면은 `references/pip-example.png`, 실행 데모는 `compositions/pip-demo.html`(`build-pip.mjs`)입니다.

## 1. 음성 반응형 박주임 토킹 캐릭터 PiP (`talkingParkPip` · 14종)

직접 얼굴을 촬영하지 않고 녹음 음성(`narration.mp3`)이나 대본만 넣어도, 웹앱의 박주임 캐릭터 **14종 전체**(`park-1`~`park-6` 표정 6종 + `park-7`~`park-14` 업무 동작 8종)가 **4단계 입 모양(다묾 `rest` · 중간 `sm` · 활짝 `open` · 동그란 `oh`)**, 눈 깜빡임, 고개 까딱임, 소품 제스처, 5단 음성 파형 이퀄라이저와 함께 생동감 있게 발표합니다.

- **표정 6종**: `park-1`(기본), `park-2`(둥근 안경), `park-3`(윙크), `park-4`(활짝 웃음), `park-5`(집중 안경), `park-6`(깜짝)
- **업무 동작 8종**: `park-7`(노트북 업무), `park-8`(발표·차트), `park-9`(고민·질문), `park-10`(서류 확인), `park-11`(돋보기 검색), `park-12`(엄지 척), `park-13`(친절 안내), `park-14`(커피 휴식)

```js
import { talkingParkPip, talkingParkMotion, captionBar, captionMotion } from './clay-motion.mjs';

// 1) 마크업: 우하단 16:9 카드형 또는 1:1 원형 버블(shape: 'circle')
const pipHtml = talkingParkPip({
  id: 'pip-host',
  character: 'park-8',          // park-1 ~ park-14 중 선택
  label: '발표 · 박주임',
  camBadge: 'VOICE · LIVE',
  shape: 'card',                // 'card' (16:9) | 'circle' (1:1)
  corner: 'bottom-right',       // 'bottom-right' | 'bottom-left' | 'top-right'
});

// 2) 타임라인: 한글·영문 모음 자동 분해 립싱크(script) 또는 볼륨 배열(envelope) + 구간별 포즈 자동 전환
const motion = `
  ${talkingParkMotion('pip-host', {
    script: '계획에서 멈추지 않고, 주민이 직접 움직입니다',
    poses: [{ at: 0, pose: 'park-8' }, { at: 2.2, pose: 'park-12' }], // 발표 → 엄지 척 전환!
    talkStart: 0.36,
    talkDuration: 3.85,
  })}
`;
```

> 루트 `index.html`의 `<head>`에 `<script src="assets/park-rig.js"></script>`가 포함되어야 타임라인 탐색 시 립싱크가 구동됩니다(`build-editorial.mjs` 기본 포함).

## 2. 트렌디 클레이 자막 디자인 6종 × 모션 이펙트 6종

`captionBar(id, text, options)`와 `captionMotion(id, options)`을 조합해 장면 성격에 맞는 자막 스타일과 모션을 적용합니다. `pipSafe: true`(우하단 PiP 회피) 또는 `pipSafe: 'left'`(좌하단 PiP 회피)를 주면 PiP 창과 절대 겹치지 않습니다.

| 자막 디자인 (`style`) | 특징 | 추천 이펙트 (`effect`) |
| --- | --- | --- |
| `clay-dark` | 시그니처 고대비 무광 다크(밤 모드 화이트) 알약 + 발화 도트 | `bounce-stamp` · `mask-slide` |
| `karaoke-pill` | 유튜브·릴스 스타일 어절별 클레이 블루 하이라이트 알약 | `word-karaoke` |
| `clay-glass` | 반투명 소프트 클레이 글래스 바 + 좌측 화자 이름표 배지(`speaker`) | `blur-reveal` · `word-pop` |
| `highlight-slab` | 핵심 어절 뒤에 기울어진 노란 형광 점토 슬랩 강조 | `word-pop` · `bounce-stamp` |
| `editorial-bar` | 뉴스·다큐 스타일 좌측 수직 블루 액센트 바 + 상단 `kicker` 소제목 | `typewriter` · `mask-slide` |
| `speech-bubble` | 토킹 박주임 PiP 옆에서 튀어나오는 입체 점토 말풍선 + 이름 태그 | `word-karaoke` · `mask-slide` |

- **지원 이펙트 6종 (`effect`)**: `word-karaoke`(어절별 노래방 하이라이트) · `word-pop`(단어별 스프링 팝) · `blur-reveal`(가우시안 블러 디졸브) · `typewriter`(타이핑 커서) · `mask-slide`(키노트 마스크 슬라이드 업) · `bounce-stamp`(디즈니 스쿼시 도장 스탬프)

## 3. 직접 촬영 영상 넣기 (`assets/footage/` + `pipFrame`)

웹캠·스마트폰·카메라로 직접 촬영한 영상을 넣을 때는 **`assets/footage/presenter.mp4`**에 파일을 두고 `pipFrame()`을 호출합니다(`screen.mp4`는 브라우저 창 내부, `broll-01.mp4`는 풀스크린 배경용).

- **HyperFrames `<video>` 규칙**: `data-start`, `data-duration`, `data-media-start`, `data-track-index`는 내부 `<video>`에만 붙이고, 원본 음성을 유지할 때는 `hasAudio: true`(`data-has-audio="true"`)를 사용합니다. `play()`/`pause()`는 직접 호출하지 않습니다.
- **개인정보 주의**: 촬영 영상에 이용자 얼굴·실명·연락처가 노출되지 않았는지 확인하고 비공개 원본은 저장소에 커밋하지 않습니다.
