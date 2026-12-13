"""발표용 도표 모음. python-pptx 1.0 이상으로 python plots.py를 실행한다."""
from pathlib import Path
from pptx import Presentation
from pptx.chart.data import CategoryChartData, BubbleChartData
from pptx.dml.color import RGBColor
from pptx.enum.chart import XL_CHART_TYPE as Type, XL_LEGEND_POSITION, XL_TICK_LABEL_POSITION
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR, MSO_AUTO_SIZE
from pptx.util import Pt
from pptx.oxml.xmlchemy import OxmlElement

deck = Presentation()
deck.slide_width, deck.slide_height = Pt(960), Pt(540)
ink, sub, blue, green, yellow, red = '191F28','4E5968','3B86F7','22B573','F5B82E','EE5864'
palette = [blue,green,yellow,red]
rgb = RGBColor.from_string


def paint(shape, color):
    shape.fill.solid()
    shape.fill.fore_color.rgb = rgb(color)


def block(x,y,w,h,color,circle=False):
    kind = MSO_SHAPE.OVAL if circle else MSO_SHAPE.ROUNDED_RECTANGLE
    item = page.shapes.add_shape(kind,Pt(x),Pt(y),Pt(w),Pt(h))
    item.line.fill.background()
    paint(item,color)
    if not circle:
        item.adjustments[0]=min(.5,10/min(w,h))
    return item


def txt(x,y,w,h,message,size=18,color=ink,align='left',bold=True):
    item = page.shapes.add_textbox(Pt(x),Pt(y),Pt(w),Pt(h))
    frame=item.text_frame
    frame.auto_size=MSO_AUTO_SIZE.NONE
    frame.margin_left=frame.margin_right=frame.margin_top=frame.margin_bottom=0
    frame.word_wrap=False
    frame.vertical_anchor=MSO_ANCHOR.MIDDLE
    para=frame.paragraphs[0]
    para.alignment={'left':PP_ALIGN.LEFT,'center':PP_ALIGN.CENTER,'right':PP_ALIGN.RIGHT}[align]
    run=para.add_run()
    run.text=str(message)
    run.font.name='Pretendard'
    run.font.size=Pt(size)
    run.font.bold=bold
    run.font.color.rgb=rgb(color)
    ea=OxmlElement('a:ea')
    ea.set('typeface','Pretendard')
    run._r.get_or_add_rPr().append(ea)


def start(kind,title,note):
    global page
    page=deck.slides.add_slide(deck.slide_layouts[6])
    paint(page.background,'ECEEF2')
    txt(55,31,520,29,f'{len(deck.slides):02}    {kind}',16,'2266CC')
    txt(605,31,300,29,'박주임 디자인   /   도표 서식',14,sub,'right',False)
    txt(55,70,860,51,title,32)
    block(55,142,850,305,'F8F9FB')
    txt(55,469,850,32,'가상 자료     '+note,14,sub,'left',False)


def chart(kind,labels,series):
    if kind==Type.BUBBLE:
        data=BubbleChartData()
        for name,(x,y,z) in series:
            data.add_series(name).add_data_point(x,y,z)
    else:
        data=CategoryChartData()
        data.categories=labels
        for name,values in series:
            data.add_series(name,values)
    ch=page.shapes.add_chart(kind,Pt(85),Pt(158),Pt(790),Pt(270),data).chart
    ch.font.name='Pretendard'
    ch.font.size=Pt(14)
    ch.font.color.rgb=rgb(sub)
    ch.has_legend=len(series)>1
    if ch.has_legend:
        ch.legend.position=XL_LEGEND_POSITION.RIGHT
        ch.legend.include_in_layout=False
    for i,serie in enumerate(ch.series):
        paint(serie.format,palette[i])
        serie.format.line.color.rgb=rgb(palette[i])
    return ch


start('레이더','식사 모임 참여 전후의 변화','다섯 항목을 같은 5점 척도로 평가했습니다.')
radar=chart(Type.RADAR_MARKERS,['대화','안부 확인','함께 식사','외출','관계 만족'],[('참여 전',[2,3,2,3,2]),('참여 후',[4,4,5,4,4])])
radar.value_axis.minimum_scale=0
radar.value_axis.maximum_scale=5
start('히트맵','상담 신청이 가장 많은 시간대','숫자는 상담 신청 건수이며 색이 진할수록 신청이 많습니다.')
for i,label in enumerate('월화수목금'):
    txt(239+i*123,163,115,36,label+'요일',17,sub,'center')
