"""박주임 발표 서식의 공통 엔진. python-pptx 1.0 이상, Pillow가 필요하다.
1280 × 720 캔버스에서 그린 도형과 글자를 PPTX와 웹 미리보기(viewer.tpl)에 같은 좌표로 함께 남긴다.
build.py(기본 8장), layouts.py(선택형 15장), deck.py(JSON 명세로 만드는 발표 자료)가 이 파일을 쓴다."""
import json, math, re, shutil, hashlib
from pathlib import Path
from html import escape
from PIL import Image, ImageDraw, ImageOps
from pptx import Presentation
from pptx.util import Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR, MSO_AUTO_SIZE
from pptx.enum.chart import XL_CHART_TYPE, XL_LABEL_POSITION
from pptx.chart.data import CategoryChartData
from pptx.oxml import parse_xml
from pptx.oxml.ns import nsdecls, qn
from pptx.oxml.xmlchemy import OxmlElement

HERE=Path(__file__).resolve().parent
def px(n):return Pt(n*.75)
def rgb(c):return RGBColor.from_string(c)
blue,green,gold,red='3B86F7','22B573','F5B82E','EE5864'
ink,sub,accent,paper,bg='191F28','4E5968','2266CC','F8F9FB','ECEEF2'
brand='박주임 디자인   /   발표 서식'
footer='서식 예시  ·  가상 데이터     /     공동 식사 모임 운영 결과'
# deck.py가 다른 폴더로 낼 때 그림과 글꼴을 out_dir/assets에 복사한다. None이면 이 폴더의 파일을 그대로 가리킨다.
out_dir=None
html_dir=HERE
# True면 머리글·제목·바닥글도 칸에 맞춰 줄인다(deck.py). 예제 두 벌은 원래 크기를 그대로 쓴다.
fit_chrome=False
pages=[]
backgrounds=[]
counters=[]
cues=[]
report=[]
deck=slide=None
slots=0
import themes, sys, emphasis
emphases=[]
theme="clay"
def new_deck():
 global deck,slide,slots
 deck=Presentation()
 deck.slide_width,deck.slide_height=px(1280),px(720)
 slide=None
 slots=0
 for items in (pages,backgrounds,counters,cues,report,emphases):items.clear()
new_deck()

# ── 그림 파일 ── 같은 폴더, art 폴더, 저장소의 avatars·icons 순서로 찾는다.
def find_art(name):
 for folder in (HERE,HERE/'art',HERE.parent.parent/'avatars',HERE.parent.parent/'icons'):
  if (folder/name).is_file():return folder/name
 raise FileNotFoundError(f'그림을 찾지 못했습니다: {name}')
def asset(path):
 # 웹 미리보기에서 쓸 주소. 다른 폴더로 낼 때는 assets에 복사한다.
 path=Path(path).resolve()
 if out_dir is None:
  import os
  return Path(os.path.relpath(path,html_dir)).as_posix()
 dest=Path(out_dir)/'assets'/path.name
 dest.parent.mkdir(parents=True,exist_ok=True)
 if not dest.exists() or dest.read_bytes()!=path.read_bytes():shutil.copyfile(path,dest)
 return 'assets/'+path.name
def made(name):
 # 새로 만드는 그림(사진 자리, QR)을 저장할 곳과 웹 주소
 if out_dir is None:return HERE/name,name
 folder=Path(out_dir)/'assets'
 folder.mkdir(parents=True,exist_ok=True)
 return folder/name,'assets/'+name

def cue(kind,delay=0,count=1,parts=None):
 # Target the most recently created objects. A native chart can span multiple HTML nodes.
 for shape in list(slide.shapes)[-count:]:
  cues[-1].append((shape.shape_id,kind,delay))
 for i in range(-(parts or count),0):
  pages[-1][i]=pages[-1][i].replace('<div ',f'<div data-cue="{kind}" data-delay="{delay}" ',1)
# 웹에만 있는 효과는 PPTX에서 가까운 효과로 바꾼다.
PPT_KIND={'draw':'graph','grow':'slide'}
def mark():
 return len(slide.shapes),len(pages[-1])
def cue_since(m,kind,delay=0,web=None):
 # mark() 뒤에 만든 개체 전부에 같은 효과를 준다. 여러 줄 글 상자에는 확대·밑줄 효과 대신 lift를 쓴다.
 for shape in list(slide.shapes)[m[0]:]:cues[-1].append((shape.shape_id,PPT_KIND.get(kind,kind),delay))
 for i in range(m[1],len(pages[-1])):
  k=web or kind
  if k in ('number','focus','count') and 'class="para' in pages[-1][i]:k='lift'
  pages[-1][i]=pages[-1][i].replace('<div ',f'<div data-cue="{k}" data-delay="{delay}" ',1)
