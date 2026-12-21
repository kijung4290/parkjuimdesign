"""JSON 명세 한 개로 박주임 스타일 발표 자료(편집 가능한 PPTX와 웹 미리보기)를 만든다. python-pptx 1.0 이상, Pillow.
  py deck.py 명세.json            명세 옆 <이름>/ 폴더에 <이름>.pptx, <이름>.html, assets/를 만든다.
  py deck.py 명세.json -o 폴더
  py deck.py --list              레이아웃과 칸 목록
명세 형식은 references/ppt.md, 레이아웃별 칸은 references/ppt-layouts.md(py deck.py --catalog로 다시 만든다)에 있다."""
import sys
sys.dont_write_bytecode=True
import argparse, json, math, re
from pathlib import Path
from html import escape
from pptx.util import Pt
from pptx.enum.chart import XL_CHART_TYPE, XL_LABEL_POSITION, XL_TICK_MARK, XL_TICK_LABEL_POSITION, XL_MARKER_STYLE
from pptx.chart.data import CategoryChartData
from pptx.oxml import parse_xml
from pptx.oxml.ns import nsdecls, qn
import clay as c
import themes
from clay import (fill,text,box,flat,line,para,fit,measure,mark,cue_since,tag,put,person,picture,photo,chip,back,
                  arrow,trapezoid,funnel_piece,triangle,circle,shade,ring,check,find_art,made,qr_png,
                  blue,green,gold,red,ink,sub,accent,paper,px,rgb)

NAVY,TINT,SKY,SOFT,MUTED='234D9C','DCE9FE','A8CDFF','E3EBFA','DAE3F4'
DEEP=[accent,'147953','A74A30',NAVY,'B84550','2E7D8C']
TONE=[(accent,'FFFFFF'),('147953','FFFFFF'),(gold,ink),('B84550','FFFFFF'),(NAVY,'FFFFFF'),('2E7D8C','FFFFFF')]
TINTS=[TINT,'E5F6EF','FDF1D6','FBE9EB','E3E8F7','E1F3F5']
SERIES=[blue,green,gold,red,NAVY,'A7CAFF']
TRANSITIONS=tuple(themes.TRANSITIONS)
COMMON={'layout','label','heading','notes','transition','animate','animation'}

class SpecError(Exception):pass
LAYOUTS={}
def layout(name,title,summary,fields):
 # 칸 설명 앞의 *는 꼭 넣어야 하는 칸이다.
 def deco(fn):
  LAYOUTS[name]=dict(fn=fn,title=title,summary=summary,fields=fields)
  return fn
 return deco

state={}
def begin(s,heading=None,dark=False):
 label=s.get('label') or state.get('section') or LAYOUTS[s['layout']]['title']
 c.start(f'{len(c.pages)+1:02}    {label}',heading or '',dark)
def need(s,key,kind=str,lo=None,hi=None):
 v=s.get(key)
 if v is None or v=='' or v==[]:raise SpecError(f'"{key}" 칸이 필요합니다')
 if kind is list:
  if not isinstance(v,list):raise SpecError(f'"{key}"는 배열이어야 합니다')
  if lo and len(v)<lo or hi and len(v)>hi:raise SpecError(f'"{key}"는 {lo}~{hi}개여야 합니다 (지금 {len(v)}개)')
 elif kind is dict and not isinstance(v,dict):raise SpecError(f'"{key}"는 {{...}} 묶음이어야 합니다')
 elif kind is str and not isinstance(v,(str,int,float)):raise SpecError(f'"{key}"는 글자여야 합니다')
 return str(v) if kind is str else v
def image(p):
 if not p:return None
 path=(state.get('base',Path.cwd())/str(p)).resolve()
 if not path.is_file():raise SpecError(f'사진 파일이 없습니다: {p}')
 return path
def numbers(v,key):
 if not isinstance(v,list) or not all(isinstance(x,(int,float)) and not isinstance(x,bool) for x in v):
  raise SpecError(f'"{key}"는 숫자 배열이어야 합니다')
 if any(x<0 for x in v):raise SpecError(f'"{key}"에 음수가 있습니다. 막대·도넛은 0 이상만 그립니다')
 return v
def numcue(v):
 # 웹 숫자 세기는 첫 숫자만 센다. 쉼표가 있거나 숫자가 여럿이면 확대 효과를 쓴다.
 return 'count' if re.fullmatch(r'[^\d,]*\d+(\.\d+)?[^\d,]*',str(v)) else 'number'
def decimals(values):
 return 1 if any(float(v)!=int(v) for v in values) else 0
def fmt(v,dec=0,unit=''):
 return f'{v:,.{dec}f}{unit}'
def short_unit(unit):
 return unit if unit and len(unit)<=3 else ''

# ── 차트 ── PPTX는 데이터 편집이 되는 차트, 웹은 같은 비율로 그린 막대·선이다.
def style_chart(ch):
 ch.has_legend=False
 ch.has_title=False
 ch.font.name='Pretendard'
 ch.font.size=Pt(15)
 ch.font.color.rgb=rgb(sub)
def inner(ch,w,h,l,t,r,b):
 # 그림 영역(축 안쪽)을 차트 틀 안의 비율로 고정해 웹 막대와 같은 자리에 둔다.
 plot=ch._chartSpace.chart.plotArea
 for old in plot.findall(qn('c:layout')):plot.remove(old)
 plot.insert(0,parse_xml(f'<c:layout {nsdecls("c")}><c:manualLayout><c:layoutTarget val="inner"/><c:xMode val="edge"/><c:yMode val="edge"/>'
                         f'<c:x val="{l/w:.4f}"/><c:y val="{t/h:.4f}"/><c:w val="{(w-l-r)/w:.4f}"/><c:h val="{(h-t-b)/h:.4f}"/></c:manualLayout></c:layout>'))
def nice(vmax,unit='',top=None):
 # 축 최댓값과 눈금 간격. 값 표시가 들어갈 12% 여유를 두고 4~6칸 중 가장 작은 최댓값을 고른다.
 if top:return top,top/5
 if vmax<=0:return 5,1
 if unit=='%' and 60<=vmax<=100:return 100,20
 best=None
 for steps in (4,5,6):
  raw=vmax*1.12/steps
  mag=10**math.floor(math.log10(raw))
  step=next(m*mag for m in (1,1.2,1.5,2,2.5,3,4,5,6,8,10) if m*mag>=raw*.999999)
  if best is None or step*steps<best[0]-1e-9:best=(step*steps,step)
 return best
def axes(ch,top,step,size):
 ax=ch.value_axis
 ax.minimum_scale=0
 ax.maximum_scale=top
 ax.major_unit=step
 ax.has_major_gridlines=True
 ax.major_gridlines.format.line.color.rgb=rgb('D5DCE8')
 ax.major_gridlines.format.line.width=Pt(.75)
 ax.visible=False
 cat=ch.category_axis
 cat.major_tick_mark=XL_TICK_MARK.NONE
 cat.format.line.color.rgb=rgb('C9D3E3')
 cat.tick_labels.font.size=Pt(size*.75)
 cat.tick_labels.font.color.rgb=rgb(sub)
def code(dec,unit):
 return '#,##0'+('.0' if dec else '')+(f'"{unit}"' if unit else '')
def labels_style(dl,dec,unit,size,color=ink):
 dl.number_format=code(dec,unit)
 dl.number_format_is_linked=False
 dl.font.size=Pt(size*.75)
 dl.font.bold=True
 dl.font.color.rgb=rgb(color)
def cat_size(labels,width,size):
 # 항목 이름이 칸 폭에 들어가는 글자 크기
 longest=max(labels,key=lambda l:measure(l,size,False))
 need=measure(longest,size,False)
 fs=size if need<=width else max(13,math.floor(size*width/need))
 if measure(longest,fs,False)>width:c.note('넘침',longest,f'항목 이름이 칸 폭({width:.0f}px)보다 깁니다. 줄여 쓰세요')
 return fs
def shades(n):
 # 연한 파랑에서 진한 파랑으로(시간 순서 막대)
 a,b=(0xA7,0xCA,0xFF),(0x3B,0x86,0xF7)
 return ['%02X%02X%02X'%tuple(round(a[k]+(b[k]-a[k])*(i/(n-1) if n>1 else 1)) for k in range(3)) for i in range(n)]
def columns(x,y,w,h,labels,series,colors=None,each=None,unit='',size=None,delay=0,top=None):
 n,k=len(labels),len(series)
 values=[v for _,vals in series for v in vals]
 dec=decimals(values)
 top,step=nice(max(values),unit,top)
 l,t,r,b=16,44,16,46
 L,T,W,H=x+l,y+t,w-l-r,h-t-b
 slot=W/n
 fs=size or (20 if n*k<=6 else 17 if n*k<=12 else 15)
 cs=cat_size(labels,slot*.94,fs)
 data=CategoryChartData(number_format=code(dec,short_unit(unit)))
 data.categories=labels
 for name,vals in series:data.add_series(name,vals)
 frame=c.slide.shapes.add_chart(XL_CHART_TYPE.COLUMN_CLUSTERED,*map(px,(x,y,w,h)),data)
 ch=frame.chart
 style_chart(ch)
 inner(ch,w,h,l,t,r,b)
 axes(ch,top,step,cs)
 plot=ch.plots[0]
 gap=70 if k==1 else 80
 plot.gap_width=gap
 plot.overlap=0 if k==1 else -10
 if each:
  for i,p in enumerate(ch.series[0].points):fill(p.format,each[i])
 else:
  for s,col in zip(plot.series,colors):fill(s.format,col)
 plot.has_data_labels=True
 plot.data_labels.position=XL_LABEL_POSITION.OUTSIDE_END
 labels_style(plot.data_labels,dec,short_unit(unit),fs)
 put(L,T,W,H,'','border-top:2px solid #b3bfd855','axis')
 space=.1 if k>1 else 0
 bw=slot/(k+(k-1)*space+gap/100)
 first=len(c.pages[-1])
 for i in range(n):
  gx=L+i*slot+(slot-bw*(k+(k-1)*space))/2
  for j,(_,vals) in enumerate(series):
   v=vals[i]
   bh=v/top*H
   bx=gx+j*bw*(1+space)
   r_=min(18,bw/3)
   put(round(bx,1),round(T+H-bh,1),round(bw,1),round(bh,1),'',f'background:#{each[i] if each else colors[j]};border-radius:{r_:.0f}px {r_:.0f}px 3px 3px','bar')
   put(round(bx-24,1),round(T+H-bh-32,1),round(bw+48,1),30,fmt(v,dec,short_unit(unit)),f'font-size:{fs}px;line-height:30px;font-weight:800;color:#{ink}','value')
 for i in range(first,len(c.pages[-1])):tag(i,'graph',delay)
 for i,lab in enumerate(labels):put(round(L+i*slot,1),T+H+8,round(slot,1),30,escape(lab),f'font-size:{cs}px;line-height:30px;color:#{sub};text-align:center','cat')
 c.cues[-1].append((frame.shape_id,'graph',delay))
def hbars(x,y,w,h,labels,values,each,unit='',delay=0,top=None):
 n=len(labels)
 dec=decimals(values)
 top,step=nice(max(values),unit,top)
 fs=22 if n<=5 else 19 if n<=7 else 16
 lab=min(w*.38,max(measure(l,fs,False) for l in labels)+18)
 l,t,r,b=lab+10,6,10,6
 L,T,W,H=x+l,y+t,w-l-r,h-t-b
 data=CategoryChartData(number_format=code(dec,short_unit(unit)))
 data.categories=labels
 data.add_series('값',values)
 frame=c.slide.shapes.add_chart(XL_CHART_TYPE.BAR_CLUSTERED,*map(px,(x,y,w,h)),data)
 ch=frame.chart
 style_chart(ch)
 inner(ch,w,h,l,t,r,b)
 axes(ch,top,step,fs)
 # 항목 이름은 PowerPoint가 줄임표로 자르지 않게 글 상자로 따로 쓴다.
 ch.category_axis.reverse_order=True
 ch.category_axis.tick_label_position=XL_TICK_LABEL_POSITION.NONE
 plot=ch.plots[0]
 plot.gap_width=60
 for i,p in enumerate(ch.series[0].points):fill(p.format,each[i])
 plot.has_data_labels=True
 plot.data_labels.position=XL_LABEL_POSITION.OUTSIDE_END
 labels_style(plot.data_labels,dec,short_unit(unit),fs)
 put(L,T,W,H,'','background:linear-gradient(to right,#b3bfd855 2px,transparent 2px) 0 0/20% 100%;border-right:2px solid #b3bfd855','')
 slot=H/n
 bh=slot/1.6
 for i,v in enumerate(values):
  cy=T+(i+.5)*slot
  bw=v/top*W
  line(x,round(cy-18,1),round(lab-6,1),36,labels[i],fs,sub,False,'right',min_size=13)
  put(L,round(cy-bh/2,1),round(bw,1),round(bh,1),'',f'background:#{each[i]};border-radius:3px {min(16,bh/2):.0f}px {min(16,bh/2):.0f}px 3px','hb')
  tag(len(c.pages[-1])-1,'grow',delay+i*110)
  put(round(L+bw+8,1),round(cy-16,1),160,32,fmt(v,dec,short_unit(unit)),f'font-size:{fs}px;line-height:32px;font-weight:800;color:#{ink};text-align:left','value')
 c.cues[-1].append((frame.shape_id,'graph',delay))
