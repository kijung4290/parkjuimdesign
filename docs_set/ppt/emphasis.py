"""웹과 PPTX에 공통으로 쓰는 내용별 강조 대상과 시간표."""
from copy import deepcopy
import re
from pptx.oxml.ns import qn
from pptx.oxml.xmlchemy import OxmlElement
from pptx.enum.text import PP_ALIGN

MODES={'none':'없음','smart':'맞춤 강조','chart':'도표 확대','draw':'도표 펼치기','underline':'밑줄 긋기','marker':'형광펜','counter':'숫자 카운트업'}
NUMBER=re.compile(r'([+-]?)(\d[\d,]*)(\.\d+)?(\s*(?:%p?|명|회|개|건|원|권|점|시간|분|개월|만 원|만원|가구|팀|배|일|곳|세트)?)')

def targets(slide):
 charts=[]
 numbers=[]
 headings=[]
 for shape in slide.shapes:
  if shape.has_chart or shape.has_table:charts.append(shape)
  if not shape.has_text_frame or not shape.text.strip():continue
  runs=shape.text_frame.paragraphs[0].runs
  if not runs or not runs[0].font.size:continue
  size=runs[0].font.size.pt/.75
  value=shape.text.strip()
  match=NUMBER.fullmatch(value)
  if match and size>=27 and (match[4] or size>=46) and not re.match(r'^0\d',value):
   numbers.append((shape,match))
  elif size>=32 and re.search('[가-힣a-zA-Z]',value):
   headings.append((size,shape))
 return charts,numbers,max(headings,key=lambda pair:pair[0])[1] if headings else None

def element(tag,**attrs):
 node=OxmlElement(tag)
 for k,v in attrs.items():node.set(k,str(v))
 return node

def plan(c,slide,mode):
 # 추가 도형과 시간표를 따로 만들어 원본/웹 다운로드 양쪽에서 재사용한다.
 shapes=[]
 actions=[]
 skip=set()
 if mode=='none':return shapes,actions,skip
 charts,numbers,heading=targets(slide)
 next_id=max(s.shape_id for s in slide.shapes)+1
 if mode in ('smart','chart','draw'):
  for item in charts:
   skip.add(item.shape_id)
   actions.append((item.shape_id,'reveal' if mode=='draw' else 'magnify',120))
 if mode in ('smart','underline','marker') and heading is not None:
  p=heading.text_frame.paragraphs[0]
  size=p.runs[0].font.size.pt/.75
  width=min(heading.width,c.px(c.measure(heading.text.splitlines()[-1],size,True)))
  x=heading.left
  if p.alignment==PP_ALIGN.CENTER:x+=(heading.width-width)//2
  elif p.alignment==PP_ALIGN.RIGHT:x+=heading.width-width
  marker=mode=='marker'
  height=c.px(size*(.40 if marker else .08))
  y=heading.top+heading.height-(height if marker else c.px(4))
  # 투명한 강조 띠는 텍스트 편집에 영향을 주지 않는다.
  shape=element('p:sp')
  nv=element('p:nvSpPr')
  nv.extend([element('p:cNvPr',id=next_id,name=MODES[mode]),element('p:cNvSpPr'),element('p:nvPr')])
  sp=element('p:spPr')
  transform=element('a:xfrm')
  transform.extend([element('a:off',x=x,y=y),element('a:ext',cx=width,cy=height)])
  geom=element('a:prstGeom',prst='rect')
  geom.append(element('a:avLst'))
  fill=element('a:solidFill')
  color=element('a:srgbClr',val='FFBC16' if marker else 'ED7041')
  if marker:color.append(element('a:alpha',val=40000))
  fill.append(color)
  border=element('a:ln')
  border.append(element('a:noFill'))
  sp.extend([transform,geom,fill,border])
  shape.extend([nv,sp])
  shapes.append(shape)
  actions.append((next_id,'reveal',220))
  skip.add(heading.shape_id)
  next_id+=1
 if mode in ('smart','counter'):
  for shape,match in numbers:
   skip.add(shape.shape_id)
   sign,integer,fraction,unit=match.groups()
   digits=len(fraction or '')-1 if fraction else 0
   total=int(integer.replace(',','')+(fraction or '')[1:])
   if not total:continue
   # 중간값을 화면 밖에 보관하고 해당 구간에만 본래 자리로 이동한다.
   # 편집 화면과 인쇄물에는 원래 최종 숫자가 그대로 남는다.
   actions.append((shape.shape_id,'final',720))
   for i in range(12):
    value=total*(144-(12-i)**2)//144
    whole,decimal=divmod(value,10**digits)
    text=sign+(f'{whole:,}' if ',' in integer else str(whole))
    if digits:text+='.'+str(decimal).zfill(digits)
    copy=deepcopy(shape._element)
    props=next(copy.iter(qn('p:cNvPr')))
    props.set('id',str(next_id))
    props.set('name',f'카운트업 {shape.shape_id} 단계 {i+1}')
    next(copy.iter(qn('a:off'))).set('x',str(shape.left+c.px(1280)))
    next(copy.iter(qn('a:t'))).text=text+unit
    shapes.append(copy)
    actions.append((next_id,'frame',60*i))
    next_id+=1
 return shapes,actions,skip

def combine(actions,plan):
 _,extra,skip=plan
 return [a for a in actions if a[0] not in skip]+extra
