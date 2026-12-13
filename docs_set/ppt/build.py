"""Run python build.py with python-pptx 1.0+. All measurements use a 1280 × 720 canvas.
layouts.py가 이 파일의 공통 함수를 가져다 쓴다. 가져올 때는 8장 예제를 다시 만들지 않는다."""
from pathlib import Path
from html import escape
from pptx import Presentation
from pptx.util import Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR, MSO_AUTO_SIZE
from pptx.enum.chart import XL_CHART_TYPE, XL_LABEL_POSITION
from pptx.chart.data import CategoryChartData
from pptx.oxml.xmlchemy import OxmlElement
from pptx.oxml.ns import qn
import os
os.chdir(Path(__file__).resolve().parent)
deck=Presentation()
def px(n):return Pt(n*.75)
deck.slide_width,deck.slide_height=px(1280),px(720)
def rgb(c):return RGBColor.from_string(c)
blue,green,gold,red='3B86F7','22B573','F5B82E','EE5864'
ink,sub,accent,paper,bg='191F28','4E5968','2266CC','F8F9FB','ECEEF2'
footer='서식 예시  ·  가상 데이터     /     공동 식사 모임 운영 결과'
pages=[]
backgrounds=[]
counters=[]
cues=[]
def cue(kind,delay=0,count=1,parts=None):
 # Target the most recently created objects. A native chart can span multiple HTML nodes.
 for shape in list(slide.shapes)[-count:]:
  cues[-1].append((shape.shape_id,kind,delay))
 for i in range(-(parts or count),0):
  pages[-1][i]=pages[-1][i].replace('<div ',f'<div data-cue="{kind}" data-delay="{delay}" ',1)

def add_timing(s,actions):
 if not actions:return
 def child(parent,name,**attrs):
  node=OxmlElement('p:'+name)
  for k,v in attrs.items():node.set(k,str(v))
  parent.append(node)
  return node
 ids=iter(range(1,10000))
 def clock(parent,**attrs):
  return child(parent,'cTn',id=next(ids),**attrs)
 timing=OxmlElement('p:timing')
 root=clock(child(child(timing,'tnLst'),'par'),dur='indefinite',restart='never',nodeType='tmRoot')
 seq=child(child(root,'childTnLst'),'seq',concurrent=1,nextAc='seek')
 main=clock(seq,dur='indefinite',nodeType='mainSeq')
 group=clock(child(child(main,'childTnLst'),'par'),fill='hold')
 start=child(group,'stCondLst')
 child(start,'cond',delay='indefinite')
 child(child(start,'cond',evt='onBegin',delay=0),'tn',val=main.get('id'))
 tracks=child(group,'childTnLst')
 for shape_id,kind,delay in actions:
  track=clock(child(tracks,'par'),fill='hold')
  child(child(track,'stCondLst'),'cond',delay=delay)
  # slide는 오른쪽으로 밀었다 돌아오고, spin은 한 바퀴 회전한다.
  lift=kind in ('lift','float','graph','ring','budget','slide')
  spin=kind=='spin'
  effect=clock(child(child(track,'childTnLst'),'par'),fill='hold',nodeType='withEffect',
               presetClass='path' if lift else 'emph',presetID=0 if lift else 8 if spin else 6,presetSubtype=0)
  child(child(effect,'stCondLst'),'cond',delay=0)
  behaviors=child(effect,'childTnLst')
  def animate(tag,**attrs):
   anim=child(behaviors,tag,**attrs)
   common=child(anim,'cBhvr')
   if spin:clock(common,dur=1200,fill='hold',accel=20000,decel=40000)
   else:clock(common,dur=360,autoRev=1,fill='remove',accel=30000,decel=45000)
   child(child(common,'tgtEl'),'spTgt',spid=shape_id)
   return anim,common
  if spin:
   _,common=animate('animRot',by=21600000)
   child(child(common,'attrNameLst'),'attrName').text='r'
  elif lift:
   path='M 0 0 L 0.016 0 E' if kind=='slide' else 'M 0 0 L 0 -0.023 E'
   _,common=animate('animMotion',origin='layout',path=path,pathEditMode='relative')
   names=child(common,'attrNameLst')
   for name in ['ppt_x','ppt_y']:child(names,'attrName').text=name
  if kind not in ('lift','slide','spin'):
   anim,_=animate('animScale')
   size={'number':110000,'count':110000,'focus':104000,'budget':102000,'ring':108000}.get(kind,105000)
   child(anim,'by',x=size,y=size)
 for event in ['Prev','Next']:
  cond=child(child(seq,event.lower()+'CondLst'),'cond',evt='on'+event,delay=0)
  child(child(cond,'tgtEl'),'sldTgt')
 s._element.insert_element_before(timing,'p:extLst')