def tag(index,kind,delay=0):
 # 웹 조각 하나에만 효과를 단다(차트 막대처럼 PPTX에서는 한 개체인 경우).
 pages[-1][index]=pages[-1][index].replace('<div ',f'<div data-cue="{kind}" data-delay="{delay}" ',1)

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
  if kind in ('reveal','final'):
   effect.set('presetClass','entr')
   effect.set('presetID','22' if kind=='reveal' else '1')
   effect.set('presetSubtype','8' if kind=='reveal' else '0')
   visible=child(behaviors,'set')
   common=child(visible,'cBhvr')
   clock(common,dur=1,fill='hold')
   child(child(common,'tgtEl'),'spTgt',spid=shape_id)
   child(child(common,'attrNameLst'),'attrName').text='style.visibility'
   child(child(visible,'to'),'strVal',val='visible')
   if kind=='reveal':
    wipe=child(behaviors,'animEffect',transition='in',filter='wipe(right)')
    common=child(wipe,'cBhvr')
    clock(common,dur=700,fill='hold')
    child(child(common,'tgtEl'),'spTgt',spid=shape_id)
   continue
  if kind=='frame':
   effect.set('presetClass','path')
   effect.set('presetID','0')
   motion=child(behaviors,'animMotion',origin='layout',path='M -1 0 L -1 0 E',pathEditMode='relative')
   common=child(motion,'cBhvr')
   clock(common,dur=60,fill='remove')
   child(child(common,'tgtEl'),'spTgt',spid=shape_id)
   names=child(common,'attrNameLst')
   for name in ['ppt_x','ppt_y']:child(names,'attrName').text=name
   continue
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
   size={'magnify':109000,'number':110000,'count':110000,'focus':104000,'budget':102000,'ring':108000}.get(kind,105000)
   child(anim,'by',x=size,y=size)
 for event in ['Prev','Next']:
  cond=child(child(seq,event.lower()+'CondLst'),'cond',evt='on'+event,delay=0)
  child(child(cond,'tgtEl'),'sldTgt')
 if s is not None:s._element.insert_element_before(timing,'p:extLst')
 return timing

def put(x,y,w,h,body,style='',cls=''):
 pages[-1].append(f'<div class="{cls}" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;{style}">{body}</div>')
def fill(shape,c):
 shape.fill.solid()
 shape.fill.fore_color.rgb=rgb(c)
def font(run,size,color,bold):
 run.font.name='Pretendard'
 run.font.size=px(size)
 run.font.bold=bold
 run.font.color.rgb=rgb(color)
 props=run._r.get_or_add_rPr()
 props.set('lang','ko-KR')
 ea=OxmlElement('a:ea')
 ea.set('typeface','Pretendard')
 props.append(ea)
ALIGN={'left':PP_ALIGN.LEFT,'center':PP_ALIGN.CENTER,'right':PP_ALIGN.RIGHT}
def write(frame,s,size,color,bold,align):
 frame.clear()
 frame.margin_left=frame.margin_right=frame.margin_top=frame.margin_bottom=0
 frame.vertical_anchor=MSO_ANCHOR.MIDDLE
 frame.word_wrap=False
 frame.auto_size=MSO_AUTO_SIZE.NONE
 p=frame.paragraphs[0]
 p.alignment=ALIGN[align]
 run=p.add_run()
 run.text=s
 font(run,size,color,bold)
def text(x,y,w,h,s,size=24,c=ink,b=True,a='left'):
 shape=slide.shapes.add_textbox(*map(px,(x,y,w,h)))
 write(shape.text_frame,s,size,c,b,a)
 put(x,y,w,h,escape(s),f'font-size:{size}px;color:#{c};font-weight:{800 if b else 500};text-align:{a};line-height:{h}px','txt')
def box(x,y,w,h,c=paper,r=28):
 if theme!='clay' and min(w,h)>90 and r<min(w,h)/2:r=themes.THEMES[theme][-2]
 shape=slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE,*map(px,(x,y,w,h)))
 shape.adjustments[0]=min(.5,r/min(w,h))
 shape.line.fill.background()
 fill(shape,c)
 if theme=='clay':clay(shape)
 else:shape._element.spPr.append(OxmlElement('a:effectLst'))
 put(x,y,w,h,'',f'background:#{c};border-radius:{r}px','tile')
