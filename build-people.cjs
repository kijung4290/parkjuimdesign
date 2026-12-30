// 말하는 주민 엔진에서 영상용 정지 그림 14장을 만든다. 캐릭터를 고치면 `node build-people.cjs`를 다시 실행한다.
const fs = require('node:fs');
for (const lang of ['ko', 'en']) {
  const rig = require(`./video/${lang}/assets/talk-rig.js`);
  for (const c of rig.CHARACTERS) {
    const svg = rig.renderCharacterSvg(c.id, { uid: c.id.replace('neighbor-', 'nb'), label: c[lang], still: true });
    fs.writeFileSync(`video/${lang}/assets/art/${c.id}.svg`, svg.replace(/\s*\n\s*/g, '\n') + '\n');
  }
}
console.log('주민 그림 14장 × 2개 언어 생성');