def lines(x,y,w,h,labels,series,colors,unit='',delay=0,top=None):
 n,k=len(labels),len(series)
 values=[v for _,vals in series for v in vals]
 dec=decimals(values)
 top,step=nice(max(values),unit,top)
 l,t,r,b=26,44,26,46
 L,T,W,H=x+l,y+t,w-l-r,h-t-b
 slot=W/n
 fs=20 if n<=6 else 17 if n<=9 else 15
 cs=cat_size(labels,slot*.94,fs)
 data=CategoryChartData(number_format=code(dec,short_unit(unit)))
 data.categories=labels
 for name,vals in series:data.add_series(name,vals)
 frame=c.slide.shapes.add_chart(XL_CHART_TYPE.LINE_MARKERS,*map(px,(x,y,w,h)),data)
 ch=frame.chart
 style_chart(ch)
 inner(ch,w,h,l,t,r,b)
 axes(ch,top,step,cs)
 crosses=ch._chartSpace.find('.//'+qn('c:valAx')).find(qn('c:crosses'))
 crosses.addnext(parse_xml(f'<c:crossBetween {nsdecls("c")} val="between"/>'))
 for s,col in zip(ch.plots[0].series,colors):
  s.smooth=False
  s.format.line.color.rgb=rgb(col)
  s.format.line.width=Pt(3)
  s.marker.style=XL_MARKER_STYLE.CIRCLE
  s.marker.size=9
  s.marker.format.fill.solid()
  s.marker.format.fill.fore_color.rgb=rgb(col)
  s.marker.format.line.color.rgb=rgb('FFFFFF')
  # 계열이 하나면 모든 점, 여럿이면 마지막 점에만 값을 단다.
  for i in (range(n) if k==1 else [n-1]):
   dl=s.points[i].data_label
   dl.position=XL_LABEL_POSITION.ABOVE if k==1 else XL_LABEL_POSITION.RIGHT
   dl.font.size=Pt(fs*.75)
   dl.font.bold=True
   dl.font.color.rgb=rgb(ink if k==1 else col)
 put(L,T,W,H,'','border-top:2px solid #b3bfd855','axis')
 svg=''
 marks=[]
 for j,(_,vals) in enumerate(series):
  pts=[(round(l+(i+.5)*slot,1),round(t+H-v/top*H,1)) for i,v in enumerate(vals)]
  svg+=f'<polyline points="{" ".join(f"{a},{b_}" for a,b_ in pts)}" fill="none" stroke="#{colors[j]}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>'
  svg+=''.join(f'<circle cx="{a}" cy="{b_}" r="6" fill="#{colors[j]}" stroke="#fff" stroke-width="2"/>' for a,b_ in pts)
  for i in (range(n) if k==1 else [n-1]):
   a,b_=pts[i]
   marks.append((x+a,y+b_,fmt(vals[i],dec,short_unit(unit)),ink if k==1 else colors[j],k==1))
 put(x,y,w,h,f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" style="overflow:visible">{svg}</svg>','','svg plot')
 tag(len(c.pages[-1])-1,'draw',delay)
 for a,b_,s,col,above in marks:
  if above:put(round(a-60,1),round(b_-42,1),120,30,s,f'font-size:{fs}px;line-height:30px;font-weight:800;color:#{col};text-align:center','value')
  else:put(round(a+12,1),round(b_-15,1),120,30,s,f'font-size:{fs}px;line-height:30px;font-weight:800;color:#{col};text-align:left','value')
 for i,lab in enumerate(labels):put(round(L+i*slot,1),T+H+8,round(slot,1),30,escape(lab),f'font-size:{cs}px;line-height:30px;color:#{sub};text-align:center','cat')
 c.cues[-1].append((frame.shape_id,'graph',delay))
def doughnut(x,y,d,labels,values,colors):
 data=CategoryChartData()
 data.categories=labels
 data.add_series('값',values)
 frame=c.slide.shapes.add_chart(XL_CHART_TYPE.DOUGHNUT,*map(px,(x-12,y-12,d+24,d+24)),data)
 ch=frame.chart
 style_chart(ch)
 hole=ch._chartSpace.find('.//'+qn('c:holeSize'))
 if hole is not None:hole.set('val','54')
 for i,p in enumerate(ch.series[0].points):fill(p.format,colors[i])
 total=sum(values)
 if len(values)==2:
  put(x,y,d,d,'',f'background:conic-gradient(#{colors[0]} {values[0]/total*100}%,#{colors[1]} 0)','ring')
  return frame
 stops,acc=[],0
 for v,col in zip(values,colors):
  acc+=v/total*100
  stops.append(f'#{col} 0 {acc:.2f}%')
 put(x,y,d,d,'',f'background:conic-gradient({",".join(stops)})','ring')
 return frame
def legend(x,y,names,colors,size=22):
 for name,col in zip(names,colors):
  box(x,y+7,22,22,col,6)
  w=measure(name,size,False)+12
  text(x+32,y,w,36,name,size,sub,False)
  x+=32+w+22

def table_grid(x,y,w,rows,header=True,total=False,max_h=360,note_y=None):
 # 표 하나. 열 폭은 글자 길이에 맞추고, 숫자 열은 오른쪽, 글 열은 왼쪽으로 맞춘다.
 nr,nc=len(rows),len(rows[0])
 rh=max(40,min(64,max_h/nr))
 size=min(24,round(rh*.38))
 body=rows[1:] if header else rows
 numeric=[all(re.fullmatch(r'[-+±]?\d[\d,.]*\s*[%‰가-힣A-Za-z ]{0,5}|[-–]',str(r[j]).strip()) for r in body if str(r[j]).strip()) for j in range(nc)]
 pad=22
 while True:
  need=[max(measure(str(r[j]),size,True) for r in rows)+2*pad for j in range(nc)]
  if sum(need)<=w or size<=14:break
  size-=1
 if sum(need)>w:c.note('넘침',' / '.join(map(str,rows[0])),'표 글자가 칸보다 깁니다. 열을 줄이거나 표를 나누세요')
 extra=(w-sum(need))/nc
 widths=[n_+extra for n_ in need]
 h=rh*nr
 frame=c.slide.shapes.add_table(nr,nc,*map(px,(x,y,w,h)))
 tbl=frame.table
 tbl.first_row=False
 tbl.horz_banding=False
 for j,cw in enumerate(widths):tbl.columns[j].width=px(cw)
 styles=[]
 for i,row in enumerate(rows):
  tbl.rows[i].height=px(rh)
  head=header and i==0
  last=total and i==nr-1
  bgc='202A40' if head else 'E5F6EF' if last else 'FFFFFF' if (i-(1 if header else 0))%2==0 else 'F8F9FB'
  col='FFFFFF' if head else ink
  styles.append((bgc,col,head or last))
  for j,v in enumerate(row):
   cell=tbl.cell(i,j)
   fill(cell,bgc)
   c.write(cell.text_frame,str(v),size,col,head or last or (j==0 and not numeric[0]),'right' if numeric[j] else 'left')
   cell.margin_left=cell.margin_right=px(pad)
 html='<table style="font-size:%dpx"><colgroup>%s</colgroup>'%(size,''.join(f'<col style="width:{cw:.1f}px">' for cw in widths))
 for i,row in enumerate(rows):
  bgc,col,strong=styles[i]
  html+=f'<tr style="background:#{bgc};color:#{col};font-weight:{800 if strong else 500};height:{rh:.1f}px">'
  for j,v in enumerate(row):
   b_=strong or (j==0 and not numeric[0])
   html+=f'<td style="text-align:{"right" if numeric[j] else "left"};padding:0 {pad}px;font-weight:{800 if b_ else 500}">{escape(str(v))}</td>'
  html+='</tr>'
 put(x,y,w,round(h,1),html+'</table>','','tile budget')
 return h

def side_summary(x,s,top=236):
 # 차트 오른쪽 요약: 작은 제목, 큰 숫자, 설명
 line(x+6,top,352,48,need(s,'label'),28,sub)
 v=need(s,'value')
 m=mark()
 line(x,top+56,358,128,v,96,accent,min_size=52)
 cue_since(m,numcue(v),900)
 if s.get('desc'):para(x+6,top+212,352,120,s['desc'],26,sub,False,lh=1.45,max_lines=3)
def source_line(s,y=610):
 if s.get('source'):line(76,y,1128,30,s['source'],18,sub,False)

# ── 레이아웃 ──
@layout('cover','표지','발표 첫 장. 첫 줄 제목, 크게 강조할 말, 부제와 날짜.',
 {'title':'*첫 줄 제목 (highlight가 없으면 두 줄까지)','highlight':'크게 강조할 말 (짧게)','subtitle':'부제','meta':'날짜·기관 등','person':'박주임 그림 번호 1~14 (기본 2), false면 빼고 도형만'})
def cover(s):
 begin(s)
 p=s.get('person',2)
 themes.cover_art(c)
 x=themes.THEMES[c.theme][-1]
 offset=486 if x<500 else 0
 if p:
  m=mark()
  person(p,x,114,395)
  cue_since(m,'float',50)
 if c.theme=="clay":
  box(737,184,55,55,gold)
  box(1134,466,76,76,green,38)
 if s.get('highlight'):
  line(offset+74,157,680,93,need(s,'title'),72,min_size=48)
  m=mark()
  line(offset+70,246,680,126,s['highlight'],108,accent,min_size=60)
  cue_since(m,'focus',450)
 else:
  m=mark()
  para(offset+74,150,680,230,need(s,'title'),72,ink,True,lh=1.25,min_size=46,max_lines=2,valign='middle')
  cue_since(m,'focus',450)
 if s.get('subtitle'):line(offset+76,405,664,57,s['subtitle'],34,min_size=24)
 if s.get('meta'):line(offset+76,474,680,45,s['meta'],25,sub,False)

@layout('cover-photo','사진 표지','어두운 바탕 위 사진 한 장을 가득 채운 표지.',
 {'title':'*첫 줄 제목','highlight':'크게 강조할 말','subtitle':'부제','meta':'날짜·장소','photo':'사진 파일 경로 (없으면 교체용 자리)','focus':'[가로, 세로] 사진에서 살릴 중심, 0~1 (기본 [0.77, 0.44])'})
def cover_photo(s):
 begin(s,dark=True)
 fx,fy=s.get('focus',[.77,.44])
 photo(0,0,1280,720,0,fx,fy,src=image(s.get('photo')),name=f'slot-1280x720-{round(fx*100)}-{round(fy*100)}.png')
 shade(0,0,1280,720)
 back(2)
 if not s.get('photo'):chip(821,438,330,'사진 자리  ·  그림 바꾸기로 교체')
 box(76,200,88,10,gold,5)
 line(74,232,760,92,need(s,'title'),72,'FFFFFF',min_size=48)
 if s.get('highlight'):
  m=mark()
  line(70,322,800,116,s['highlight'],96,SKY,min_size=56)
  cue_since(m,'focus',300)
 m=mark()
 if s.get('subtitle'):line(76,458,720,52,s['subtitle'],34,'FFFFFF',min_size=24)
 if s.get('meta'):line(76,520,720,44,s['meta'],25,MUTED,False)
 cue_since(m,'lift',800)

@layout('agenda','목차','발표 순서 2~6개. current로 지금 다룰 순서를 강조하면 간지 대신 쓸 수 있다.',
 {'heading':'제목 (기본: 오늘 살펴볼 내용)','items':'*[{title, desc, pages}] 2~6개','current':'강조할 순서 번호 (0부터)'})
def agenda(s):
 items=need(s,'items',list,2,6)
 begin(s,s.get('heading','오늘 살펴볼 내용'))
 n=len(items)
 pitch=min(128,392/n)
 rh=min(92,pitch-12)
 k=rh/92
 y0=224 if n<=3 else 212+(392-(n-1)*pitch-rh)/2
 cur=s.get('current')
 ts=round(38*min(1,k*1.08))
 tw=min(460,max(220,max(measure(it.get('title',''),ts) for it in items)+16))
 pages=any(it.get('pages') for it in items)
 dx=238+tw+36
 dw=(1030 if pages else 1204)-dx-(16 if pages else 0)
 for i,it in enumerate(items):
  y=round(y0+i*pitch,1)
  m=mark()
  dim=cur is not None and i!=cur
  if cur==i:box(56,y-8,1168,rh+16,TINT,28)
  line(76,y,126,rh,f'{i+1:02}',round(64*k),'A9B4C6' if dim else DEEP[i%len(DEEP)])
  line(238,y,tw,rh,need(it,'title'),ts,'8A96A8' if dim else ink)
  if it.get('desc'):para(dx,y,dw,rh,it['desc'],round(min(26,24*k+4)),'9AA5B5' if dim else sub,False,lh=1.3,max_lines=2,valign='middle')
  if it.get('pages'):line(1030,y,174,rh,it['pages'],round(min(26,24*k+4)),'9AA5B5' if dim else sub,True,'right')
  cue_since(m,'lift',i*270)

@layout('section','간지','큰 번호와 장 제목. 뒤 장들의 왼쪽 위 이름표가 이 제목으로 바뀐다.',
 {'title':'*장 제목','number':'큰 번호 (기본: 간지 순서 01, 02 …)','desc':'한두 문장 설명','dark':'true면 어두운 바탕'})
def section(s):
 title=need(s,'title')
 state['sections']=state.get('sections',0)+1
 dark=bool(s.get('dark'))
 begin(dict(s,label=s.get('label') or title),dark=dark)
 state['section']=title
 m=mark()
 box(76,150,420,420,accent if dark else NAVY,48)
 line(76,150,420,420,s.get('number',f'{state["sections"]:02}'),180,'FFFFFF',True,'center',min_size=90)
 cue_since(m,'slide',0)
 box(560,232,88,10,gold,5)
 m=mark()
 h=para(556,262,648,170,title,64,'FFFFFF' if dark else ink,True,lh=1.22,min_size=40,max_lines=2)
 cue_since(m,'focus',300)
 if s.get('desc'):
  m=mark()
  para(560,262+h+26,644,150,s['desc'],28,SOFT if dark else sub,False,lh=1.5,max_lines=3)
  cue_since(m,'lift',650)

@layout('statement','핵심 문장','결론 한 문장을 가운데 크게. 근거 한 줄과 출처.',
 {'text':'*첫 줄','highlight':'강조할 둘째 줄 (없으면 text를 세 줄까지 나눔)','note':'근거 한 줄','source':'출처·기준'})
def statement(s):
 begin(s)
 if s.get('highlight'):
  line(74,206,1132,96,need(s,'text'),72,ink,True,'center',min_size=44)
  m=mark()
  line(74,306,1132,104,s['highlight'],80,accent,True,'center',min_size=48)
  cue_since(m,'focus',300)
 else:
  m=mark()
  para(74,180,1132,250,need(s,'text'),72,ink,True,'center',lh=1.28,min_size=44,max_lines=3,valign='middle')
  cue_since(m,'focus',300)
 box(600,446,80,8,gold,4)
 m=mark()
 if s.get('note'):line(74,482,1132,46,s['note'],27,sub,False,'center')
 if s.get('source'):line(74,534,1132,40,s['source'],21,sub,False,'center')
 cue_since(m,'lift',900)

@layout('closing','마무리 질문','어두운 바탕의 마지막 질문이나 다짐.',
 {'text':'*첫 줄','highlight':'강조할 둘째 줄','note':'설명 한두 문장','person':'박주임 그림 번호 (기본 4), false면 뺌'})
def closing(s):
 begin(s,dark=True)
 p=s.get('person',4)
 W=825 if p else 1128
 line(74,104,160,90,'“',106,gold)
 line(74,190,W,84,need(s,'text'),60,'FFFFFF',min_size=38)
 if s.get('highlight'):
  m=mark()
  line(74,276,W,84,s['highlight'],60,SKY,min_size=38)
  cue_since(m,'focus',340)
 if s.get('note'):para(77,420,754 if p else 1128,130,s['note'],25,SOFT,False,lh=1.5,max_lines=3)
 if p:
  m=mark()
  person(p,848,154,372)
  cue_since(m,'float',0)

@layout('qna','질의응답','어두운 바탕의 질문 받기 장.',
 {'text':'첫 줄 (기본: 궁금한 점을)','highlight':'둘째 줄 (기본: 편하게 물어 주세요)','note':'안내 한 줄','contact':'담당·문의 방법','person':'박주임 그림 번호 (기본 2)'})
def qna(s):
 begin(s,dark=True)
 line(74,168,760,112,s.get('text','궁금한 점을'),84,'FFFFFF',min_size=52)
 m=mark()
 line(74,278,780,112,s.get('highlight','편하게 물어 주세요'),84,SKY,min_size=52)
 cue_since(m,'focus',300)
 m=mark()
 if s.get('note'):line(78,430,720,48,s['note'],28,SOFT,False)
 if s.get('contact'):line(78,486,720,44,s['contact'],25,SKY,False)
 cue_since(m,'lift',700)
 m=mark()
 person(s.get('person',2) or 2,848,154,372)
 cue_since(m,'float',0)
 m=mark()
 box(806,140,112,112,gold,56)
 text(806,140,112,112,'?',72,ink,True,'center')
 cue_since(m,'spin',500)

@layout('kpi','핵심 지표','대표 숫자 하나를 큰 판에, 보조 숫자 1~3개를 오른쪽에.',
 {'heading':'*제목 (결론 문장)','main':'*{label, value, note} 대표 지표','items':'*[{label, value, note}] 1~3개'})
def kpi(s):
 mn=need(s,'main',dict)
 items=need(s,'items',list,1,3)
 begin(s,need(s,'heading'))
 box(76,216,560,380,NAVY,44)
 line(124,252,450,46,need(mn,'label'),30,TINT)
 v=need(mn,'value')
 m=mark()
 line(116,296,462,164,v,132,'FFFFFF',min_size=64)
 cue_since(m,numcue(v))
 if mn.get('note'):para(124,486,466,92,mn['note'],26,'FFFFFF',False,lh=1.4,max_lines=2)
 n=len(items)
 # 보조 지표 수에 따라: 첫 줄 위치, 줄 간격, 이름 크기, 숫자 칸 높이, 숫자 크기, 설명 크기
 y0,pitch,ls,vh,vs,ns={1:(262,0,30,96,80,24),2:(240,194,28,82,62,24),3:(226,128,24,64,50,21)}[n]
 for i,it in enumerate(items):
  y=y0+i*pitch
  line(710,y,494,48 if n<3 else 38,need(it,'label'),ls)
  v=need(it,'value')
  vy=y+(58 if n<3 else 40)
  vw=min(300,max(150,measure(v,vs)+8))
  m=mark()
  line(710,vy,vw,vh,v,vs,DEEP[(i+1)%len(DEEP)] if n>1 else accent,min_size=34)
  cue_since(m,numcue(v),350*(i+1))
  if it.get('note'):
   nx=710+vw+18
   if 1204-nx>=170:para(nx,vy,1204-nx,vh,it['note'],ns,sub,False,lh=1.35,max_lines=2,valign='bottom' if n<3 else 'middle')
   else:para(710,vy+vh+4,494,60,it['note'],ns,sub,False,lh=1.35,max_lines=2)

@layout('kpi-cards','지표 카드','같은 무게의 숫자 2~4개를 카드로 나란히.',
 {'heading':'*제목','cards':'*[{label, value, note, icon}] 2~4개 (icon은 아이콘 이름)'})
def kpi_cards(s):
 cards=need(s,'cards',list,2,4)
 begin(s,need(s,'heading'))
 n=len(cards)
 gap=24
 cw=(1128-gap*(n-1))/n
 for i,cd in enumerate(cards):
  x=round(76+i*(cw+gap),1)
  m=mark()
  box(x,222,round(cw,1),372,'FFFFFF',36)
  icon_badge(cd.get('icon'),x+30,252,i)
  line(x+32,346,cw-64,40,need(cd,'label'),26,sub)
  cue_since(m,'lift',i*220)
  v=need(cd,'value')
  m=mark()
  line(x+28,392,cw-56,96,v,72 if n<4 else 60,DEEP[i%len(DEEP)],min_size=36)
  cue_since(m,numcue(v),300+i*220)
  if cd.get('note'):
   m=mark()
   para(x+32,500,cw-64,76,cd['note'],22,sub,False,lh=1.4,max_lines=2)
   cue_since(m,'lift',i*220)
def tall(text_,w,size,lh,b,cap,min_size=None,max_lines=None):
 # 글을 그렸을 때의 높이(카드 높이를 내용에 맞추려고 미리 잰다)
 if not text_:return 0
 rows,fs,_=fit(str(text_),w,cap,size,lh,b,min_size,max_lines)
 return round(fs*lh,1)*len(rows)
def icon_badge(name,x,y,i,d=72):
 # 아이콘 이름이 있으면 옅은 원 안에 아이콘, 없으면 번호 원
 if name:
  box(x,y,d,d,TINTS[i%len(TINTS)],d/2)
  try:path=find_art(f'{name}.png')
  except FileNotFoundError:raise SpecError(f'아이콘 "{name}"이 없습니다. {", ".join(icon_names())} 중에서 고르세요')
  picture(path,round(x+d*.17,1),round(y+d*.17,1),round(d*.66,1),round(d*.66,1),name)
 else:
  f,t=TONE[i%len(TONE)]
  box(x,y,d,d,f,d/2)
  text(x,y,d,d,f'{i+1:02}',round(d*.36),t,True,'center')
def icon_names():
 names=set()
 for folder in (c.HERE/'art',c.HERE.parent.parent/'icons'):
  if folder.is_dir():names|={p.stem for p in folder.glob('*.png') if not p.stem.startswith('park-')}
 return sorted(names)

@layout('big-number','대형 숫자','숫자 하나가 결론일 때. 오른쪽에 비교 카드와 변화량을 둘 수 있다.',
 {'title':'*숫자 위 설명','value':'*큰 숫자 (짧게, 예: 79%)','desc':'숫자 아래 한 문장','source':'출처·기준','compare':'{label, value, note} 비교 카드','change':'{label, value} 변화량'})
def big_number(s):
 begin(s)
 card=s.get('compare') or s.get('change')
 W=760 if card else 1128
 line(76,120,700 if card else 1128,44,need(s,'title'),32,sub)
 v=need(s,'value')
 m=mark()
 line(64,164,W,250,v,230,accent,min_size=110)
 cue_since(m,numcue(v))
 if s.get('desc'):line(80,430,W-16,54,s['desc'],36,min_size=26)
 if s.get('source'):line(80,494,W-16,44,s['source'],24,sub,False)
 if card:
  box(864,170,340,400,'FFFFFF',40)
  cp=s.get('compare')
  if cp:
   m=mark()
   line(904,206,260,40,need(cp,'label'),26,sub)
   line(904,252,260,96,need(cp,'value'),80,sub,min_size=44)
   if cp.get('note'):line(904,348,260,36,cp['note'],23,sub,False)
   cue_since(m,'lift',700)
  ch=s.get('change')
  if ch:
   y=420 if cp else 230
   line(904,y,260,40,need(ch,'label'),26,sub)
   cv=need(ch,'value')
   m=mark()
   line(904,y+44,268,80,cv,64,'147953',min_size=36)
   cue_since(m,'number',1100)

@layout('bar','세로 막대','기간별 추이나 항목 크기 비교 (2~8개). 오른쪽에 요약 숫자를 둘 수 있다.',
 {'heading':'*제목 (결론 문장)','labels':'*항목 이름 2~8개','values':'*값 (labels와 같은 개수)','unit':'단위 (명, 회, 만 원)','max':'축 최댓값 (기본: 자동)','series':'자료 이름 (PPTX 데이터 편집 창에 보임)','highlight':'강조할 막대 번호 (0부터). 없으면 시간 순서처럼 점점 진하게','side':'{label, value, desc} 오른쪽 요약','source':'출처·기준'})
def bar(s):
 labels=need(s,'labels',list,2,8)
 values=numbers(need(s,'values',list,2,8),'values')
 if len(values)!=len(labels):raise SpecError('labels와 values 개수가 다릅니다')
 begin(s,need(s,'heading'))
 side=s.get('side')
 W=725 if side else 1128
 H=374 if s.get('source') else 392
 box(76,211,W,H)
 hi=s.get('highlight')
 each=[blue if i==hi else 'B9D3FB' for i in range(len(values))] if hi is not None else shades(len(values))
 if s.get('unit') and not short_unit(s['unit']):line(100,226,300,30,f'단위: {s["unit"]}',18,sub,False)
 columns(92,222,W-32,H-24,labels,[(s.get('series','값'),values)],each=each,unit=s.get('unit',''),top=s.get('max'))
 if side:side_summary(846,side)
 source_line(s,594)

@layout('hbar','가로 막대','이름이 긴 항목이나 순위 비교 (2~8개). 기본으로 큰 값부터 정렬한다.',
 {'heading':'*제목','labels':'*항목 이름 2~8개','values':'*값','unit':'단위','max':'축 최댓값 (기본: 자동)','sort':'false면 입력 순서 그대로 (기본 큰 값부터)','highlight':'강조할 항목 이름','side':'{label, value, desc} 오른쪽 요약','source':'출처·기준'})
def hbar(s):
 labels=need(s,'labels',list,2,8)
 values=numbers(need(s,'values',list,2,8),'values')
 if len(values)!=len(labels):raise SpecError('labels와 values 개수가 다릅니다')
 pairs=list(zip(labels,values))
 if s.get('sort',True):pairs.sort(key=lambda p:-p[1])
 labels,values=[p[0] for p in pairs],[p[1] for p in pairs]
 begin(s,need(s,'heading'))
 side=s.get('side')
 W=725 if side else 1128
 H=374 if s.get('source') else 392
 box(76,211,W,H)
 hi=s.get('highlight')
 each=[blue if (l==hi if hi is not None else i==0) else 'A7CAFF' for i,l in enumerate(labels)]
 if s.get('unit') and not short_unit(s['unit']):line(100,226,300,30,f'단위: {s["unit"]}',18,sub,False)
 hbars(100,236 if s.get('unit') and not short_unit(s['unit']) else 230,W-60,H-44,labels,values,each,s.get('unit',''),top=s.get('max'))
 if side:side_summary(846,side)
 source_line(s,594)

@layout('line','꺾은선','시간에 따른 변화 (3~12개 시점, 계열 1~3개).',
 {'heading':'*제목','labels':'*시점 이름 3~12개','series':'*[{name, values}] 1~3개','unit':'단위','max':'축 최댓값 (기본: 자동, %는 100)','side':'{label, value, desc} 오른쪽 요약','source':'출처·기준'})
def line_chart(s):
 labels=need(s,'labels',list,3,12)
 series=need(s,'series',list,1,3)
 data=[]
 for se in series:
  vals=numbers(need(se,'values',list),'values')
  if len(vals)!=len(labels):raise SpecError('series의 values 개수가 labels와 다릅니다')
  data.append((need(se,'name'),vals))
 begin(s,need(s,'heading'))
 side=s.get('side')
 W=725 if side else 1128
 H=374 if s.get('source') else 392
 box(76,211,W,H)
 colors=[blue,green,gold][:len(data)]
 top=222
 if len(data)>1:
  legend(100,226,[d[0] for d in data],colors,20)
  top=246
 elif s.get('unit') and not short_unit(s['unit']):line(100,226,300,30,f'단위: {s["unit"]}',18,sub,False)
 lines(92,top,W-32,H-(top-211)-12,labels,data,colors,s.get('unit',''),top=s.get('max'))
 if side:side_summary(846,side)
 source_line(s,594)

@layout('donut','도넛','전체에서 차지하는 비율 (2~5조각). 합계가 맞는 자료만 쓴다.',
 {'heading':'*제목','total_label':'합계 이름 (기본: 합계)','total':'합계 표시 (기본: 값을 더해 단위를 붙임)','items':'*[{label, value}] 2~5개','unit':'단위','source':'출처·기준'})
def donut(s):
 items=need(s,'items',list,2,5)
 values=numbers([it.get('value') for it in items],'items의 value')
 if sum(values)<=0:raise SpecError('도넛 값의 합이 0입니다')
 begin(s,need(s,'heading'))
 n=len(items)
 colors=[blue,green] if n==2 else [blue,green,gold,red,NAVY][:n]
 m=mark()
 doughnut(782,206,414,[need(it,'label') for it in items],values,colors)
 cue_since(m,'ring' if n==2 else 'lift',0)
 unit=s.get('unit','')
 dec=decimals(values)
 line(76,219,630,54,s.get('total_label','합계'),30,sub)
 line(72,271,640,112,s.get('total',fmt(sum(values),dec,unit)),86,min_size=48)
 total=sum(values)
 pct=[v/total*100 for v in values]
 shown=[round(p,1) for p in pct]
 drift=round(100-sum(shown),1)
 if drift and abs(drift)<.5:shown[pct.index(max(pct))]=round(shown[pct.index(max(pct))]+drift,1)
 pitch=min(84,210/n)
 fs=28 if n<=3 else 24
 for i,it in enumerate(items):
  y=round(408+pitch*i,1)
  box(78,y+pitch/2-12,24,24,colors[i],12)
  line(128,y,200,pitch,it['label'],fs)
  line(336,y,166,pitch,fmt(values[i],dec,short_unit(unit)),fs,sub,False,'right')
  m=mark()
  line(520,y,158,pitch,f'{shown[i]:.1f}%',fs+6,DEEP[i%len(DEEP)],True,'center')
  cue_since(m,'focus',650+i*300)
 source_line(s,612)

@layout('compare-bars','묶은 막대','같은 항목을 두세 집단·시점으로 비교 (사전·사후 등).',
 {'heading':'*제목','labels':'*항목 이름 2~6개','series':'*[{name, values}] 2~3개','unit':'단위','max':'축 최댓값 (5점 척도면 5)','side':'{label, value, desc} 오른쪽 요약','source':'출처·기준'})
def compare_bars(s):
 labels=need(s,'labels',list,2,6)
 series=need(s,'series',list,2,3)
 data=[]
 for se in series:
  vals=numbers(need(se,'values',list),'values')
  if len(vals)!=len(labels):raise SpecError('series의 values 개수가 labels와 다릅니다')
  data.append((need(se,'name'),vals))
 begin(s,need(s,'heading'))
 side=s.get('side')
 W=760 if side else 1128
 H=374 if s.get('source') else 392
 box(76,211,W,H)
 colors=['A7CAFF',blue,NAVY][:len(data)] if len(data)<3 else ['A7CAFF',blue,NAVY]
 legend(104,226,[d[0] for d in data],colors,20)
 columns(92,250,W-32,H-52,labels,data,colors=colors,unit=s.get('unit',''),top=s.get('max'))
 if side:side_summary(880,side)
 source_line(s,594)

@layout('table','표','정확한 수치 비교. 첫 줄은 머리글, total이 true면 마지막 줄을 합계로 강조.',
 {'heading':'*제목','columns':'*머리글 2~6칸','rows':'*[[...]] 1~8줄 (columns와 같은 칸 수)','total':'true면 마지막 줄이 합계','note':'표 아래 설명'})
def table(s):
 cols=need(s,'columns',list,2,6)
 rows=need(s,'rows',list,1,8)
 if any(not isinstance(r,list) or len(r)!=len(cols) for r in rows):raise SpecError('rows의 칸 수가 columns와 다릅니다')
 begin(s,need(s,'heading'))
 m=mark()
 h=table_grid(76,222,1128,[cols]+rows,True,bool(s.get('total')),max_h=340 if s.get('note') else 380)
 cue_since(m,'budget' if s.get('total') else 'lift',0)
 if s.get('note'):para(77,222+h+22,1127,600-(222+h+22),s['note'],23,sub,False,lh=1.4,max_lines=2)

@layout('progress','목표 달성률','목표 대비 실적 2~5개를 막대로.',
 {'heading':'*제목','items':'*[{label, value, target, unit, note}] 2~5개 (value·target은 숫자)'})
def progress(s):
 items=need(s,'items',list,2,5)
 begin(s,need(s,'heading'))
 n=len(items)
 pitch=min(118,384/n)
 y0=216+(384-n*pitch)/2
 for i,it in enumerate(items):
  v,t=numbers([it.get('value'),it.get('target')],'value·target')
  if t<=0:raise SpecError('target은 0보다 커야 합니다')
  y=round(y0+i*pitch,1)
  unit=it.get('unit','')
  dec=decimals([v,t])
  line(76,y+6,276,40,need(it,'label'),28)
  sub_t=it.get('note') or f'{fmt(v,dec,unit)} / 목표 {fmt(t,dec,unit)}'
  line(76,y+48,276,32,sub_t,20,sub,False)
  ty=y+22
  flat(384,ty,640,30,'DCE4F0',15)
  r=v/t
  col=green if r>=1 else blue
  m=mark()
  box(384,ty,round(max(30,640*min(r,1)),1),30,col,15)
  cue_since(m,'grow',i*220)
  m=mark()
  line(1040,y+2,164,64,f'{r*100:.0f}%',40,'147953' if r>=1 else accent,True,'right')
  cue_since(m,'count',300+i*220)

@layout('funnel','깔때기','단계마다 줄어드는 인원 (3~5단계, 위에서 아래로).',
 {'heading':'*제목','stages':'*[{label, value, note}] 3~5단계 (value는 숫자)','unit':'단위 (기본 명)'})
def funnel(s):
 stages=need(s,'stages',list,3,5)
 vals=numbers([st.get('value') for st in stages],'stages의 value')
 if vals[0]<=0:raise SpecError('첫 단계 값은 0보다 커야 합니다')
 begin(s,need(s,'heading'))
 n=len(stages)
 unit=s.get('unit','명')
 gap=10
 sh=(386-gap*(n-1))/n
 widths=[220+340*min(1,v/vals[0]) for v in vals]
 widths=[max(widths[i],widths[i+1] if i+1<n else 0) for i in range(n)]
 fills=[NAVY,'2E6BD9',blue,'5D9CFA','80B3FD']
 dec=decimals(vals)
 for i,st in enumerate(stages):
  y=round(214+i*(sh+gap),1)
  wt=widths[i]
  wb=widths[i+1] if i+1<n else wt*.8
  m=mark()
  funnel_piece(round(350-wt/2,1),y,round(wt,1),round(sh,1),round((wt-wb)/2,1),fills[i])
  line(round(350-wb/2+8,1),y,round(wb-16,1),sh,fmt(vals[i],dec,unit),min(34,round(sh*.42)),'FFFFFF' if i<4 else ink,True,'center')
  cue_since(m,'lift',i*260)
  m=mark()
  if i:
   box(690,y+sh/2-20,104,40,TINT,20)
   text(690,y+sh/2-20,104,40,f'{vals[i]/vals[i-1]*100:.0f}%',20,accent,True,'center')
  if st.get('note'):
   line(814,y+sh/2-40,390,42,need(st,'label'),28)
   line(814,y+sh/2+4,390,34,st['note'],21,sub,False)
  else:line(814,y,390,sh,need(st,'label'),28)
  cue_since(m,'lift',i*260+150)

@layout('split','비대칭 분할','왼쪽 판에 주장, 오른쪽에 근거 2~4개.',
 {'kicker':'판 위 작은 제목','claim':'*판에 크게 쓸 주장 (세 줄까지 자동으로 나눔)','note':'판 아래 출처','points':'*[{title, desc}] 2~4개'})
def split(s):
 points=need(s,'points',list,2,4)
 begin(s)
 m=mark()
 box(76,108,452,500,NAVY,44)
 if s.get('kicker'):line(124,148,360,40,s['kicker'],26,SKY)
 rows,fs,ok=fit(need(s,'claim'),380,236,60,1.3,True,40,3)
 if not ok:c.note('넘침',s['claim'],'주장이 세 줄을 넘습니다')
 for k,t in enumerate(rows):text(124,round(206+k*fs*1.3,1),380,round(fs*1.3,1),t,fs,gold if k==len(rows)-1 and len(rows)>1 else 'FFFFFF')
 if s.get('note'):line(124,520,380,40,s['note'],22,TINT,False)
 cue_since(m,'slide',0)
 n=len(points)
 pitch=min(156,480/n)
 y0=108+(500-(n-1)*pitch-104)/2
 for i,pt in enumerate(points):
  y=round(y0+i*pitch,1)
  m=mark()
  line(584,y,96,64,f'{i+1:02}',46,DEEP[i%len(DEEP)])
  line(690,y,514,56,need(pt,'title'),34,min_size=24)
  if pt.get('desc'):para(690,y+60,514,max(40,pitch-70),pt['desc'],23,sub,False,lh=1.35,max_lines=2)
  cue_since(m,'lift',350+i*260)

@layout('cards','카드','같은 무게의 항목 2~4개를 아이콘·번호와 함께.',
 {'heading':'*제목','cards':'*[{icon, title, desc}] 2~4개 (icon이 없으면 번호)'})
def cards(s):
 cards=need(s,'cards',list,2,4)
 begin(s,need(s,'heading'))
 n=len(cards)
 gap=24
 cw=(1128-gap*(n-1))/n
 tw=cw-56
 # 카드 높이는 가장 긴 내용에 맞추고 남는 공간에서 가운데에 둔다.
 need_h=max(132+tall(need(cd,'title'),tw,30,1.28,True,84,22,2)+12+tall(cd.get('desc'),tw,22,1.5,False,200,17)+34 for cd in cards)
 ch=max(260,min(380,need_h))
 top=round(214+(386-ch)/2,1)
 for i,cd in enumerate(cards):
  x=round(76+i*(cw+gap),1)
  m=mark()
  box(x,top,round(cw,1),ch,'FFFFFF',36)
  icon_badge(cd.get('icon'),x+28,top+28,i,76)
  h=para(x+28,top+132,tw,84,cd['title'],30,ink,True,lh=1.28,min_size=22,max_lines=2)
  if cd.get('desc'):para(x+28,top+132+h+12,tw,top+ch-34-(top+132+h+12),cd['desc'],22,sub,False,lh=1.5,min_size=17)
  cue_since(m,'lift',i*220)

@layout('checklist','확인 목록','할 일·준비물·점검 항목 3~8개. done으로 완료 여부를 표시.',
 {'heading':'*제목','items':'*[{title, desc, done}] 3~8개 (done: true 완료, false 남음, 없으면 번호)','columns':'1 또는 2 (기본: 5개 이상이면 2)'})
def checklist(s):
 items=need(s,'items',list,3,8)
 begin(s,need(s,'heading'))
 n=len(items)
 cols=s.get('columns',2 if n>=5 else 1)
 rows=math.ceil(n/cols)
 cw=1128 if cols==1 else (1128-28)/2
 pitch=min(106,388/rows)
 bh=pitch-14
 y0=216+(388-rows*pitch)/2
 for i,it in enumerate(items):
  col,r=divmod(i,rows)
  x=round(76+col*(cw+28),1)
  y=round(y0+r*pitch,1)
  m=mark()
  box(x,y,round(cw,1),round(bh,1),'FFFFFF',26)
  d=min(52,bh-24)
  cy=y+(bh-d)/2
  done=it.get('done')
  if done is True:
   box(x+24,cy,d,d,green,d/2)
   check(x+24,cy,d)
  elif done is False:
   box(x+24,cy,d,d,'E4E9F1',d/2)
  else:
   f,t=TONE[i%len(TONE)]
   box(x+24,cy,d,d,f,d/2)
   text(x+24,cy,d,d,str(i+1),round(d*.42),t,True,'center')
  tx=x+24+d+22
  tw=cw-(tx-x)-24
  if it.get('desc'):
   line(tx,y+bh/2-38,tw,40,need(it,'title'),min(28,round(bh*.3)),'8A96A8' if done is True else ink)
   line(tx,y+bh/2+2,tw,34,it['desc'],min(21,round(bh*.24)),sub,False)
  else:line(tx,y,tw,bh,need(it,'title'),min(28,round(bh*.34)),ink)
  cue_since(m,'lift',i*180)

@layout('compare','문제와 해결','두 상황을 나란히: 문제와 해결, 지금과 다음, 안과 밖.',
 {'heading':'*제목','left':'*{tag, title, points[]} 왼쪽','right':'*{tag, title, points[]} 오른쪽','tones':'["red","green"] (기본) 또는 ["blue","green"], ["gray","blue"]','arrow':'false면 가운데 화살표를 뺌'})
def compare(s):
 sides=[need(s,'left',dict),need(s,'right',dict)]
 begin(s,need(s,'heading'))
 palette={'red':('FBE9EB','B84550'),'green':('E5F6EF','147953'),'blue':(TINT,accent),'gray':('E9EDF3',sub),'gold':('FDF1D6','8A5A00')}
 tones=s.get('tones',['red','green'])
 for i,side in enumerate(sides):
  tint,tc=palette.get(tones[i],palette['blue'])
  x=76+652*i
  m=mark()
  box(x,222,476,372,tint,40)
  if side.get('tag'):line(x+40,252,200,40,side['tag'],26,tc)
  line(x+40,300,400,58,need(side,'title'),40,min_size=26)
  y=384
  pts=side.get('points',[])
  if len(pts)>4:raise SpecError('compare의 points는 4개까지입니다')
  for pt in pts:
   h=para(x+40,y,400,572-y,'·  '+str(pt),25 if len(pts)<4 else 22,sub,False,lh=1.36,min_size=18,max_lines=2)
   y+=h+(10 if len(pts)<4 else 6)
  cue_since(m,'lift',800*i)
  if not i and s.get('arrow',True):
   m=mark()
   arrow(586,372,108,72,accent)
   cue_since(m,'slide',450)

@layout('before-after','전후 비교','같은 지표의 전과 후 2~4줄.',
 {'heading':'*제목','before':'왼쪽 제목 (기본: 이전)','after':'오른쪽 제목 (기본: 이후)','rows':'*[{label, before, after}] 2~4줄','note':'아래 설명·출처'})
def before_after(s):
 rows=need(s,'rows',list,2,4)
 begin(s,need(s,'heading'))
 line(76,206,400,44,s.get('before','이전'),30,sub,True,'center')
 line(804,206,400,44,s.get('after','이후'),30,accent,True,'center')
 n=len(rows)
 pitch=min(104,310/n)
 bh=min(84,pitch-16)
 y0=268+(312-(n-1)*pitch-bh)/2 if n<3 else 268
 for i,r in enumerate(rows):
  y=round(y0+i*pitch,1)
  box(76,y,400,bh,paper,28)
  line(76,y,400,bh,need(r,'before'),round(40*bh/84),sub,True,'center')
  line(500,y,280,bh,need(r,'label'),26,ink,True,'center',min_size=18)
  m=mark()
  box(804,y,400,bh,TINT,28)
  cue_since(m,'slide',300+i*320)
  m=mark()
  line(804,y,400,bh,need(r,'after'),round(44*bh/84),accent,True,'center')
  cue_since(m,'number',500+i*320)
 if s.get('note'):line(76,590,1128,34,s['note'],20,sub,False,'center')

@layout('matrix','2×2 매트릭스','두 기준으로 나눈 네 칸 (우선순위, 유형 분류).',
 {'heading':'*제목','x':'*[낮은 쪽, 높은 쪽, 축 이름] 가로축','y':'*[낮은 쪽, 높은 쪽, 축 이름] 세로축','cells':'*[{title, desc}] 4개: 왼쪽 위, 오른쪽 위, 왼쪽 아래, 오른쪽 아래','highlight':'강조할 칸 번호 0~3'})
def matrix(s):
 cells=need(s,'cells',list,4,4)
 xa,ya=need(s,'x',list,3,3),need(s,'y',list,3,3)
 begin(s,need(s,'heading'))
 x0,y0,cw,chh,g=212,212,488,168,14
 flat(196,y0,4,2*chh+g,'B7C9E4',2)
 flat(196,y0+2*chh+g+10,2*cw+g+16,4,'B7C9E4',2)
 line(76,y0,110,36,str(ya[1]),20,accent,True,'right')
 para(76,y0+chh-30,110,90,str(ya[2]),20,sub,True,'right',lh=1.3,max_lines=3,valign='middle')
 line(76,y0+2*chh+g-36,110,36,str(ya[0]),20,sub,True,'right')
 ay=y0+2*chh+g+20
 line(x0,ay,200,32,str(xa[0]),20,sub,True)
 line(x0+200,ay,2*cw+g-400,32,str(xa[2]),20,sub,True,'center')
 line(x0+2*cw+g-200,ay,200,32,str(xa[1]),20,accent,True,'right')
 hi=s.get('highlight')
 for i,cl in enumerate(cells):
  r,k=divmod(i,2)
  x,y=x0+k*(cw+g),y0+r*(chh+g)
  strong=i==hi
  m=mark()
  box(x,y,cw,chh,NAVY if strong else ('FFFFFF' if (r+k)%2 else paper),30)
  line(x+32,y+22,cw-64,46,need(cl,'title'),30,'FFFFFF' if strong else ink,min_size=22)
  if cl.get('desc'):para(x+32,y+74,cw-64,chh-90,cl['desc'],22,SOFT if strong else sub,False,lh=1.4,min_size=17,max_lines=3)
  cue_since(m,'lift',i*200)

@layout('process','운영 절차','차례대로 일어나는 단계 3~6개를 선 위에 번갈아.',
 {'heading':'*제목','steps':'*[{title, desc}] 3~6개','note':'아래 한 줄 설명'})
def process(s):
 steps=need(s,'steps',list,3,6)
 begin(s,need(s,'heading'))
 n=len(steps)
 span=888
 gap=span/(n-1)
 box(194,366,892,8,'B7C9E4',4)
 lw=min(256,gap*2-24)
 for i,st in enumerate(steps):
  x=round(196+gap*i,1)
  y=202 if i%2==0 else 430
  m=mark()
  f,t=TONE[i%len(TONE)]
  box(x-40,330,80,80,f,40)
  text(x-40,330,80,80,f'{i+1:02}',28,t,True,'center')
  line(x-lw/2,y,lw,56,need(st,'title'),36,ink,True,'center',min_size=22)
  if st.get('desc'):para(x-lw/2,y+56,lw,72 if i%2 else 70,st['desc'],24,sub,False,'center',lh=1.3,min_size=17,max_lines=2)
  cue_since(m,'lift',i*255)
 if s.get('note'):line(76,580,1128,44,s['note'],24,sub,False,'center')

@layout('steps','단계 카드','카드와 화살표로 잇는 단계 3~5개. 단계마다 설명이 길 때.',
 {'heading':'*제목','steps':'*[{title, desc, icon}] 3~5개','note':'아래 한 줄 설명'})
def steps(s):
 steps=need(s,'steps',list,3,5)
 begin(s,need(s,'heading'))
 n=len(steps)
 aw=34
 gap=aw+20
 cw=(1128-gap*(n-1))/n
 area=346 if s.get('note') else 380
 tw=cw-44
 ts,ds=(30,22) if n<5 else (26,20)
 need_h=max(112+tall(need(st,'title'),tw,ts,1.28,True,84,20,2)+10+tall(st.get('desc'),tw,ds,1.5,False,220,16)+30 for st in steps)
 h=max(250,min(area,need_h))
 top=round(216+(area-h)/2,1)
 for i,st in enumerate(steps):
  x=round(76+i*(cw+gap),1)
  m=mark()
  box(x,top,round(cw,1),h,'FFFFFF',32)
  icon_badge(st.get('icon'),x+22,top+24,i,64)
  hh=para(x+22,top+112,tw,84,st['title'],ts,ink,True,lh=1.28,min_size=20,max_lines=2)
  if st.get('desc'):para(x+22,top+112+hh+10,tw,top+h-26-(top+112+hh+10),st['desc'],ds,sub,False,lh=1.5,min_size=16)
  cue_since(m,'lift',i*250)
  if i<n-1:
   m=mark()
   arrow(round(x+cw+10,1),round(top+h/2-17,1),aw,34,accent)
   cue_since(m,'slide',i*250+150)
 if s.get('note'):line(76,580,1128,40,s['note'],22,sub,False,'center')

@layout('cycle','순환','되풀이되는 단계 3~5개를 고리로. 오른쪽에 단계 설명.',
 {'heading':'*제목','center':'고리 가운데 글자 (기본: 순환)','steps':'*[{title, desc}] 3~5개'})
def cycle(s):
 steps=need(s,'steps',list,3,5)
 begin(s,need(s,'heading'))
 n=len(steps)
 cx,cy,r=452,404,150
 m=mark()
 ring(cx,cy,r,'C9D6EA',accent,tuple((i+.5)*360/n for i in range(n)))
 cue_since(m,'spin',0)
 box(cx-60,cy-60,120,120,'FFFFFF',60)
 line(cx-56,cy-60,112,120,s.get('center','순환'),32,accent,True,'center',min_size=18)
 pitch=min(92,388/n)
 y0=212+(388-n*pitch)/2
 for i,st in enumerate(steps):
  a=math.radians(i*360/n)
  nx,ny=round(cx+r*math.sin(a)),round(cy-r*math.cos(a))
  f,t=TONE[i%len(TONE)]
  m=mark()
  box(nx-46,ny-46,92,92,f,46)
  text(nx-46,ny-46,92,92,f'{i+1:02}',28,t,True,'center')
  y=round(y0+i*pitch,1)
  box(700,y+8,36,36,f,18)
  line(756,y,448,46,need(st,'title'),32 if n<5 else 28,min_size=22)
  if st.get('desc'):line(756,y+46,448,36,st['desc'],22 if n<5 else 20,sub,False)
  cue_since(m,'lift',500+i*300)

@layout('timeline','연혁','해마다·달마다 있었던 일 3~6줄. 한 줄을 강조.',
 {'heading':'*제목','rows':'*[{when, title, desc}] 3~6줄','highlight':'강조할 줄 번호 (기본 마지막)'})
def timeline(s):
 rows=need(s,'rows',list,3,6)
 begin(s,need(s,'heading'))
 n=len(rows)
 pitch=min(78,396/n)
 hi=s.get('highlight',n-1)
 y0=208+(396-n*pitch)/2
 box(299,round(y0+4,1),6,round(n*pitch-8,1),'C9D6EA',3)
 for i,r in enumerate(rows):
  y=round(y0+i*pitch,1)
  last=i==hi
  rh=pitch-14
  if last:
   m=mark()
   box(332,y-6,872,rh+12,TINT,24)
   cue_since(m,'slide',i*230)
  m=mark()
  line(76,y,196,rh,need(r,'when'),44 if pitch>=70 else 36,accent if last else sub,True,'right',min_size=22)
  box(290,y+rh/2-12,24,24,accent if last else 'B7C9E4',12)
  cue_since(m,'lift',i*230)
  m=mark()
  line(356,y,400,rh,need(r,'title'),32 if pitch>=70 else 28,accent if last else ink,min_size=20)
  cue_since(m,'focus' if last else 'lift',i*230+(250 if last else 0))
  if r.get('desc'):
   m=mark()
   line(780,y,410,rh,r['desc'],24,sub,False)
   cue_since(m,'lift',i*230)

@layout('roadmap','로드맵','기간별 계획 3~4단계. 지금 단계를 강조.',
 {'heading':'*제목','phases':'*[{period, title, items[]}] 3~4단계','current':'지금 단계 번호 (0부터)'})
def roadmap(s):
 phases=need(s,'phases',list,3,4)
 begin(s,need(s,'heading'))
 n=len(phases)
 gap=24
 cw=(1128-gap*(n-1))/n
 cur=s.get('current')
 tw=cw-56
 for ph in phases:
  if len(ph.get('items',[]))>5:raise SpecError('roadmap의 items는 단계마다 5개까지입니다')
 need_h=max(24+tall(need(ph,'period') and need(ph,'title'),tw,30,1.28,True,84,22,2)+14+sum(tall('·  '+str(it),tw,22,1.4,False,62,16,2)+6 for it in ph.get('items',[]))+22 for ph in phases)
 ch=max(200,min(292,need_h))
 flat(76,262,1128,8,'C9D6EA',4)
 for i,ph in enumerate(phases):
  x=round(76+i*(cw+gap),1)
  on=i==cur
  done=cur is not None and i<cur
  m=mark()
  box(x+20,250,32,32,accent if on else green if done else 'B7C9E4',16)
  # 기간 이름 뒤를 바탕색으로 덮어 선이 글자를 지나가지 않게 한다.
  pw=min(cw-70,measure(str(ph['period']),24)+24)
  flat(x+60,244,round(pw,1),44,TINT if on else 'ECEEF2',22)
  line(x+72,244,round(pw-24,1),44,ph['period'],24,accent if on else sub,True)
  box(x,302,round(cw,1),ch,TINT if on else 'FFFFFF',32)
  h=para(x+28,326,tw,84,ph['title'],30,ink,True,lh=1.28,min_size=22,max_lines=2)
  y=326+h+14
  for it in ph.get('items',[]):
   hh=para(x+28,y,tw,302+ch-18-y,'·  '+str(it),22,sub,False,lh=1.4,min_size=16,max_lines=2)
   y+=hh+6
  cue_since(m,'lift',i*260)

@layout('gantt','일정표','여러 일이 겹치는 기간 (2~8줄, 기간 3~12칸).',
 {'heading':'*제목','periods':'*기간 이름 3~12칸 (예: 3월, 4월)','tasks':'*[{name, start, end, owner}] 2~8줄 (start·end는 periods 번호, 0부터, 끝 칸 포함)','now':'지금 칸 번호 (빨간 선)'})
def gantt(s):
 periods=need(s,'periods',list,3,12)
 tasks=need(s,'tasks',list,2,8)
 begin(s,need(s,'heading'))
 x0,x1=392,1204
 cw=(x1-x0)/len(periods)
 n=len(tasks)
 rh=min(76,360/n)
 top=270
 hs=min(20,cat_size(periods,cw*.9,20))
 for j,p in enumerate(periods):line(round(x0+j*cw,1),216,round(cw,1),40,str(p),hs,sub,True,'center')
 for j in range(len(periods)+1):flat(round(x0+j*cw-1,1),top-8,2,round(n*rh+16,1),'D5DCE8')
 owners=any(t.get('owner') for t in tasks)
 for i,t in enumerate(tasks):
  a,b_=t.get('start'),t.get('end')
  if not (isinstance(a,int) and isinstance(b_,int) and 0<=a<=b_<len(periods)):raise SpecError(f'tasks {i+1}번의 start·end가 periods 범위를 벗어납니다')
  y=round(top+i*rh,1)
  if owners and t.get('owner'):
   line(76,y,300,rh*.6,need(t,'name'),min(24,round(rh*.42)),ink,min_size=15)
   line(76,y+rh*.55,300,rh*.4,t['owner'],min(18,round(rh*.3)),sub,False)
  else:line(76,y,300,rh,need(t,'name'),min(24,round(rh*.42)),ink,min_size=15)
  f,tc=TONE[i%len(TONE)]
  m=mark()
  bh=min(34,rh-16)
  box(round(x0+a*cw+6,1),round(y+(rh-bh)/2,1),round((b_-a+1)*cw-12,1),bh,f,bh/2)
  cue_since(m,'grow',i*150)
 now=s.get('now')
 if now is not None:
  xn=round(x0+(now+.5)*cw-1.5,1)
  flat(xn,top-14,3,round(n*rh+28,1),red)
  box(round(xn-34,1),round(top+n*rh+18,1),70,32,red,16)
  text(round(xn-34,1),round(top+n*rh+18,1),70,32,'지금',17,'FFFFFF',True,'center')

@layout('pyramid','피라미드','아래가 넓은 단계 구조 3~4층. levels는 꼭대기부터 적는다.',
 {'heading':'*제목','levels':'*[{label, title, desc}] 3~4층, 꼭대기부터 아래로 (label은 도형 안 짧은 말)'})
def pyramid(s):
 levels=need(s,'levels',list,3,4)
 begin(s,need(s,'heading'))
 n=len(levels)
 half=lambda y:260*(y-206)/400
 gap=12
 band=(400-gap*(n-1))/n
 fills=[gold,blue,NAVY] if n==3 else [gold,green,blue,NAVY]
 for i,lv in enumerate(levels):
  top=round(206+i*(band+gap),1)
  bottom=round(top+band,1)
  w=2*half(bottom)
  m=mark()
  if i==0:
   triangle(round(340-w/2,1),top,round(w,1),round(bottom-top,1),fills[0])
   line(278,round(bottom-64,1),124,56,need(lv,'label'),26,ink,True,'center',min_size=16)
  else:
   trapezoid(round(340-w/2,1),top,round(w,1),round(bottom-top,1),half(bottom)-half(top),fills[i])
   line(round(340-half(top),1),top,round(2*half(top),1),round(bottom-top,1),need(lv,'label'),34-2*i,'FFFFFF',True,'center',min_size=16)
  cy=(top+bottom)/2
  line(680,round(cy-46,1),524,50,need(lv,'title'),32 if n<4 else 28,min_size=20)
  if lv.get('desc'):line(680,round(cy+6,1),524,38,lv['desc'],23 if n<4 else 21,sub,False)
  cue_since(m,'lift',i*320)

@layout('venn','벤다이어그램','두세 주체가 겹치는 곳. 가운데에 함께 만드는 것.',
 {'heading':'*제목','sets':'*[{name, desc}] 2~3개','center':'겹친 곳 이름 (짧게)','conclusion':'오른쪽 아래 결론 한 줄'})
def venn(s):
 sets=need(s,'sets',list,2,3)
 begin(s,need(s,'heading'))
 cols=[blue,green,gold]
 if len(sets)==3:
  spots=[(224,198),(392,198),(308,344)]
  labels=[(236,296,120,44),(536,296,120,44),(370,522,140,44)]
  chipxy=(394,356)
  d=264
 else:
  spots=[(150,232),(410,232)]
  labels=[(170,358,160,44),(570,358,160,44)]
  chipxy=(434,360)
  d=320
 for i,(x,y) in enumerate(spots):
  m=mark()
  circle(x,y,d,cols[i],.38)
  cue_since(m,'float',i*220)
 for i,st in enumerate(sets):line(*labels[i],need(st,'name'),30,ink,True,'center',min_size=18)
 if s.get('center'):
  cw=max(92,measure(s['center'],24)+28)
  m=mark()
  box(round(chipxy[0]+46-cw/2,1),chipxy[1],round(cw,1),44,'FFFFFF',22)
  text(round(chipxy[0]+46-cw/2,1),chipxy[1],round(cw,1),44,s['center'],24,accent,True,'center')
  cue_since(m,'focus',800)
 for i,st in enumerate(sets):
  y=214+i*96
  m=mark()
  box(720,y+10,32,32,cols[i],16)
  line(770,y,434,46,st['name'],30)
  if st.get('desc'):line(770,y+46,434,36,st['desc'],22,sub,False)
  cue_since(m,'lift',1000+i*200)
 if s.get('conclusion'):
  m=mark()
  line(720,522,484,44,s['conclusion'],27,accent)
  cue_since(m,'focus',1700)

@layout('quote','인터뷰','확인한 원문 인용과 말한 사람. 사진이나 박주임 그림과 함께.',
 {'quote':'*확인한 원문 그대로 (없으면 [원문 확인 필요]처럼 대괄호로 남김)','speaker':'말한 사람 (익명·비식별 가능)','photo':'사진 경로 (없으면 교체용 자리)','person':'사진 대신 쓸 박주임 그림 번호','note_title':'아래 상자 제목','note':'아래 상자 설명 (녹취 날짜·동의 여부 등)'})
def quote(s):
 begin(s)
 m=mark()
 if s.get('person'):
  box(76,112,400,488,TINT,36)
  person(s['person'],96,150,360)
 else:
  photo(76,112,400,488,36,.5,.42,src=image(s.get('photo')),name='slot-400x488-50-42.png')
  if not s.get('photo'):chip(111,530,330,'사진 자리  ·  그림 바꾸기로 교체')
 cue_since(m,'float',0)
 line(540,112,120,110,'“',120,gold)
 rows,fs,ok=fit(need(s,'quote'),664,190,46,1.4,True,28,3)
 if not ok:c.note('넘침',s['quote'],'인용이 세 줄을 넘습니다. 줄이거나 나눠 쓰세요')
 for k,t in enumerate(rows):
  last=k==len(rows)-1 and len(rows)>1
  m=mark()
  text(540,round(208+k*fs*1.4,1),664,round(fs*1.4,1),t,fs,accent if last else ink)
  if last:cue_since(m,'focus',450)
 if s.get('speaker'):line(544,round(208+len(rows)*fs*1.4+14,1),660,40,s['speaker'],25)
 if s.get('note_title') or s.get('note'):
  m=mark()
  box(540,452,664,140,paper,32)
  if s.get('note_title'):line(580,476,600,40,s['note_title'],24)
  if s.get('note'):para(580,520 if s.get('note_title') else 480,600,60 if s.get('note_title') else 96,s['note'],21,sub,False,lh=1.4,max_lines=2 if s.get('note_title') else 3)
  cue_since(m,'lift',900)

@layout('photo-split','사진 분할','현장 사진 1~3장과 짧은 설명.',
 {'heading':'*제목','photos':'*[{src, caption, focus}] 1~3장 (src가 없으면 교체용 자리)'})
def photo_split(s):
 photos=need(s,'photos',list,1,3)
 begin(s,need(s,'heading'))
 n=len(photos)
 boxes={1:[(76,212,1128,388,32)],2:[(76,212,552,388,32),(652,212,552,388,32)],3:[(76,212,620,388,32),(728,212,476,178,28),(728,422,476,178,28)]}[n]
 for i,(ph,(x,y,w,h,r)) in enumerate(zip(photos,boxes)):
  fx,fy=ph.get('focus',[.5,.42 if i==0 else .5])
  m=mark()
  photo(x,y,w,h,r,fx,fy,src=image(ph.get('src')),name=f'slot-{w}x{h}-{round(fx*100)}-{round(fy*100)}.png')
  cap=ph.get('caption') or ('' if ph.get('src') else f'사진 {i+1}  ·  그림 바꾸기로 교체')
  if cap:
   cw=min(w-40,measure(cap,18)+44)
   chip(x+20,y+h-64,round(cw,1),cap)
  cue_since(m,'float',i*300)

@layout('photo-text','사진과 설명','사진 한 장 옆에 제목·문단·짧은 항목.',
 {'heading':'*제목','photo':'사진 경로 (없으면 교체용 자리)','caption':'사진 위 짧은 설명','title':'오른쪽 작은 제목','text':'문단','points':'짧은 항목 배열 (4개까지)','side':'right면 사진을 오른쪽에 (기본 left)','focus':'[가로, 세로] 사진 중심'})
def photo_text(s):
 begin(s,need(s,'heading'))
 right=s.get('side')=='right'
 px_=644 if right else 76
 tx=76 if right else 676
 fx,fy=s.get('focus',[.5,.5])
 m=mark()
 photo(px_,212,560,388,32,fx,fy,src=image(s.get('photo')),name=f'slot-560x388-{round(fx*100)}-{round(fy*100)}.png')
 cap=s.get('caption') or ('' if s.get('photo') else '사진 자리  ·  그림 바꾸기로 교체')
 if cap:chip(px_+20,536,round(min(520,measure(cap,18)+44),1),cap)
 cue_since(m,'float',0)
 y=214
 m=mark()
 if s.get('title'):
  y+=para(tx,y,528,100,s['title'],34,ink,True,lh=1.28,min_size=24,max_lines=2)+16
 if s.get('text'):
  y+=para(tx,y,528,600-y-(len(s.get('points',[]))*48),s['text'],24,sub,False,lh=1.55,min_size=18)+18
 cue_since(m,'lift',300)
 pts=s.get('points',[])
 if len(pts)>4:raise SpecError('photo-text의 points는 4개까지입니다')
 for i,pt in enumerate(pts):
  m=mark()
  box(tx,y+12,16,16,DEEP[i%len(DEEP)],8)
  line(tx+30,y,498,40,str(pt),24,ink,False)
  cue_since(m,'lift',600+i*200)
  y+=48

@layout('people','사람 소개','함께하는 사람·역할 2~4명. 사진 대신 박주임 그림을 쓸 수 있다.',
 {'heading':'*제목','people':'*[{name, role, desc, photo, person}] 2~4명 (photo 또는 person 번호)'})
def people(s):
 people=need(s,'people',list,2,4)
 begin(s,need(s,'heading'))
 n=len(people)
 gap=24
 cw=(1128-gap*(n-1))/n
 for i,pp in enumerate(people):
  x=round(76+i*(cw+gap),1)
  m=mark()
  box(x,218,round(cw,1),378,'FFFFFF',36)
  d=136
  cx=x+cw/2
  if pp.get('photo'):
   photo(round(cx-d/2,1),242,d,d,d//2,.5,.4,src=image(pp['photo']))
  else:
   box(round(cx-d/2,1),242,d,d,TINTS[i%len(TINTS)],d/2)
   person(pp.get('person',[1,3,5,12][i%4]),round(cx-d*.42,1),250,round(d*.84,1))
  line(x+20,398,cw-40,46,need(pp,'name'),30,ink,True,'center',min_size=20)
  if pp.get('role'):line(x+20,444,cw-40,34,pp['role'],22,accent,True,'center',min_size=15)
  if pp.get('desc'):para(x+28,488,cw-56,90,pp['desc'],21,sub,False,'center',lh=1.45,min_size=16,max_lines=3)
  cue_since(m,'lift',i*220)

@layout('qr','QR 안내','QR 코드와 여는 방법 1~3단계.',
 {'heading':'*제목','url':'*QR에 담을 주소 (62바이트까지)','show':'아래 상자에 보일 주소 (기본: url에서 https:// 뺀 값)','steps':'[{title, desc}] 1~3단계 (기본: 카메라 → 주소 열기 → 자료 보기)'})
def qr(s):
 url=need(s,'url')
 if len(url.encode())>62:raise SpecError(f'QR 주소가 {len(url.encode())}바이트입니다. 62바이트 이하의 짧은 주소를 쓰세요')
 begin(s,need(s,'heading'))
 m=mark()
 box(76,212,372,372,'FFFFFF',40)
 import hashlib
 path,src=made(f'qr-{hashlib.sha1(url.encode()).hexdigest()[:8]}.png')
 qr_png(path,url)
 pic=c.slide.shapes.add_picture(str(path),*map(px,(98,234,328,328)))
 pic.name='QR 코드'
 pic._element.nvPicPr.cNvPr.set('descr',url)
 put(98,234,328,328,f'<img src="{src}" alt="{escape(url)} QR 코드">','','qr')
 cue_since(m,'float',0)
 steps=s.get('steps') or [{'title':'휴대폰 카메라를 켭니다','desc':'기본 카메라로 QR을 비춥니다'},{'title':'주소를 눌러 엽니다','desc':'화면에 뜬 주소를 누릅니다'},{'title':'자료를 확인합니다','desc':'필요한 내용을 내려받거나 저장합니다'}]
 if len(steps)>3:raise SpecError('qr의 steps는 3개까지입니다')
 for i,st in enumerate(steps):
  y=222+i*104
  f,t=TONE[i%len(TONE)]
  m=mark()
  box(512,y+4,60,60,f,30)
  text(512,y+4,60,60,str(i+1),28,t,True,'center')
  line(600,y,604,42,need(st,'title'),30,min_size=20)
  if st.get('desc'):line(600,y+42,604,34,st['desc'],22,sub,False)
  cue_since(m,'lift',400+i*260)
 m=mark()
 box(512,540,692,56,TINT,28)
 line(512,540,692,56,s.get('show',re.sub(r'^https?://','',url).rstrip('/')),26,accent,True,'center',min_size=16)
 cue_since(m,'focus',1300)

@layout('schedule','행사 일정','시간표 3~7줄. 지금 순서를 강조.',
 {'heading':'*제목','rows':'*[{time, title, desc, who}] 3~7줄','current':'강조할 줄 번호'})
def schedule(s):
 rows=need(s,'rows',list,3,7)
 begin(s,need(s,'heading'))
 n=len(rows)
 pitch=min(80,388/n)
 rh=pitch-12
 y0=214+(388-n*pitch)/2
 cur=s.get('current')
 who=any(r.get('who') for r in rows)
 ts=min(30,round(rh*.44))
 for i,r in enumerate(rows):
  y=round(y0+i*pitch,1)
  on=i==cur
  m=mark()
  box(76,y,1128,round(rh,1),TINT if on else 'FFFFFF',24)
  box(92,round(y+8,1),196,round(rh-16,1),accent if on else paper,18)
  line(92,round(y+8,1),196,round(rh-16,1),need(r,'time'),min(24,round(rh*.36)),'FFFFFF' if on else accent,True,'center',min_size=14)
  tw=400 if r.get('desc') else 660 if who else 866
  line(314,y,tw,round(rh,1),need(r,'title'),ts,ink,min_size=16)
  if r.get('desc'):line(734,y,246 if who else 446,round(rh,1),r['desc'],min(22,round(rh*.34)),sub,False)
  if r.get('who'):line(990,y,190,round(rh,1),r['who'],min(22,round(rh*.34)),sub,True,'right',min_size=14)
  cue_since(m,'lift',i*180)

@layout('text','본문','설명이 필요한 장. 문단 1~3개와 오른쪽 강조 상자(또는 박주임 그림).',
 {'heading':'*제목','paragraphs':'*문단 1~3개 (글자 배열)','callout':'{label, value, note} 오른쪽 강조 상자','person':'오른쪽 박주임 그림 번호 (callout이 없을 때)'})
def body(s):
 paras=need(s,'paragraphs',list,1,3)
 begin(s,need(s,'heading'))
 side=s.get('callout') or s.get('person')
 W=700 if side else 1128
 y=216
 room=600-216-(len(paras)-1)*22
 m=mark()
 for i,pg in enumerate(paras):
  h=para(76,y,W,room,str(pg),26,ink if i==0 else sub,False,lh=1.62,min_size=19)
  room-=h
  y+=h+22
 cue_since(m,'lift',0)
 co=s.get('callout')
 if co:
  m=mark()
  box(840,216,364,380,NAVY,40)
  line(880,250,290,40,need(co,'label'),26,TINT)
  v=need(co,'value')
  line(876,300,300,110,v,84,'FFFFFF',min_size=40)
  if co.get('note'):para(880,430,290,140,co['note'],23,'FFFFFF',False,lh=1.45,max_lines=4)
  cue_since(m,'lift',400)
 elif s.get('person'):
  m=mark()
  box(860,236,330,330,TINT,165)
  person(s['person'],872,226,306)
  cue_since(m,'float',300)

# ── 웹 미리보기 ── 선택형 서식 효과에 선 그리기(draw)와 막대 늘이기(grow)를 더한다.
DECK_CSS='''.svg svg{display:block}
.pic img{display:block}
.hb{box-shadow:4px 6px 12px #1923341f,inset 2px 3px 5px #ffffff90,inset -3px -4px 8px #34446426}
.pj-nav-dock{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:16px 0 8px;padding:8px 10px;border-radius:20px;background:#e5e8ee;box-shadow:inset 3px 4px 8px rgba(140,152,172,.26),inset -2px -2px 5px rgba(255,255,255,.82);max-width:100%}
.pj-nav-group{display:inline-flex;align-items:center;gap:4px;flex-wrap:wrap;padding-right:10px;border-right:1.5px solid rgba(140,152,172,.28)}
.pj-nav-group:last-of-type{border-right:0;padding-right:0}
.pj-nav-lbl{font-size:11px;font-weight:850;color:#8b95a1;letter-spacing:-0.01em;padding:0 6px 0 4px;white-space:nowrap}
.pj-nav-dock a{display:inline-flex;align-items:center;gap:4px;padding:7px 11px;border-radius:12px;background:transparent;box-shadow:none;color:#4e5968;font-size:13px;font-weight:800;text-decoration:none;white-space:nowrap;transition:background .15s ease,color .15s ease,transform .12s ease,box-shadow .15s ease}
.pj-nav-dock a:hover{color:#191f28;background:#f8f9fb;box-shadow:3px 5px 10px rgba(25,35,52,.13);transform:translateY(-1px)}
.pj-nav-dock a[aria-current="page"],.pj-nav-dock a.is-active{background:#3b86f7;color:#fff;box-shadow:3px 5px 12px rgba(59,134,247,.34),inset 2px 2px 4px rgba(255,255,255,.36),inset -2px -3px 5px #2568cf}
.pj-nav-dock a.pj-nav-dl{margin-left:auto;background:#dce9fe;color:#2266cc}
.pj-ppt-badge{display:inline-flex;align-items:center;padding:5px 11px;border-radius:999px;background:#dce9fe;color:#2266cc;font-size:12.5px;font-weight:800;white-space:nowrap}
.pj-ppt-cats{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:-8px 0 14px}
.pj-ppt-cats button{padding:7px 13px;border-radius:999px;font-size:13px;font-weight:800;background:#f8f9fb;color:#4e5968;box-shadow:2px 4px 8px rgba(25,35,52,.12),inset 2px 2px 4px rgba(255,255,255,.8)}
.pj-ppt-cats button:hover{color:#191f28;transform:translateY(-1px)}
.pj-ppt-cats button.is-active{background:#3b86f7;color:#fff;box-shadow:3px 5px 12px rgba(59,134,247,.34),inset 2px 2px 4px rgba(255,255,255,.36)}
@media(max-width:900px){.pj-nav-group{border-right:0;padding-right:0}.pj-nav-dock a.pj-nav-dl{margin-left:0}}
@media(max-width:760px){.pj-nav-dock{gap:6px;padding:6px 8px}.pj-nav-dock a{font-size:12px;padding:6px 9px}.pj-ppt-cats button{font-size:12px;padding:6px 10px}}
@media print{.pj-nav-dock,.pj-ppt-cats{display:none!important}}
'''
DECK_JS="""  }else if(kind==='draw'){
   for(const path of node.querySelectorAll('polyline')){
    const len=path.getTotalLength()
    path.style.strokeDasharray=len
    play(path,[{strokeDashoffset:len},{strokeDashoffset:0}],delay,900)
    cleanup.push(()=>{path.style.strokeDasharray=''})
   }
   for(const dot of node.querySelectorAll('circle'))play(dot,[{opacity:0},{opacity:0,offset:.6},{opacity:1}],delay,1000)
  }else if(kind==='grow'){
   node.style.transformOrigin='left center'
   play(node,[{transform:'scaleX(.02)'},{transform:'scaleX(1.02)',offset:.8},{transform:'scaleX(1)'}],delay,650)
"""

def build(spec,out,stem):
 if not isinstance(spec,dict) or not isinstance(spec.get('slides'),list) or not spec['slides']:
  raise SpecError('명세에는 "slides" 배열이 있어야 합니다')
 out=Path(out).resolve()
 out.mkdir(parents=True,exist_ok=True)
 example=out==c.HERE
 c.new_deck()
 c.fit_chrome=True
 c.out_dir=None if example else out
 c.html_dir=out
 c.brand=spec.get('brand','')
 c.footer=spec.get('footer',spec.get('title',''))
 state.clear()
 state['base']=Path(spec.get('_base','.')).resolve()
 effects=[]
 def option(value,choices):
  try:return themes.resolve(value,choices)
  except ValueError as e:raise SpecError(str(e)) from None
 c.theme=option(spec.get('template','clay'),themes.THEMES)
 base=option(spec.get('transition','fade'),themes.TRANSITIONS)
 animation=option(spec.get('animation','auto'),themes.ANIMATIONS)
 problems=[]
 for i,s in enumerate(spec['slides']):
  name=s.get('layout') if isinstance(s,dict) else None
  where=f'{i+1}번째 장({name or "레이아웃 없음"})'
  if name not in LAYOUTS:raise SpecError(f'{where}: 레이아웃 이름이 없습니다. py deck.py --list로 확인하세요')
  extra=set(s)-COMMON-set(LAYOUTS[name]['fields'])
  if extra:problems.append(f'{i+1:02} {name}: 모르는 칸 {", ".join(sorted(extra))} (무시함)')
  if name=='cover' and 'label' not in s and spec.get('kind'):s=dict(s,label=spec['kind'])
  before=len(c.pages)
  try:LAYOUTS[name]['fn'](s)
  except SpecError as e:raise SpecError(f'{where}: {e}') from None
  except KeyError as e:raise SpecError(f'{where}: {e} 칸이 필요합니다') from None
  assert len(c.pages)==before+1
  if s.get('notes'):c.notes(str(s['notes']))
  kind=option(s.get('animation',animation),themes.ANIMATIONS)
  themes.motion(c,kind if s.get('animate',spec.get('animate',True)) else 'none')
  default='push' if name=='section' and 'transition' not in spec else base
  fx=option(s.get('transition',default),themes.TRANSITIONS)
  effects.append(fx)
 title=spec.get('title',stem)
 if example:nav=''.join(f'<a href="{escape(l["href"])}">{escape(l["text"])}</a>' for l in spec.get('links',[]))
 else:nav=''
 nav+=f'<strong>{escape(spec.get("nav",title))}</strong>'
 if spec.get('badge'):nav+=f'<span class="pj-ppt-badge">{escape(spec["badge"])}</span>'
 viewer=c.extended_viewer(title,nav,f'{stem}.pptx',DECK_CSS,DECK_JS,standalone=not example)
 if example:
  site_nav=(
   '<!--pj-site-nav--><nav class="pj-nav-dock" aria-label="박주임 디자인 전체 메뉴">'
   '<span class="pj-nav-group"><span class="pj-nav-lbl">업무·UI</span>'
   '<a href="../../index.html">웹앱 UI</a><a href="../index.html">문서</a><a href="../charts.html">도표</a>'
   '<a href="templates.html">PPT 템플릿 10</a></span>'
   '<span class="pj-nav-group"><span class="pj-nav-lbl">자산·3D</span>'
   '<a href="../../art.html">캐릭터·아이콘</a><a href="../../3d.html">3D 레퍼런스</a></span>'
   '<span class="pj-nav-group"><span class="pj-nav-lbl">홍보물</span>'
   '<a href="../../cardnews.html">카드뉴스</a><a href="../../poster.html">홍보포스터</a></span>'
   '<span class="pj-nav-group"><span class="pj-nav-lbl">모션</span>'
   '<a href="../../video/index.html">영상 키트</a></span>'
   '<a class="pj-nav-dl" href="../../parkjuim-design.zip" download>스킬 ZIP ↓</a>'
   '</nav><!--/pj-site-nav-->\n'
  )
  viewer=viewer.replace('<body><main>',f'<body><main>\n{site_nav}',1)
  viewer=viewer.replace('<a id="back" href="../index.html">← 문서 서식</a>','',1)
 if spec.get('extra_downloads'):
  extra_dl=''.join(f'<a href="{escape(d["href"])}" download>{escape(d["text"])}</a>' for d in spec['extra_downloads'])
  viewer=viewer.replace('<button onclick="print()">인쇄 · PDF</button>',extra_dl+'<button onclick="print()">인쇄 · PDF</button>',1)
 if spec.get('groups'):
  btns=''.join(
   f'<button type="button" data-start="{g["start"]}" data-end="{g["end"]}"{" data-all=\"1\"" if g.get("all") else ""}>{escape(g["label"])}</button>'
   for g in spec['groups']
  )
  viewer=viewer.replace('<div id="stage">',f'<div class="pj-ppt-cats" role="group" aria-label="레이아웃 분류">{btns}</div>\n<div id="stage">',1)
  cat_js=(
   "\nconst catBtns=[...document.querySelectorAll('.pj-ppt-cats button')];"
   "function syncCats(){"
   "const matched=catBtns.find(b=>!b.dataset.all&&current>=+b.dataset.start&&current<=+b.dataset.end)||catBtns[0];"
   "catBtns.forEach(b=>b.classList.toggle('is-active',b===matched));"
   "}"
   "catBtns.forEach(b=>b.onclick=()=>show(+b.dataset.start));"
   "const _origShow=show;show=function(i){_origShow(i);syncCats()};syncCats();"
  )
  viewer=viewer.replace('show(0);fit();playAccents()','show(0);fit();playAccents()'+cat_js,1)
 if not example:
  font=next((p for p in (c.HERE/'assets'/'PretendardVariable.woff2',c.HERE.parent/'assets'/'PretendardVariable.woff2') if p.is_file()),None)
  if font:c.asset(font)
  else:problems.append('PretendardVariable.woff2를 찾지 못해 웹 미리보기는 설치된 글꼴로 보입니다')
 c.finish(effects,out/f'{stem}.pptx',out/f'{stem}.html',viewer)
 # 점검: 글자 넘침·축소, 대괄호 자리 표시, 같은 레이아웃 세 장 연속
 for n,kind,s,detail in c.report:problems.append(f'{n:02} {kind}: "{s}" {detail}')
 names=[s['layout'] for s in spec['slides']]
 for i in range(2,len(names)):
  if names[i]==names[i-1]==names[i-2]:problems.append(f'{i+1:02} 같은 레이아웃({names[i]})이 세 장 이어집니다')
 for i,page in enumerate(c.pages):
  words=' '.join(re.findall(r'>([^<>]+)<',''.join(page)))
  left=re.findall(r'\[[^\[\]]{1,60}\]',words)
  if left:problems.append(f'{i+1:02} 채울 자리: {", ".join(dict.fromkeys(left))[:120]}')
  slots=''.join(page).count('교체할 사진 자리')
  if slots:problems.append(f'{i+1:02} 교체할 사진 자리 {slots}곳')
 return problems

def catalog():
 # references/ppt-layouts.md 본문
 out=['# 레이아웃 칸 목록','',"`py deck.py --catalog`로 만든 표다. 칸 앞의 *는 꼭 넣어야 하는 칸이다. 모든 장에 `label`(왼쪽 위 이름표), `notes`(발표자 메모), `transition`, `animate`(false면 요소 효과 없음)를 쓸 수 있다.",'']
 for name,d in LAYOUTS.items():
  out+=[f'## {name} · {d["title"]}','',d['summary'],'']
  out+=[f'- `{k}` {v}' for k,v in d['fields'].items()]
  out.append('')
 out+=['아이콘 이름: '+', '.join(icon_names()),'','박주임 그림 번호: 1 기본, 2 둥근 안경, 3 윙크, 4 활짝 웃음, 5 집중, 6 깜짝, 7 노트북 업무, 8 발표, 9 고민, 10 서류 확인, 11 돋보기 검색, 12 엄지 척, 13 안내, 14 커피 휴식','']
 return '\n'.join(out)

def main():
 ap=argparse.ArgumentParser(description='JSON 명세로 박주임 스타일 PPTX와 웹 미리보기를 만든다.')
 ap.add_argument('spec',nargs='?')
 ap.add_argument('-o','--out')
 ap.add_argument('--list',action='store_true')
 ap.add_argument('--catalog',action='store_true')
 a=ap.parse_args()
 sys.stdout.reconfigure(encoding='utf-8')
 if a.catalog:print(catalog());return
 if a.list or not a.spec:
  for name,d in LAYOUTS.items():print(f'{name:14} {d["title"]:10} {d["summary"]}')
  return
 spec_path=Path(a.spec).resolve()
 try:spec=json.loads(spec_path.read_text('utf-8-sig'))
 except json.JSONDecodeError as e:sys.exit(f'JSON 형식 오류: {spec_path.name} {e.lineno}번째 줄 {e.colno}번째 글자 — {e.msg}')
 stem=re.sub(r'[\\/:*?"<>|]','_',spec.get('output',spec_path.stem))
 out=Path(a.out).resolve() if a.out else spec_path.parent/stem
 spec['_base']=str(spec_path.parent)
 try:problems=build(spec,out,stem)
 except SpecError as e:sys.exit(f'명세 오류 — {e}')
 print(f'{len(c.pages)}장: {out/(stem+".pptx")}')
 print(f'      {out/(stem+".html")}')
 if problems:
  print('\n확인할 점')
  for p in problems:print(' - '+p)

if __name__=='__main__':main()
