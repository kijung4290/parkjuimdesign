# 미니멀 타이포그래피 & 스크린캐스트 스타일

화려한 효과 없이 순백색 배경, 얇은 글씨, 깔끔한 화면 녹화만으로 만드는 강의·소개 영상 기준이다. 생활코딩 오리엔테이션 영상처럼 내레이션에 집중하게 만든다. 클레이 모션그래픽(`../ko`, `../en`)과 섞지 않는다.

## 1. 디자인 원칙

| 항목 | 기준 |
|---|---|
| 배경 | 질감·패턴 없는 순백색 `#FFFFFF` 단색 |
| 글씨 | 화면 정중앙에 핵심 단어 1~2개만. Pretendard, 검은색 `#000000`, 굵기 Thin(100) 또는 ExtraLight(200). 기본값은 200, 크기 128px |
| 설명 구간 | 화면 전환·애니메이션 없이 정지 화면. 음성 내레이션만 바뀐다 |
| 시연 구간 | 브라우저나 작업 화면 전체 녹화. 줌인·자막 바·화살표 그래픽 없이 마우스 커서 이동과 클릭만으로 시선을 이끈다 |
| 장면 전환 | 페이드·와이프 없이 바로 넘긴다(하드 컷) |
| 색 | 흰색·회색·검은색만 쓴다 |
| 소리 | 차분한 강의형 내레이션. 배경음악과 효과음은 넣지 않는다 |

### 하지 않는 것

그림자, 그라데이션, 카메라 이동, 글자 등장 효과, 자막 바, 강조 화살표, 커서 하이라이트 원, 확대 렌즈, 배경음악, 효과음, 캐릭터. 시연 화면 속 버튼 눌림이나 테두리 변화처럼 **실제 화면이 원래 보여 주는 반응**만 남긴다.

## 2. AI 영상·이미지 생성용 프롬프트

### 영어 (AI 도구용)

```text
Minimalist educational video style.
[Scene 1: Title Card] Pure white (#FFFFFF) solid background. Clean black text "[핵심 단어]" in Pretendard font (Thin or ExtraLight weight), centered on the screen. Completely static screen with no motion graphics, no shadows, and no camera movement. Calm voiceover lecture style.
[Scene 2: Screencast] Clean web browser screen recording showing [시연할 내용]. No zoom-in effects, no pop-up subtitles, no animated arrows. Guide the viewer's attention strictly through natural mouse cursor movement and clicks. Monochrome and clean UI aesthetic.
```

### 한국어 (국내 도구·편집자 요청용)

```text
화려한 효과나 자막 없이 극도로 미니멀한 튜토리얼/소개 영상으로 만들어 주세요.
1. 초반 설명 구간: 순백색(#FFFFFF) 배경 정중앙에 프리텐다드(Pretendard) 폰트(Thin 또는 ExtraLight 굵기, 검은색)로 제목([제목])만 띄워두고, 화면 변화 없이 내레이션 음성만 나오게 고정해 주세요.
2. 시연 구간: 작업 화면 녹화(스크린캐스트) 원본을 그대로 쓰고, 별도 효과나 줌인 없이 마우스 커서 움직임만 자연스럽게 보이게 편집해 주세요.
```

## 3. 자기소개 영상 구성 (기본 대본)

`script.ko.json`에 이 구성이 들어 있다. 음성이 없으면 아래 시간대로, 음성을 넣으면 음성 길이에 맞춰 장면 길이가 바뀐다.

| 구간 | 화면 | 내레이션 |
|---|---|---|
| 00:00 ~ 00:15 | 순백색 배경 + 중앙 Pretendard(Thin) **INTRO** (고정) | 안녕하세요. [이름/닉네임]입니다. 오늘은 제가 어떤 일을 하는지 간단히 소개해 드리려 합니다. |
| 00:15 ~ 00:45 | 순백색 배경 + 중앙 Pretendard(Thin) **WORK** (고정) | 저는 주로 [주요 분야/직무]를 다루고 있으며, [핵심 가치/철학]을 중요하게 생각합니다. |
| 00:45 ~ 01:30 | 포트폴리오·블로그 브라우저 화면 녹화 (마우스 이동만) | 지금 보시는 화면은 제가 최근에 진행한 프로젝트입니다. 마우스 커서를 따라 보시면… |
| 01:30 ~ 01:45 | 순백색 배경 + 중앙 Pretendard(Thin) **THANK YOU** (고정) | 함께 이야기 나누고 싶으시다면 언제든 편하게 연락해 주세요. 감사합니다. |

## 4. 화면 녹화 요령

- 1920×1080으로 녹화한다. 크기가 다르면 흰 여백을 두고 화면 안에 맞춘다(`object-fit: contain`).
- 커서를 천천히, 목적지까지 한 번에 옮긴다. 클릭 전에 0.5초쯤 멈춘다.
- 알림, 북마크 바, 개인 탭, 실명·연락처가 보이지 않게 정리한 뒤 녹화한다.
- 녹화에 들어간 소리는 쓰지 않는다(음소거). 내레이션은 `assets/voice/`에 따로 둔다.

## 태그

#미니멀리즘 #타이포그래피 #프리텐다드 #Pretendard #순백색배경 #정적화면 #스크린캐스트 #보이스오버 #생활코딩스타일 #MinimalistTypography #CleanScreencast
