# 말하는 캐릭터 · 직접 촬영 PiP & 상황별 자막 가이드

박주임 클레이 모션그래픽에서 **① 음성/대본에 맞춰 입 모양·눈 깜빡임·고개·동작이 움직이는 말하는 캐릭터 PiP(14종)**, **② 직접 촬영 웹캠·카메라 영상 PiP**, **③ 유튜브 상황별 8종과 기존 클레이 6종, 고정 및 모션 효과**을 사용하는 표준 규격입니다. 기준 화면은 `references/pip-example.png`, 실행 데모는 `compositions/pip-demo.html`(`build-pip.mjs`)입니다.

## 1. 음성 반응형 말하는 캐릭터 PiP (`talkingPip` · 14종)

직접 얼굴을 촬영하지 않고 녹음 음성(`narration.mp3`)이나 대본만 넣어도, 주민 캐릭터 **14종 전체**(`neighbor-1`~`neighbor-6` 얼굴 6종 + `neighbor-7`~`neighbor-14` 업무 동작 8종)가 **4단계 입 모양(다묾 `rest` · 중간 `sm` · 활짝 `open` · 동그란 `oh`)**, 눈 깜빡임, 고개 까딱임, 소품 제스처, 5단 음성 파형 이퀄라이저와 함께 생동감 있게 발표합니다.

- **주민 얼굴 6종**: `neighbor-1`(단발머리), `neighbor-2`(파마머리 어르신), `neighbor-3`(모자 쓴 가게 주인), `neighbor-4`(올림머리), `neighbor-5`(짧은 머리), `neighbor-6`(양 갈래 어린이)
- **업무 동작 8종**: `neighbor-7`(노트북 업무), `neighbor-8`(발표·차트), `neighbor-9`(고민·질문), `neighbor-10`(서류 확인), `neighbor-11`(돋보기 검색), `neighbor-12`(엄지 척), `neighbor-13`(친절 안내), `neighbor-14`(커피 휴식)
- **포즈 전환**: 같은 사람끼리 잇는다. 1↔7, 2↔14, 3↔10, 4·8↔12, 5·9↔13, 6↔11 (`talk-rig.js`의 `swap`).

```js
import { talkingPip, talkingMotion, captionBar, captionMotion } from './clay-motion.mjs';

// 1) 마크업: 우하단 16:9 카드형 또는 1:1 원형 버블(shape: 'circle')
const pipHtml = talkingPip({
  id: 'pip-host',
  character: 'neighbor-8',          // neighbor-1 ~ neighbor-14 중 선택
  label: '발표 · 주민',
  camBadge: 'VOICE · LIVE',
  shape: 'card',                // 'card' (16:9) | 'circle' (1:1)
  corner: 'bottom-right',       // 'bottom-right' | 'bottom-left' | 'top-right'
});

// 2) 타임라인: 한글·영문 모음 자동 분해 립싱크(script) 또는 볼륨 배열(envelope) + 구간별 포즈 자동 전환
const motion = `
  ${talkingMotion('pip-host', {
    script: '계획에서 멈추지 않고, 주민이 직접 움직입니다',
    poses: [{ at: 0, pose: 'neighbor-8' }, { at: 2.2, pose: 'neighbor-12' }], // 발표 → 엄지 척 전환!
    talkStart: 0.36,
    talkDuration: 3.85,
  })}
`;
```

> 루트 `index.html`의 `<head>`에 `<script src="assets/talk-rig.js"></script>`가 포함되어야 타임라인 탐색 시 립싱크가 구동됩니다(`build-editorial.mjs` 기본 포함).

## 2. 장면에 맞는 유튜브 자막

