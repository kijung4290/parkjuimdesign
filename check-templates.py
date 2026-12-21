"""공통 효과와 장별 우선순위를 PPTX와 웹 양쪽에서 검사한다."""
import json
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from xml.etree import ElementTree as ET

root=Path(__file__).resolve().parent
ppt=root/'docs_set'/'ppt'
sys.path.insert(0,str(ppt))
import deck
import themes

sample=json.loads((ppt/'sample.json').read_text(encoding='utf-8-sig'))
(root/'tmp').mkdir(exist_ok=True)
with TemporaryDirectory(dir=root/'tmp') as out:
 for i,(_,theme) in enumerate(themes.THEMES.items()):
  slides=[]
  for j,transition in enumerate(themes.TRANSITIONS.values()):
   kind=list(themes.ANIMATIONS.values())[(i+j)%len(themes.ANIMATIONS)]
   slides.append(dict(sample['slides'][0],transition=transition,animation=kind))
  slides.append(sample['slides'][4])
  deck.build(dict(template=theme[0],transition='닦아내기',animation='회전',slides=slides),out,'check')
  with ZipFile(Path(out)/'check.pptx') as z:
   for n,slide in enumerate(slides):
    xml=ET.fromstring(z.read(f'ppt/slides/slide{n+1}.xml'))
    fx=themes.resolve(slide.get('transition','wipe'),themes.TRANSITIONS)
    kind=themes.resolve(slide.get('animation','spin'),themes.ANIMATIONS)
    trans=xml.find('{*}transition')
    assert (trans is None if fx=='none' else trans[0].tag.endswith('}'+fx))
    page=''.join(deck.c.pages[n])
    if kind=='none':
     assert xml.find('{*}timing') is None and 'data-cue=' not in page
    elif kind!='auto':
     assert f'data-cue="{kind}"' in page
     tag={'lift':'animMotion','slide':'animMotion','focus':'animScale','spin':'animRot'}[kind]
     assert xml.find('.//{*}'+tag) is not None
print('템플릿 10종, 전환과 요소 효과, 간지 기본값 및 장별 지정 확인 완료')

# 상황마다 발표 흐름이 다르고 모든 배포용 PPTX에서 캐릭터가 빠져야 한다.
flows=set()
for key,(name,*_) in themes.THEMES.items():
 spec=json.loads((ppt/f'demo-{key}.json').read_text(encoding='utf8'))
 assert spec['template']==name
 flows.add(tuple(s['layout'] for s in spec['slides']))
assert len(flows)==10
avatars={f.read_bytes() for f in (root/'avatars').glob('park-*.png')}
assert avatars
for file in ppt.glob('*.pptx'):
 with ZipFile(file) as z:
  for n in z.namelist():
   if n.startswith('ppt/media/'):assert z.read(n) not in avatars,(file,n)
for file in ppt.glob('*.html'):
 assert 'park-' not in file.read_text(encoding='utf8'),file
print('상황별 구성과 캐릭터 제외 확인 완료')
