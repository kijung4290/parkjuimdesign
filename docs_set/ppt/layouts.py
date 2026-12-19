"""선택형 발표 서식 15장. python-pptx 1.0 이상으로 py layouts.py를 실행한다.
같은 폴더의 layouts.html과 layouts.pptx, 사진 자리 PNG와 qr.png를 만든다.
clay.py의 공통 함수를 쓰며 기존 8장(index.html, parkjuim.pptx)은 다시 쓰지 않는다."""
import sys
sys.dont_write_bytecode=True
import os
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
from pptx.util import Pt
from pptx.enum.chart import XL_CHART_TYPE,XL_LABEL_POSITION
from pptx.chart.data import CategoryChartData
import clay as b
from clay import (px,rgb,fill,clay,put,text,box,cue,start,person,blue,green,gold,ink,sub,accent,paper,
                  photo,chip,back,arrow,trapezoid,triangle,circle,shade,ring,qr_png)

URL='https://kijung4290.github.io/parkjuimdesign/'
b.footer='서식 예시  ·  예시 데이터     /     선택형 레이아웃 15종'

# ── 연구결과 차트 ── PPTX는 편집 가능한 묶은 세로 막대, 웹은 같은 값의 막대로 그린다.
def scores(labels,series,colors,top=5):
 data=CategoryChartData()
 data.categories=labels
 for name,values in series:data.add_series(name,values)
 ch=b.slide.shapes.add_chart(XL_CHART_TYPE.COLUMN_CLUSTERED,*map(px,(100,258,716,330)),data).chart
 ch.has_legend=False
 ch.has_title=False
 ch.font.name='Pretendard'
 ch.font.size=Pt(13)
 ch.font.color.rgb=rgb(sub)
 plot=ch.plots[0]
 plot.gap_width=80
 plot.overlap=-10
 for s,c in zip(plot.series,colors):fill(s.format,c)
 axis=ch.value_axis
 axis.minimum_scale=0
 axis.maximum_scale=top
 axis.major_unit=1
 axis.has_major_gridlines=True
 axis.major_gridlines.format.line.color.rgb=rgb('D5DCE8')
 axis.format.line.fill.background()
 plot.has_data_labels=True
 tags=plot.data_labels
 tags.position=XL_LABEL_POSITION.OUTSIDE_END
 tags.number_format='0.0'
 tags.number_format_is_linked=False
 tags.font.size=Pt(13)
 tags.font.bold=True
 x0,base,unit,group=140,540,250/top,165
 put(x0,base-250,group*len(labels),250,'','','axis')
 for k in range(top+1):put(104,base-k*unit-12,28,24,str(k),f'font-size:15px;line-height:24px;color:#{sub}','value cat')
 for i,label in enumerate(labels):put(x0+i*group,548,group,32,label,f'font-size:20px;line-height:32px;color:#{sub}','value cat')
 first=len(b.pages[-1])
 for i in range(len(labels)):
  for j,((_,values),c) in enumerate(zip(series,colors)):
   x=x0+i*group+26+j*60
   v=values[i]
   put(x,base-v*unit,52,v*unit,'',f'background:#{c}','bar')
   put(x-10,base-v*unit-34,72,30,f'{v:.1f}','font-size:19px;line-height:30px','value')
 cue('graph',0,1,parts=len(b.pages[-1])-first)

# 01 사진형 표지
start('01    사진형 표지',dark=True)
photo(0,0,1280,720,0,.77,.44)
shade(0,0,1280,720)
back(2)
chip(821,438,330,'사진 자리  ·  그림 바꾸기로 교체')
box(76,200,88,10,gold,5)
text(74,232,760,92,'골목에서 만난',72,'FFFFFF')
text(70,322,800,116,'이웃의 밥상',96,'A8CDFF')
cue('focus',300,1)
text(76,458,720,52,'공동 식사 모임 사진 기록 공유회',34,'FFFFFF')
text(76,520,720,44,'2026년 11월  ·  예시 행사 정보',25,'DAE3F4',False)
cue('lift',800,2)

# 02 비대칭 분할 — 좁은 왼쪽 판에 주장, 넓은 오른쪽에 근거
start('02    비대칭 분할')
box(76,108,452,500,'234D9C',44)
text(124,148,360,40,'배경',26,'A8CDFF')
text(124,206,380,78,'혼자 먹는',60,'FFFFFF')
text(124,284,380,78,'저녁이',60,'FFFFFF')
text(124,362,380,78,'늘었습니다',60,'F5B82E')
text(124,520,380,40,'예시 조사  ·  응답자 120명',22,'DCE9FE',False)
cue('slide',0,6)
for i,(title,desc) in enumerate([
 ('끼니를 자주 거릅니다','아침과 점심을 거른다는 답이 많았습니다'),
 ('대화할 사람이 줄었습니다','하루 대화가 10분도 안 된다고 했습니다'),
 ('함께 먹을 자리를 원합니다','가까운 곳의 정기 모임을 바랐습니다')]):
 y=142+i*156
 text(584,y,96,64,f'{i+1:02}',46,[accent,'147953','A74A30'][i])
 text(690,y,514,56,title,34)
 text(690,y+60,514,40,desc,23,sub,False)
 cue('lift',350+i*260,3)

