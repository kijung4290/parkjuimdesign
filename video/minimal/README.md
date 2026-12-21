# 박주임 미니멀 영상 템플릿

순백색 배경 + Pretendard 얇은 글씨 제목 카드 + 효과 없는 스크린캐스트로 만드는 강의·자기소개 영상 템플릿입니다. 클레이 모션그래픽 템플릿과 별개이며, 스타일 기준은 [STYLE.md](STYLE.md)에 있습니다.

[예제 영상](references/example-video.mp4) · [썸네일](references/thumbnail.png) · [스타일 기준과 AI 프롬프트](STYLE.md)

## 시작하기

Node.js 18 이상과 FFmpeg(FFprobe)가 필요합니다. 저장소 루트나 설치한 스킬 폴더에서 새 프로젝트를 만듭니다.

```sh
node skills/parkjuim-design/scripts/install-assets.js video my-intro minimal      # 한국어
node skills/parkjuim-design/scripts/install-assets.js video my-intro-en minimal en # English
```

만든 폴더에서:

```sh
npm run build   # script.json → index.html, compositions/, SCRIPT.md
npm run check   # HyperFrames 검사
npm run dev     # 브라우저 미리보기
npm run render  # renders/video.mp4, renders/thumbnail.png
```

## 고치는 곳은 script.json 하나

| 항목 | 설명 |
|---|---|
| `scenes[].type` | `title`(흰 바탕 가운데 단어) 또는 `screencast`(화면 녹화) |
| `scenes[].word` | 제목 카드 단어. 1~2개만 씁니다. 줄을 바꾸려면 `\n` |
| `scenes[].duration` | 음성이 없을 때의 장면 길이(초) |
| `scenes[].minDuration` | 음성이 있어도 지킬 최소 길이(초, 선택) |
| `scenes[].narration` | 내레이션 대본. `SCRIPT.md`와 음성 생성에 씁니다 |
| `style.weight` / `style.size` | 글씨 굵기(100 Thin · 200 ExtraLight)와 크기(px). 기본 200 / 128 |
| `demo` | 녹화가 없을 때 보여 줄 흑백 브라우저 시연의 글자 |

장면을 추가·삭제·순서 변경해도 됩니다. `id`는 영문 소문자로 시작합니다. 고친 뒤에는 `npm run build`를 다시 실행합니다. `index.html`, `compositions/`, `SCRIPT.md`는 매번 새로 만들어지므로 직접 고치지 않습니다.

## 화면 녹화 넣기

직접 녹화한 화면을 `assets/screencast.mp4`(또는 `.webm`, `.mov`)로 넣고 `npm run build`를 실행하면, 흑백 시연 대신 녹화 원본이 그대로 들어갑니다. 장면 길이는 녹화 길이에 맞춰집니다. 녹화의 소리는 쓰지 않습니다.

## 내레이션 넣기

- 직접 녹음: `assets/voice/<장면id>.mp3`(`intro.mp3`, `work.mp3`, `demo.mp3`, `thanks.mp3`)로 저장합니다.
- ElevenLabs: `ELEVENLABS_API_KEY` 환경 변수를 설정하고 `npm run tts`를 실행합니다. 한국어 기본 음성은 Anna Kim, 영어는 Rachel이며 `ELEVENLABS_VOICE_ID`로 바꿀 수 있습니다. 키는 파일에 저장하지 않습니다. 실명·연락처·상담 내용은 대본에 넣지 않습니다.

음성 파일을 넣은 뒤 `npm run build`를 실행하면 각 장면이 `앞 여백 0.4초 + 음성 + 뒤 여백 0.8초` 길이로 바뀝니다(`voicePad`로 조정). 시연 장면은 `minDuration`(기본 30초)보다 짧아지지 않아 커서 동작이 너무 빨라지지 않습니다. `npm run tts`는 음성을 만든 뒤 FFmpeg로 음량을 -16 LUFS에 맞춥니다.

예제 영상에는 ElevenLabs 내레이션이 들어 있습니다(한국어 Anna Kim 56초, 영어 Rachel 50초). 새로 설치한 프로젝트에는 음성 파일이 없어서 대본의 `duration`대로 1분 45초로 시작합니다.

## 언어 바꾸기

`script.json`을 지우고 `node build.mjs --lang=en`(또는 `ko`)을 실행합니다.

---

## English

A minimal lecture/intro video template: white background, thin Pretendard title cards, and a plain screencast with only cursor movement. Install with `install-assets.js video DIR minimal en`, edit `script.json`, then `npm run build` and `npm run render`. Drop a recording at `assets/screencast.mp4` and voice files at `assets/voice/<scene-id>.mp3` (or run `npm run tts` with `ELEVENLABS_API_KEY`); scene lengths follow the audio. See [STYLE.md](STYLE.md) for the rules and AI prompts.
