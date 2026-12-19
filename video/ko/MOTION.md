# 박주임 클레이 모션그래픽 움직임 기준

모든 장면은 단일 일시정지 GSAP 타임라인(`window.__timelines[id] = tl`)으로 구동하며, 탐색(seek) 양방향 안전성과 100% 결정론을 지킵니다.

## 트렌디 모션 언어 (5대 패턴)

1. **키네틱 마스크 헤드라인 (`k-mask` + `k-line`)**: 제목 줄이 투명 마스크 아래(`y: 110%`)에서 `0.62s`, `power4.out`으로 경쾌하게 치고 올라옵니다.
2. **벤토 스프링 팝 (Clay Spring Pop)**: 점토 카드·채팅 말풍선·배지가 `y: 30, scale: 0.92 → 1`로 `back.out(1.45)` 탄성을 주며 `0.1–0.14s` 시차로 등장합니다.
3. **구동 커서 & 클릭 리플 (`cursor-actor` + `click-ripple`)**: UI 체크리스트나 버튼 장면에서는 커서가 실제 이동 → 누름 압축(`scale: 0.94`) → 탄성 복원 + 파란 물결 파동 + 초록 체크(`✓`) 전환까지 한 호흡으로 이어집니다.
4. **데이터 인 모션 (Data-in-Motion)**:
   - 숫자 지표: 프록시 객체(`{v: 0} → {v: 128}`)로 탐색 안전한 카운트업 + `tabular-nums`
   - 막대·도넛 차트: 막대 `scaleY: 0 → 1` 스태거, SVG 원형 링 `strokeDashoffset` 드로우
   - 연결선·오디오 파형: SVG 베지어 커브 `strokeDashoffset` 드로우, 이퀄라이저 `scaleY` 맥동
5. **살아있는 스튜디오 배경 (Ambient Life)**: 배경 오브 2개가 `sine.inOut`으로 천천히 호흡하고, 상단 진행 막대(`#id-prog`)가 매 장면 `scaleX`로 부드럽게 전진합니다.

## 장면 전환과 리듬

- **시작 썸네일 (0–2s)**: 정지 표지로 첫인상을 고정한 뒤 2초부터 본편 6장면이 이어집니다.
- **장면 퇴장 (4.72s)**: `0.26s`, `power2.in`으로 월드 레이어가 빠르게 빠져나가 다음 장면과 경쾌하게 이어집니다.
- **밤 모드 피날레**: 마지막 장면은 `#1B1F27` 어두운 점토 무대로 전환해 시각적 변주와 여운을 만듭니다.

## 렌더링 계약 (HyperFrames 필수 규칙)

- `Math.random()`, `Date.now()`, `repeat: -1`, CSS `transition`을 애니메이션 요소에 쓰지 않습니다.
- `width`·`height`·`top`·`left` 대신 `x`, `y`, `scale`, `scaleX`, `scaleY`, `rotation`, `rotationY`, `opacity`, `strokeDashoffset`만 트윈합니다.
- `.clip` 자체의 `display`·`visibility`를 트윈하지 않고 내부 요소(`#${id}-world` 등)를 움직입니다.
- 모든 `build-editorial.mjs` 수정 뒤 `npm run build` → `npm run check`로 검증합니다.