# 03 핵심문장
start('03    핵심문장')
text(74,206,1132,96,'함께 먹는 한 끼가',72,ink,True,'center')
text(74,306,1132,104,'다시 이웃을 만듭니다',80,accent,True,'center')
cue('focus',300,1)
box(600,446,80,8,gold,4)
text(74,482,1132,46,'참여자 24명 중 19명이 모임 밖에서도 연락한다고 답했습니다',27,sub,False,'center')
text(74,534,1132,40,'예시 데이터  ·  발표의 결론을 한 문장으로 바꿔 쓰세요',21,sub,False,'center')
cue('lift',900,2)

# 04 대형숫자
start('04    대형숫자')
text(76,120,700,44,'모임 밖에서도 연락하는 참여자',32,sub)
text(64,164,760,250,'79%',230,accent)
cue('count',0,1)
text(80,430,720,54,'24명 중 19명이 서로 안부를 묻습니다',36)
text(80,494,720,44,'예시 설문  ·  2026년 6월 마지막 모임 기준',24,sub,False)
box(864,170,340,400,'FFFFFF',40)
text(904,206,260,40,'첫 모임 직후',26,sub)
text(904,252,260,96,'21%',80,sub)
text(904,348,260,36,'24명 중 5명',23,sub,False)
cue('lift',700,4)
text(904,420,260,40,'변화',26,sub)
text(904,464,268,80,'+58%p',64,'147953')
cue('number',1100,1)

# 05 인터뷰 — 원문이 없으면 발언을 만들지 않고 대괄호로 남긴다.
start('05    인터뷰')
photo(76,112,400,488,36,.5,.42)
chip(111,530,330,'사진 자리  ·  그림 바꾸기로 교체')
cue('float',0,3)
text(540,112,120,110,'“',120,gold)
text(540,222,664,66,'[참여자의 말을 원문 그대로',46)
text(540,292,664,66,'옮겨 적습니다]',46,accent)
cue('focus',450,1)
text(544,384,660,40,'[이름 또는 익명]  ·  [참여 기간]',25)
box(540,452,664,140,paper,32)
text(580,476,600,40,'확인한 원문만 따옴표 안에 적습니다',24)
text(580,520,600,36,'녹취 날짜와 공개 동의 여부는 각주로 밝힙니다',21,sub,False)
cue('lift',900,3)

# 06 문제와 해결
start('06    문제와 해결','혼자 먹던 끼니를 함께 먹는 시간으로')
for i,(tag,title,lines,tint,c) in enumerate([
 ('문제','끼니를 혼자 해결',['주 5일 이상 혼자 식사','식사 시간은 평균 12분','이야기 나눌 사람이 없음'],'FBE9EB','B84550'),
 ('해결','매달 두 번 함께 식사',['동네 식당과 협력해 운영','식사 뒤 30분 대화','다음 모임을 함께 준비'],'E5F6EF','147953')]):
 x=76+652*i
 box(x,222,476,372,tint,40)
 text(x+40,252,200,40,tag,26,c)
 text(x+40,300,400,58,title,40)
 for k,line in enumerate(lines):text(x+40,384+k*52,400,44,'·  '+line,25,sub,False)
 cue('lift',800*i,6)
 if not i:
  arrow(586,372,108,72,accent)
  cue('slide',450,1)

# 07 전후 비교
start('07    전후 비교','모임 전과 후, 이렇게 달라졌습니다')
text(76,206,400,44,'모임 전',30,sub,True,'center')
text(804,206,400,44,'모임 후',30,accent,True,'center')
for i,(label,before,after) in enumerate([('주간 혼자 식사','5.2회','2.6회'),('한 끼 식사 시간','12분','38분'),('연락하는 이웃','0.4명','2.1명')]):
 y=268+i*104
 box(76,y,400,84,paper,28)
 text(76,y,400,84,before,40,sub,True,'center')
 text(500,y,280,84,label,26,ink,True,'center')
 box(804,y,400,84,'DCE9FE',28)
 cue('slide',300+i*320,1)
 text(804,y,400,84,after,44,accent,True,'center')
 cue('number',500+i*320,1)
