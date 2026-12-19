"""Run python build.py with python-pptx 1.0+. All measurements use a 1280 × 720 canvas.
기본 8장 예제(index.html, parkjuim.pptx)를 만든다. 공통 함수는 clay.py에 있고 layouts.py와 deck.py도 같은 함수를 쓴다."""
from pathlib import Path
import os
os.chdir(Path(__file__).resolve().parent)
from clay import *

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
