import {mkdirSync,copyFileSync,writeFileSync} from 'node:fs';
mkdirSync('renders',{recursive:true});
copyFileSync('thumbnail-export/frame-00-at-0s.png','renders/thumbnail.png');
writeFileSync('renders/thumbnail-info.json',JSON.stringify({file:'thumbnail.png',width:1920,height:1080,openingSeconds:2,composition:'compositions/thumbnail.html',style:'white background, black editorial line illustration, bold English title, handwritten annotations'},null,2));
console.log('Saved renders/thumbnail.png (same image as the opening card).');
