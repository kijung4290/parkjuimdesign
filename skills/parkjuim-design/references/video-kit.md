# 박주임 영상 키트 레퍼런스 · 말하는 캐릭터 PiP 14종 & 자막 디자인·이펙트 키트

유튜브용 맞춤 이미지와 Shorts에는 [영상 썸네일](video-thumbnail.md)을 적용한다. 아래 세 가지 표지는 영상 내부 인트로와 기존 템플릿을 지정한 경우에 쓴다.

썸네일과 영상 첫 2초 표지는 캐릭터 없이 제작한다. 밝은 표지는 흰색과 미색 두 가지다. 흰 배경은 references/thumbnail-white.png (설치 옵션 white), 미색 배경은 references/thumbnail.png, 어두운 버전은 references/thumbnail-dark.png를 기준으로 한다. 주제에 맞춰 build-thumbnail.mjs의 제목 두 줄과 시각 소재를 함께 교체한다. 우하단은 재생 시간 표시를 위해 비운다.

영상 제작 시 직접 촬영 영상 대신(또는 함께) **음성·대본에 반응해 입 모양·눈 깜빡임·고개·손동작이 움직이는 말하는 캐릭터 PiP 14종**과 **유튜브 상황별 8종과 기존 클레이 6종, 고정·모션 효과 7종**를 조합하는 공식 키트 명세다.

## 1. 말하는 캐릭터 PiP 키트 (`talkingPip` + `talkingMotion`)

- **파일**: `assets/talk-rig.js` + `clay-motion.mjs` (`index.html`에 `<script src="assets/talk-rig.js"></script>` 필수)
- **립싱크 원리**:
  - `script` 전달 시: 한글 음절 중성(모음)을 자동 분해(`ㅏ/ㅐ/ㅑ/ㅘ` → 활짝 벌린 `open`, `ㅗ/ㅜ/ㅛ/ㅠ/ㅚ/ㅟ` → 동그란 `oh`, `ㅓ/ㅔ/ㅡ/ㅣ` → 중간 `sm`, 공백·문장부호 → 다문 `rest`)해 100% 결정론적(HyperFrames 프레임 탐색 안전)으로 입 모양·고개 까딱임·몸통 탄성·소품 제스처·5단 이퀄라이저·발화 블루 링을 구동한다.
  - `envelope` 전달 시: 내레이션 오디오에서 추출한 30fps 볼륨 배열(`[0..1]`)에 맞춰 입 모양과 파형을 구동한다.
  - `poses` 전달 시: `[{ at: 0, pose: 'neighbor-8' }, { at: 2.3, pose: 'neighbor-12' }]`처럼 한 장면 안에서 발표하다가 핵심 포인트에 '엄지 척' 등 다른 동작으로 자동 전환한다.

### 선택 가능한 주민 캐릭터 14종

서로 다른 주민 6명이 나온다. 박주임 캐릭터는 영상과 썸네일에 넣지 않는다. 한 장면에서 동작을 바꿀 때는 같은 사람끼리 잇는다: 발표(8)와 엄지 척(12)·`neighbor-4`, 안내(13)와 고민(9)·`neighbor-5`.

| ID | 분류 | 설명 | 추천 장면 |
| --- | --- | --- | --- |
| `neighbor-1` | 주민 | 단발머리 · 살구색 니트 | 차분한 인사 · 도입 내레이션 |
| `neighbor-2` | 주민 | 은발 파마 어르신 · 연보라 카디건 | 어르신 이야기 · 안부 · 인터뷰 |
| `neighbor-3` | 주민 | 모자와 앞치마를 두른 가게 주인 | 동네 가게 · 나눔 · 협력 |
| `neighbor-4` | 주민 | 올림머리 청년 · 노란 옷 | 긍정 성과 · 환영 · 마무리 |
| `neighbor-5` | 주민 | 짧은 머리 청년 · 하늘색 셔츠, 사회복지사 역할 | 상담 · 경청 · 서비스 안내 |
| `neighbor-6` | 주민 | 양 갈래 어린이 · 연두색 옷 | 아동 프로그램 · 가족 행사 |
| `neighbor-7` | 동작 | 노트북 업무 | 웹앱·시트 시연 · 실무 튜토리얼 |
| `neighbor-8` | 동작 | 발표 · 차트 포인터 | 지표 보고 · 사업 소개 메인 발표자 |
| `neighbor-9` | 동작 | 고민 · 물음표 | 현장 과제 · Q&A 질문 도입 |
| `neighbor-10` | 동작 | 서류 · 체크리스트 | 절차 안내 · 준비물 점검 |
| `neighbor-11` | 동작 | 돋보기 검색 | 원인 탐색 · 사례 발굴 |
| `neighbor-12` | 동작 | 엄지 척 | 핵심 결론 · 목표 달성 · 추천 |
| `neighbor-13` | 동작 | 친절 안내 화살표 | 다음 단계 유도 · 참여 안내 |
| `neighbor-14` | 동작 | 커피 휴식 | 쉬어가는 코너 · 비하인드 토크 |