def put(x,y,w,h,body,style='',cls=''):
 pages[-1].append(f'<div class="{cls}" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;{style}">{body}</div>')
def fill(shape,c):
 shape.fill.solid()
 shape.fill.fore_color.rgb=rgb(c)
def write(frame,s,size,color,bold,align):
 frame.clear()
 frame.margin_left=frame.margin_right=frame.margin_top=frame.margin_bottom=0
 frame.vertical_anchor=MSO_ANCHOR.MIDDLE
 frame.word_wrap=False
 frame.auto_size=MSO_AUTO_SIZE.NONE
 p=frame.paragraphs[0]
 p.alignment={'left':PP_ALIGN.LEFT,'center':PP_ALIGN.CENTER,'right':PP_ALIGN.RIGHT}[align]
 run=p.add_run()
 run.text=s
 run.font.name='Pretendard'
 run.font.size=px(size)
 run.font.bold=bold
 run.font.color.rgb=rgb(color)
 props=run._r.get_or_add_rPr()
 props.set('lang','ko-KR')
 ea=OxmlElement('a:ea')
 ea.set('typeface','Pretendard')
 props.append(ea)
def text(x,y,w,h,s,size=24,c=ink,b=True,a='left'):
 shape=slide.shapes.add_textbox(*map(px,(x,y,w,h)))
 write(shape.text_frame,s,size,c,b,a)
 put(x,y,w,h,escape(s),f'font-size:{size}px;color:#{c};font-weight:{800 if b else 500};text-align:{a};line-height:{h}px','txt')
def box(x,y,w,h,c=paper,r=28):
 shape=slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE,*map(px,(x,y,w,h)))
 shape.adjustments[0]=min(.5,r/min(w,h))
 shape.line.fill.background()
 fill(shape,c)
 clay(shape)
 put(x,y,w,h,'',f'background:#{c};border-radius:{r}px','tile')
def clay(shape):
 # 웹의 .tile 바깥 그림자와 같은 방향의 그림자를 PPTX 도형에 준다.
 pr=shape._element.spPr
 fx=OxmlElement('a:effectLst')
 shadow=OxmlElement('a:outerShdw')
 for key,value in dict(blurRad='105000',dist='49000',dir='3500000',rotWithShape='0').items():shadow.set(key,value)
 col=OxmlElement('a:srgbClr');col.set('val','182E54')
 alpha=OxmlElement('a:alpha');alpha.set('val','17000')
 col.append(alpha);shadow.append(col);fx.append(shadow);pr.append(fx)
def person(i,x,y,w):
 file=f'park-{i}.png'
 slide.shapes.add_picture(file,px(x),px(y),px(w))
 put(x,y,w,w*1.05,f'<img src="{file}" alt="박주임" width="{w}">')
def start(label,heading='',dark=False):
 global slide
 slide=deck.slides.add_slide(deck.slide_layouts[6])
 fill(slide.background,'202A40' if dark else bg)
 backgrounds.append(dark)
 pages.append([])
 cues.append([])
 text(74,48,800,36,label,21,'A8CDFF' if dark else accent)
 text(910,48,294,36,'박주임 디자인   /   발표 서식',19,'DAE3F4' if dark else sub,False,'right')
 if heading:text(74,108,1150,76,heading,45)
 text(74,645,900,32,footer,17,'DAE3F4' if dark else sub,False)
 counters.append((slide,len(pages)-1))
def chart(labels,values,ring=False):
 data=CategoryChartData()
 data.categories=labels
 data.add_series('집행액(만원)' if ring else '연인원(명)',values)
 kind=XL_CHART_TYPE.DOUGHNUT if ring else XL_CHART_TYPE.COLUMN_CLUSTERED
 coords=(770,194,438,438) if ring else (110,244,661,325)
 ch=slide.shapes.add_chart(kind,*map(px,coords),data).chart
 ch.has_legend=False
 ch.has_title=False
 ch.font.name='Pretendard'
 ch.font.size=Pt(15)
 ch.font.color.rgb=rgb(sub)
 for i,p in enumerate(ch.series[0].points):
  fill(p.format,([blue,green] if ring else ['A7CAFF','80B3FD','5D9CFA',blue])[i])
 if ring:
  pct=values[0]/sum(values)*100
  put(782,206,414,414,'',f'background:conic-gradient(#{blue} {pct}%,#{green} 0)','ring')
 else:
  ch.value_axis.minimum_scale=0
  ch.value_axis.maximum_scale=50
  ch.value_axis.major_unit=10
  ch.plots[0].has_data_labels=True
  ch.plots[0].data_labels.position=XL_LABEL_POSITION.OUTSIDE_END
  ch.plots[0].data_labels.font.size=Pt(15)
  ch.plots[0].data_labels.font.bold=True
  put(130,270,620,260,'','', 'axis')
  for i,v in enumerate(values):
   x=163+i*152
   put(x,530-v*5,88,v*5,'',f'background:#{blue};opacity:{.58+i*.14}','bar')
   put(x,489-v*5,88,38,str(v),'','value')
   put(x,540,88,35,labels[i],'','value')