| 상황 | 스타일 | 권장 효과 | 연출 |
| --- | --- | --- | --- |
| 기본 대사 | `yt-dialogue` | `still` | 흰 글자와 검은 외곽선으로 대사를 한 번에 표시 |
| 내레이션 | `yt-narration` | `still` | 복잡한 배경 위에 반투명 검정 띠 |
| 인터뷰 | `yt-interview` | `mask-slide` | `speaker`로 화자를 구분하는 민트색 이름표 |
| 쇼츠 | `yt-shorts` | `word-karaoke` | 어절마다 노란색으로 강조. `talkStart`와 `talkDuration` 사이에 어절을 균등 배분 |
| 예능 반전 | `yt-variety` | `bounce-stamp` | 강한 사선과 입체 그림자. `highlightIdx: 0`으로 첫 어절 대비 |
| 속마음 | `yt-aside` | `word-pop` | 잠깐 덧붙이는 한마디에 괄호를 자동으로 추가 |
| 강의 | `yt-guide` | `mask-slide` | `kicker`에 단계 번호 또는 동작 이름을 지정 |
| 브이로그 | `yt-vlog` | `blur-reveal` | 일상 기록에 어울리는 미색 바탕과 명조체 |

대사와 설명은 한 문장씩 유지하고 강조 효과는 짧은 구간에 사용한다. `assets/yt-captions.js`에 웹과 편집본이 함께 쓰는 스타일과 추천 효과가 있다. 웹에서 장면을 선택하면 효과가 자동으로 바뀐다. 직접 코드를 작성할 때는 `captionBar`와 `captionMotion`에 각각 스타일과 효과를 지정한다.

### 기존 클레이 스타일 6종

`captionBar(id, text, options)`와 `captionMotion(id, options)`을 조합해 장면 성격에 맞는 자막 스타일과 모션을 적용합니다. `pipSafe: true`(우하단 PiP 회피) 또는 `pipSafe: 'left'`(좌하단 PiP 회피)를 주면 PiP 창과 절대 겹치지 않습니다.

| 자막 디자인 (`style`) | 특징 | 추천 이펙트 (`effect`) |
| --- | --- | --- |
| `clay-dark` | 시그니처 고대비 무광 다크(밤 모드 화이트) 알약 + 발화 도트 | `bounce-stamp` · `mask-slide` |
| `karaoke-pill` | 유튜브·릴스 스타일 어절별 클레이 블루 하이라이트 알약 | `word-karaoke` |
| `clay-glass` | 반투명 소프트 클레이 글래스 바 + 좌측 화자 이름표 배지(`speaker`) | `blur-reveal` · `word-pop` |
| `highlight-slab` | 핵심 어절 뒤에 기울어진 노란 형광 점토 슬랩 강조 | `word-pop` · `bounce-stamp` |
| `editorial-bar` | 뉴스·다큐 스타일 좌측 수직 블루 액센트 바 + 상단 `kicker` 소제목 | `typewriter` · `mask-slide` |
| `speech-bubble` | 말하는 캐릭터 PiP 옆에서 튀어나오는 입체 점토 말풍선 + 이름 태그 | `word-karaoke` · `mask-slide` |

- **고정 및 모션 7종 (`effect`)**: `still`(고정) · `word-karaoke`(어절별 노래방 하이라이트) · `word-pop`(단어별 스프링 팝) · `blur-reveal`(가우시안 블러 디졸브) · `typewriter`(타이핑 커서) · `mask-slide`(키노트 마스크 슬라이드 업) · `bounce-stamp`(디즈니 스쿼시 도장 스탬프)

## 3. 직접 촬영 영상 넣기 (`assets/footage/` + `pipFrame`)

웹캠·스마트폰·카메라로 직접 촬영한 영상을 넣을 때는 **`assets/footage/presenter.mp4`**에 파일을 두고 `pipFrame()`을 호출합니다(`screen.mp4`는 브라우저 창 내부, `broll-01.mp4`는 풀스크린 배경용).

- **HyperFrames `<video>` 규칙**: `data-start`, `data-duration`, `data-media-start`, `data-track-index`는 내부 `<video>`에만 붙이고, 원본 음성을 유지할 때는 `hasAudio: true`(`data-has-audio="true"`)를 사용합니다. `play()`/`pause()`는 직접 호출하지 않습니다.
- **개인정보 주의**: 촬영 영상에 이용자 얼굴·실명·연락처가 노출되지 않았는지 확인하고 비공개 원본은 저장소에 커밋하지 않습니다.
