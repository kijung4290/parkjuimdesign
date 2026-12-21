"""모든 레이아웃에서 공유하는 발표 디자인과 동작."""
import re
from pptx.oxml.ns import qn

# 이름, 용도, 바탕, 제목, 강조, 도표, 연한 면, 카드 모서리, 표지 그림 위치
THEMES = {
 'clay': ('클레이', '친근한 사업 소개', 'ECEEF2','191F28','2266CC','3B86F7','DCE9FE',28,787),
 'navy': ('네이비 브리핑', '공식 보고와 이사회', 'F7F9FC','112846','183D6A','305D93','DDE8F6',0,794),
 'forest': ('포레스트', '마을 활동과 환경 교육', 'EDF4EA','173C32','176046','26856A','CDE7D4',44,94),
 'coral': ('코랄 포스터', '주민 행사와 모집', 'FFF2EB','47231F','B6322B','E25743','FFD1BD',8,787),
 'mono': ('모노 에디토리얼', '연구와 정책 제안', 'FAF9F5','151515','292929','454545','E1DED6',0,94),
 'iris': ('라일락 스튜디오', '창작 수업과 워크숍', 'F5F1FF','33254C','643CA7','8857CF','E2D6FF',60,787),
 'ocean': ('오션 웨이브', '성과와 통계 분석', 'ECF8FA','093747','00657D','05869D','C4EBF2',16,94),
 'lemon': ('레몬 노트', '교육과 실습 안내', 'FFFCED','352F1A','825200','BA7A04','FFE78F',4,787),
 'rose': ('로즈 레터', '후원과 감사 행사', 'FFF6F8','522134','952751','C24973','F9D3DD',36,94),
 'brick': ('브릭 아카이브', '기록과 연간 회고', 'F5EEE5','402D23','8B3F20','B95C32','EACCB3',0,787),
}
TRANSITIONS={'fade':'페이드','push':'밀어내기','split':'가운데 열기','wipe':'닦아내기','diamond':'다이아몬드','cover':'덮기','zoom':'확대','none':'없음'}
ANIMATIONS={'auto':'자동','lift':'떠오르기','slide':'옆으로 이동','focus':'강조 확대','spin':'회전','none':'없음'}

def resolve(value, choices):
 for key,item in choices.items():
  if value in (key,item[0] if isinstance(item,tuple) else item):return key
 raise ValueError(f'{value!r} 대신 {", ".join(choices)} 중 하나를 선택하세요')

def decorate(c, dark):
 # 본문 안전 영역 바깥의 여백을 사용한다.
 t=c.theme
 if dark or t=='clay':return
 a,b=c.accent,'DCE9FE'
 if t=='navy':c.flat(0,0,38,720,a)
 elif t=='forest':
  for i in range(3):c.flat(74+i*46,23,38,8,a if i==0 else b,4)
 elif t=='coral':
  c.flat(0,0,1280,18,a)
  c.flat(0,702,1280,18,a)
 elif t=='mono':
  for y in (32,688):c.flat(74,y,1130,2,a)
 elif t=='iris':
  for i in range(3):c.flat(1230,48+i*26,16,16,a if i==1 else b,8)
 elif t=='ocean':
  for i in range(3):c.flat(0,690+10*i,1280,10,[b,c.blue,a][i])
 elif t=='lemon':
  c.flat(0,0,44,720,b)
  for i in range(12):c.flat(15,24+60*i,14,14,'FFFFFF',7)
 elif t=='rose':
  for x in (28,1249):c.flat(x,32,3,656,b)
  for y in (28,689):c.flat(28,y,1224,3,b)
 elif t=='brick':
  c.flat(0,0,1280,12,a)
  c.flat(0,12,270,14,c.blue)

def cover_art(c):
 t=c.theme
 x=THEMES[t][-1]
 if t=='clay':
  c.box(780,135,407,407,'DCE9FE',203)
  return
 # 그림과 제목이 겹치지 않게 좌우 판을 나눈다.
 a,b=c.accent,'DCE9FE'
 if t=='navy':c.flat(756,96,524,528,a)
 elif t=='forest':c.flat(56,96,470,524,b,230)
 elif t=='coral':
  c.flat(785,142,430,430,a)
  c.flat(755,112,430,430,b)
 elif t=='mono':c.flat(533,106,2,500,a)
 elif t=='iris':
  c.flat(740,100,450,450,b,225)
  c.flat(1104,423,124,124,c.blue,62)
 elif t=='ocean':
  for i in range(6):c.flat(48,133+i*74,480-i*20,64,b,32)
 elif t=='lemon':c.flat(735,108,470,470,b)
 elif t=='rose':
  for d,color in [(474,b),(438,'FFFFFF')]:c.flat(x+198-d/2,347-d/2,d,d,color,d/2)
 elif t=='brick':
  c.flat(720,100,484,500,b)
  c.flat(720,100,35,500,a)

def apply(c, viewer):
 # 기존 도표와 표까지 같은 색으로 바꾼다. 사진과 원문은 그대로 둔다.
 if c.theme=='clay':return viewer
 _,_,bg,ink,accent,blue,tint,_,_=THEMES[c.theme]
 colors=dict(zip([c.bg,c.ink,c.accent,c.blue,'DCE9FE',c.paper,'202A40'],
                 [bg,ink,accent,blue,tint,'FFFFFF',ink]))
 def recolor(xml):
  for node in xml.iter(qn('a:srgbClr')):
   old=node.get('val')
   if old in colors:node.set('val',colors[old])
 for slide in c.deck.slides:
  recolor(slide._element)
  for shape in slide.shapes:
   if shape.has_chart:recolor(shape.chart._chartSpace)
 def css(s):
  return re.sub(r'#([a-fA-F0-9]{6})(?![a-fA-F0-9])',lambda m:'#'+colors.get(m[1].upper(),m[1]),s)
 for page in c.pages:
  for i,node in enumerate(page):
   page[i]=re.sub(r'style="[^"]*"',lambda m:css(m[0]),node)
 return viewer.replace('</style>',f'section{{background:#{bg}}}section.dark{{background:#{ink}}}.ring:after{{background:#{bg}}}.tile{{box-shadow:none}}</style>')

def motion(c,kind):
 if kind=='auto':return
 if kind=='none':
  c.cues[-1].clear()
 else:
  c.cues[-1][:]=[(sid,kind,delay) for sid,_,delay in c.cues[-1]]
 for i,node in enumerate(c.pages[-1]):
  c.pages[-1][i]=re.sub(r' data-cue="[^"]*" data-delay="([^"]*)"',
   lambda m:'' if kind=='none' else f' data-cue="{kind}" data-delay="{m[1]}"',node)