def table(rows):
 x,y,w,h=76,226,1128,284
 tbl=slide.shapes.add_table(len(rows),len(rows[0]),px(x),px(y),px(w),px(h)).table
 tbl.first_row=False
 tbl.horz_banding=False
 for i,row in enumerate(rows):
  for j,s in enumerate(row):
   cell=tbl.cell(i,j)
   fill(cell,['202A40','FFFFFF','F8F9FB','E5F6EF'][i])
   write(cell.text_frame,s,24,'FFFFFF' if i==0 else ink,i in (0,3),'right' if j else 'center')
   if j:cell.margin_right=px(44)
 put(x,y,w,h,'<table>'+''.join('<tr>'+''.join('<td>'+escape(v)+'</td>' for v in row)+'</tr>' for row in rows)+'</table>','','tile budget')

attributes = {
 'fade':{}, 'push':{'dir':'l'}, 'split':{'orient':'vert','dir':'out'},
 'wipe':{'dir':'r'}, 'diamond':{}, 'cover':{'dir':'u'}, 'zoom':{'dir':'in'}
}
def finish(effects,pptx,html,viewer=None):
 # 쪽번호, 전환, 요소 효과를 붙이고 PPTX와 웹 미리보기를 같은 순서로 저장한다.
 for slide,i in counters:
  count=f'{i+1:02}   /   {len(pages):02}'
  c='FFFFFF' if backgrounds[i] else sub
  write(slide.shapes.add_textbox(*map(px,(1080,645,124,32))).text_frame,count,18,c,True,'right')
  pages[i].append(f'<div class="txt" style="left:1080px;top:645px;width:124px;height:32px;line-height:32px;font-size:18px;font-weight:800;text-align:right;color:#{c}">{count}</div>')
 for i,s in enumerate(deck.slides):
  effect=effects[i%len(effects)]
  if effect=='none':continue
  transition=OxmlElement('p:transition')
  transition.set('spd','fast')
  transition.set('advClick','1')
  node=OxmlElement('p:'+effect)
  node.attrib.update(attributes[effect])
  transition.append(node)
  s._element.insert_element_before(transition,'p:timing','p:extLst')
 for s,actions in zip(deck.slides,cues):add_timing(s,actions)
 deck.save(pptx)
 slides=''.join(f'<section data-fx="{effects[i%len(effects)]}" aria-label="{i+1}장" class="{"dark" if backgrounds[i] else ""}">'+''.join(p)+'</section>' for i,p in enumerate(pages))
 Path(html).write_text((viewer or Path('viewer.tpl').read_text('utf-8-sig')).replace('<!--slides-->',slides),encoding='utf8')

