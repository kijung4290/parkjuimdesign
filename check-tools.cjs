// 43~57 확장 실무 컴포넌트 브라우저 기능 검증 스크립트
// 실행: node check-tools.cjs
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const { pathToFileURL } = require('node:url')

const fileUrl = f => pathToFileURL(path.resolve(__dirname, f)).href

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  const errors = []
  try {
    const p = await browser.newPage({ viewport: { width: 1360, height: 920 }, deviceScaleFactor: 1 })
    p.setDefaultTimeout(5000)
    p.on('pageerror', e => { errors.push(e.message); console.error('PAGEERROR:', e.message) })
    await p.route('https://**', r => r.abort())

    // 1. #tools 해시로 진입해 도구 카테고리(15개) 필터 확인
    await p.goto(fileUrl('index.html') + '#tools')
    assert.equal(await p.locator('#gallery > article').count(), 15, '도구 카테고리 개수는 15개여야 합니다')

    // 43. 자동완성 검색
    {
      const r = p.locator('[data-tool="autocomplete"]')
      const input = r.locator('input[role="combobox"]')
      await input.fill('접근성')
      await input.press('ArrowDown')
      await input.press('Enter')
      const txt = await r.locator('[data-result]').textContent()
      assert(txt.includes('웹 접근성 점검표'), '43 자동완성 선택 실패: ' + txt)
      await r.locator('[data-clear]').click()
      assert.equal(await input.inputValue(), '', '43 검색어 지우기 실패')
    }

    // 44. 파일 드롭과 선택
    {
      const r = p.locator('[data-tool="filedrop"]')
      const before = await r.locator('.tl-file-item').count()
      await r.locator('[data-sample]').click()
      assert.equal(await r.locator('.tl-file-item').count(), before + 1, '44 샘플 파일 추가 실패')
      await r.locator('[data-del]').first().click()
      assert.equal(await r.locator('.tl-file-item').count(), before, '44 개별 파일 삭제 실패')
      await r.locator('[data-clear-all]').click()
      assert.equal(await r.locator('.tl-file-item').count(), 0, '44 전체 비우기 실패')
    }

    // 45. 월간 캘린더
    {
      const r = p.locator('[data-tool="calendar"]')
      const headingBefore = await r.locator('.tl-title').textContent()
      await r.locator('[data-nav="1"]').click()
      const headingAfter = await r.locator('.tl-title').textContent()
      assert.notEqual(headingBefore, headingAfter, '45 다음 달 이동 실패')
      await r.locator('[data-today]').click()
      const selected = r.locator('.tl-cal-day[aria-selected="true"]')
      const prevDate = await selected.getAttribute('data-date')
      await selected.focus()
      await p.keyboard.press('ArrowRight')
      const nextDate = await r.locator('.tl-cal-day[aria-selected="true"]').getAttribute('data-date')
      assert.notEqual(prevDate, nextDate, '45 키보드 날짜 이동 실패')
      await r.locator('[data-add-form] input').fill('검증용 테스트 일정')
      await r.locator('[data-add-form] button[type="submit"]').click()
      assert((await r.locator('.tl-cal-evlist').textContent()).includes('검증용 테스트 일정'), '45 일정 추가 실패')
    }

    // 46. 타임라인
    {
      const r = p.locator('[data-tool="timeline"]')
      const totalBefore = await r.locator('.tl-tl-item').count()
      await r.locator('[data-filter="done"]').click()
      assert.equal(await r.locator('.tl-tl-item').count(), 1, '46 완료 필터 실패')
      await r.locator('[data-filter="all"]').click()
      await r.locator('[data-tl-form] input').fill('브라우저 점검 완료')
      await r.locator('[data-tl-form] button[type="submit"]').click()
      assert.equal(await r.locator('.tl-tl-item').count(), totalBefore + 1, '46 단계 추가 실패')
      await r.locator('[data-cycle]:visible').first().click()
      assert.equal(await r.locator('.tl-tl-item').last().getAttribute('data-state'), 'active', '46 상태 전환 실패')
    }

    // 47. 단계별 입력
    {
      const r = p.locator('[data-tool="stepper"]')
      const proj = r.locator('input[name="project"]')
      await proj.fill('')
      await r.locator('[data-next]').click()
      assert(await r.locator('[role="alert"]').isVisible(), '47 필수 입력 검증 오류 미표시')
      await proj.fill('클레이 신규 페이지')
      await r.locator('[data-next]').click()
      await r.locator('[data-prio="긴급"]').click()
      await r.locator('[data-next]').click()
      assert((await r.locator('.tl-summary-dl').textContent()).includes('클레이 신규 페이지'), '47 요약 확인 실패')
      await r.locator('[data-submit]').click()
      assert((await r.textContent()).includes('접수 완료'), '47 제출 완료 실패')
      await r.locator('[data-reset]').click()
    }

    // 48. 정렬 검색 페이징 테이블
    {
      const r = p.locator('[data-tool="table"]')
      assert.equal(await r.locator('tbody tr').count(), 4, '48 기본 페이지 크기 4행 불일치')
      const page2 = r.locator('[data-page="2"][aria-current]')
      await page2.click()
      assert.equal(await page2.getAttribute('aria-current'), 'page', '48 2페이지 이동 실패')
      await r.locator('[data-sort="progress"]').click()
      assert.equal(await r.locator('th').nth(3).getAttribute('aria-sort'), 'ascending', '48 오름차순 정렬 실패')
      await r.locator('input[type="search"]').fill('박주임')
      assert.equal(await r.locator('tbody tr').count(), 2, '48 검색 필터 실패')
    }

    // 49. 칸반보드
    {
      const r = p.locator('[data-tool="kanban"]')
      const todoCol = r.locator('[data-col="todo"]')
      const doingCol = r.locator('[data-col="doing"]')
      const doingBefore = await doingCol.locator('.tl-kb-card').count()
      await r.locator('[data-kb-form] input').fill('검증용 새 카드')
      await r.locator('[data-kb-form] button[type="submit"]').click()
      assert((await todoCol.textContent()).includes('검증용 새 카드'), '49 카드 추가 실패')
      await todoCol.locator('[data-move]').nth(1).click()
      assert.equal(await doingCol.locator('.tl-kb-card').count(), doingBefore + 1, '49 카드 단계 이동 실패')
    }

    // 50. 사이드바
    {
      const r = p.locator('[data-tool="sidebar"]')
      await r.locator('[data-collapse]').click()
      assert(await r.locator('.tl-shell.collapsed').count() === 1, '50 사이드바 접기 실패')
      await r.locator('[data-menu="members"]').click()
      assert.equal(await r.locator('[data-menu="members"]').getAttribute('aria-current'), 'page', '50 메뉴 전환 실패')
      assert((await r.locator('.tl-shell-main h4').textContent()).includes('팀원'), '50 본문 전환 실패')
    }

    // 51. 모달
    {
      const r = p.locator('[data-tool="modal"]')
      await r.locator('[data-open="confirm"]').click()
      assert(await r.locator('dialog').evaluate(d => d.open), '51 확인 모달 열기 실패')
      await r.locator('[data-confirm]').click()
      assert(!(await r.locator('dialog').evaluate(d => d.open)), '51 확인 모달 닫기 실패')
      await r.locator('[data-open="form"]').click()
      await r.locator('[data-modal-form] input').fill('오후 회의 준비')
      await r.locator('[data-modal-form] button[type="submit"]').click()
      assert((await r.locator('[data-out]').textContent()).includes('오후 회의 준비'), '51 폼 모달 저장 실패')
    }

    // 52. 툴팁
    {
      const r = p.locator('[data-tool="tooltip"]')
      await r.locator('[data-tip-btn]').first().click()
      assert.equal(await r.locator('.tl-tip-wrap.open').count(), 1, '52 툴팁 열기 실패')
      await p.keyboard.press('Escape')
      assert.equal(await r.locator('.tl-tip-wrap.open').count(), 0, '52 ESC 툴팁 닫기 실패')
    }

    // 53. 알림센터
    {
      const r = p.locator('[data-tool="notifications"]')
      const before = await r.locator('.tl-noti-item').count()
      await r.locator('[data-push]').click()
      assert.equal(await r.locator('.tl-noti-item').count(), before + 1, '53 새 알림 추가 실패')
      await r.locator('[data-tab="unread"]').click()
      assert(await r.locator('.tl-noti-item').count() >= 1, '53 안 읽음 필터 실패')
      await r.locator('[data-read-all]').click()
      assert.equal(await r.locator('.tl-noti-item').count(), 0, '53 모두 읽음 처리 실패')
    }

    // 54. 감정별점
    {
      const r = p.locator('[data-tool="rating"]')
      await r.locator('[data-mood="5"]').click()
      await r.locator('[data-rt-form] input').fill('매우 만족스러운 디자인이에요')
      await r.locator('[data-rt-form] button[type="submit"]').click()
      assert((await r.textContent()).includes('매우 만족스러운 디자인이에요'), '54 후기 등록 실패')
    }

    // 55. 서명패드
    {
      const r = p.locator('[data-tool="signature"]')
      await r.locator('[data-color]').nth(1).click()
      await r.locator('[data-demo]').click()
      await r.locator('[data-save]').click()
      const src = await r.locator('[data-preview] img').getAttribute('src')
      assert(src && src.startsWith('data:image/png;base64,'), '55 PNG 서명 생성 실패')
      await r.locator('[data-undo]').click()
      await r.locator('[data-clear]').click()
    }

    // 56. 사진 갤러리 (기존 SVG 캐릭터 6종 활용 + 그라디언트 ID 중복 검증)
    {
      const r = p.locator('[data-tool="gallery"]')
      assert.equal(await r.locator('.tl-gal-card').count(), 6, '56 기본 6종 캐릭터 렌더링 실패')
      const dupBefore = await r.evaluate(el => {
        const ids = [...el.querySelectorAll('radialGradient')].map(g => g.id)
        return ids.length - new Set(ids).size
      })
      assert.equal(dupBefore, 0, '56 SVG 그라디언트 ID 중복 발견')
      await r.locator('[data-open="0"]').click()
      assert(await r.locator('dialog').evaluate(d => d.open), '56 라이트박스 열기 실패')
      const dupOpen = await r.evaluate(el => {
        const ids = [...el.querySelectorAll('radialGradient')].map(g => g.id)
        return ids.length - new Set(ids).size
      })
      assert.equal(dupOpen, 0, '56 라이트박스 복제 시 그라디언트 ID 중복 발견')
      await p.keyboard.press('ArrowRight')
      assert((await r.locator('[data-lb-pos]').textContent()).trim() === '2 / 6', '56 라이트박스 화살표 이동 실패')
      await p.keyboard.press('Escape')
      await r.locator('[data-cat="업무"]').click()
      assert.equal(await r.locator('.tl-gal-card').count(), 2, '56 카테고리 필터 실패')
    }

    // 57. 로컬 모의 채팅
    {
      const r = p.locator('[data-tool="chat"]')
      await r.locator('[data-quick="야간 모드 전환법"]').click()
      await p.waitForTimeout(350)
      assert((await r.locator('.tl-chat-log').textContent()).includes('night-mode'), '57 로컬 모의 응답 실패')
      await r.locator('[data-reset]').click()
      assert.equal(await r.locator('.tl-msg').count(), 1, '57 채팅 초기화 실패')
    }

    // 2. 야간 모드 전환 + 전체 57개 컴포넌트 & 코드 보기 확인
    await p.locator('#theme').click()
    assert(await p.evaluate(() => document.body.classList.contains('night-mode')), '야간 모드 전환 실패')
    await p.locator('#filters button').first().click()
    assert.equal(await p.locator('#gallery > article').count(), 57, '전체 컴포넌트 수는 57개여야 합니다')

    // 코드 보기 다이얼로그가 컴포넌트 내부 <dialog>와 충돌하지 않는지 확인
    await p.locator('#gallery > article').nth(50).locator('.source').click() // 51번 모달의 코드 보기
    assert(await p.locator('#codeDialog').evaluate(d => d.open), '코드 보기 다이얼로그 열기 실패')
    await p.locator('#close').click()

    // 3. 360px 모바일 뷰포트에서 전체 갤러리 가로 넘침 검사
    await p.setViewportSize({ width: 360, height: 800 })
    const overflow = await p.evaluate(() => ({
      body: document.body.scrollWidth,
      cards: [...document.querySelectorAll('#gallery > article')].filter(a => a.scrollWidth > a.clientWidth).map(a => a.querySelector('h3')?.textContent)
    }))
    assert.equal(overflow.body, 360, '모바일 갤러리 가로 넘침: ' + JSON.stringify(overflow))
    assert.deepEqual(overflow.cards, [], '모바일 카드 가로 넘침: ' + JSON.stringify(overflow.cards))

    // 4. 43~57 단독 HTML 생성 및 360px 독립 실행 검사
    const solo = await browser.newPage({ viewport: { width: 360, height: 800 } })
    solo.on('pageerror', e => { errors.push('SOLO: ' + e.message); console.error('SOLO ERROR:', e.message) })
    await solo.route('https://**', r => r.abort())

    for (let i = 42; i < 57; i++) {
      const { title, code } = await p.evaluate(idx => {
        showCode(kit.list[idx])
        document.querySelector('#tabs').lastChild.click()
        const txt = document.querySelector('#codeDialog pre').textContent
        document.querySelector('#codeDialog').close()
        return { title: kit.list[idx].title, code: txt }
      }, i)
      await solo.goto('about:blank')
      await solo.setContent(code)
      const check = await solo.evaluate(() => ({
        width: document.body.scrollWidth,
        mounted: document.querySelector('[data-tool]')?.dataset.toolMounted,
        stylesInBody: document.body.querySelectorAll('style').length,
        scripts: document.querySelectorAll('script').length
      }))
      assert.equal(check.mounted, '1', `${i + 1} ${title} 단독 실행 마운트 실패`)
      assert.equal(check.width, 360, `${i + 1} ${title} 단독 360px 가로 넘침: ${check.width}`)
      assert.equal(check.stylesInBody, 0, `${i + 1} ${title} body 내부 style 금지`)
      assert.equal(check.scripts, 1, `${i + 1} ${title} script 개수 확인`)
    }

    // 5. dist/tools.js, dist/tools.css 및 dist/components/43~57.html 존재 & data-tool 속성 확인
    assert(fs.existsSync(path.join(__dirname, 'dist', 'tools.js')), 'dist/tools.js 누락')
    assert(fs.existsSync(path.join(__dirname, 'dist', 'tools.css')), 'dist/tools.css 누락')
    for (let n = 43; n <= 57; n++) {
      const f = path.join(__dirname, 'dist', 'components', String(n) + '.html')
      assert(fs.existsSync(f), `dist/components/${n}.html 누락`)
      assert(fs.readFileSync(f, 'utf8').includes('data-tool='), `dist/components/${n}.html data-tool 속성 누락`)
    }

    assert.equal(errors.length, 0, '브라우저 오류 발생: ' + errors.join('; '))
    console.log('ALL 15 TOOLS (43~57) + GALLERY + STANDALONE 360px + DIST OK')
  } finally {
    await browser.close()
  }
})().catch(e => {
  console.error(e)
  process.exit(1)
})
