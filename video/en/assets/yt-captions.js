// 웹 미리보기와 영상 생성기가 같은 자막 모양과 권장 효과를 쓴다.
(() => {
  const presets = [
    ['dialogue','still','기본 대사','Dialogue','말을 그대로 전달할 때','Everyday speech','잠깐, 여기서 만날까요?','Meet me right here?'],
    ['narration','still','설명 · 내레이션','Voiceover','배경이 복잡한 현장 영상','Busy backgrounds','오늘은 골목을 걸어 봅니다','A walk around town'],
    ['interview','mask-slide','인터뷰','Interview','화자가 바뀌는 대화','Speaker changes','저도 처음엔 낯설었어요','I was nervous too'],
    ['shorts','word-karaoke','쇼츠 핵심어','Shorts','짧은 말에 리듬을 줄 때','Fast talking heads','딱 3초면 됩니다','Just three seconds'],
    ['variety','bounce-stamp','예능 · 반전','Reaction','결과 공개와 리액션','A big reveal','이게 된다고?!','It worked?!'],
    ['aside','word-pop','속마음','Aside','말 사이에 넣는 짧은 한마디','A quiet punchline','아무도 못 봤겠지','Nobody saw that'],
    ['guide','mask-slide','강의 · 순서','Tutorial','따라 할 동작을 짚을 때','Step-by-step demos','저장 버튼을 누르세요','Press Save'],
    ['vlog','blur-reveal','브이로그','Vlog','여운을 남기는 일상 기록','A reflective moment','골목에 봄이 오던 날','The first day of spring']
  ].map(([key,fx,ko,en,whyKo,whyEn,lineKo,lineEn]) => ({
    style:'yt-'+key, fx, ko, en, why:{ko:whyKo,en:whyEn}, line:{ko:lineKo,en:lineEn}
  }));
  const find = style => presets.find(p => p.style === style);
  const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  function label(style, speaker, kicker) {
    const text = style==='yt-interview' ? speaker : style==='yt-guide' ? kicker || 'STEP 01' : '';
    return text ? '<span class="yt-label" data-layout-ignore>'+escape(text)+'</span>' : '';
  }
  const css = `
.yt-cap {
  display:inline-flex; align-items:center; justify-content:center; gap:.55em;
  font-size:var(--yt-size,42px); line-height:1.25; font-weight:820;
  letter-spacing:-.035em; color:#fff; max-width:100%; box-sizing:border-box;
  text-align:center; word-break:keep-all; overflow-wrap:anywhere;
}
.yt-cap .yt-line { min-width:0; margin:0; color:inherit; font:inherit; letter-spacing:inherit; text-wrap:balance; }
.yt-cap :is(.cap-w,.st-w) { display:inline-block; max-width:100%; padding:0; margin:0; border-radius:0; transition:none; }
.yt-cap .yt-label { flex:none; font-size:.78em; font-weight:860; letter-spacing:-.015em; max-width:33%; }
.yt-dialogue,.yt-shorts,.yt-variety,.yt-aside {
  -webkit-text-stroke:.12em #10111a; paint-order:stroke fill;
  text-shadow:0 .075em .03em #10111a,0 .1em .2em #11152665;
}
.yt-cap * { paint-order:stroke fill; }
.yt-narration { padding:.24em .62em .28em; background:rgba(9,11,17,.86); font-weight:650; border-radius:.08em; }
.yt-interview { background:#101622f5; padding:.31em .62em; font-weight:680; text-align:left; }
.yt-interview .yt-label { color:#67f5cf; padding-right:.7em; border-right:.06em solid #ffffff70; }
.yt-shorts,.yt-variety { font-size:calc(var(--yt-size,42px) * 1.17); font-weight:920; letter-spacing:-.025em; word-spacing:.13em; }
.yt-shorts .is-active,.yt-shorts .is-hi { color:#ffdf36; }
.yt-shorts:has(.is-active) .is-hi:not(.is-active) { color:white; }
.yt-variety { color:#ffde38; font-style:italic; text-shadow:.055em .095em 0 #14141d,.105em .16em 0 #ff5239; padding:0 .2em .12em; }
.yt-variety .is-hi { color:white; }
.yt-aside { font-weight:720; color:#c1f5ff; letter-spacing:.015em; }
.yt-aside .yt-line::before { content:'( '; }
.yt-aside .yt-line::after { content:' )'; }
.yt-guide { color:#111622; background:#fff; padding:.22em .55em .22em .23em; box-shadow:0 .09em 0 #101622; border:.055em solid #101622; }
.yt-guide .yt-label { background:#ffe150; color:#101622; padding:.19em .46em; font-weight:900; }
.yt-vlog { color:#362820; background:#fff9e7f5; padding:.32em .9em; font-family:Georgia,'Batang','바탕',serif; font-weight:600; letter-spacing:.035em; box-shadow:0 .05em .25em #241a1026; }
.yt-cap:not(.yt-shorts) .is-active { text-decoration:underline; text-underline-offset:.12em; text-decoration-thickness:.095em; }
.yt-cap :is(.tw-cursor,.st-tw-cur) { background:currentColor; }
.yt-cap .cap-mask-box { padding:.2em; margin:-.2em; }
.yt-zone { position:absolute; left:192px; right:192px; bottom:88px; display:flex; justify-content:center; }
.yt-zone.pip-right { right:620px; }
.yt-zone.pip-left { left:620px; }
`;
  globalThis.YTCaptions = { presets, find, label, css, escape };
})();
