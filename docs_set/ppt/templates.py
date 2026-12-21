"""실제 발표 예시의 첫 장을 썸네일로 사용한다. py templates.py로 갱신."""
import json
import deck
from themes import THEMES, TRANSITIONS, ANIMATIONS

root=deck.c.HERE

def options(items):
 return ''.join(f'<option>{label}</option>' for label in items.values())

def main():
 sample=json.loads((root/'sample.json').read_text('utf-8-sig'))
 cards=[]
 for i,(key,(name,use,bg,ink,accent,*_)) in enumerate(THEMES.items(),1):
  stem='demo-'+key
  spec=dict(sample,nav=name+' · 예시',links=[dict(href='templates.html',text='← 템플릿')],template=key)
  deck.build(spec,root,stem)
  cover=''.join(deck.c.pages[0])
  cards.append(f'''<article style="--accent:#{accent}">
   <button class="pick" aria-pressed="{'true' if i==1 else 'false'}" data-name="{name}">
    <div class="frame" aria-hidden="true"><div class="slide" style="background:#{bg}">{cover}</div></div>
    <strong>{i:02}　{name}</strong><small>{use}</small>
   </button>
   <div class="links"><a href="{stem}.html">전체 미리보기 ↗</a><a href="{stem}.pptx" download>예시 PPTX ↓</a></div>
  </article>''')
 page=(root/'templates.tpl').read_text('utf8')
 page=page.replace('<!--cards-->','\n'.join(cards)).replace('<!--transitions-->',options(TRANSITIONS)).replace('<!--animations-->',options(ANIMATIONS))
 (root/'templates.html').write_text(page,encoding='utf8')

if __name__=='__main__':main()
