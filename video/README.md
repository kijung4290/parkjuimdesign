# 박주임 흑백 모션그래픽

[한국어](index.html#ko) · [English](index.html#en)

영상은 박주임디자인의 둥근 얼굴과 터틀넥, 부드러운 모서리를 흰 바탕의 검은 선으로 표현한다. 표지와 본문은 각 언어 폴더의 `round-art.mjs`에 있는 SVG 그림을 함께 쓴다. 본문은 Pretendard, 가장자리 메모는 나눔손글씨 펜을 사용한다. 첫 2초의 표지와 5초씩 여섯 장면을 합친 32초 무음 예제다. 새 주제에서는 언어와 목적에 맞춰 길이와 내레이션을 정한다.

## 새 프로젝트

[한국어 편집본](ko.zip) 또는 [English project](en.zip)를 새 폴더에 풀거나 저장소 루트에서 아래 명령 중 하나를 실행한다.

```sh
node skills/parkjuim-design/scripts/install-assets.js video my-film-ko ko
node skills/parkjuim-design/scripts/install-assets.js video my-film-en en
```

설치한 스킬에서는 스킬 폴더에서 `node scripts/install-assets.js video my-film ko`를 실행한다. 생성된 폴더의 [한국어 안내](ko/README.md)나 [English guide](en/README.md)를 확인한다. 원본 폴더에서 렌더링하지 않는다. 두 판 모두 로컬에 글꼴과 일러스트, GSAP를 포함한다. npm 도구를 처음 내려받을 때는 인터넷 연결이 필요할 수 있다.

## 관리

언어별 프로젝트 파일은 ko와 en에서 관리한다. `manifest.json`에 두 언어 공통으로 배포할 상대 경로만 등록한다. 저장소 루트에서 `python package-skill.py`를 실행하면 언어별 ZIP과 전체 스킬 ZIP에 같은 소스가 포함된다. 추가한 자료는 라이선스와 공개 범위를 검토하고 개인 설정과 작업 폴더를 제외한다. 배포 전 `node check-video.cjs`로 확인한다.
