"""Build the offline skill archive from the same assets used by Pages."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import os, sys, json
os.chdir(Path(__file__).resolve().parent)
skill=Path('skills/parkjuim-design')
# ZIP은 저장소에 넣지 않고 GitHub Releases에 올린다.
out=Path('release')
out.mkdir(exist_ok=True)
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
    with ZipFile(out/(lang+'.zip'),'w',ZIP_DEFLATED) as archive:
        for name in entries:
            assert not Path(name).is_absolute() and all(not s.startswith('.') for s in Path(name).parts)
            archive.write(video/lang/name,name)
        archive.write('LICENSE','LICENSE')
# 미니멀(흰 배경·스크린캐스트) 템플릿은 별도 목록과 ZIP으로 관리한다.
minimal=video/'minimal'
minimal_manifest=minimal/'manifest.json'
minimal_entries=json.loads(minimal_manifest.read_text('utf-8-sig'))
with ZipFile(out/'minimal.zip','w',ZIP_DEFLATED) as archive:
    for name in minimal_entries:
        assert not Path(name).is_absolute() and all(not s.startswith('.') for s in Path(name).parts)
        archive.write(minimal/name,name)
    archive.write('LICENSE','LICENSE')
# 완성 예제 영상은 사이트와 언어별 ZIP에 있으므로 스킬에서는 목록과 파일을 함께 뺀다.
SITE_ONLY={'references/example-video.mp4','references/example-video-dark.mp4'}
def build_skill():
    output=out/'parkjuim-design.zip'
    with ZipFile(output,'w',ZIP_DEFLATED) as dest:
        write_assets(dest)
    if output.stat().st_size >= 60*1024*1024:
        raise ValueError('스킬 ZIP이 60 MiB 이상입니다. 큰 파일이 들어갔는지 확인하세요.')

def write_assets(dest):
    assert SITE_ONLY <= set(entries)
    skill_entries=[name for name in entries if name not in SITE_ONLY]
    dest.writestr(skill.name+'/assets/video/manifest.json',json.dumps(skill_entries,ensure_ascii=False,indent=2))
    for lang in ('ko','en'):
        for name in skill_entries:
            dest.write(video/lang/name,skill.name+'/assets/video/'+lang+'/'+name)
    dest.write('LICENSE',skill.name+'/LICENSE')
    dest.write(minimal_manifest,skill.name+'/assets/video/minimal/manifest.json')
    for name in minimal_entries:
        dest.write(minimal/name,skill.name+'/assets/video/minimal/'+name)
    for folder in [skill,Path('dist'),Path('avatars'),Path('icons'),Path('docs_set')]:
        for p in sorted(folder.rglob('*')):
            thumbnail = p.parent == skill/'references'/'thumbnails' and p.suffix == '.jpg'
            if p.is_file() and (thumbnail or p.suffix in {'.md','.css','.svg','.woff2','.html','.js','.yaml','.txt','.tpl','.py','.png','.pptx','.json'}):
                target=p.relative_to(skill) if folder==skill else Path('assets')/p
                dest.write(p,(Path(skill.name)/target).as_posix())
build_skill()
for item in sorted(out.glob('*.zip')):
    print(item.as_posix(),round(item.stat().st_size/1024/1024,1),'MiB')