def flat(x,y,w,h,c='DCE4F0',r=0):
 # 그림자 없는 바탕(막대 트랙, 눈금선). 테마 기본 그림자도 빈 효과 목록으로 끈다.
 shape=slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE if r else MSO_SHAPE.RECTANGLE,*map(px,(x,y,w,h)))
 if r:shape.adjustments[0]=min(.5,r/min(w,h))
 shape.line.fill.background()
 fill(shape,c)
 shape._element.spPr.append(OxmlElement('a:effectLst'))
 put(x,y,w,h,'',f'background:#{c};border-radius:{r}px')
def clay(shape):
 # 웹의 .tile 바깥 그림자와 같은 방향의 그림자를 PPTX 도형에 준다.
 pr=shape._element.spPr
 fx=OxmlElement('a:effectLst')
 shadow=OxmlElement('a:outerShdw')
 for key,value in dict(blurRad='105000',dist='49000',dir='3500000',rotWithShape='0').items():shadow.set(key,value)
 col=OxmlElement('a:srgbClr');col.set('val','182E54')
 alpha=OxmlElement('a:alpha');alpha.set('val','17000')
 col.append(alpha);shadow.append(col);fx.append(shadow);pr.append(fx)
def picture(path,x,y,w,h,alt=''):
 pic=slide.shapes.add_picture(str(path),*map(px,(x,y,w,h)))
 if alt:pic._element.nvPicPr.cNvPr.set('descr',alt)
 put(x,y,w,h,f'<img src="{asset(path)}" alt="{escape(alt)}" width="{w}" height="{h}">','','pic')
 return pic
def notes(s):
 slide.notes_slide.notes_text_frame.text=s

# ── 글자 폭 ── pretendard-widths.json은 PowerPoint(400·700)와 웹(500·800) 중 넓은 폭이다.
SLACK=1.03
_widths=None
def measure(s,size,bold=True):
 global _widths
 if _widths is None:_widths=json.loads((HERE/'pretendard-widths.json').read_text('utf8'))
 table=_widths['bold' if bold else 'normal'];hangul=_widths['hangul']
 total=sum(hangul if '가'<=ch<='힣' else table.get(ch,1000) for ch in str(s))
 return total*size/1000*SLACK
def _greedy(tokens,size,w,bold):
 lines,cur=[],''
 for t in tokens:
  if not t:continue
  trial=cur+t
  if not cur.strip() or measure(trial.rstrip(),size,bold)<=w:
   cur=trial if cur.strip() else t.lstrip()
   continue
  lines.append(cur.rstrip())
  cur=t.lstrip()
 if cur.strip():lines.append(cur.rstrip())
 return lines
def _tokens(s,size,w,bold):
 # 띄어쓰기 단위(어절)로 나눈다. 한 어절이 칸보다 길면 글자 단위로 자른다.
 out=[]
 for t in re.split(r'(\s+)',s):
  if t and not t.isspace() and measure(t,size,bold)>w:out.extend(t)
  else:out.append(t)
 return out
def wrap(s,size,w,bold=True,balance=True):
 lines=[]
 for part in str(s).split('\n'):
  if not part.strip():continue
  tokens=_tokens(part,size,w,bold)
  got=_greedy(tokens,size,w,bold)
  if balance and 1<len(got)<=5:
   # 줄 수는 그대로 두고 가장 긴 줄이 가장 짧아지는 폭을 찾아 줄 길이를 고르게 한다.
   lo,hi=w/len(got),w
   for _ in range(14):
    mid=(lo+hi)/2
    if len(_greedy(tokens,size,mid,bold))<=len(got):hi=mid
    else:lo=mid
   got=_greedy(tokens,size,hi,bold)
  lines+=got
 return lines
def note(kind,s,detail):
 report.append((len(pages),kind,str(s)[:40],detail))
def line(x,y,w,h,s,size=24,c=ink,b=True,a='left',min_size=None):
 # 한 줄 글자. 칸보다 길면 글자 크기를 줄인다.
 s=str(s)
 need=measure(s,size,b)
 fs=size
 if need>w:
  low=min_size or max(12,round(size*.72))
  fs=max(low,math.floor(size*w/need))
  if measure(s,fs,b)>w:note('넘침',s,f'{size}px → {fs}px에서도 칸({w}px)보다 깁니다')
  elif fs<size*.86:note('축소',s,f'{size}px → {fs}px')
 text(x,y,w,h,s,fs,c,b,a)
 return fs
