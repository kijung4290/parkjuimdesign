"""Build the offline skill archive from the same assets used by Pages."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import os, sys
os.chdir(Path(__file__).resolve().parent)
skill=Path('skills/parkjuim-design')
if len(sys.argv)>1:
    import pymupdf as pdf
    merged=pdf.open()
    for name in ['index','project','results','meeting','charts','guide']:
        with pdf.open(Path(sys.argv[1])/(name+'.pdf')) as doc:
            assert len(doc)==(3 if name=='index' else 1)
            for page in doc:
                assert abs(page.rect.width-595)<2 and abs(page.rect.height-842)<2
                assert page.get_fonts() and len(page.get_text().strip())>60
            merged.insert_pdf(doc)
    merged.save('docs_set/preview.pdf',garbage=4,deflate=True)
with ZipFile('parkjuim-design.zip','w',ZIP_DEFLATED) as dest:
    for folder in [skill,Path('dist'),Path('avatars'),Path('docs_set')]:
        for p in sorted(folder.rglob('*')):
            if p.is_file() and p.suffix in {'.md','.css','.svg','.woff2','.html','.js','.yaml','.txt','.tpl','.py','.png','.pptx'}:
                target=p.relative_to(skill) if folder==skill else Path('assets')/p
                dest.write(p,(Path(skill.name)/target).as_posix())
print('parkjuim-design.zip ready')
