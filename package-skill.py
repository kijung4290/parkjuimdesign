"""Build the offline skill archive from the same assets used by Pages."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import os, sys, json
os.chdir(Path(__file__).resolve().parent)
skill=Path('skills/parkjuim-design')
if len(sys.argv)>1:
    import pymupdf as pdf
    merged=pdf.open()
    for name in ['index','project','results','meeting','charts','patterns','guide']:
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
with ZipFile('parkjuim-design.zip','w',ZIP_DEFLATED) as dest:
    dest.write(manifest,skill.name+'/assets/video/manifest.json')
    for lang in ('ko','en'):
        for name in entries:
            dest.write(video/lang/name,skill.name+'/assets/video/'+lang+'/'+name)
    for folder in [skill,Path('dist'),Path('avatars'),Path('icons'),Path('docs_set')]:
        for p in sorted(folder.rglob('*')):
            if p.is_file() and p.suffix in {'.md','.css','.svg','.woff2','.html','.js','.yaml','.txt','.tpl','.py','.png','.pptx','.json'}:
                target=p.relative_to(skill) if folder==skill else Path('assets')/p
                dest.write(p,(Path(skill.name)/target).as_posix())
print('parkjuim-design.zip ready')