def fit(s,w,h,size,lh=1.45,b=False,min_size=None,max_lines=None):
 # 칸 높이와 줄 수에 맞는 글자 크기를 찾는다. (줄, 크기, 맞았는지)
 low=min_size or max(12,round(size*.72))
 fs=size
 while True:
  lines=wrap(s,fs,w,b)
  ok=len(lines)*fs*lh<=h+.5 and (not max_lines or len(lines)<=max_lines) and all(measure(l,fs,b)<=w for l in lines)
  if ok or fs<=low:return lines,fs,ok
  fs-=1
def para(x,y,w,h,s,size=24,c=sub,b=False,a='left',lh=1.45,min_size=None,max_lines=None,valign='top'):
 # 여러 줄 글자. PPTX는 글 상자 하나에 줄바꿈(a:br)으로, 웹은 줄마다 .txt로 남긴다. 실제로 쓴 높이를 돌려준다.
 lines,fs,ok=fit(s,w,h,size,lh,b,min_size,max_lines)
 if not ok:note('넘침',s,f'{fs}px로 {len(lines)}줄, 칸 {w}×{h}px를 넘습니다')
 elif fs<size*.86:note('축소',s,f'{size}px → {fs}px')
 if not lines:return 0
 step=round(fs*lh,1)
 total=round(step*len(lines),1)
 top=y+{'top':0,'middle':(h-total)/2,'bottom':h-total}[valign]
 top=round(top,1)
 if len(lines)==1:
  text(x,top,w,step,lines[0],fs,c,b,a)
  return total
 shape=slide.shapes.add_textbox(*map(px,(x,top,w,total)))
 frame=shape.text_frame
 frame.clear()
 frame.margin_left=frame.margin_right=frame.margin_top=frame.margin_bottom=0
 frame.vertical_anchor=MSO_ANCHOR.TOP
 frame.word_wrap=True
 frame.auto_size=MSO_AUTO_SIZE.NONE
 p=frame.paragraphs[0]
 p.alignment=ALIGN[a]
 p.line_spacing=px(step)
 for i,s in enumerate(lines):
  if i:p._p.add_br()
  run=p.add_run()
  run.text=s
  font(run,fs,c,b)
 body=''.join(f'<div class="txt">{escape(s)}</div>' for s in lines)
 put(x,top,w,total,body,f'font-size:{fs}px;color:#{c};font-weight:{800 if b else 500};text-align:{a};line-height:{step}px','para')
 return total

def start(label,heading='',dark=False):
 global slide
 slide=deck.slides.add_slide(deck.slide_layouts[6])
 fill(slide.background,'202A40' if dark else bg)
 backgrounds.append(dark)
 pages.append([])
 cues.append([])
 themes.decorate(sys.modules[__name__],dark)
 say=line if fit_chrome else text
 say(74,48,800,36,label,21,'A8CDFF' if dark else accent)
 if brand:say(910,48,294,36,brand,19,'DAE3F4' if dark else sub,False,'right')
 if heading:
  if fit_chrome:headline(heading,'FFFFFF' if dark else ink)
  else:text(74,108,1150,76,heading,45)
 if footer:say(74,645,900,32,footer,17,'DAE3F4' if dark else sub,False)
 counters.append((slide,len(pages)-1))
def headline(s,c=ink):
 # 제목은 한 줄로 38px까지 줄이고, 그래도 길면 두 줄로 나눈다.
 if measure(s,38)<=1150:return line(74,108,1150,76,s,45,c)
 para(74,104,1150,86,s,45,c,True,lh=1.18,min_size=30,max_lines=2,valign='middle')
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

# ── 사진 자리 ── PowerPoint에서 그림을 우클릭해 ‘그림 바꾸기’로 교체한다.
def placeholder(w,h,fx=.5,fy=.5,name=None):
 name=name or f'photo-{w}x{h}.png'
 W,H=w*2,h*2
 img=ImageOps.colorize(Image.linear_gradient('L').resize((W,H)),'#E4E9F1','#C6D0DF')
 d=ImageDraw.Draw(img)
 s=min(W,H)*.26
 cx,cy=W*fx,H*fy
 d.rounded_rectangle((cx-s*.6,cy-s*.45,cx+s*.6,cy+s*.45),s*.12,'#F8F9FB')
 d.ellipse((cx+s*.15,cy-s*.27,cx+s*.35,cy-s*.07),'#F5B82E')
 d.polygon([(cx-s*.5,cy+s*.35),(cx-s*.15,cy-s*.12),(cx+s*.2,cy+s*.35)],'#80B3FD')
 d.polygon([(cx-s*.05,cy+s*.35),(cx+s*.22,cy+s*.02),(cx+s*.5,cy+s*.35)],'#3B86F7')
 path,src=made(name)
 img.resize((w,h),Image.LANCZOS).save(path)
 return path,src
