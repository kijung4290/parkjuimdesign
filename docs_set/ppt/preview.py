"""PPTX를 PowerPoint(없으면 LibreOffice)로 열어 장마다 PNG와 한눈에 보는 contact.png를 만든다.
  py preview.py 발표.pptx            발표.pptx 옆 preview/ 폴더에 slide-01.png …, contact.png
  py preview.py 발표.pptx -o 폴더
  py preview.py 발표.pptx --check    PowerPoint가 잰 글자 폭으로 칸을 넘친 글을 찾는다(Windows PowerPoint 필요)
만든 PNG는 직접 열어 겹침·잘림·빈 곳을 확인한다. 웹 미리보기(html)와 PowerPoint 화면은 글꼴 굵기 차이로 조금 다를 수 있다."""
import sys
sys.dont_write_bytecode=True
import argparse, shutil, subprocess, tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

def powerpoint(pptx,out,check):
 import pythoncom, win32com.client
 pythoncom.CoInitialize()
 app=win32com.client.Dispatch('PowerPoint.Application')
 problems=[]
 pres=app.Presentations.Open(str(pptx),True,False,False)
 try:
  for i,slide in enumerate(pres.Slides,1):
   slide.Export(str(out/f'slide-{i:02}.png'),'PNG',1280,720)
   if not check:continue
   for shape in slide.Shapes:
    frames=[]
    if shape.HasTable:
     t=shape.Table
     frames=[(t.Cell(r,c_).Shape,t.Columns(c_).Width) for r in range(1,t.Rows.Count+1) for c_ in range(1,t.Columns.Count+1)]
    elif shape.HasTextFrame:frames=[(shape,shape.Width)]
    for sh,width in frames:
     tf=sh.TextFrame2
     if not tf.HasText:continue
     tr=tf.TextRange
     inner=width-tf.MarginLeft-tf.MarginRight
     if tr.BoundWidth>inner+1.5:
      problems.append(f'{i:02} 가로 넘침 {tr.BoundWidth/.75:.0f}px > {inner/.75:.0f}px: {tr.Text[:40]!r}')
     if not shape.HasTable and tf.WordWrap and tr.BoundHeight>sh.Height+3:
      problems.append(f'{i:02} 세로 넘침 {tr.BoundHeight/.75:.0f}px > {sh.Height/.75:.0f}px ({tr.Lines().Count}줄): {tr.Text[:40]!r}')
 finally:
  pres.Close()
  # 사용자가 열어 둔 다른 발표가 없을 때만 PowerPoint를 닫는다.
  if app.Presentations.Count==0:app.Quit()
 return problems

def libreoffice(pptx,out):
 soffice=shutil.which('soffice') or shutil.which('libreoffice')
 for guess in (r'C:\Program Files\LibreOffice\program\soffice.exe',r'C:\Program Files (x86)\LibreOffice\program\soffice.exe'):
  if not soffice and Path(guess).is_file():soffice=guess
 if not soffice:raise RuntimeError('PowerPoint나 LibreOffice가 필요합니다. 웹 미리보기(html)를 브라우저로 열어 확인하세요.')
 import pymupdf
 with tempfile.TemporaryDirectory() as tmp:
  subprocess.run([soffice,'--headless','--convert-to','pdf','--outdir',tmp,str(pptx)],check=True,capture_output=True,timeout=300)
  doc=pymupdf.open(Path(tmp)/(pptx.stem+'.pdf'))
  for i,page in enumerate(doc,1):
   pix=page.get_pixmap(matrix=pymupdf.Matrix(1280/page.rect.width,720/page.rect.height))
   pix.save(str(out/f'slide-{i:02}.png'))

def contact(out,cols=4,width=400):
 files=sorted(out.glob('slide-*.png'))
 if not files:return None
 h=round(width*9/16)
 rows=-(-len(files)//cols)
 pad,label=16,26
 sheet=Image.new('RGB',(cols*(width+pad)+pad,rows*(h+pad+label)+pad),'#DDE2EB')
 draw=ImageDraw.Draw(sheet)
 try:font=ImageFont.truetype('malgunbd.ttf',18)
 except OSError:font=ImageFont.load_default()
 for k,f in enumerate(files):
  x=pad+(k%cols)*(width+pad)
  y=pad+(k//cols)*(h+pad+label)
  draw.text((x,y),f'{k+1:02}',fill='#263750',font=font)
  sheet.paste(Image.open(f).convert('RGB').resize((width,h),Image.LANCZOS),(x,y+label))
 path=out/'contact.png'
 sheet.save(path)
 return path

def main():
 ap=argparse.ArgumentParser(description='PPTX를 장마다 PNG로 바꾸고 모아 보기 그림을 만든다.')
 ap.add_argument('pptx')
 ap.add_argument('-o','--out')
 ap.add_argument('--check',action='store_true')
 a=ap.parse_args()
 sys.stdout.reconfigure(encoding='utf-8')
 pptx=Path(a.pptx).resolve()
 out=Path(a.out).resolve() if a.out else pptx.parent/'preview'
 out.mkdir(parents=True,exist_ok=True)
 for old in out.glob('slide-*.png'):old.unlink()
 problems=[]
 try:problems=powerpoint(pptx,out,a.check)
 except ImportError:
  if a.check:print('--check는 Windows PowerPoint와 pywin32가 있어야 합니다. 그림만 만듭니다.')
  libreoffice(pptx,out)
 sheet=contact(out)
 print(f'{len(list(out.glob("slide-*.png")))}장: {out}')
 if sheet:print(f'모아 보기: {sheet}')
 if a.check:
  print('PowerPoint 글자 점검: '+('넘친 글 없음' if not problems else f'{len(problems)}곳'))
  for p in problems:print(' - '+p)
  if problems:sys.exit(1)

if __name__=='__main__':main()