text(76,590,1128,34,'예시 데이터  ·  참여자 24명의 사전과 사후 응답 평균',20,sub,False,'center')

# 08 순환구조
start('08    순환구조','모임은 네 단계를 돌며 조금씩 나아집니다')
ring(452,404,150,'C9D6EA',accent)
cue('spin',0,1)
box(392,344,120,120,'FFFFFF',60)
text(392,344,120,120,'순환',32,accent,True,'center')
for i,(title,desc) in enumerate([
 ('모집','참여할 수 있는 시간을 묻습니다'),('식사','함께 먹으며 이야기합니다'),
 ('기록','좋았던 점과 불편한 점을 적습니다'),('개선','다음 모임 운영에 반영합니다')]):
 cx,cy=[(452,254),(602,404),(452,554),(302,404)][i]
 c=[accent,'147953',gold,'B84550'][i]
 box(cx-46,cy-46,92,92,c,46)
 text(cx-46,cy-46,92,92,f'{i+1:02}',28,ink if i==2 else 'FFFFFF',True,'center')
 y=222+i*92
 box(700,y+8,36,36,c,18)
 text(756,y,448,46,title,32)
 text(756,y+46,448,36,desc,22,sub,False)
 cue('lift',500+i*300,5)

# 09 피라미드 — 꼭짓점 (340,206), 밑변 y=606, 반폭 260에서 층마다 같은 기울기를 쓴다.
start('09    피라미드','작은 참여가 쌓여 지역의 힘이 됩니다')
half=lambda y:260*(y-206)/400
for i,(top,bottom,c,label,title,desc) in enumerate([
 (474,606,'234D9C','참여','꾸준히 함께 먹습니다','실참여자 24명  ·  8회 운영'),
 (338,462,blue,'관계','서로 안부를 묻습니다','모임 밖에서 연락하는 참여자 19명'),
 (206,326,gold,'주도','주민이 모임을 이끕니다','운영위원 4명  ·  자조 모임 준비')]):
 w=2*half(bottom)
 if i<2:trapezoid(340-w/2,top,w,bottom-top,half(bottom)-half(top),c)
 else:triangle(340-w/2,top,w,bottom-top,c)
 if i<2:text(340-w/2,top,w,bottom-top,label,36-2*i,'FFFFFF',True,'center')
 else:text(278,262,124,64,label,28,ink,True,'center')
 cy=(top+bottom)/2
 text(680,cy-46,524,50,title,32)
 text(680,cy+6,524,38,desc,23,sub,False)
 cue('lift',i*320,4)

# 10 연혁
start('10    연혁','5년 동안 모임은 이렇게 자랐습니다')
box(299,212,6,376,'C9D6EA',3)
for i,(year,title,desc) in enumerate([
 (2022,'시범 모임 시작','주민 6명과 한 달에 한 번'),(2023,'정기 모임 전환','매달 두 번 운영'),
 (2024,'지역 식당 협력','식당 2곳이 공간 지원'),(2025,'주민 운영단 구성','운영위원 4명 활동'),
 (2026,'사진 기록 공유','공유회와 사진집 제작')]):
 y=208+i*78
 last=i==4
 if last:
  box(332,y-6,872,76,'DCE9FE',24)
  cue('slide',i*230,1)
 text(76,y,196,64,str(year),44,accent if last else sub,True,'right')
 box(290,y+20,24,24,accent if last else 'B7C9E4',12)
 if last:
  # 올해 행만 제목을 따로 강조한다. 한 요소에는 효과를 하나만 준다.
  cue('lift',i*230,2)
  text(356,y,400,64,title,32,accent)
  cue('focus',i*230+250,1)
  text(780,y,410,64,desc,24,sub,False)
  cue('lift',i*230,1)
 else:
  text(356,y,400,64,title,32)
  text(780,y,410,64,desc,24,sub,False)
  cue('lift',i*230,4)

# 11 사진분할
start('11    사진분할','모임의 장면을 사진으로 남겼습니다')
photo(76,212,620,388,32,.5,.42)
chip(100,532,300,'사진 1  ·  그림 바꾸기로 교체')
cue('float',0,3)
for i in range(2):
 y=212+i*210
 photo(728,y,476,178,28,.62,.5)
 chip(748,y+110,230,f'사진 {i+2}  ·  [장면 설명]')
 cue('float',300+i*300,3)

# 12 벤다이어그램 — 반투명 원이 겹친 부분의 색은 PPTX와 웹이 같다.
start('12    벤다이어그램','세 주체가 겹치는 곳에서 모임이 열립니다')
for i,(x,y,c) in enumerate([(224,198,blue),(392,198,green),(308,344,gold)]):
 circle(x,y,264,c,.38)
 cue('float',i*220,1)