def cropped(file,w,h,fx=.5,fy=.5):
 # 사용자가 준 사진을 칸 비율에 맞게 잘라 assets에 저장한다(초점 fx, fy).
 img=ImageOps.exif_transpose(Image.open(file)).convert('RGB')
 iw,ih=img.size
 scale=max(w/iw,h/ih)
 cw,ch=w/scale,h/scale
 left=min(max(0,iw*fx-cw/2),iw-cw)
 top=min(max(0,ih*fy-ch/2),ih-ch)
 img=img.crop((round(left),round(top),round(left+cw),round(top+ch)))
 W=min(2*w,round(cw))
 img=img.resize((W,round(W*h/w)),Image.LANCZOS)
 key=hashlib.sha1(f'{Path(file).resolve()}|{w}|{h}|{fx}|{fy}'.encode()).hexdigest()[:8]
 path,src=made(f'photo-{Path(file).stem[:24]}-{key}.jpg')
 img.save(path,quality=88)
 return path,src
def photo(x,y,w,h,r=32,fx=.5,fy=.5,src=None,name=None):
 global slots
 slots+=1
 path,url=cropped(src,w,h,fx,fy) if src else placeholder(w,h,fx,fy,name)
 pic=slide.shapes.add_picture(str(path),*map(px,(x,y,w,h)))
 pic.name=f'사진 자리 {slots}'
 pic._element.nvPicPr.cNvPr.set('descr','사진' if src else '교체할 사진 자리')
 if r:
  geom=pic._element.spPr.find(qn('a:prstGeom'))
  geom.set('prst','roundRect')
  gd=OxmlElement('a:gd')
  gd.set('name','adj');gd.set('fmla',f'val {round(min(.5,r/min(w,h))*100000)}')
  geom.find(qn('a:avLst')).append(gd)
  clay(pic)
 put(x,y,w,h,f'<img src="{url}" alt="{"사진" if src else "교체할 사진 자리"}">',f'border-radius:{r}px','photo')
def chip(x,y,w,s):
 box(x,y,w,44,'FFFFFF',22)
 text(x,y,w,44,s,18,ink,True,'center')
def back(n):
 # 방금 만든 n개를 맨 뒤로 보낸다. PPTX와 웹의 겹침 순서를 함께 바꾼다.
 tree=slide.shapes._spTree
 for k,el in enumerate([s._element for s in list(slide.shapes)[-n:]]):
  tree.remove(el);tree.insert(2+k,el)
 page=pages[-1]
 page[0:0]=[page.pop() for _ in range(n)][::-1]

# ── 도형 ── 웹은 같은 꼭짓점의 clip-path로 그린다.
def alpha(shape,a):
 node=OxmlElement('a:alpha');node.set('val',str(round(a*100000)))
 shape._element.spPr.find(qn('a:solidFill'))[0].append(node)
def form(kind,x,y,w,h,c,poly,adj=None,rotation=0):
 shape=slide.shapes.add_shape(kind,*map(px,(x,y,w,h)))
 if adj is not None:shape.adjustments[0]=adj
 if rotation:shape.rotation=rotation
 shape.line.fill.background()
 fill(shape,c)
 if theme=='clay':clay(shape)
 else:shape._element.spPr.append(OxmlElement('a:effectLst'))
 put(x,y,w,h,f'<i style="background:#{c};clip-path:polygon({poly})"></i>','','form')
 return shape
def arrow(x,y,w,h,c):
 k=w-h/2
 form(MSO_SHAPE.RIGHT_ARROW,x,y,w,h,c,f'0 25%,{k}px 25%,{k}px 0,100% 50%,{k}px 100%,{k}px 75%,0 75%')
def trapezoid(x,y,w,h,inset,c):
 form(MSO_SHAPE.TRAPEZOID,x,y,w,h,c,f'0 100%,{inset:.1f}px 0,{w-inset:.1f}px 0,100% 100%',inset/min(w,h))
