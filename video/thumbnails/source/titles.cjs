// 입체 장면(scenes.py 결과) 위에 제목을 얹어 갤러리·스킬용 JPG 14장과 모음 이미지를 만든다.
// 사용: node video/thumbnails/source/titles.cjs <장면 PNG 폴더>   (playwright는 NODE_PATH로 준다)
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs'), path = require('node:path');
const root = path.resolve(__dirname, '../../..'), skill = path.join(root, 'skills/parkjuim-design/references');
const { examples } = require(path.join(skill, 'thumbnails.js'));
const scenes = path.resolve(process.argv[2] || 'scenes');
const url = (p) => pathToFileURL(p).href;
const font = `@font-face{font-family:P;src:url(${url(path.join(root, 'video/ko/assets/fonts/PretendardVariable.woff2'))});font-weight:100 900}`;
// 제목은 먹색, 둘째 줄만 장면에 있는 색을 어둡게 눌러 강조한다.
const titles = {
  qr: ['QR로', '의견 폭발!', '#4f7f77'], voice: ['말하면', '일지 완성', '#4f7f77'], zip: ['ZIP 자동', '압축 풀기', '#93703f'], screen: ['Wireless', '2nd Screen', '#a9654f'],
  survey: ['설문 분석', '막막할 때', '#a9654f'], deadline: ['팀 업무', '마감 체크!', '#a9654f'], outing: ['외박 신청', '아직도 종이로?', '#a9654f'], journal: ['말로 쓰는', '업무일지', '#4f7f77'],
  office: ['한글 엑셀', '한 창에!', '#55728a'], link: ['신청서 공유', '링크 7일', '#9d6353'], signage: ['QR로', '안내판 교체', '#4f7f77'], privacy: ['AI가 거절해도', '이미 전송?', '#a9654f'],
  mirror: ['Mirror Your', 'iPhone', '#a0674f'], tree: ['Family Tree', 'in 3D', '#5c7a54'],
};
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const tmp = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'titles-'));
  const shot = async (html, w, h, scale, out, opt) => {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
    const f = path.join(tmp, path.basename(out) + '.html'); fs.writeFileSync(f, '<!doctype html><meta charset="utf-8">' + html);
    await p.goto(url(f)); await p.evaluate(async () => {
      await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode()));
      const t = document.querySelector('h1'); if (!t) return;
      for (let s = +t.dataset.size; t.scrollWidth > +t.dataset.max && s > 60; s -= 2) t.style.fontSize = s + 'px';
    });
    await p.screenshot({ path: out, ...opt }); await p.close();
  };
  await Promise.all(examples.map(({ id, format, title }) => {
    const [a, c, color] = titles[id], tall = format === 'short', [w, h] = tall ? [1080, 1920] : [1920, 1080];
    if (`${a} ${c}` !== title) throw new Error(`제목이 thumbnails.js와 다릅니다: ${id}`);
    return shot(`<style>${font}body{margin:0;width:${w}px;height:${h}px;overflow:hidden;position:relative;font-family:P}img{position:absolute;inset:0;width:100%;height:100%}
h1{position:absolute;margin:0;${tall ? 'left:70px;width:940px;top:205px;text-align:center' : 'left:104px;width:760px;top:50%;transform:translateY(-54%)'};font-size:${tall ? 200 : 196}px;font-weight:850;line-height:1.14;letter-spacing:-.058em;color:#2c333c;white-space:nowrap}h1 b{display:block;font-weight:850;color:${color}}</style>
<img src="${url(path.join(scenes, id + '.png'))}"><h1 data-size="${tall ? 200 : 196}" data-max="${tall ? 940 : 760}">${a}<b>${c}</b></h1>`, w, h, tall ? 1 : 2 / 3, path.join(skill, 'thumbnails', id + '.jpg'), { type: 'jpeg', quality: 90 });
  }));
  // 스킬 안내에 쓰는 모음 이미지
  const img = (id) => `<img src="${url(path.join(skill, 'thumbnails', id + '.jpg'))}">`, of = (f) => examples.filter((e) => e.format === f).map((e) => img(e.id)).join('');
  await shot(`<style>body{margin:0;width:1600px;background:#eceae5}div{display:grid;gap:14px;padding:14px 14px 0}.w{grid-template-columns:repeat(4,1fr)}.s{grid-template-columns:repeat(10,1fr);padding-bottom:14px}img{width:100%;display:block;border-radius:8px}</style><div class="w">${of('wide')}</div><div class="s">${of('short')}</div>`, 1600, 528, 1, path.join(skill, 'video-thumbnail.png'), { fullPage: true });
  await b.close(); fs.rmSync(tmp, { recursive: true });
  console.log('썸네일', examples.length, '장과 모음 이미지 저장');
})();