text(236,296,120,44,'주민',30,ink,True,'center')
text(536,296,120,44,'복지관',30,ink,True,'center')
text(370,522,140,44,'지역 식당',28,ink,True,'center')
box(394,356,92,44,'FFFFFF',22)
text(394,356,92,44,'모임',24,accent,True,'center')
cue('focus',800,1)
for i,(name,desc,c) in enumerate([('주민','시간을 내고 이야기를 나눕니다',blue),('복지관','장소를 정하고 진행을 맡습니다',green),('지역 식당','식사와 공간을 함께 지원합니다',gold)]):
 y=214+i*96
 box(720,y+10,32,32,c,16)
 text(770,y,434,46,name,30)
 text(770,y+46,434,36,desc,22,sub,False)
 cue('lift',1000+i*200,3)
text(720,522,484,44,'셋이 함께할 때 모임이 이어집니다',27,accent)
cue('focus',1700,1)

# 13 연구결과 — 차트 값은 PowerPoint에서 ‘데이터 편집’으로 바꾼다.
start('13    연구결과','참여 후 네 가지 지표가 모두 올랐습니다')
box(76,211,760,392)
box(110,230,22,22,'A7CAFF',6)
text(142,224,80,34,'사전',22,sub,False)
box(220,230,22,22,blue,6)
text(252,224,80,34,'사후',22,sub,False)
scores(['식사 만족','대화 빈도','이웃 신뢰','생활 활력'],[('사전',[2.8,3.1,2.6,3.0]),('사후',[3.6,3.8,3.4,3.5])],['A7CAFF',blue])
text(882,232,322,44,'평균 상승폭',28,sub)
text(876,282,330,120,'+0.7점',96,accent)
cue('count',1300,1)
text(882,428,322,40,'5점 척도 사전·사후 평균',23,sub,False)
text(882,472,322,40,'예시 데이터  ·  응답자 24명',23,sub,False)
cue('lift',1500,2)

# 14 질의응답
start('14    질의응답',dark=True)
text(74,168,760,112,'궁금한 점을',84,'FFFFFF')
text(74,278,780,112,'편하게 물어 주세요',84,'A8CDFF')
cue('focus',300,1)
text(78,430,720,48,'발표 뒤 10분 동안 질문을 받습니다',28,'E3EBFA',False)
text(78,486,720,44,'[담당 부서]  ·  [문의 방법]',25,'A8CDFF',False)
cue('lift',700,2)
person(2,848,154,372)
cue('float',0,1)
box(806,140,112,112,gold,56)
text(806,140,112,112,'?',72,ink,True,'center')
cue('spin',500,2)

# 15 QR 안내 — qr.png는 URL로 매번 다시 만든다.
start('15    QR 안내','자료 전체는 QR로 확인하세요')
box(76,212,372,372,'FFFFFF',40)
qr=qr_png('qr.png',URL)
pic=b.slide.shapes.add_picture(qr,*map(px,(98,234,328,328)))
pic.name='QR 코드'
pic._element.nvPicPr.cNvPr.set('descr',URL)
put(98,234,328,328,f'<img src="{qr}" alt="{URL} QR 코드">','','qr')
cue('float',0,2)
for i,(title,desc) in enumerate([
 ('휴대폰 카메라를 켭니다','기본 카메라로 QR을 비춥니다'),
 ('주소를 눌러 엽니다','박주임 디자인 공개 페이지로 이동합니다'),
 ('필요한 서식을 고릅니다','PPT와 문서 서식을 내려받을 수 있습니다')]):
 y=222+i*104
 box(512,y+4,60,60,[accent,'147953',gold][i],30)
 text(512,y+4,60,60,str(i+1),28,ink if i==2 else 'FFFFFF',True,'center')
 text(600,y,604,42,title,30)
 text(600,y+42,604,34,desc,22,sub,False)
 cue('lift',400+i*260,4)
box(512,540,692,56,'DCE9FE',28)
text(512,540,692,56,URL.split('//')[1].rstrip('/'),26,accent,True,'center')
cue('focus',1300,1)

# 뷰어는 viewer.tpl에 제목, 내려받을 파일, 선택형 서식의 효과만 끼워 넣는다.
viewer=b.extended_viewer('박주임 디자인 · 선택형 발표 서식 15장','<a href="index.html">기본 8장</a><strong>박주임 PPT · 선택형 15장</strong>','layouts.pptx')
effects=['fade','push','zoom','split','fade','wipe','push','diamond','cover','wipe','split','diamond','cover','zoom','fade']
b.finish(effects,'layouts.pptx','layouts.html',viewer)
print(f'{len(b.pages)}장: layouts.html, layouts.pptx')
