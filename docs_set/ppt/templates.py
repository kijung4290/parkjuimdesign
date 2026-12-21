"""실제 발표 예시의 첫 장을 썸네일로 사용한다. py templates.py로 갱신."""
import json
from base64 import b64encode
from io import BytesIO
from zipfile import ZipFile, ZIP_DEFLATED
from lxml import etree
import deck, emphasis
from themes import THEMES, TRANSITIONS, ANIMATIONS

root=deck.c.HERE

SCRIPTS='<script src="fflate.js"></script><script src="motion-download.js"></script>'

def export_sample(stem,spec):
 # 같은 생성기가 만든 PPTX와 시간표를 묶어 인터넷 연결 없이도 효과를 바꿀 수 있게 한다.
 transitions={'none':''}
 for kind,attrs in deck.c.attributes.items():
  node=etree.Element('effect',**attrs)
  tag=etree.tostring(node,encoding='unicode').replace('<effect','<p:'+kind)
  transitions[kind]=f'<p:transition spd="fast" advClick="1">{tag}</p:transition>'
 timing=[]
 for slide,actions in zip(deck.c.deck.slides,deck.c.cues):
  variants={}
  for mode in emphasis.MODES:
   plan=emphasis.plan(deck.c,slide,mode)
   item={'shapes':''.join(etree.tostring(n,encoding='unicode') for n in plan[0])}
   if mode!='none' and not plan[1]:continue
   for kind in ANIMATIONS:
    base=actions if kind=='auto' else [] if kind=='none' else [(sid,kind,delay) for sid,_,delay in actions]
    node=deck.c.add_timing(None,emphasis.combine(base,plan))
    item[kind]=etree.tostring(node,encoding='unicode') if node is not None else ''
   variants[mode]=item
  timing.append(variants)
 buf=BytesIO()
 with ZipFile(root/f'{stem}.pptx') as source,ZipFile(buf,'w',ZIP_DEFLATED) as target:
  for name in source.namelist():target.writestr(name,source.read(name))
  target.writestr('motion.json',json.dumps(dict(spec=spec,transitions=transitions,timing=timing)))
 encoded=b64encode(buf.getvalue()).decode('ascii')
 (root/f'{stem}.motion.js').write_text(f'window.pptSamples["{stem}"]="{encoded}"\n',encoding='ascii')
 path=root/f'{stem}.html'
 viewer=path.read_text(encoding='utf8').replace('원본 PPTX 다운로드','효과 적용 PPTX ↓')
 path.write_text(viewer.replace('</body>',SCRIPTS+'<script>bindDownloads(settings)</script></body>'),encoding='utf8')


def options(items):
 return ''.join(f'<option>{label}</option>' for label in items.values())

def main():

 cards=[]
 for i,(key,(name,use,bg,ink,accent,*_)) in enumerate(THEMES.items(),1):
  stem='demo-'+key
  sample=json.loads((root/f'{stem}.json').read_text('utf-8-sig'))
  spec=dict(sample,nav=name+' · 예시',links=[dict(href='templates.html',text='← 템플릿')],template=key)
  problems=deck.build(spec,root,stem)
  if problems:raise ValueError((stem,problems))
  export_sample(stem,sample)
  cover=''.join(deck.c.pages[0])
  cards.append(f'''<article style="--accent:#{accent}">
   <button class="pick" aria-pressed="{'true' if i==1 else 'false'}" data-name="{name}">
    <div class="frame" aria-hidden="true"><div class="slide" style="background:#{bg}">{cover}</div></div>
    <strong>{i:02}　{name}</strong><small>{use}</small>
   </button>
   <div class="links"><a href="{stem}.html">{len(sample['slides'])}장 미리보기 ↗</a><a href="{stem}.json" download>구성 JSON ↓</a><a href="{stem}.pptx" download>효과 적용 PPTX ↓</a></div>
  </article>''')
 page=(root/'templates.tpl').read_text('utf8')
 page=page.replace('<!--scripts-->',SCRIPTS).replace('<!--cards-->','\n'.join(cards)).replace('<!--transitions-->',options(TRANSITIONS)).replace('<!--animations-->',options(ANIMATIONS))
 page=page.replace('<!--fxKeys-->',json.dumps(list(TRANSITIONS))).replace('<!--animKeys-->',json.dumps(list(ANIMATIONS)))
 page=page.replace('<!--emKeys-->',json.dumps(list(emphasis.MODES))).replace('<!--emOptions-->',options(emphasis.MODES))
 (root/'templates.html').write_text(page,encoding='utf8')

if __name__=='__main__':main()