for j,row in enumerate([[2,4,7,5,1],[6,9,12,8,4],[2,5,8,3,1]]):
    y=210+j*70
    txt(88,y,142,60,['오전 10시','오후 2시','오후 4시'][j],17)
    for i,v in enumerate(row):
        x=239+i*123
        block(x,y,115,60,['E0EBFC','BBD7FE','7CAFF7','2466C6'][v//4])
        txt(x,y,115,60,v,22,'FFFFFF' if v>=12 else ink,'center')
start('게이지','올해 모집 목표의 80%를 달성했습니다','등록 인원 40명을 목표 인원 50명으로 나누었습니다.')
gauge=chart(Type.DOUGHNUT,['등록','남은 인원'],[('인원',[40,10])])
for point,c in zip(gauge.series[0].points,[blue,'D6E4F7']):
    paint(point.format,c)
txt(410,265,140,54,'80%',28,ink,'center')
start('누적 영역','상반기 프로그램별 월간 참여 규모','세 활동의 월별 연인원을 합산했습니다. 단위는 명입니다.')
chart(Type.AREA_STACKED,['1월','2월','3월','4월','5월','6월'],[('식사',[24,28,32,38,42,44]),('운동',[16,20,22,24,30,34]),('교육',[8,12,10,12,16,14])])
start('인구 피라미드','연령대별 참여자 구성','왼쪽은 남성, 오른쪽은 여성입니다. 단위는 명입니다.')
pyr=chart(Type.BAR_STACKED,['20대','30대','40대','50대','60대'],[('남성',[-5,-10,-16,-24,-17]),('여성',[8,14,21,27,25])])
pyr.value_axis.tick_labels.number_format='0;0'
pyr.value_axis.minimum_scale=-30
pyr.value_axis.maximum_scale=30
# 축 레이블이 막대를 가리지 않도록 바깥쪽에 둔다.
pyr.category_axis.tick_label_position=XL_TICK_LABEL_POSITION.LOW
start('버블','사업별 운영 횟수와 참여 인원','가로축은 운영 횟수, 세로축은 참여 인원(명), 원의 크기는 예산(만 원)입니다.')
bubble=chart(Type.BUBBLE,[],[('식사',(8,24,100)),('운동',(12,38,150)),('교육',(6,42,80))])
bubble.value_axis.minimum_scale=0
bubble.value_axis.maximum_scale=60
start('워터폴','식재료비와 운영비를 뺀 잔액은 6만 원입니다','단위는 만 원입니다. 파랑은 총예산, 빨강은 지출, 초록은 잔액입니다.')
for i,(name,value,base) in enumerate([('예산',100,0),('식재료비',-76,24),('운영비',-18,6),('잔액',6,0)]):
    x=125+i*195
    y=379-(base+abs(value))*1.85
    block(x,y,120,abs(value)*1.85,[blue,red,red,green][i])
    txt(x,y-36,120,32,value,19,ink,'center')
    txt(x-20,388,160,35,name,17,sub,'center')
    if i<3:
        block(x+120,378-(base+max(value,0))*1.85,75,2,'BFCFE5')
start('간트','상반기 공동 식사 모임 추진 일정','색이 있는 구간은 해당 활동을 진행하는 기간입니다.')
for i in range(6):
    txt(261+100*i,165,100,30,f'{i+1}월',16,sub,'center')
for i,(name,month,duration) in enumerate([('사전 준비',1,2),('참여자 모집',3,1),('공동 식사',3,4),('결과 평가',6,1)]):
    y=211+i*54
    txt(91,y,160,36,name)
    block(261,y,600,36,'E6EBF2')
    block(261+100*(month-1),y,duration*100,36,palette[i])
start('생키','상담 신청 40건 중 28건을 서비스로 연계했습니다','흐름의 두께는 신청 건수에 비례합니다.')
for i,(num,source,dest,label) in enumerate([(28,214,178,'서비스 연계'),(12,326,346,'상담 종결')]):
    points=[(289,source),(375,source),(565,dest),(649,dest),(649,dest+num*4),(565,dest+num*4),(375,source+num*4),(289,source+num*4)]
    shape=page.shapes.build_freeform(*points[0],scale=Pt(1))
    shape.add_line_segments(points[1:])
    band=shape.convert_to_shape()
    band.line.fill.background()
    paint(band,['A8CCFF','A0E7CA'][i])
    block(647,dest,18,num*4,palette[i])
    txt(690,dest+num*2-23,205,46,f'{label}  {num}건',18)
block(273,214,18,160,blue)
txt(80,270,175,48,'상담 신청  40건',19,ink,'center')
start('아이콘','참여자 20명 중 16명이 다시 참여했습니다','한 사람 모양은 1명입니다. 파랑은 재참여자, 회색은 나머지 참여자입니다.')
for i in range(20):
    x,y=104+i%10*77,189+i//10*116
    c=blue if i<16 else 'B9C5D7'
    block(x+12,y,30,30,c,True)
    block(x,y+34,54,46,c)
start('전후 비교','모임 전후 이웃에게 안부를 묻는 빈도','같은 주민 20명이 응답한 주당 평균 횟수입니다.')
chart(Type.COLUMN_CLUSTERED,['모임 전','모임 후'],[('주당 평균 횟수',[1,3])])
deck.save(Path(__file__).with_name('plots.pptx'))

