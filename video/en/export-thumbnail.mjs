import { mkdirSync, copyFileSync, writeFileSync } from 'node:fs';
mkdirSync('renders', { recursive: true });
copyFileSync('thumbnail-export/frame-00-at-0s.png', 'renders/thumbnail.png');
writeFileSync(
  'renders/thumbnail-info.json',
  JSON.stringify(
    {
      file: 'thumbnail.png',
      width: 1920,
      height: 1080,
      openingSeconds: 2,
      composition: 'compositions/thumbnail.html',
      style: 'Park Juim Clay Motion Graphics — soft matte clay studio canvas (#ECEEF2), Clay Kit blue accents, 3D clay characters & icons, bold Pretendard Variable typography',
    },
    null,
    2
  )
);
console.log('Saved renders/thumbnail.png (matching the 0–2s Clay opening card).');
