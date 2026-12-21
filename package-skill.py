"""Build the offline skill archive from the same assets used by Pages."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import os, sys, json, subprocess, tempfile
os.chdir(Path(__file__).resolve().parent)
skill=Path('skills/parkjuim-design')
if len(sys.argv)>1:
    import pymupdf as pdf
    merged=pdf.open()
    for name in ['index','project','plan','onepage','minutes','invite','results','meeting','charts','patterns','guide']:
        with pdf.open(Path(sys.argv[1])/(name+'.pdf')) as doc:
            assert len(doc)>0
            if name not in ('charts','patterns'):assert len(doc)==(3 if name=='index' else 1)
            for page in doc:
                assert abs(page.rect.width-595)<2 and abs(page.rect.height-842)<2
                assert page.get_fonts() and len(page.get_text().strip())>60
            # 문서마다 같은 이름의 각주가 있어 병합 전에 실제 쪽과 좌표로 바꾼다.
            for page in doc:
                for link in page.get_links():
                    if link.get('nameddest') and link.get('page',-1)>=0:
                        dest=doc[link['page']]
                        target=pdf.Point(link['to'])*dest.transformation_matrix
                        page.update_link(dict(kind=pdf.LINK_GOTO,xref=link['xref'],
                                              page=dest.number,to=target,zoom=0,
                                              **{'from':link['from']}))
            merged.insert_pdf(doc)
    merged.save('docs_set/preview.pdf',garbage=4,deflate=True)
# 렌더 임시 파일과 인증 정보는 빼고 편집용 프로젝트만 묶는다.
video=Path('video')
manifest=video/'manifest.json'
entries=json.loads(manifest.read_text('utf-8-sig'))
for lang in ('ko','en'):
    with ZipFile(video/(lang+'.zip'),'w',ZIP_DEFLATED) as archive:
        for name in entries:
            assert not Path(name).is_absolute() and all(not s.startswith('.') for s in Path(name).parts)
            archive.write(video/lang/name,name)
# 미니멀(흰 배경·스크린캐스트) 템플릿은 별도 목록과 ZIP으로 관리한다.
minimal=video/'minimal'
minimal_manifest=minimal/'manifest.json'
minimal_entries=json.loads(minimal_manifest.read_text('utf-8-sig'))
with ZipFile(video/'minimal.zip','w',ZIP_DEFLATED) as archive:
    for name in minimal_entries:
        assert not Path(name).is_absolute() and all(not s.startswith('.') for s in Path(name).parts)
        archive.write(minimal/name,name)
# 웹과 언어별 ZIP에는 원본을 유지하고, 통합 스킬의 예제 영상만 경량화한다.
def build_skill(work):
    output=work/'parkjuim-design.zip'
    with ZipFile(output,'w',ZIP_DEFLATED) as dest:
        write_assets(dest,work)
    if output.stat().st_size >= 100*1024*1024:
        raise ValueError('스킬 ZIP이 100 MiB 이상입니다. 예제 영상 크기를 확인하세요.')
    os.replace(output,'parkjuim-design.zip')

def write_assets(dest,work):
    dest.write(manifest,skill.name+'/assets/video/manifest.json')
    for lang in ('ko','en'):
        for name in entries:
            source=video/lang/name
            if name in ('references/example-video.mp4','references/example-video-dark.mp4'):
                preview=work/(lang+'-'+source.name)
                subprocess.run(['ffmpeg','-nostdin','-v','error','-i',str(source),
                                '-map','0:v:0','-map','0:a:0','-c:v','libx264','-preset','medium',
                                '-crf','18','-threads','6','-pix_fmt','yuv420p','-c:a','copy',
                                '-movflags','+faststart',str(preview)],check=True)
                source=preview
            dest.write(source,skill.name+'/assets/video/'+lang+'/'+name)
    dest.write(minimal_manifest,skill.name+'/assets/video/minimal/manifest.json')
    for name in minimal_entries:
        dest.write(minimal/name,skill.name+'/assets/video/minimal/'+name)
    for folder in [skill,Path('dist'),Path('avatars'),Path('icons'),Path('docs_set')]:
        for p in sorted(folder.rglob('*')):
            if p.is_file() and p.suffix in {'.md','.css','.svg','.woff2','.html','.js','.yaml','.txt','.tpl','.py','.png','.pptx','.json'}:
                target=p.relative_to(skill) if folder==skill else Path('assets')/p
                dest.write(p,(Path(skill.name)/target).as_posix())
Path('tmp').mkdir(exist_ok=True)
with tempfile.TemporaryDirectory(dir='tmp') as work:
    build_skill(Path(work))
print('parkjuim-design.zip ready')