def funnel_piece(x,y,w,h,inset,c):
 # 위가 넓은 사다리꼴. PPTX는 사다리꼴을 180도 돌린다.
 form(MSO_SHAPE.TRAPEZOID,x,y,w,h,c,f'0 0,100% 0,{w-inset:.1f}px 100%,{inset:.1f}px 100%',inset/min(w,h),180)
def triangle(x,y,w,h,c):
 form(MSO_SHAPE.ISOSCELES_TRIANGLE,x,y,w,h,c,'50% 0,100% 100%,0 100%')
def chevron(x,y,w,h,c):
 k=h/2
 form(MSO_SHAPE.CHEVRON,x,y,w,h,c,f'0 0,{w-k:.1f}px 0,100% 50%,{w-k:.1f}px 100%,0 100%,{k:.1f}px 50%',k/min(w,h))
def circle(x,y,d,c,a):
 shape=slide.shapes.add_shape(MSO_SHAPE.OVAL,*map(px,(x,y,d,d)))
 shape.line.fill.background()
 fill(shape,c)
 alpha(shape,a)
 put(x,y,d,d,'',f'background:#{c}{round(a*255):02x};border-radius:50%')
def shade(x,y,w,h):
 # 사진 위 왼쪽을 어둡게 덮어 흰 글자를 읽기 쉽게 한다.
 stops=[(0,.94),(52,.78),(100,.55)]
 shape=slide.shapes.add_shape(MSO_SHAPE.RECTANGLE,*map(px,(x,y,w,h)))
 shape.line.fill.background()
 gs=''.join(f'<a:gs pos="{p*1000}"><a:srgbClr val="202A40"><a:alpha val="{round(a*100000)}"/></a:srgbClr></a:gs>' for p,a in stops)
 grad=parse_xml(f'<a:gradFill {nsdecls("a")} rotWithShape="1"><a:gsLst>{gs}</a:gsLst><a:lin ang="0" scaled="0"/></a:gradFill>')
 shape._element.spPr.find(qn('a:prstGeom')).addnext(grad)
 css=','.join(f'#202a40{round(a*255):02x} {p}%' for p,a in stops)
 put(x,y,w,h,'',f'background:linear-gradient(90deg,{css})')
def ring(cx,cy,r,c,head,heads=(45,135,225,315)):
 # 고리와 화살촉을 한 그룹으로 묶어 고리 중심을 기준으로 함께 회전한다.
 group=slide.shapes.add_group_shape()
 shape=group.shapes.add_shape(MSO_SHAPE.OVAL,*map(px,(cx-r,cy-r,2*r,2*r)))
 shape.fill.background()
 shape.line.color.rgb=rgb(c)
 shape.line.width=px(12)
 inner=f'<div style="left:-6px;top:-6px;width:{2*r+12}px;height:{2*r+12}px;border:12px solid #{c};border-radius:50%"></div>'
 for deg in heads:
  x=cx+r*math.sin(math.radians(deg))-15
  y=cy-r*math.cos(math.radians(deg))-13
  tip=group.shapes.add_shape(MSO_SHAPE.ISOSCELES_TRIANGLE,*map(px,(x,y,30,26)))
  tip.line.fill.background()
  fill(tip,head)
  tip.rotation=deg+90
  inner+=(f'<div style="left:{x-cx+r:.1f}px;top:{y-cy+r:.1f}px;width:30px;height:26px;background:#{head};'
          f'clip-path:polygon(50% 0,100% 100%,0 100%);transform:rotate({deg+90}deg)"></div>')
 put(cx-r,cy-r,2*r,2*r,inner,'','group')
def check(x,y,d,c='FFFFFF'):
 # 체크 표시. PPTX는 자유형 선, 웹은 같은 꼭짓점의 SVG 선이다.
 pts=[(.27,.52),(.44,.68),(.74,.36)]
 builder=slide.shapes.build_freeform(px(x+pts[0][0]*d),px(y+pts[0][1]*d),scale=1.0)
 builder.add_line_segments([(px(x+a*d),px(y+b*d)) for a,b in pts[1:]],close=False)
 shape=builder.convert_to_shape()
 shape.fill.background()
 shape.line.color.rgb=rgb(c)
 shape.line.width=px(d*.11)
 ln=shape.line._get_or_add_ln()
 ln.set('cap','rnd')
 join=OxmlElement('a:round');ln.append(join)
 shape._element.spPr.append(OxmlElement('a:effectLst'))
 path=' '.join(f'{"M" if i==0 else "L"}{a*d:.1f} {b*d:.1f}' for i,(a,b) in enumerate(pts))
 put(x,y,d,d,f'<svg width="{d}" height="{d}" viewBox="0 0 {d} {d}"><path d="{path}" fill="none" stroke="#{c}" stroke-width="{d*.11:.1f}" stroke-linecap="round" stroke-linejoin="round"/></svg>','','svg')

