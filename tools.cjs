// 43~57 확장 실무 컴포넌트 등록 모듈
const fs = require('node:fs')
const path = require('node:path')
const { portrait } = require('./park.cjs')

module.exports = add => {
  const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/^\uFEFF/, '')
  const css = read('tools.css')
  const js = read('tools.js')
  const group = '도구'

  const galleryHtml = `<div data-tool="gallery">
${[0, 1, 2, 3, 4, 5].map(i => `  <template data-pic="${i}">${portrait(i)}</template>`).join('\n')}
</div>`

  const chatHtml = `<div data-tool="chat">
  <template data-avatar>${portrait(2)}</template>
</div>`

  const defs = [
    ['자동완성 검색', 'Autocomplete search', '<div data-tool="autocomplete"></div>'],
    ['파일 드롭과 선택', 'File dropzone', '<div data-tool="filedrop"></div>'],
    ['월간 캘린더', 'Monthly calendar', '<div data-tool="calendar"></div>'],
    ['타임라인', 'Timeline', '<div data-tool="timeline"></div>'],
    ['단계별 입력', 'Step wizard', '<div data-tool="stepper"></div>'],
    ['정렬 검색 페이징 테이블', 'Data table', '<div data-tool="table"></div>'],
    ['칸반보드', 'Kanban board', '<div data-tool="kanban"></div>'],
    ['사이드바', 'Sidebar navigation', '<div data-tool="sidebar"></div>'],
    ['모달', 'Modal dialog', '<div data-tool="modal"></div>'],
    ['툴팁', 'Tooltip', '<div data-tool="tooltip"></div>'],
    ['알림센터', 'Notification center', '<div data-tool="notifications"></div>'],
    ['감정별점', 'Mood & star rating', '<div data-tool="rating"></div>'],
    ['서명패드', 'Signature pad', '<div data-tool="signature"></div>'],
    ['사진 갤러리', 'Photo gallery', galleryHtml],
    ['로컬 모의 채팅', 'Local mock chat', chatHtml]
  ]

  for (const [title, en, html] of defs) {
    add(group, title, en, html, css, js)
  }
}
