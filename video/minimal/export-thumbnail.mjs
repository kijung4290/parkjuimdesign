import { mkdirSync, copyFileSync, readdirSync } from 'node:fs';
// 첫 제목 카드(1초 지점)를 그대로 썸네일로 쓴다. 미니멀 형식이라 별도 표지를 만들지 않는다.
const frame = readdirSync('thumbnail-export').filter(f => f.endsWith('.png')).sort()[0];
if (!frame) throw Error('thumbnail-export에 PNG가 없습니다. npm run thumbnail을 다시 실행하세요.');
mkdirSync('renders', { recursive: true });
copyFileSync('thumbnail-export/' + frame, 'renders/thumbnail.png');
console.log('Saved renders/thumbnail.png');
