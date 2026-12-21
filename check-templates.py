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