if __name__=='__main__':
 start('01    사업 결과 보고')
 box(780,135,407,407,'DCE9FE',203)
 person(2,787,114,395)
 cue('float',50,1)
 box(737,184,55,55,gold)
 box(1134,466,76,76,green,38)
 text(74,157,680,93,'이웃과 함께하는',72)
 text(70,246,680,126,'한 끼',108,accent)
 cue('focus',450,1)
 text(76,405,664,57,'공동 식사 모임 운영 결과',34)
 text(76,474,680,45,'2026년 3월부터 6월까지  ·  총 8회',25,sub,False)
 start('02    목차','오늘 살펴볼 내용')
 # 발표 순서와 해당 쪽수를 한 줄에 모은다.
 for i,(title,desc,span) in enumerate([
  ('참여 현황','참여자와 월별 출석 추이','03–04'),
  ('예산 집행','항목별 지출과 남은 예산','05–06'),
  ('다음 모임','운영 절차와 확인할 질문','07–08')]):
  y=224+i*128
  text(76,y,126,92,f'{i+1:02}',64,[accent,'147953','A74A30'][i])
  text(238,y,265,92,title,38)
  text(544,y,480,92,desc,26,sub,False)
  text(1030,y,174,92,span,26,sub,True,'right')
  cue('lift',i*270,4)

 start('03    핵심 지표','주민 24명이 여덟 번의 모임에 참여했습니다')
 box(76,216,560,380,'234D9C',44)
 text(124,252,450,46,'실참여자',30,'DCE9FE')
 text(116,296,462,164,'24명',132,'FFFFFF')
 cue('number')
 text(124,494,466,48,'모집 목표 24명을 모두 채웠습니다.',26,'FFFFFF',False)
 for i,(label,val,note) in enumerate([
  ('운영 횟수','8회','매달 두 번씩 진행'),
  ('연인원','156명','회차별 참석 인원 합계')]):
  y=240+i*194
  text(710,y,240,48,label,28)
  text(710,y+58,218,82,val,62,['147953',accent][i])
  cue('number',350*(i+1))
  text(936,y+76,268,48,note,24,sub,False)

 start('04    월별 추이','6월 연인원은 3월보다 12명 늘었습니다')
 box(76,211,725,392)
 chart_start=len(pages[-1])
 chart(['3월','4월','5월','6월'],[32,38,42,44])
 cue('graph',0,1,parts=len(pages[-1])-chart_start)
 text(852,236,352,48,'6월 회당 평균',28,sub)
 text(846,292,358,128,'22명',102,accent)
 cue('number',900)
 text(852,455,352,44,'6월에는 두 번 모였고',26,sub,False)
 text(852,503,352,44,'연인원은 44명이었습니다.',26,sub,False)

 start('05    지출 구성','식재료비가 전체 지출의 약 81%를 차지했습니다')
 chart(['식재료비','운영비'],[76,18],True)
 cue('ring')
 text(76,219,630,54,'총집행액',30,sub)
 text(72,271,640,112,'94만 원',86)
 for i,(key,val,pct) in enumerate([('식재료비','76만 원','80.9%'),('운영비','18만 원','19.1%')]):
  y=418+84*i
  box(78,y+15,24,24,[blue,green][i],12)
  text(128,y,188,54,key,28)
  text(328,y,166,54,val,28,sub,False,'right')
  text(520,y,158,54,pct,34,[accent,'147953'][i],True,'center')
  cue('focus',650+i*360)
 start('06    예산표','총예산 100만 원 중 94만 원을 사용했습니다')
 table([['항목','예산','집행액','잔액','집행률'],['식재료비','80만 원','76만 원','4만 원','95%'],['운영비','20만 원','18만 원','2만 원','90%'],['합계','100만 원','94만 원','6만 원','94%']])
 cue('budget',0,1)
 text(77,543,1100,48,'집행률은 각 항목의 집행액을 해당 예산으로 나눈 비율입니다.',23,sub,False)
 start('07    운영 절차','다음 모임에서는 참여자의 의견을 두 번 듣습니다')
 # 시간축 위아래로 설명을 교차 배치한다.
 box(194,366,892,8,'B7C9E4',4)
 for i,(title,desc) in enumerate([
  ('모집','참여 시간 확인'),('첫 모임','함께 식사하기'),
  ('중간 점검','불편한 점 듣기'),('마무리','관계 변화 확인')]):
  x=196+296*i
  y=202 if i%2==0 else 430
  box(x-40,330,80,80,[accent,'147953',gold,'B84550'][i],40)
  text(x-40,330,80,80,f'{i+1:02}',28,ink if i==2 else 'FFFFFF',True,'center')
  text(x-128,y,256,56,title,36,ink,True,'center')
  text(x-128,y+56,256,46,desc,24,sub,False,'center')
  cue('lift',i*255,4)
 text(76,566,1128,50,'중간에는 운영 방식을 조정하고, 마지막에는 참여 후의 변화를 묻습니다.',24,sub,False,'center')

 start('08    마무리 질문',dark=True)
 text(74,104,160,90,'“',106,'F5B82E')
 text(74,190,825,84,'모임이 끝난 뒤에도',60,'FFFFFF')
 text(74,276,840,84,'서로 연락하고 지내나요?',60,'A8CDFF')
 cue('focus',340,1)
 text(77,428,754,55,'다음 기수에는 출석과 함께 이웃 관계의 변화도 살펴봅니다.',25,'E3EBFA',False)
 person(4,848,154,372)
 cue('float',0,1)
 # Standard PowerPoint transitions, in slide order. Use 'none' for a static cut.
 effects = ['fade','push','split','wipe','diamond','cover','zoom','fade']
 finish(effects,'parkjuim.pptx','index.html')
