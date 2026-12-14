import {readFileSync,writeFileSync} from 'node:fs';
const seconds=2;
const sequence=['people','listen','gather','connect','act','together'];
import {asset} from './round-art.mjs';
const art=asset('thumbnail-worker','worker',1420,205,340)+asset('thumbnail-center','center',1050,520,400);
const fonts=`@font-face{font-family:Editorial;src:url('assets/fonts/Pretendard-Regular.woff2') format('woff2');font-weight:400;font-display:block}@font-face{font-family:Editorial;src:url('assets/fonts/Pretendard-Bold.woff2') format('woff2');font-weight:700;font-display:block}@font-face{font-family:Notes;src:url('assets/fonts/nanumpen.ttf') format('truetype');font-weight:400;font-display:block}`;
writeFileSync('compositions/thumbnail.html',`<!doctype html><html lang="en"><head><meta charset="UTF-8"><title>Community Organizing Thumbnail</title></head><body><template>
<style>${fonts}
#root{position:absolute;inset:0;width:100%;height:100%;background:#fff;color:#000;font-family:Editorial,sans-serif}.thumbnail-layer{position:absolute;inset:0}.illustration{position:absolute}.thumbnail-kicker{position:absolute;left:160px;top:145px;width:900px;height:90px;font-family:Notes,sans-serif;font-size:68px;line-height:1.2;letter-spacing:-1px}.thumbnail-title{position:absolute;left:160px;top:270px;width:900px;margin:0;font-weight:700;letter-spacing:-6px;line-height:1.26}.thumbnail-title span{display:block}.thumbnail-title span:first-child{font-size:146px}.thumbnail-title span:last-child{font-size:152px}.thumbnail-sub{position:absolute;left:165px;top:758px;width:900px;height:90px;font-size:44px;line-height:1.5;letter-spacing:-1px;margin:0}.thumbnail-note{position:absolute;left:1040px;top:245px;width:340px;height:90px;font-family:Notes,sans-serif;font-size:64px;line-height:1.2;text-align:center}.thumbnail-footer{position:absolute;left:1100px;top:900px;width:600px;height:65px;font-family:Notes,sans-serif;font-size:54px;line-height:1.2;text-align:center}.thumbnail-marks{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:#000;stroke-width:6;stroke-linecap:round;stroke-linejoin:round}
</style>
<div id="root" data-composition-id="thumbnail" data-width="1920" data-height="1080" data-duration="${seconds}" data-fps="30" data-no-timeline>
<div id="thumbnail-art" class="clip thumbnail-layer" data-start="0" data-duration="${seconds}" data-track-index="0" data-track-kind="graphics" data-hold>${art}<svg class="thumbnail-marks" viewBox="0 0 1920 1080" aria-hidden="true"><path d="M 166 677 Q 525 689 934 674 M 176 694 Q 530 701 915 689 M 1325 345 Q 1390 326 1432 354 M 1408 337 L 1432 354 L 1405 364"/></svg></div>
<div id="thumbnail-copy" class="clip thumbnail-layer" data-start="0" data-duration="${seconds}" data-track-index="1" data-track-kind="graphics" data-hold><div class="thumbnail-kicker">A neighborhood shaped by residents</div><h1 id="thumbnail-title" class="thumbnail-title"><span>Community</span><span>Organizing</span></h1><p class="thumbnail-sub">Meet neighbors and build relationships</p><div class="thumbnail-note">Residents lead</div><div class="thumbnail-footer">The center reaches out</div></div>
</div></template></body></html>`);
let html=readFileSync('index.html','utf8');
html=html.replace(/<div id="scene-thumbnail"[^>]*><\/div>\s*/g,'');
// Attribute-specific replacement avoids changing the length of any existing body clip.
html=html.replace(/(id="root" data-composition-id="main" data-start="0" data-duration=")[^"]+(" data-width)/,(_,a,b)=>a+(seconds+30)+b);
for(const [i,id] of sequence.entries()){const rx=new RegExp('(<div id="scene-'+id+'"[^>]*data-start=")[^"]+("[^>]*>)');html=html.replace(rx,(_,a,b)=>a+(seconds+i*5)+b);}
const host=`<div id="scene-thumbnail" class="clip" data-composition-id="thumbnail" data-composition-src="compositions/thumbnail.html" data-start="0" data-duration="${seconds}" data-track-index="0" data-track-kind="graphics" data-width="1920" data-height="1080" data-no-timeline></div>`;
html=html.replace('<div id="scene-people"',host+'\n<div id="scene-people"');
writeFileSync('index.html',html);
writeFileSync('index.motion.json',JSON.stringify({duration:seconds+30,assertions:[{kind:'appearsBy',selector:'#thumbnail-title',bySec:.05},...sequence.map((id,i)=>({kind:'appearsBy',selector:'#'+id+'-title',bySec:seconds+i*5+.15}))]},null,2));
const text=t=>t.replace(/<[^>]+>/g,'').trim();
writeFileSync('SCRIPT.md',`0–${seconds} s\nThumbnail — Community Organizing\nMeet neighbors and build relationships\n\n`+sequence.map((id,i)=>{const scene=readFileSync('compositions/'+id+'.html','utf8');return `${seconds+i*5}–${seconds+i*5+5} s\n${text(scene.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1])}\n${text(scene.match(/<p\b[^>]*>([\s\S]*?)<\/p>/)[1])}`;}).join('\n\n'));
console.log('Added matching static thumbnail at 0–2 seconds; full video is 32 seconds.');