# ── QR ── 버전 4, 오류 정정 M, 바이트 모드. 공개 주소 하나만 담으므로 외부 패키지 없이 만든다.
def qr_matrix(data):
 data=data.encode()
 assert len(data)<=62,'버전 4-M 용량 초과'
 size,blocks,ecc=33,2,18
 bits=[]
 def add(v,n):bits.extend((v>>i)&1 for i in range(n-1,-1,-1))
 add(4,4);add(len(data),8)
 for c in data:add(c,8)
 cap=64*8
 add(0,min(4,cap-len(bits)));add(0,-len(bits)%8)
 for i in range((cap-len(bits))//8):add((0xEC,0x11)[i%2],8)
 words=[int(''.join(map(str,bits[i:i+8])),2) for i in range(0,cap,8)]
 def mul(x,y):
  z=0
  for i in range(7,-1,-1):
   z=(z<<1)^((z>>7)*0x11D)
   z^=((y>>i)&1)*x
  return z
 div=[0]*(ecc-1)+[1];root=1
 for _ in range(ecc):
  for j in range(ecc):
   div[j]=mul(div[j],root)
   if j+1<ecc:div[j]^=div[j+1]
  root=mul(root,2)
 def rs(block):
  r=[0]*ecc
  for w in block:
   f=w^r.pop(0);r.append(0)
   for j,d in enumerate(div):r[j]^=mul(d,f)
  return r
 parts=[words[i*32:i*32+32] for i in range(blocks)]
 codes=[w for col in zip(*parts) for w in col]+[w for col in zip(*map(rs,parts)) for w in col]
 m=[[0]*size for _ in range(size)];fixed=[[0]*size for _ in range(size)]
 def mark(x,y,v):m[y][x]=int(v);fixed[y][x]=1
 for i in range(size):mark(6,i,i%2==0);mark(i,6,i%2==0)
 for cx,cy in ((3,3),(size-4,3),(3,size-4)):
  for dy in range(-4,5):
   for dx in range(-4,5):
    if 0<=cx+dx<size and 0<=cy+dy<size:mark(cx+dx,cy+dy,max(abs(dx),abs(dy)) not in (2,4))
 for dy in range(-2,3):
  for dx in range(-2,3):mark(26+dx,26+dy,max(abs(dx),abs(dy))!=1)
 def form_bits(mask):
  r=mask
  for _ in range(10):r=(r<<1)^((r>>9)*0x537)
  v=(mask<<10|r)^0x5412
  bit=lambda i:(v>>i)&1
  for i in range(6):mark(8,i,bit(i))
  mark(8,7,bit(6));mark(8,8,bit(7));mark(7,8,bit(8))
  for i in range(9,15):mark(14-i,8,bit(i))
  for i in range(8):mark(size-1-i,8,bit(i))
  for i in range(8,15):mark(8,size-15+i,bit(i))
  mark(8,size-8,1)
 form_bits(0)
 stream=[(w>>(7-k))&1 for w in codes for k in range(8)];i=0
 for right in range(size-1,0,-2):
  if right<=6:right-=1
  for vert in range(size):
   for j in range(2):
    x=right-j
    y=size-1-vert if (right+1)&2==0 else vert
    if not fixed[y][x] and i<len(stream):m[y][x]=stream[i];i+=1
 masks=[lambda x,y:(x+y)%2==0,lambda x,y:y%2==0,lambda x,y:x%3==0,lambda x,y:(x+y)%3==0,
        lambda x,y:(x//3+y//2)%2==0,lambda x,y:x*y%2+x*y%3==0,lambda x,y:(x*y%2+x*y%3)%2==0,
        lambda x,y:((x+y)%2+x*y%3)%2==0]
 def flip(k):
  for y in range(size):
   for x in range(size):
    if not fixed[y][x] and masks[k](x,y):m[y][x]^=1
 def penalty():
  score=0
  for line in [row[:] for row in m]+[list(col) for col in zip(*m)]:
   run=1
   for a,c in zip(line,line[1:]+[None]):
    if a==c:run+=1
    else:
     if run>=5:score+=run-2
     run=1
   s=''.join(map(str,line))
   score+=40*sum(s.count(p) for p in ('10111010000','00001011101'))
  score+=3*sum(m[y][x]==m[y][x+1]==m[y+1][x]==m[y+1][x+1] for y in range(size-1) for x in range(size-1))
  dark=sum(map(sum,m))
  return score+10*(abs(dark*20-size*size*10)//(size*size))
 scores=[]
 for k in range(8):
  flip(k);form_bits(k);scores.append(penalty());flip(k)
 best=scores.index(min(scores))
 flip(best);form_bits(best)
 return m
def qr_png(file,data,scale=16,quiet=4):
 m=qr_matrix(data)
 n=len(m)+quiet*2
 img=Image.new('RGB',(n*scale,n*scale),'white')
 d=ImageDraw.Draw(img)
 for y,row in enumerate(m):
  for x,v in enumerate(row):
   if v:d.rectangle(((x+quiet)*scale,(y+quiet)*scale,(x+quiet+1)*scale-1,(y+quiet+1)*scale-1),'#191F28')
 img.save(file)
 return file

# ── 웹 미리보기 ── viewer.tpl에 선택형 서식의 그림·도형 스타일과 효과를 더한다.
LAYOUT_CSS='''.photo{overflow:hidden;box-shadow:6px 9px 18px #1923341f}
.photo img,.qr img{display:block;width:100%;height:100%;object-fit:cover}
.group>div,.form>i{position:absolute}
.form>i{inset:0}
.form{filter:drop-shadow(5px 8px 8px #19233426)}
.cat{font-weight:600}
'''
LAYOUT_JS="""  }else if(kind==='slide'){
   play(node,[{transform:'none'},{transform:'translateX(20px)',offset:.43},{transform:'none'}],delay)
  }else if(kind==='spin'){
   play(node,[{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],delay,1200)
  }else if(kind==='count'){
   const full=node.textContent,m=full.match(/[0-9]+(\\.[0-9]+)?/),end=Number(m[0]),digits=(m[1]||'.').length-1
   node.style.transformOrigin='left center'
   const anim=play(node,pop(5,1.1),delay,1100)
   const tick=()=>{
    if(!accents.includes(anim))return
    const t=Math.min(1,Math.max(0,(anim.currentTime-delay)/750))
    node.textContent=t<1?full.replace(m[0],(end*(1-(1-t)**3)).toFixed(digits)):full
    if(t<1)requestAnimationFrame(tick)
   }
   tick()
   cleanup.push(()=>{node.textContent=full})
"""
def extended_viewer(title,nav,pptx,css='',js='',standalone=False):
 viewer=(HERE/'viewer.tpl').read_text('utf-8-sig')
 for old,new in [
  ('<title>박주임 디자인 · 16:9 발표 서식</title>',f'<title>{escape(title)}</title>'),
  ('<strong>박주임 PPT · 16:9</strong>',nav),
  ('href="parkjuim.pptx"',f'href="{escape(pptx)}"'),
  ('</style>',LAYOUT_CSS+css+'</style>'),
  ("  }else if(kind==='ring'){",LAYOUT_JS+js+"  }else if(kind==='ring'){")]:
  assert viewer.count(old)==1,old
  viewer=viewer.replace(old,new)
 if standalone:
  # 다른 폴더로 낼 때는 글꼴을 assets에서 읽고 문서 서식으로 돌아가는 링크를 뺀다.
  viewer=re.sub(r'url\((?:\.\./)?assets/PretendardVariable\.woff2\)','url(assets/PretendardVariable.woff2)',viewer)
  viewer=re.sub(r'<a id="back".*?</a>','',viewer)
 return viewer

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
 for i,(s,actions) in enumerate(zip(deck.slides,cues)):
  mode=emphases[i] if emphases else 'none'
  plan=emphasis.plan(sys.modules[__name__],s,mode)
  for shape in plan[0]:s.shapes._spTree.insert_element_before(shape,'p:extLst')
  add_timing(s,emphasis.combine(actions,plan))
 if viewer:viewer=themes.apply(sys.modules[__name__],viewer)
 deck.save(pptx)
 slides=''.join(f'<section data-fx="{effects[i%len(effects)]}" data-emphasis="{emphases[i] if emphases else "none"}" aria-label="{i+1}장" class="{"dark" if backgrounds[i] else ""}">'+''.join(p)+'</section>' for i,p in enumerate(pages))
 Path(html).write_text((viewer or (HERE/'viewer.tpl').read_text('utf-8-sig')).replace('<!--slides-->',slides),encoding='utf8')