---

## 2. 장면별 자막 선택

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

유튜브 자막은 낮과 밤에 같은 색을 쓴다. 우하단 PiP가 있을 때는 `pipSafe: true`, 좌하단 PiP가 있을 때는 `pipSafe: 'left'`를 주면 안전 영역으로 자동 정렬된다.

### 기존 클레이 자막 6종 (`style`)
1. **`karaoke-pill`** — 유튜브·릴스 스타일 화이트(밤 모드 다크) 점토 알약 + 현재 읽는 어절 클레이 블루 알약 하이라이트
2. **`clay-dark`** — 시그니처 고대비 다크(밤 모드 화이트) 무광 점토 알약 + 블루 발화 도트
3. **`clay-glass`** — 반투명 소프트 클레이 글래스 베젤 + 좌측 화자 이름표 배지(`speaker: '사회복지사'`)
4. **`highlight-slab`** — 다크 점토 바 위 핵심 키워드(`highlightIdx`)에 살짝 기울어진 노란 점토 형광 슬랩(`#F5B82E`) 강조
5. **`editorial-bar`** — 뉴스·다큐 브로드캐스트 스타일 좌측 수직 블루 액센트 기둥 + 상단 `kicker` 소제목 + 본문 2단 구조
6. **`speech-bubble`** — 말하는 캐릭터 PiP 옆에서 대화하듯 떠오르는 입체 점토 말풍선 + 상단 화자 태그

### 자막 모션 이펙트 6종 (`effect`)
1. **`word-karaoke`** — 발화 시간(`talkStart`~`talkDuration`)에 맞춰 어절마다 스타일별 순차 강조 + 미세 점프(`scale: 1.06`)
2. **`word-pop`** — 어절 단위로 쫀득한 점토 스프링 탄성(`back.out(1.75)`) 순차 팝업
3. **`blur-reveal`** — 시네마틱 가우시안 블러(`blur(8px) → 0px`)가 어절별로 풀리며 초점 등장
4. **`typewriter`** — 글자가 한 자씩 타이핑되며 블루 커서(`.tw-cursor`) 점멸
5. **`mask-slide`** — 클리핑 마스크 아래에서 위로 매끄럽게 밀어 올리는 키노트 슬라이드 업
6. **`bounce-stamp`** — 디즈니 12원칙 스쿼시&스트레치(`scaleX: 1.14, scaleY: 0.82 → 1`) 도장 스탬프 착지

### 조합 코드 예시

```js
// textHtml 내부
${captionBar('act', '계획에서 멈추지 않고, 주민이 직접 움직입니다', {
  style: 'yt-guide',
  kicker: '실천',
  pipSafe: true,
})}

// motionJs 내부 (ambientScript에는 { customCaption: true } 전달)
${ambientScript('act', 5, 6, { customCaption: true })}
${talkingMotion('act-pip', {
  script: '계획에서 멈추지 않고, 주민이 직접 움직입니다',
  poses: [{ at: 0, pose: 'neighbor-8' }, { at: 2.2, pose: 'neighbor-12' }],
})}
${captionMotion('act', { effect: 'mask-slide', at: 0.2, talkStart: 0.36, talkDuration: 3.6 })}
```
