// 박주임 Clay Kit 확장 실무 컴포넌트 (43~57)
// 각 예제는 [data-tool="..."] 컨테이너 단위로 독립 마운트되며 로컬 메모리에서만 동작합니다.
;(function () {
  let seq = 0
  const uid = prefix => 'tl-' + prefix + '-' + (++seq)
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  const nowTime = () => {
    const d = new Date()
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
  }
  const fmtBytes = b => b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(1) + ' KB' : (b / 1048576).toFixed(2) + ' MB'

  const tools = {
    // 43. 자동완성 검색
    autocomplete(root) {
      const items = [
        { id: 1, title: '주간 업무 보고서', cat: '문서', desc: '주간 실적과 다음 주 계획 요약 서식' },
        { id: 2, title: '클레이 디자인 가이드', cat: '디자인', desc: '색상 토큰, 양각·음각 질감과 야간 규칙' },
        { id: 3, title: '월간 일정표 양식', cat: '일정', desc: '팀 행사와 마감일 공유 캘린더 템플릿' },
        { id: 4, title: '회의록 정리 템플릿', cat: '문서', desc: '안건, 결정 사항, 후속 담당자 기록' },
        { id: 5, title: '신규 입사 온보딩 체크리스트', cat: '운영', desc: '첫 주 환경 설정과 필수 안내 항목' },
        { id: 6, title: '점토 아이콘 세트', cat: '디자인', desc: '버튼과 상태 배지에 어울리는 벡터 아이콘' },
        { id: 7, title: '웹 접근성 점검표', cat: '품질', desc: '키보드 포커스, 대비, 스크린리더 기준' },
        { id: 8, title: '발표 자료 16:9 서식', cat: '발표', desc: '표지, 핵심 지표, 비교 슬라이드 구성' },
        { id: 9, title: '프로젝트 기획 제안서', cat: '문서', desc: '목표, 일정, 기대 효과를 한눈에 정리' },
        { id: 10, title: '분기 성과 요약 대시보드', cat: '분석', desc: '주요 지표 증감률과 요일별 추이 비교' }
      ]
      const listId = uid('ac-list')
      const inputId = uid('ac-input')
      let open = false
      let active = -1
      let selected = null
      let filtered = items.slice(0, 6)

      root.innerHTML = `<div class="tl-box">
        <div class="tl-ac-wrap">
          <label class="tl-sr" for="${inputId}">문서 또는 서식 검색</label>
          <div class="tl-ac-bar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>
            <input id="${inputId}" type="text" autocomplete="off" placeholder="문서, 디자인, 일정 등을 입력해 보세요"
              role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${listId}">
            <button type="button" class="tl-btn tl-btn-sm" data-clear hidden aria-label="검색어 지우기">✕</button>
          </div>
          <ul id="${listId}" class="tl-ac-list" role="listbox" hidden></ul>
        </div>
        <div class="tl-row" aria-label="추천 검색어">
          <span class="tl-sub">추천:</span>
          ${['문서', '디자인', '일정', '접근성'].map(k => `<button type="button" class="tl-chip" data-quick="${k}">${k}</button>`).join('')}
        </div>
        <div class="tl-card tl-ac-selected" data-result>
          <div>
            <strong>선택된 항목이 없어요</strong>
            <p class="tl-sub">검색창에 입력하거나 화살표 키(↑/↓)와 Enter로 골라 보세요.</p>
          </div>
          <span class="tl-badge tl-badge-muted">대기</span>
        </div>
      </div>`

      const input = root.querySelector('input')
      const list = root.querySelector('.tl-ac-list')
      const clearBtn = root.querySelector('[data-clear]')
      const result = root.querySelector('[data-result]')

      function highlight(text, q) {
        if (!q) return esc(text)
        const idx = text.toLowerCase().indexOf(q.toLowerCase())
        if (idx < 0) return esc(text)
        return esc(text.slice(0, idx)) + '<mark>' + esc(text.slice(idx, idx + q.length)) + '</mark>' + esc(text.slice(idx + q.length))
      }

      function renderList() {
        const q = input.value.trim()
        clearBtn.hidden = !q
        filtered = q
          ? items.filter(it => (it.title + ' ' + it.cat + ' ' + it.desc).toLowerCase().includes(q.toLowerCase()))
          : items.slice(0, 6)
        if (active >= filtered.length) active = filtered.length - 1
        list.hidden = !open
        input.setAttribute('aria-expanded', String(open))
        if (!open) {
          input.removeAttribute('aria-activedescendant')
          return
        }
        if (!filtered.length) {
          list.innerHTML = '<li class="tl-sub" style="padding:10px">일치하는 항목이 없어요.</li>'
          input.removeAttribute('aria-activedescendant')
          return
        }
        list.innerHTML = filtered.map((it, i) => {
          const optId = listId + '-opt-' + it.id
          return `<li id="${optId}" role="option" aria-selected="${i === active}" class="tl-ac-item ${i === active ? 'active' : ''}" data-idx="${i}">
            <span>${highlight(it.title, q)}</span>
            <span class="tl-badge tl-badge-blue">${esc(it.cat)}</span>
          </li>`
        }).join('')
        if (active >= 0 && filtered[active]) {
          input.setAttribute('aria-activedescendant', listId + '-opt-' + filtered[active].id)
        } else {
          input.removeAttribute('aria-activedescendant')
        }
      }

      function choose(item) {
        selected = item
        input.value = item.title
        open = false
        active = -1
        renderList()
        result.innerHTML = `<div>
          <strong>${esc(item.title)}</strong>
          <p class="tl-sub">${esc(item.desc)}</p>
        </div>
        <span class="tl-badge tl-badge-green">${esc(item.cat)} 선택됨</span>`
      }

      input.addEventListener('focus', () => { open = true; renderList() })
      input.addEventListener('input', () => { open = true; active = 0; renderList() })
      input.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown') {
          e.preventDefault()
          open = true
          active = filtered.length ? (active + 1) % filtered.length : -1
          renderList()
        } else if (e.key === 'ArrowUp') {
          e.preventDefault()
          open = true
          active = filtered.length ? (active <= 0 ? filtered.length - 1 : active - 1) : -1
          renderList()
        } else if (e.key === 'Enter' && open && filtered[active]) {
          e.preventDefault()
          choose(filtered[active])
        } else if (e.key === 'Escape') {
          open = false
          active = -1
          renderList()
        }
      })

      list.addEventListener('mousedown', e => e.preventDefault())
      list.addEventListener('click', e => {
        const li = e.target.closest('[data-idx]')
        if (li) choose(filtered[Number(li.dataset.idx)])
      })

      clearBtn.addEventListener('click', () => {
        input.value = ''
        selected = null
        open = true
        active = -1
        renderList()
        result.innerHTML = '<div><strong>선택된 항목이 없어요</strong><p class="tl-sub">검색어가 초기화되었어요.</p></div><span class="tl-badge tl-badge-muted">대기</span>'
        input.focus()
      })

      root.addEventListener('click', e => {
        const quick = e.target.closest('[data-quick]')
        if (quick) {
          input.value = quick.dataset.quick
          open = true
          active = 0
          renderList()
          input.focus()
        }
      })

      document.addEventListener('click', e => {
        if (!root.contains(e.target) && open) {
          open = false
          renderList()
        }
      })
    },

    // 44. 파일 드롭과 선택
    filedrop(root) {
      const inputId = uid('file')
      let files = [
        { id: 1, name: '주간_회의록_정리.pdf', size: 248320, ext: 'PDF' },
        { id: 2, name: '점토_배너_시안.png', size: 614400, ext: 'PNG' }
      ]
      let nextId = 3
      const samples = [
        { name: '월간_집계표.csv', size: 42800, ext: 'CSV' },
        { name: '발표_슬라이드_초안.pptx', size: 1582080, ext: 'PPTX' },
        { name: '디자인_체크리스트.md', size: 14200, ext: 'MD' }
      ]
      let sampleIdx = 0
      let note = '파일을 끌어다 놓거나 버튼으로 선택해 보세요.'

      const extTone = ext => ({ PDF: 'red', PNG: 'blue', JPG: 'blue', CSV: 'green', PPTX: 'yellow' }[ext] || 'muted')

      function render() {
        const total = files.reduce((a, f) => a + f.size, 0)
        root.innerHTML = `<div class="tl-box">
          <div class="tl-drop" data-zone tabindex="0" role="region" aria-label="파일 드롭 영역">
            <div class="tl-drop-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>
            </div>
            <strong>여기로 파일을 끌어다 놓으세요</strong>
            <p class="tl-sub">실제 파일 선택 또는 아래 샘플 추가로 바로 테스트할 수 있어요.</p>
            <div class="tl-row" style="justify-content:center">
              <label for="${inputId}" class="tl-btn tl-btn-primary">파일 선택</label>
              <button type="button" class="tl-btn tl-btn-weak" data-sample>샘플 파일 추가</button>
            </div>
            <input id="${inputId}" type="file" multiple class="tl-sr">
          </div>
          <div class="tl-row tl-between">
            <span class="tl-sub tl-num">첨부 <strong>${files.length}개</strong> · ${fmtBytes(total)}</span>
            ${files.length ? '<button type="button" class="tl-btn tl-btn-sm" data-clear-all>전체 비우기</button>' : ''}
          </div>
          <ul class="tl-file-list">
            ${files.length ? files.map(f => `<li class="tl-file-item">
              <span class="tl-badge tl-badge-${extTone(f.ext)}">${esc(f.ext)}</span>
              <div class="tl-file-meta">
                <div class="tl-file-name">${esc(f.name)}</div>
                <div class="tl-sub tl-num">${fmtBytes(f.size)}</div>
              </div>
              <button type="button" class="tl-btn tl-btn-sm tl-btn-icon" data-del="${f.id}" aria-label="${esc(f.name)} 삭제">✕</button>
            </li>`).join('') : '<li class="tl-well tl-sub" style="text-align:center">선택된 파일이 없어요.</li>'}
          </ul>
          <div class="tl-status" role="status">${esc(note)}</div>
        </div>`

        const zone = root.querySelector('[data-zone]')
        const fileInput = root.querySelector('input[type="file"]')

        function addFileList(list) {
          let added = 0
          for (const f of list) {
            const parts = f.name.split('.')
            const ext = parts.length > 1 ? parts.pop().toUpperCase().slice(0, 5) : 'FILE'
            files.unshift({ id: nextId++, name: f.name, size: f.size || 0, ext })
            added++
          }
          if (added) {
            note = added + '개 파일을 목록에 추가했어요.'
            render()
          }
        }

        zone.addEventListener('dragenter', e => { e.preventDefault(); zone.classList.add('over') })
        zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('over') })
        zone.addEventListener('dragleave', () => zone.classList.remove('over'))
        zone.addEventListener('drop', e => {
          e.preventDefault()
          zone.classList.remove('over')
          if (e.dataTransfer?.files?.length) addFileList(e.dataTransfer.files)
        })
        zone.addEventListener('keydown', e => {
          if (e.target === zone && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault()
            fileInput.click()
          }
        })
        fileInput.addEventListener('change', () => addFileList(fileInput.files))
      }

      root.addEventListener('click', e => {
        if (e.target.closest('[data-sample]')) {
          const s = samples[sampleIdx % samples.length]
          sampleIdx++
          files.unshift({ id: nextId++, ...s })
          note = s.name + ' 샘플을 추가했어요.'
          render()
          return
        }
        if (e.target.closest('[data-clear-all]')) {
          files = []
          note = '첨부 목록을 모두 비웠어요.'
          render()
          return
        }
        const del = e.target.closest('[data-del]')
        if (del) {
          const id = Number(del.dataset.del)
          const target = files.find(f => f.id === id)
          files = files.filter(f => f.id !== id)
          note = (target ? target.name : '파일') + '을 삭제했어요.'
          render()
        }
      })

      render()
    },

    // 45. 월간 캘린더
    calendar(root) {
      const today = new Date()
      let viewY = today.getFullYear()
      let viewM = today.getMonth()
      const keyOf = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      const todayKey = keyOf(today.getFullYear(), today.getMonth(), today.getDate())
      let selectedKey = todayKey

      const events = {}
      const seed = (day, title, color) => {
        const lastDay = new Date(viewY, viewM + 1, 0).getDate()
        const k = keyOf(viewY, viewM, Math.min(day, lastDay))
        ;(events[k] ||= []).push({ id: uid('ev'), title, color })
      }
      seed(today.getDate(), '주간 업무 공유', 'blue')
      seed(Math.max(1, today.getDate() - 3), '디자인 시안 점검', 'green')
      seed(Math.min(28, today.getDate() + 2), '독서 스터디 모임', 'yellow')
      seed(Math.min(28, today.getDate() + 5), '월간 보고서 마감', 'red')

      const colorHex = { blue: 'var(--clay-blue)', green: 'var(--clay-green)', yellow: 'var(--clay-yellow)', red: 'var(--clay-red)' }
      const colorName = { blue: '업무', green: '협업', yellow: '모임', red: '마감' }

      function render(focusDate) {
        const first = new Date(viewY, viewM, 1)
        const startDow = first.getDay()
        const daysInMonth = new Date(viewY, viewM + 1, 0).getDate()
        const prevDays = new Date(viewY, viewM, 0).getDate()
        const cells = []
        for (let i = startDow - 1; i >= 0; i--) {
          const d = prevDays - i
          const py = viewM === 0 ? viewY - 1 : viewY
          const pm = viewM === 0 ? 11 : viewM - 1
          cells.push({ y: py, m: pm, d, other: true })
        }
        for (let d = 1; d <= daysInMonth; d++) cells.push({ y: viewY, m: viewM, d, other: false })
        while (cells.length % 7 !== 0) {
          const d = cells.length - (startDow + daysInMonth) + 1
          const ny = viewM === 11 ? viewY + 1 : viewY
          const nm = viewM === 11 ? 0 : viewM + 1
          cells.push({ y: ny, m: nm, d, other: true })
        }

        const dayEvents = events[selectedKey] || []
        const hasSelInView = cells.some(c => keyOf(c.y, c.m, c.d) === selectedKey)
        const fallbackKey = keyOf(viewY, viewM, 1)
        const inputId = uid('cal-in')

        root.innerHTML = `<div class="tl-box">
          <div class="tl-row tl-between">
            <strong class="tl-title tl-num">${viewY}년 ${viewM + 1}월</strong>
            <div class="tl-row">
              <button type="button" class="tl-btn tl-btn-sm" data-nav="-1" aria-label="이전 달">‹</button>
              <button type="button" class="tl-btn tl-btn-sm tl-btn-weak" data-today>오늘</button>
              <button type="button" class="tl-btn tl-btn-sm" data-nav="1" aria-label="다음 달">›</button>
            </div>
          </div>
          <div class="tl-cal-grid" role="grid" aria-label="${viewY}년 ${viewM + 1}월 달력">
            ${[...'일월화수목금토'].map(w => `<div class="tl-cal-dow">${w}</div>`).join('')}
            ${cells.map(c => {
              const k = keyOf(c.y, c.m, c.d)
              const evs = events[k] || []
              const isSel = k === selectedKey
              const isTabbable = isSel || (!hasSelInView && k === fallbackKey)
              return `<button type="button" class="tl-cal-day tl-num ${c.other ? 'other' : ''} ${k === todayKey ? 'today' : ''}"
                data-date="${k}" aria-selected="${isSel}" tabindex="${isTabbable ? '0' : '-1'}"
                aria-label="${c.y}년 ${c.m + 1}월 ${c.d}일${evs.length ? ', 일정 ' + evs.length + '건' : ''}">
                <span>${c.d}</span>
                <span class="tl-cal-dots">${evs.slice(0, 3).map(ev => `<i style="background:${colorHex[ev.color]}"></i>`).join('')}</span>
              </button>`
            }).join('')}
          </div>
          <div class="tl-well">
            <div class="tl-row tl-between">
              <strong class="tl-num">${selectedKey} 일정 (${dayEvents.length}건)</strong>
            </div>
            <div class="tl-cal-evlist">
              ${dayEvents.length ? dayEvents.map(ev => `<div class="tl-cal-ev">
                <div class="tl-row">
                  <span class="tl-badge tl-badge-${ev.color}">${colorName[ev.color]}</span>
                  <strong>${esc(ev.title)}</strong>
                </div>
                <button type="button" class="tl-btn tl-btn-sm tl-btn-icon" data-rm="${ev.id}" aria-label="${esc(ev.title)} 삭제">✕</button>
              </div>`).join('') : '<p class="tl-sub">등록된 일정이 없어요.</p>'}
            </div>
            <form class="tl-row" style="margin-top:10px" data-add-form>
              <label for="${inputId}" class="tl-sr">새 일정 제목</label>
              <input id="${inputId}" class="tl-input" style="flex:1;min-width:130px" placeholder="선택한 날짜에 새 일정 추가">
              <select class="tl-select" style="width:82px" aria-label="일정 분류">
                <option value="blue">업무</option>
                <option value="green">협업</option>
                <option value="yellow">모임</option>
                <option value="red">마감</option>
              </select>
              <button type="submit" class="tl-btn tl-btn-primary">추가</button>
            </form>
          </div>
        </div>`

        if (focusDate) {
          root.querySelector(`[data-date="${selectedKey}"]`)?.focus()
        }
      }

      root.addEventListener('click', e => {
        const nav = e.target.closest('[data-nav]')
        if (nav) {
          viewM += Number(nav.dataset.nav)
          if (viewM < 0) { viewM = 11; viewY-- }
          if (viewM > 11) { viewM = 0; viewY++ }
          render()
          return
        }
        if (e.target.closest('[data-today]')) {
          viewY = today.getFullYear()
          viewM = today.getMonth()
          selectedKey = todayKey
          render()
          return
        }
        const day = e.target.closest('[data-date]')
        if (day) {
          selectedKey = day.dataset.date
          const [y, m] = selectedKey.split('-').map(Number)
          viewY = y
          viewM = m - 1
          render(true)
          return
        }
        const rm = e.target.closest('[data-rm]')
        if (rm && events[selectedKey]) {
          events[selectedKey] = events[selectedKey].filter(ev => ev.id !== rm.dataset.rm)
          render()
        }
      })

      root.addEventListener('keydown', e => {
        const btn = e.target.closest('[data-date]')
        if (!btn) return
        const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]
        if (!delta) return
        e.preventDefault()
        const [y, m, d] = btn.dataset.date.split('-').map(Number)
        const next = new Date(y, m - 1, d + delta)
        viewY = next.getFullYear()
        viewM = next.getMonth()
        selectedKey = keyOf(viewY, viewM, next.getDate())
        render(true)
      })

      root.addEventListener('submit', e => {
        if (!e.target.matches('[data-add-form]')) return
        e.preventDefault()
        const inp = e.target.querySelector('input')
        const sel = e.target.querySelector('select')
        const title = inp.value.trim()
        if (!title) return
        ;(events[selectedKey] ||= []).push({ id: uid('ev'), title, color: sel.value })
        render()
      })

      render()
    },

    // 46. 타임라인
    timeline(root) {
      let filter = 'all'
      let expandedId = 2
      let nextId = 5
      const steps = [
        { id: 1, time: '09:30', title: '요구사항 정리 및 초안 확정', state: 'done', note: '핵심 기능 15종과 클레이 토큰 규칙을 확인했어요.' },
        { id: 2, time: '11:20', title: '컴포넌트 스타일과 야간 모드 구현', state: 'active', note: '좌상단 조명, 음각 입력창, 360px 반응형 규칙을 적용 중이에요.' },
        { id: 3, time: '14:00', title: '키보드 포커스 및 접근성 점검', state: 'todo', note: '화살표 이동, ESC 닫기, ARIA 상태를 차례로 확인해요.' },
        { id: 4, time: '16:30', title: '최종 배포 패키지 검수', state: 'todo', note: '단독 HTML 동작과 갤러리 검색 필터를 점검해요.' }
      ]
      const stateMeta = {
        done: { label: '완료', badge: 'green', next: 'todo' },
        active: { label: '진행 중', badge: 'blue', next: 'done' },
        todo: { label: '예정', badge: 'muted', next: 'active' }
      }

      function render() {
        const doneCount = steps.filter(s => s.state === 'done').length
        const shown = filter === 'all' ? steps : steps.filter(s => s.state === filter)
        const inputId = uid('tl-in')

        root.innerHTML = `<div class="tl-box">
          <div class="tl-row tl-between">
            <div class="tl-row" role="group" aria-label="단계 필터">
              ${[['all', '전체'], ['done', '완료'], ['active', '진행 중'], ['todo', '예정']].map(([k, l]) =>
                `<button type="button" class="tl-chip" data-filter="${k}" aria-pressed="${filter === k}">${l}</button>`
              ).join('')}
            </div>
            <span class="tl-badge tl-badge-blue tl-num">${doneCount} / ${steps.length} 완료</span>
          </div>
          <ol class="tl-timeline">
            ${shown.length ? shown.map(s => {
              const m = stateMeta[s.state]
              const isOpen = expandedId === s.id
              return `<li class="tl-tl-item" data-state="${s.state}">
                <span class="tl-tl-dot" aria-hidden="true"></span>
                <div class="tl-card">
                  <button type="button" class="tl-tl-head" data-toggle="${s.id}" aria-expanded="${isOpen}">
                    <div>
                      <div class="tl-sub tl-num">${esc(s.time)}</div>
                      <strong>${esc(s.title)}</strong>
                    </div>
                    <span class="tl-badge tl-badge-${m.badge}">${m.label}</span>
                  </button>
                  <div class="tl-tl-detail" ${isOpen ? '' : 'hidden'}>
                    <p class="tl-sub">${esc(s.note)}</p>
                    <div class="tl-row">
                      <button type="button" class="tl-btn tl-btn-sm tl-btn-weak" data-cycle="${s.id}">상태 바꾸기 (${stateMeta[m.next].label})</button>
                    </div>
                  </div>
                </div>
              </li>`
            }).join('') : '<li class="tl-well tl-sub">해당 상태의 단계가 없어요.</li>'}
          </ol>
          <form class="tl-row" data-tl-form>
            <label for="${inputId}" class="tl-sr">새 이정표 제목</label>
            <input id="${inputId}" class="tl-input" style="flex:1;min-width:150px" placeholder="새 타임라인 단계를 추가해 보세요">
            <button type="submit" class="tl-btn tl-btn-primary">단계 추가</button>
          </form>
        </div>`
      }

      root.addEventListener('click', e => {
        const f = e.target.closest('[data-filter]')
        if (f) { filter = f.dataset.filter; render(); return }
        const t = e.target.closest('[data-toggle]')
        if (t) {
          const id = Number(t.dataset.toggle)
          expandedId = expandedId === id ? null : id
          render()
          return
        }
        const c = e.target.closest('[data-cycle]')
        if (c) {
          const item = steps.find(s => s.id === Number(c.dataset.cycle))
          if (item) {
            item.state = stateMeta[item.state].next
            render()
          }
        }
      })

      root.addEventListener('submit', e => {
        if (!e.target.matches('[data-tl-form]')) return
        e.preventDefault()
        const inp = e.target.querySelector('input')
        const title = inp.value.trim()
        if (!title) return
        const id = nextId++
        steps.push({ id, time: nowTime(), title, state: 'todo', note: '새로 등록된 로컬 타임라인 단계입니다.' })
        expandedId = id
        filter = 'all'
        render()
      })

      render()
    },

    // 47. 단계별 입력
    stepper(root) {
      let step = 0
      let submitted = false
      let err = ''
      const data = { project: '우리 동네 소식지 개편', owner: '박주임', kind: '웹앱', priority: '높음', notify: true, due: '2026-12-30', memo: '야간 모드와 모바일 화면 우선 점검' }

      function render() {
        const labels = ['기본 정보', '세부 설정', '최종 확인']
        const pId = uid('st-proj'), oId = uid('st-own'), kId = uid('st-kind'), dId = uid('st-due'), mId = uid('st-memo')

        if (submitted) {
          root.innerHTML = `<div class="tl-box">
            <div class="tl-card" style="text-align:center;display:grid;gap:10px;justify-items:center">
              <span class="tl-badge tl-badge-green">접수 완료</span>
              <strong class="tl-title">${esc(data.project)} 등록을 마쳤어요</strong>
              <p class="tl-sub">담당자 ${esc(data.owner)} · ${esc(data.kind)} · 우선순위 ${esc(data.priority)}</p>
              <button type="button" class="tl-btn tl-btn-weak" data-reset>처음부터 다시 작성</button>
            </div>
          </div>`
          return
        }

        const body = step === 0 ? `<div class="tl-box">
          <div class="tl-field">
            <label for="${pId}">프로젝트 이름 *</label>
            <input id="${pId}" class="tl-input" name="project" value="${esc(data.project)}" placeholder="예: 상반기 안내 페이지 개편">
          </div>
          <div class="tl-row" style="align-items:stretch">
            <div class="tl-field" style="flex:1;min-width:130px">
              <label for="${oId}">담당자 *</label>
              <input id="${oId}" class="tl-input" name="owner" value="${esc(data.owner)}" placeholder="담당자 이름">
            </div>
            <div class="tl-field" style="flex:1;min-width:120px">
              <label for="${kId}">작업 유형</label>
              <select id="${kId}" class="tl-select" name="kind">
                ${['웹앱', '문서', '발표'].map(v => `<option ${data.kind === v ? 'selected' : ''}>${v}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>` : step === 1 ? `<div class="tl-box">
          <div class="tl-field">
            <span class="tl-label">우선순위</span>
            <div class="tl-row" role="radiogroup" aria-label="우선순위">
              ${['보통', '높음', '긴급'].map(p => `<button type="button" class="tl-chip" role="radio" aria-checked="${data.priority === p}" aria-pressed="${data.priority === p}" data-prio="${p}">${p}</button>`).join('')}
            </div>
          </div>
          <div class="tl-row" style="align-items:flex-end">
            <div class="tl-field" style="flex:1;min-width:140px">
              <label for="${dId}">목표 마감일</label>
              <input id="${dId}" class="tl-input" type="date" name="due" value="${esc(data.due)}">
            </div>
            <label class="tl-row" style="padding:10px 4px;cursor:pointer">
              <input type="checkbox" name="notify" ${data.notify ? 'checked' : ''}> 진행 알림 받기
            </label>
          </div>
          <div class="tl-field">
            <label for="${mId}">참고 메모</label>
            <textarea id="${mId}" class="tl-textarea" name="memo">${esc(data.memo)}</textarea>
          </div>
        </div>` : `<div class="tl-well">
          <dl class="tl-summary-dl">
            <dt>프로젝트</dt><dd>${esc(data.project)}</dd>
            <dt>담당자</dt><dd>${esc(data.owner)} (${esc(data.kind)})</dd>
            <dt>우선순위</dt><dd><span class="tl-badge tl-badge-${data.priority === '긴급' ? 'red' : data.priority === '높음' ? 'yellow' : 'blue'}">${esc(data.priority)}</span></dd>
            <dt>마감일</dt><dd class="tl-num">${esc(data.due || '미정')} · 알림 ${data.notify ? '켜짐' : '꺼짐'}</dd>
            <dt>메모</dt><dd>${esc(data.memo || '없음')}</dd>
          </dl>
        </div>`

        root.innerHTML = `<div class="tl-box">
          <nav class="tl-steps" aria-label="입력 단계">
            ${labels.map((label, i) => `<button type="button" class="tl-step-btn ${i < step ? 'done' : ''}" data-jump="${i}" aria-current="${i === step ? 'step' : 'false'}">
              <span class="tl-step-num">${i < step ? '✓' : i + 1}</span><span>${label}</span>
            </button>`).join('')}
          </nav>
          <div class="tl-card">${body}</div>
          ${err ? `<div class="tl-error" role="alert">${esc(err)}</div>` : ''}
          <div class="tl-row tl-between">
            <button type="button" class="tl-btn" data-prev ${step === 0 ? 'disabled' : ''}>이전</button>
            <span class="tl-sub tl-num">${step + 1} / 3 단계</span>
            ${step < 2
              ? '<button type="button" class="tl-btn tl-btn-primary" data-next>다음 단계</button>'
              : '<button type="button" class="tl-btn tl-btn-primary" data-submit>제출하기</button>'}
          </div>
        </div>`
      }

      function syncInputs() {
        root.querySelectorAll('[name]').forEach(el => {
          data[el.name] = el.type === 'checkbox' ? el.checked : el.value
        })
      }

      function validateStep0() {
        if (!data.project.trim()) { err = '프로젝트 이름을 입력해 주세요.'; return false }
        if (!data.owner.trim()) { err = '담당자 이름을 입력해 주세요.'; return false }
        err = ''
        return true
      }

      root.addEventListener('input', syncInputs)
      root.addEventListener('change', syncInputs)
      root.addEventListener('click', e => {
        const prio = e.target.closest('[data-prio]')
        if (prio) { syncInputs(); data.priority = prio.dataset.prio; render(); return }
        if (e.target.closest('[data-prev]')) { syncInputs(); err = ''; step = Math.max(0, step - 1); render(); return }
        if (e.target.closest('[data-next]')) {
          syncInputs()
          if (step === 0 && !validateStep0()) { render(); return }
          step = Math.min(2, step + 1)
          render()
          return
        }
        if (e.target.closest('[data-submit]')) {
          syncInputs()
          if (!validateStep0()) { step = 0; render(); return }
          submitted = true
          render()
          return
        }
        if (e.target.closest('[data-reset]')) {
          submitted = false
          step = 0
          err = ''
          render()
          return
        }
        const jump = e.target.closest('[data-jump]')
        if (jump) {
          syncInputs()
          const target = Number(jump.dataset.jump)
          if (target > 0 && !validateStep0()) { render(); return }
          step = target
          render()
        }
      })

      render()
    },

    // 48. 정렬 검색 페이징 테이블
    table(root) {
      const rows = [
        { id: 101, title: '메인 배너 일러스트 정비', owner: '박주임', status: '완료', progress: 100, date: '2026-12-01' },
        { id: 102, title: '야간 모드 대비 점검', owner: '이서윤', status: '진행 중', progress: 75, date: '2026-12-04' },
        { id: 103, title: 'A4 결과 보고서 서식', owner: '박도현', status: '검토', progress: 90, date: '2026-12-05' },
        { id: 104, title: '모바일 내비게이션 개선', owner: '김지우', status: '진행 중', progress: 60, date: '2026-12-06' },
        { id: 105, title: '도표 SVG 색상 통일', owner: '정하린', status: '완료', progress: 100, date: '2026-12-07' },
        { id: 106, title: '서명패드 터치 반응 보완', owner: '한유진', status: '검토', progress: 85, date: '2026-12-08' },
        { id: 107, title: '알림센터 읽음 상태 관리', owner: '최다온', status: '진행 중', progress: 45, date: '2026-12-09' },
        { id: 108, title: '키보드 포커스 링 정리', owner: '박주임', status: '완료', progress: 100, date: '2026-12-10' },
        { id: 109, title: '회의록 출력 여백 조정', owner: '이서윤', status: '검토', progress: 80, date: '2026-12-11' },
        { id: 110, title: '칸반보드 카드 이동 기능', owner: '박도현', status: '진행 중', progress: 55, date: '2026-12-12' },
        { id: 111, title: '사진 갤러리 라이트박스', owner: '김지우', status: '완료', progress: 100, date: '2026-12-12' },
        { id: 112, title: '스킬 패키지 배포 점검', owner: '정하린', status: '진행 중', progress: 35, date: '2026-12-13' }
      ]
      let query = ''
      let status = '전체'
      let sortKey = 'date'
      let sortDir = 'desc'
      let page = 1
      let pageSize = 4
      const tone = { '완료': 'green', '진행 중': 'blue', '검토': 'yellow' }

      const searchId = uid('tbl-q')
      const sizeId = uid('tbl-sz')

      root.innerHTML = `<div class="tl-box">
        <div class="tl-row tl-between">
          <div class="tl-row" style="flex:1;min-width:180px">
            <label for="${searchId}" class="tl-sr">작업명 또는 담당자 검색</label>
            <input id="${searchId}" type="search" class="tl-input" style="max-width:250px" placeholder="작업명 또는 담당자 검색">
            <div class="tl-row" data-status-bar></div>
          </div>
          <label class="tl-row tl-sub" for="${sizeId}">보기
            <select id="${sizeId}" class="tl-select" style="width:78px">
              <option value="4" selected>4건</option>
              <option value="6">6건</option>
            </select>
          </label>
        </div>
        <div class="tl-card tl-table-wrap">
          <table class="tl-table">
            <thead>
              <tr>
                ${[['title', '작업명'], ['owner', '담당자'], ['status', '상태'], ['progress', '진행률'], ['date', '수정일']].map(([k, l]) =>
                  `<th aria-sort="none"><button type="button" class="tl-sort" data-sort="${k}">${l} <span aria-hidden="true">↕</span></button></th>`
                ).join('')}
              </tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
        <div class="tl-pager">
          <span class="tl-sub tl-num" data-summary></span>
          <div class="tl-row" data-pages></div>
        </div>
      </div>`

      const searchInput = root.querySelector('input[type="search"]')
      const sizeSelect = root.querySelector('select')
      const statusBar = root.querySelector('[data-status-bar]')
      const tbody = root.querySelector('tbody')
      const summary = root.querySelector('[data-summary]')
      const pagesBox = root.querySelector('[data-pages]')

      function render() {
        statusBar.innerHTML = ['전체', '진행 중', '검토', '완료'].map(s =>
          `<button type="button" class="tl-chip" data-st="${s}" aria-pressed="${status === s}">${s}</button>`
        ).join('')

        const q = query.trim().toLowerCase()
        const list = rows
          .filter(r => (status === '전체' || r.status === status) && (!q || (r.title + ' ' + r.owner).toLowerCase().includes(q)))
          .sort((a, b) => {
            const av = a[sortKey], bv = b[sortKey]
            const cmp = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv), 'ko')
            return sortDir === 'asc' ? cmp : -cmp
          })

        const totalPages = Math.max(1, Math.ceil(list.length / pageSize))
        if (page > totalPages) page = totalPages
        const start = (page - 1) * pageSize
        const slice = list.slice(start, start + pageSize)

        root.querySelectorAll('th').forEach(th => {
          const btn = th.querySelector('[data-sort]')
          const active = btn.dataset.sort === sortKey
          th.setAttribute('aria-sort', active ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none')
          btn.querySelector('span').textContent = active ? (sortDir === 'asc' ? '↑' : '↓') : '↕'
        })

        tbody.innerHTML = slice.length ? slice.map(r => `<tr>
          <td data-col="title">${esc(r.title)}</td>
          <td data-col="owner">${esc(r.owner)}</td>
          <td data-col="status"><span class="tl-badge tl-badge-${tone[r.status]}">${r.status}</span></td>
          <td data-col="progress">
            <div class="tl-bar-mini">
              <div class="tl-bar-track"><div class="tl-bar-fill" style="width:${r.progress}%"></div></div>
              <span class="tl-num">${r.progress}%</span>
            </div>
          </td>
          <td data-col="date" class="tl-num">${r.date}</td>
        </tr>`).join('') : '<tr><td colspan="5" class="tl-sub" style="text-align:center;padding:18px">조건에 맞는 항목이 없어요.</td></tr>'

        summary.textContent = list.length
          ? `총 ${list.length}건 중 ${start + 1}–${Math.min(start + pageSize, list.length)} 표시`
          : '총 0건'

        let pagerHtml = `<button type="button" class="tl-btn tl-btn-sm" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>이전</button>`
        for (let i = 1; i <= totalPages; i++) {
          pagerHtml += `<button type="button" class="tl-btn tl-btn-sm ${i === page ? 'tl-btn-primary' : ''}" data-page="${i}" aria-current="${i === page ? 'page' : 'false'}">${i}</button>`
        }
        pagerHtml += `<button type="button" class="tl-btn tl-btn-sm" data-page="${page + 1}" ${page >= totalPages ? 'disabled' : ''}>다음</button>`
        pagesBox.innerHTML = pagerHtml
      }

      searchInput.addEventListener('input', () => { query = searchInput.value; page = 1; render() })
      sizeSelect.addEventListener('change', () => { pageSize = Number(sizeSelect.value); page = 1; render() })
      root.addEventListener('click', e => {
        const st = e.target.closest('[data-st]')
        if (st) { status = st.dataset.st; page = 1; render(); return }
        const sort = e.target.closest('[data-sort]')
        if (sort) {
          const k = sort.dataset.sort
          if (sortKey === k) sortDir = sortDir === 'asc' ? 'desc' : 'asc'
          else { sortKey = k; sortDir = 'asc' }
          render()
          return
        }
        const pg = e.target.closest('[data-page]')
        if (pg && !pg.disabled) { page = Number(pg.dataset.page); render() }
      })

      render()
    },

    // 49. 칸반보드
    kanban(root) {
      const cols = [
        { id: 'todo', title: '할 일', tone: 'muted' },
        { id: 'doing', title: '진행 중', tone: 'blue' },
        { id: 'done', title: '완료', tone: 'green' }
      ]
      let cards = [
        { id: 1, col: 'todo', title: '주간 공지 문구 검수', tag: '보통' },
        { id: 2, col: 'todo', title: '모바일 여백 확인', tag: '높음' },
        { id: 3, col: 'doing', title: '클레이 아이콘 다듬기', tag: '높음' },
        { id: 4, col: 'done', title: '색상 대비 점검 완료', tag: '보통' }
      ]
      let nextId = 5
      let dragId = null
      let statusMsg = '카드를 끌어다 놓거나 ←/→ 버튼으로 단계를 옮겨 보세요.'
      const tagTone = { '높음': 'red', '보통': 'blue', '낮음': 'green' }

      function render() {
        const inputId = uid('kb-in')
        root.innerHTML = `<div class="tl-box">
          <form class="tl-row" data-kb-form>
            <label for="${inputId}" class="tl-sr">새 칸반 카드 제목</label>
            <input id="${inputId}" class="tl-input" style="flex:1;min-width:160px" placeholder="할 일 카드 제목을 입력하세요">
            <select class="tl-select" style="width:86px" aria-label="중요도">
              <option value="보통">보통</option>
              <option value="높음">높음</option>
              <option value="낮음">낮음</option>
            </select>
            <button type="submit" class="tl-btn tl-btn-primary">카드 추가</button>
          </form>
          <div class="tl-kanban">
            ${cols.map((col, ci) => {
              const list = cards.filter(c => c.col === col.id)
              return `<section class="tl-kb-col" data-col="${col.id}" aria-label="${col.title} 열">
                <div class="tl-row tl-between">
                  <strong>${col.title}</strong>
                  <span class="tl-badge tl-badge-${col.tone} tl-num">${list.length}</span>
                </div>
                ${list.length ? list.map(c => `<div class="tl-kb-card" draggable="true" data-card="${c.id}">
                  <div class="tl-row tl-between">
                    <span class="tl-badge tl-badge-${tagTone[c.tag] || 'blue'}">${esc(c.tag)}</span>
                    <button type="button" class="tl-btn tl-btn-sm tl-btn-icon" data-del="${c.id}" aria-label="${esc(c.title)} 삭제">✕</button>
                  </div>
                  <div class="tl-kb-title">${esc(c.title)}</div>
                  <div class="tl-row tl-between">
                    <button type="button" class="tl-btn tl-btn-sm" data-move="${c.id}:${ci - 1}" ${ci === 0 ? 'disabled' : ''} aria-label="${esc(c.title)} 이전 단계로 이동">← 이전</button>
                    <button type="button" class="tl-btn tl-btn-sm tl-btn-weak" data-move="${c.id}:${ci + 1}" ${ci === cols.length - 1 ? 'disabled' : ''} aria-label="${esc(c.title)} 다음 단계로 이동">다음 →</button>
                  </div>
                </div>`).join('') : '<p class="tl-sub" style="text-align:center;padding:12px 0">비어 있어요</p>'}
              </section>`
            }).join('')}
          </div>
          <div class="tl-status" role="status">${esc(statusMsg)}</div>
        </div>`

        root.querySelectorAll('[data-card]').forEach(el => {
          el.addEventListener('dragstart', e => {
            dragId = Number(el.dataset.card)
            el.classList.add('dragging')
            e.dataTransfer?.setData('text/plain', String(dragId))
          })
          el.addEventListener('dragend', () => {
            el.classList.remove('dragging')
            dragId = null
          })
        })

        root.querySelectorAll('[data-col]').forEach(colEl => {
          colEl.addEventListener('dragover', e => { e.preventDefault(); colEl.classList.add('over') })
          colEl.addEventListener('dragleave', () => colEl.classList.remove('over'))
          colEl.addEventListener('drop', e => {
            e.preventDefault()
            colEl.classList.remove('over')
            const id = dragId || Number(e.dataTransfer?.getData('text/plain'))
            const card = cards.find(c => c.id === id)
            const targetCol = cols.find(x => x.id === colEl.dataset.col)
            if (card && targetCol && card.col !== targetCol.id) {
              card.col = targetCol.id
              statusMsg = `"${card.title}" 카드를 ${targetCol.title} 열로 옮겼어요.`
              render()
            }
          })
        })
      }

      root.addEventListener('click', e => {
        const mv = e.target.closest('[data-move]')
        if (mv && !mv.disabled) {
          const [idStr, idxStr] = mv.dataset.move.split(':')
          const card = cards.find(c => c.id === Number(idStr))
          const targetCol = cols[Number(idxStr)]
          if (card && targetCol) {
            card.col = targetCol.id
            statusMsg = `"${card.title}" 카드를 ${targetCol.title} 열로 옮겼어요.`
            render()
          }
          return
        }
        const del = e.target.closest('[data-del]')
        if (del) {
          const card = cards.find(c => c.id === Number(del.dataset.del))
          cards = cards.filter(c => c.id !== Number(del.dataset.del))
          statusMsg = `"${card ? card.title : '카드'}"를 삭제했어요.`
          render()
        }
      })

      root.addEventListener('submit', e => {
        if (!e.target.matches('[data-kb-form]')) return
        e.preventDefault()
        const inp = e.target.querySelector('input')
        const sel = e.target.querySelector('select')
        const title = inp.value.trim()
        if (!title) return
        cards.unshift({ id: nextId++, col: 'todo', title, tag: sel.value })
        statusMsg = `"${title}" 카드를 할 일 열에 추가했어요.`
        render()
      })

      render()
    },

    // 50. 사이드바
    sidebar(root) {
      const menus = [
        { id: 'overview', group: '업무', label: '대시보드', count: '3', icon: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>', desc: '오늘 진행 중인 업무와 알림을 한눈에 확인해요.', stats: [['오늘 할 일', '6건'], ['검토 대기', '2건'], ['완료율', '82%']] },
        { id: 'tasks', group: '업무', label: '작업 목록', count: '12', icon: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>', desc: '담당자별 진행 상태와 우선순위를 정리해요.', stats: [['진행 중', '5건'], ['검토', '3건'], ['완료', '4건']] },
        { id: 'schedule', group: '업무', label: '일정표', count: '4', icon: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18"/>', desc: '이번 주 회의와 마감 일정을 놓치지 않게 챙겨요.', stats: [['오늘 회의', '1건'], ['이번 주 마감', '2건'], ['팀 행사', '1건']] },
        { id: 'members', group: '관리', label: '팀원', count: '6', icon: '<circle cx="9" cy="8" r="3.5"/><path d="M3 19a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 19a5 5 0 0 1 5-4"/>', desc: '함께 협업하는 구성원과 역할을 관리해요.', stats: [['활동 중', '5명'], ['자리 비움', '1명'], ['역할 그룹', '3개']] },
        { id: 'settings', group: '관리', label: '설정', count: '', icon: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>', desc: '알림, 테마, 기본 표시 환경을 설정해요.', stats: [['알림 방식', '실시간'], ['기본 언어', '한국어'], ['자동 저장', '켜짐']] }
      ]
      let current = 'overview'
      let collapsed = false
      let mobileOpen = false

      function render() {
        const active = menus.find(m => m.id === current) || menus[0]
        let lastGroup = ''
        root.innerHTML = `<div class="tl-shell ${collapsed ? 'collapsed' : ''}">
          <aside class="tl-nav" data-open="${mobileOpen}" aria-label="워크스페이스 메뉴">
            <div class="tl-row tl-between" style="padding:2px 4px 6px">
              <strong class="tl-nav-label">워크스페이스</strong>
              <button type="button" class="tl-btn tl-btn-sm tl-btn-icon tl-shell-toggle-desktop" data-collapse aria-expanded="${!collapsed}" aria-label="${collapsed ? '사이드바 펼치기' : '사이드바 접기'}">${collapsed ? '»' : '«'}</button>
            </div>
            ${menus.map(m => {
              const gHead = m.group !== lastGroup ? (lastGroup = m.group, `<div class="tl-nav-group">${m.group}</div>`) : ''
              return `${gHead}<button type="button" class="tl-nav-item" data-menu="${m.id}" aria-current="${m.id === current ? 'page' : 'false'}" title="${m.label}">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${m.icon}</svg>
                <span class="tl-nav-label">${m.label}</span>
                ${m.count ? `<span class="tl-nav-count tl-num">${m.count}</span>` : ''}
              </button>`
            }).join('')}
          </aside>
          <section class="tl-shell-main">
            <div class="tl-card tl-row tl-between">
              <div>
                <span class="tl-badge tl-badge-blue">${active.group}</span>
                <h4 class="tl-title" style="margin-top:6px">${active.label}</h4>
                <p class="tl-sub">${active.desc}</p>
              </div>
              <button type="button" class="tl-btn tl-btn-weak tl-shell-toggle-mobile" data-mobile aria-expanded="${mobileOpen}">
                ${mobileOpen ? '메뉴 닫기' : '메뉴 열기'}
              </button>
            </div>
            <div class="tl-kpi-row">
              ${active.stats.map(([k, v]) => `<div class="tl-card">
                <div class="tl-sub">${k}</div>
                <strong class="tl-title tl-num" style="font-size:22px;display:block;margin-top:4px">${v}</strong>
              </div>`).join('')}
            </div>
          </section>
        </div>`
      }

      root.addEventListener('click', e => {
        if (e.target.closest('[data-collapse]')) { collapsed = !collapsed; render(); return }
        if (e.target.closest('[data-mobile]')) { mobileOpen = !mobileOpen; render(); return }
        const btn = e.target.closest('[data-menu]')
        if (btn) {
          current = btn.dataset.menu
          mobileOpen = false
          render()
        }
      })

      root.addEventListener('keydown', e => {
        if (e.key === 'Escape' && mobileOpen) { mobileOpen = false; render(); return }
        const btn = e.target.closest('[data-menu]')
        if (!btn) return
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault()
          const all = [...root.querySelectorAll('[data-menu]')]
          const idx = all.indexOf(btn)
          const next = all[(idx + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length]
          next?.focus()
        }
      })

      render()
    },

    // 51. 모달
    modal(root) {
      const dlgId = uid('dlg')
      const titleId = uid('dlg-title')
      const noteId = uid('dlg-note')
      let mode = 'confirm'
      let lastResult = '버튼을 눌러 확인 모달 또는 입력 모달을 열어 보세요.'
      let opener = null

      root.innerHTML = `<div class="tl-box">
        <div class="tl-card tl-box">
          <p class="tl-sub">ESC 키, 배경 클릭, 닫기 버튼으로 안전하게 닫히고 포커스가 원래 버튼으로 돌아가요.</p>
          <div class="tl-row">
            <button type="button" class="tl-btn tl-btn-primary" data-open="confirm">확인 모달 열기</button>
            <button type="button" class="tl-btn tl-btn-weak" data-open="form">메모 입력 모달 열기</button>
          </div>
          <div class="tl-well tl-status" role="status" data-out>${esc(lastResult)}</div>
        </div>
        <dialog id="${dlgId}" class="tl-dialog" aria-labelledby="${titleId}">
          <div class="tl-dialog-head">
            <strong id="${titleId}" class="tl-title"></strong>
            <button type="button" class="tl-btn tl-btn-sm tl-btn-icon" data-close aria-label="모달 닫기">✕</button>
          </div>
          <div data-body></div>
        </dialog>
      </div>`

      const dlg = root.querySelector('dialog')
      const heading = root.querySelector('#' + titleId)
      const body = root.querySelector('[data-body]')
      const out = root.querySelector('[data-out]')

      function setStatus(msg) {
        lastResult = msg
        out.textContent = msg
      }

      function closeModal(reason) {
        if (dlg.open) dlg.close()
        if (reason) setStatus(reason)
        opener?.focus?.()
      }

      function openModal(nextMode, trigger) {
        mode = nextMode
        opener = trigger || document.activeElement
        if (mode === 'confirm') {
          heading.textContent = '변경 내용을 적용할까요?'
          body.innerHTML = `<p class="tl-sub">현재 화면의 임시 설정을 반영합니다. 언제든 다시 되돌릴 수 있어요.</p>
            <div class="tl-dialog-foot">
              <button type="button" class="tl-btn" data-cancel>취소</button>
              <button type="button" class="tl-btn tl-btn-primary" data-confirm>적용하기</button>
            </div>`
        } else {
          heading.textContent = '빠른 메모 남기기'
          body.innerHTML = `<form class="tl-box" data-modal-form>
            <div class="tl-field">
              <label for="${noteId}">메모 내용</label>
              <input id="${noteId}" class="tl-input" placeholder="예: 오후 3시 디자인 점검" required>
            </div>
            <div class="tl-dialog-foot">
              <button type="button" class="tl-btn" data-cancel>취소</button>
              <button type="submit" class="tl-btn tl-btn-primary">저장</button>
            </div>
          </form>`
        }
        if (!dlg.open) dlg.showModal()
      }

      root.addEventListener('click', e => {
        const op = e.target.closest('[data-open]')
        if (op) { openModal(op.dataset.open, op); return }
        if (e.target.closest('[data-close]') || e.target.closest('[data-cancel]')) {
          closeModal('모달을 닫았어요.')
          return
        }
        if (e.target.closest('[data-confirm]')) {
          closeModal('확인 모달에서 변경 내용을 적용했어요.')
          return
        }
        if (e.target === dlg) {
          const r = dlg.getBoundingClientRect()
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
            closeModal('배경을 눌러 모달을 닫았어요.')
          }
        }
      })

      dlg.addEventListener('submit', e => {
        if (!e.target.matches('[data-modal-form]')) return
        e.preventDefault()
        const val = e.target.querySelector('input').value.trim()
        closeModal(val ? `메모 저장됨: "${val}"` : '메모를 입력해 주세요.')
      })

      dlg.addEventListener('cancel', () => {
        setStatus('ESC 키로 모달을 닫았어요.')
        setTimeout(() => opener?.focus?.(), 0)
      })
    },

    // 52. 툴팁
    tooltip(root) {
      const tips = [
        { pos: 'top', label: '위쪽 툴팁', text: '핵심 작업을 바로 실행합니다 (Ctrl+S)' },
        { pos: 'bottom', label: '아래쪽 툴팁', text: '변경 이력은 최근 7일간 보관돼요' },
        { pos: 'left', label: '왼쪽 툴팁', text: '키보드 포커스에서도 안내가 떠요' },
        { pos: 'right', label: '오른쪽 툴팁', text: 'ESC 키를 누르면 툴팁이 닫혀요' }
      ]
      root.innerHTML = `<div class="tl-box">
        <div class="tl-card">
          <div class="tl-tip-grid">
            ${tips.map(t => {
              const tid = uid('tip')
              return `<span class="tl-tip-wrap" data-pos="${t.pos}">
                <button type="button" class="tl-btn tl-btn-weak" aria-describedby="${tid}" data-tip-btn>${t.label}</button>
                <span id="${tid}" role="tooltip" class="tl-tip-bubble">${t.text}</span>
              </span>`
            }).join('')}
          </div>
          <p class="tl-sub" style="text-align:center" data-tip-status role="status">마우스를 올리거나 Tab 키, 클릭으로 툴팁을 확인해 보세요.</p>
        </div>
      </div>`

      const status = root.querySelector('[data-tip-status]')
      const wraps = [...root.querySelectorAll('.tl-tip-wrap')]

      function closeAll() {
        wraps.forEach(w => w.classList.remove('open'))
      }

      root.addEventListener('click', e => {
        const btn = e.target.closest('[data-tip-btn]')
        if (!btn) return
        const wrap = btn.closest('.tl-tip-wrap')
        const willOpen = !wrap.classList.contains('open')
        closeAll()
        if (willOpen) {
          wrap.classList.add('open')
          status.textContent = wrap.querySelector('[role="tooltip"]').textContent
        } else {
          status.textContent = '툴팁을 닫았어요.'
        }
      })

      root.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
          closeAll()
          if (document.activeElement && root.contains(document.activeElement)) {
            document.activeElement.blur()
          }
          status.textContent = 'ESC 키로 툴팁을 닫았어요.'
        }
      })

      document.addEventListener('click', e => {
        if (!root.contains(e.target)) closeAll()
      })
    },

    // 53. 알림센터
    notifications(root) {
      let tab = 'all'
      let nextId = 5
      let list = [
        { id: 1, kind: '승인', tone: 'green', title: '디자인 시안이 승인되었어요', desc: '박도현님이 43~57 시안을 확인했습니다.', time: '방금 전', unread: true },
        { id: 2, kind: '댓글', tone: 'blue', title: '회의록에 새 댓글이 달렸어요', desc: '이서윤: 야간 모드 배지 대비가 훨씬 편해요.', time: '14분 전', unread: true },
        { id: 3, kind: '일정', tone: 'yellow', title: '주간 회고가 30분 뒤 시작해요', desc: '책마루 회의실 · 준비 자료 확인', time: '1시간 전', unread: false },
        { id: 4, kind: '시스템', tone: 'muted', title: '자동 백업이 완료되었어요', desc: '로컬 임시 상태가 안전하게 기록되었습니다.', time: '어제', unread: false }
      ]
      const incoming = [
        { kind: '댓글', tone: 'blue', title: '김지우님이 체크리스트를 완료했어요', desc: '모바일 360px 화면 확인 끝!' },
        { kind: '승인', tone: 'green', title: '월간 일정표가 공유되었어요', desc: '팀 캘린더에서 새 일정을 볼 수 있어요.' },
        { kind: '일정', tone: 'yellow', title: '문서 마감일이 다가와요', desc: '오늘 오후 6시까지 초안 제출 예정' }
      ]
      let incomingIdx = 0

      function render() {
        const unreadCount = list.filter(n => n.unread).length
        const shown = tab === 'unread' ? list.filter(n => n.unread) : list

        root.innerHTML = `<div class="tl-box">
          <div class="tl-row tl-between">
            <div class="tl-row">
              <strong class="tl-title">알림</strong>
              <span class="tl-badge tl-badge-${unreadCount ? 'red' : 'muted'} tl-num">안 읽음 ${unreadCount}</span>
            </div>
            <div class="tl-row">
              <button type="button" class="tl-btn tl-btn-sm tl-btn-weak" data-push>새 알림</button>
              <button type="button" class="tl-btn tl-btn-sm" data-read-all ${unreadCount === 0 ? 'disabled' : ''}>모두 읽음</button>
            </div>
          </div>
          <div class="tl-row" role="tablist" aria-label="알림 필터">
            <button type="button" class="tl-chip" role="tab" aria-selected="${tab === 'all'}" aria-pressed="${tab === 'all'}" data-tab="all">전체 (${list.length})</button>
            <button type="button" class="tl-chip" role="tab" aria-selected="${tab === 'unread'}" aria-pressed="${tab === 'unread'}" data-tab="unread">안 읽음 (${unreadCount})</button>
          </div>
          <ul class="tl-noti-list">
            ${shown.length ? shown.map(n => `<li class="tl-noti-item ${n.unread ? 'unread' : ''}">
              <span class="tl-noti-dot" aria-hidden="true"></span>
              <button type="button" class="tl-noti-body" data-toggle="${n.id}">
                <div class="tl-row" style="margin-bottom:4px">
                  <span class="tl-badge tl-badge-${n.tone}">${n.kind}</span>
                  <span class="tl-time">${n.time}</span>
                </div>
                <strong style="display:block;font-size:14px">${esc(n.title)}</strong>
                <span class="tl-sub">${esc(n.desc)}</span>
              </button>
              <button type="button" class="tl-btn tl-btn-sm tl-btn-icon" data-del="${n.id}" aria-label="${esc(n.title)} 삭제">✕</button>
            </li>`).join('') : '<li class="tl-well tl-sub" style="text-align:center;padding:18px">표시할 알림이 없어요.</li>'}
          </ul>
        </div>`
      }

      root.addEventListener('click', e => {
        const t = e.target.closest('[data-tab]')
        if (t) { tab = t.dataset.tab; render(); return }
        if (e.target.closest('[data-read-all]')) { list.forEach(n => { n.unread = false }); render(); return }
        if (e.target.closest('[data-push]')) {
          const tpl = incoming[incomingIdx % incoming.length]
          incomingIdx++
          list.unshift({ id: nextId++, ...tpl, time: nowTime(), unread: true })
          render()
          return
        }
        const tg = e.target.closest('[data-toggle]')
        if (tg) {
          const item = list.find(n => n.id === Number(tg.dataset.toggle))
          if (item) { item.unread = !item.unread; render() }
          return
        }
        const dl = e.target.closest('[data-del]')
        if (dl) { list = list.filter(n => n.id !== Number(dl.dataset.del)); render() }
      })

      render()
    },

    // 54. 감정별점
    rating(root) {
      const moods = [
        { score: 1, label: '아쉬워요', mouth: 'M9 17q3-3 6 0' },
        { score: 2, label: '별로예요', mouth: 'M9 16h6' },
        { score: 3, label: '보통', mouth: 'M9 15.5q3 1 6 0' },
        { score: 4, label: '좋아요', mouth: 'M8.5 14.5q3.5 3.5 7 0' },
        { score: 5, label: '최고예요', mouth: 'M8 14q4 5 8 0' }
      ]
      const tags = ['친절해요', '깔끔해요', '빨라요', '도움돼요']
      let score = 4
      let hoverScore = 0
      const picked = new Set(['깔끔해요'])
      const reviews = [
        { score: 5, tags: ['깔끔해요', '도움돼요'], comment: '점토 버튼 질감이 보기 편하고 야간 모드도 깔끔해요.' },
        { score: 4, tags: ['빨라요'], comment: '필요한 예제를 바로 찾아서 복사하기 쉬웠어요.' }
      ]
      let notice = ''

      function faceSvg(mouth, active) {
        return `<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="${active ? 'var(--clay-yellow)' : 'var(--surface-sub)'}"/>
          <circle cx="9" cy="10" r="1.4" fill="#2c2420"/>
          <circle cx="15" cy="10" r="1.4" fill="#2c2420"/>
          <path d="${mouth}" stroke="#2c2420" stroke-width="1.8" stroke-linecap="round" fill="none"/>
        </svg>`
      }

      function render() {
        const avg = (reviews.reduce((a, r) => a + r.score, 0) / reviews.length).toFixed(1)
        const shownScore = hoverScore || score
        const memoId = uid('rt-memo')

        root.innerHTML = `<div class="tl-box">
          <div class="tl-row tl-between">
            <strong class="tl-title">오늘 경험은 어떠셨나요?</strong>
            <span class="tl-badge tl-badge-yellow tl-num">평균 ★ ${avg} (${reviews.length}건)</span>
          </div>
          <div class="tl-moods" role="radiogroup" aria-label="감정 선택">
            ${moods.map(m => `<button type="button" class="tl-mood-btn" role="radio" aria-checked="${score === m.score}" data-mood="${m.score}">
              ${faceSvg(m.mouth, score === m.score)}
              <span>${m.label}</span>
            </button>`).join('')}
          </div>
          <div class="tl-row tl-between">
            <div class="tl-stars" role="radiogroup" aria-label="별점 선택">
              ${[1, 2, 3, 4, 5].map(n => `<button type="button" class="tl-star-btn ${n <= shownScore ? 'lit' : ''}" role="radio" aria-checked="${score === n}" data-star="${n}" aria-label="${n}점">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3 6.2 20.4l1.1-6.5L2.6 9.3l6.5-.9L12 2.5z"/></svg>
              </button>`).join('')}
            </div>
            <strong class="tl-num">${score} / 5 · ${moods[score - 1].label}</strong>
          </div>
          <div class="tl-row" aria-label="칭찬 태그">
            ${tags.map(t => `<button type="button" class="tl-chip" data-tag="${t}" aria-pressed="${picked.has(t)}">${t}</button>`).join('')}
          </div>
          <form class="tl-row" data-rt-form>
            <label for="${memoId}" class="tl-sr">한 줄 후기</label>
            <input id="${memoId}" class="tl-input" style="flex:1;min-width:150px" placeholder="짧은 한 줄 의견을 남겨 보세요">
            <button type="submit" class="tl-btn tl-btn-primary">의견 남기기</button>
          </form>
          ${notice ? `<div class="tl-status" role="status">${esc(notice)}</div>` : ''}
          <div class="tl-well" style="display:grid;gap:8px">
            ${reviews.slice(0, 3).map(r => `<div class="tl-card" style="padding:10px 12px">
              <div class="tl-row tl-between">
                <strong class="tl-num" style="color:var(--clay-yellow)">${'★'.repeat(r.score)}${'☆'.repeat(5 - r.score)}</strong>
                <div class="tl-row">${r.tags.map(t => `<span class="tl-badge tl-badge-blue">${esc(t)}</span>`).join('')}</div>
              </div>
              <p class="tl-sub" style="margin-top:4px">${esc(r.comment)}</p>
            </div>`).join('')}
          </div>
        </div>`
      }

      root.addEventListener('click', e => {
        const m = e.target.closest('[data-mood]')
        if (m) { score = Number(m.dataset.mood); hoverScore = 0; render(); return }
        const s = e.target.closest('[data-star]')
        if (s) { score = Number(s.dataset.star); hoverScore = 0; render(); return }
        const t = e.target.closest('[data-tag]')
        if (t) {
          const k = t.dataset.tag
          picked.has(k) ? picked.delete(k) : picked.add(k)
          render()
        }
      })

      root.addEventListener('mouseover', e => {
        const s = e.target.closest('[data-star]')
        if (s) {
          hoverScore = Number(s.dataset.star)
          root.querySelectorAll('[data-star]').forEach(btn => btn.classList.toggle('lit', Number(btn.dataset.star) <= hoverScore))
        }
      })

      root.addEventListener('mouseleave', () => {
        if (!hoverScore) return
        hoverScore = 0
        root.querySelectorAll('[data-star]').forEach(btn => btn.classList.toggle('lit', Number(btn.dataset.star) <= score))
      })

      root.addEventListener('keydown', e => {
        if (!e.target.closest('[data-mood],[data-star]')) return
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
          e.preventDefault()
          score = Math.min(5, score + 1)
          render()
          root.querySelector(`[data-star="${score}"]`)?.focus()
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
          e.preventDefault()
          score = Math.max(1, score - 1)
          render()
          root.querySelector(`[data-star="${score}"]`)?.focus()
        }
      })

      root.addEventListener('submit', e => {
        if (!e.target.matches('[data-rt-form]')) return
        e.preventDefault()
        const inp = e.target.querySelector('input')
        const comment = inp.value.trim() || `${moods[score - 1].label} (${score}점)`
        reviews.unshift({ score, tags: [...picked], comment })
        notice = `${score}점 피드백을 반영했어요.`
        render()
      })

      render()
    },

    // 55. 서명패드
    signature(root) {
      const colors = [
        { name: '먹색', hex: '#1e2430' },
        { name: '클레이 블루', hex: '#2568cf' },
        { name: '클레이 레드', hex: '#c63b47' }
      ]
      let penColor = colors[0].hex
      let penWidth = 3
      let strokes = []
      let current = null
      let drawing = false

      root.innerHTML = `<div class="tl-box">
        <div class="tl-row tl-between">
          <div class="tl-row" role="group" aria-label="펜 색상">
            ${colors.map((c, i) => `<button type="button" class="tl-swatch" style="background:${c.hex}" data-color="${c.hex}" aria-label="${c.name}" aria-pressed="${i === 0}"></button>`).join('')}
          </div>
          <div class="tl-row" role="group" aria-label="펜 굵기">
            ${[[2, '얇게'], [3, '보통'], [5, '굵게']].map(([w, l]) =>
              `<button type="button" class="tl-chip" data-width="${w}" aria-pressed="${w === 3}">${l}</button>`
            ).join('')}
          </div>
        </div>
        <div class="tl-sig-stage">
          <canvas class="tl-sig-canvas" width="640" height="220" aria-label="서명 입력 패드"></canvas>
          <div class="tl-sig-guide">여기에 서명해 주세요</div>
        </div>
        <div class="tl-row tl-between">
          <div class="tl-row">
            <button type="button" class="tl-btn tl-btn-sm" data-undo>되돌리기</button>
            <button type="button" class="tl-btn tl-btn-sm" data-clear>지우기</button>
            <button type="button" class="tl-btn tl-btn-sm tl-btn-weak" data-demo>샘플 서명</button>
          </div>
          <button type="button" class="tl-btn tl-btn-sm tl-btn-primary" data-save>PNG 저장</button>
        </div>
        <div class="tl-sig-preview" data-preview>
          <span class="tl-status" role="status">마우스·터치로 서명하거나 샘플 서명을 눌러 보세요.</span>
        </div>
      </div>`

      const canvas = root.querySelector('canvas')
      const ctx = canvas.getContext('2d')
      const preview = root.querySelector('[data-preview]')

      function redraw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        for (const s of strokes) {
          if (!s.pts.length) continue
          ctx.strokeStyle = s.color
          ctx.lineWidth = s.width
          ctx.beginPath()
          ctx.moveTo(s.pts[0][0], s.pts[0][1])
          for (let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i][0], s.pts[i][1])
          ctx.stroke()
        }
      }

      function pointOf(e) {
        const rect = canvas.getBoundingClientRect()
        const sx = canvas.width / (rect.width || 1)
        const sy = canvas.height / (rect.height || 1)
        return [(e.clientX - rect.left) * sx, (e.clientY - rect.top) * sy]
      }

      canvas.addEventListener('pointerdown', e => {
        drawing = true
        canvas.setPointerCapture?.(e.pointerId)
        current = { color: penColor, width: penWidth, pts: [pointOf(e)] }
        strokes.push(current)
        redraw()
      })

      canvas.addEventListener('pointermove', e => {
        if (!drawing || !current) return
        current.pts.push(pointOf(e))
        redraw()
      })

      const stopDraw = () => { drawing = false; current = null }
      canvas.addEventListener('pointerup', stopDraw)
      canvas.addEventListener('pointercancel', stopDraw)

      root.addEventListener('click', e => {
        const col = e.target.closest('[data-color]')
        if (col) {
          penColor = col.dataset.color
          root.querySelectorAll('[data-color]').forEach(b => b.setAttribute('aria-pressed', String(b === col)))
          return
        }
        const wd = e.target.closest('[data-width]')
        if (wd) {
          penWidth = Number(wd.dataset.width)
          root.querySelectorAll('[data-width]').forEach(b => b.setAttribute('aria-pressed', String(b === wd)))
          return
        }
        if (e.target.closest('[data-undo]')) {
          strokes.pop()
          redraw()
          preview.innerHTML = `<span class="tl-status" role="status">마지막 획을 되돌렸어요. (남은 획 ${strokes.length}개)</span>`
          return
        }
        if (e.target.closest('[data-clear]')) {
          strokes = []
          redraw()
          preview.innerHTML = '<span class="tl-status" role="status">서명을 모두 지웠어요.</span>'
          return
        }
        if (e.target.closest('[data-demo]')) {
          strokes.push(
            { color: penColor, width: penWidth, pts: [[90, 145], [115, 75], [135, 140], [160, 108], [195, 118], [225, 92], [248, 138]] },
            { color: penColor, width: penWidth, pts: [[280, 115], [335, 100], [365, 132], [420, 118], [485, 124]] }
          )
          redraw()
          preview.innerHTML = '<span class="tl-status" role="status">샘플 서명을 그렸어요. PNG 저장으로 미리볼 수 있어요.</span>'
          return
        }
        if (e.target.closest('[data-save]')) {
          if (!strokes.length) {
            preview.innerHTML = '<span class="tl-status" role="status">먼저 서명을 그려 주세요.</span>'
            return
          }
          const url = canvas.toDataURL('image/png')
          preview.innerHTML = `<img src="${url}" alt="저장된 서명 미리보기">
            <a href="${url}" download="signature.png" class="tl-btn tl-btn-sm tl-btn-weak">이미지 받기</a>
            <span class="tl-status" role="status">PNG 서명 이미지를 생성했어요.</span>`
        }
      })
    },

    // 56. 사진 갤러리 (기존 박주임 SVG 캐릭터 6종 활용)
    gallery(root) {
      const svgs = [...root.querySelectorAll('template[data-pic]')].map(t => t.innerHTML.trim())
      const items = [
        { idx: 0, title: '박주임 기본', cat: '일상', bg: 'blue', caption: '아침 인사를 건네는 기본 표정이에요.', likes: 12, liked: false },
        { idx: 1, title: '둥근 안경', cat: '업무', bg: 'green', caption: '자료를 꼼꼼히 살필 때 쓰는 안경 버전이에요.', likes: 18, liked: true },
        { idx: 2, title: '윙크', cat: '표정', bg: 'blue', caption: '작은 팁을 알려줄 때 잘 어울리는 표정이에요.', likes: 9, liked: false },
        { idx: 3, title: '활짝 웃음', cat: '일상', bg: 'yellow', caption: '목표를 달성했을 때 환하게 웃는 모습이에요.', likes: 24, liked: true },
        { idx: 4, title: '집중', cat: '업무', bg: 'green', caption: '문서와 코드를 차분히 정리하는 집중 모드예요.', likes: 15, liked: false },
        { idx: 5, title: '깜짝', cat: '표정', bg: 'red', caption: '새로운 소식이나 빈 화면 안내에 잘 어울려요.', likes: 7, liked: false }
      ]
      let cat = '전체'
      let onlyLiked = false
      let lbIndex = -1
      let opener = null
      const lbTitleId = uid('gal-lb')

      // 라이트박스 복제 시 SVG 내부 그라디언트 ID 중복 방지
      const cloneSvg = html => (html || '').replace(/pj(\d+)-/g, 'pjlb$1-')

      function visibleList() {
        return items.filter(it => (cat === '전체' || it.cat === cat) && (!onlyLiked || it.liked))
      }

      function render() {
        const shown = visibleList()
        root.innerHTML = `<div class="tl-box">
          <div class="tl-row tl-between">
            <div class="tl-row" role="group" aria-label="갤러리 분류">
              ${['전체', '일상', '업무', '표정'].map(c => `<button type="button" class="tl-chip" data-cat="${c}" aria-pressed="${cat === c}">${c}</button>`).join('')}
            </div>
            <button type="button" class="tl-chip" data-fav-only aria-pressed="${onlyLiked}">♥ 좋아요만</button>
          </div>
          <div class="tl-gal-grid">
            ${shown.length ? shown.map(it => `<div class="tl-gal-card">
              <button type="button" class="tl-gal-thumb tl-gal-bg-${it.bg}" data-open="${it.idx}" aria-label="${it.title} 크게 보기">
                ${svgs[it.idx] || ''}
              </button>
              <div class="tl-row tl-between">
                <strong style="font-size:13px">${it.title}</strong>
                <button type="button" class="tl-btn tl-btn-sm ${it.liked ? 'tl-btn-danger' : ''}" data-like="${it.idx}" aria-pressed="${it.liked}" aria-label="${it.title} 좋아요">
                  ♥ <span class="tl-num">${it.likes}</span>
                </button>
              </div>
            </div>`).join('') : '<div class="tl-well tl-sub" style="grid-column:1/-1;text-align:center">조건에 맞는 사진이 없어요.</div>'}
          </div>
          <dialog class="tl-dialog" aria-labelledby="${lbTitleId}">
            <div class="tl-dialog-head">
              <strong id="${lbTitleId}" class="tl-title"></strong>
              <button type="button" class="tl-btn tl-btn-sm tl-btn-icon" data-lb-close aria-label="확대 보기 닫기">✕</button>
            </div>
            <div class="tl-lb-stage" data-lb-stage></div>
            <p class="tl-sub" data-lb-cap></p>
            <div class="tl-dialog-foot tl-between">
              <div class="tl-row">
                <button type="button" class="tl-btn tl-btn-sm" data-lb-step="-1">‹ 이전</button>
                <button type="button" class="tl-btn tl-btn-sm" data-lb-step="1">다음 ›</button>
              </div>
              <span class="tl-sub tl-num" data-lb-pos></span>
            </div>
          </dialog>
        </div>`

        const dlg = root.querySelector('dialog')
        dlg.addEventListener('cancel', () => {
          lbIndex = -1
          setTimeout(() => opener?.focus?.(), 0)
        })
        dlg.addEventListener('keydown', e => {
          if (e.key === 'ArrowLeft') { e.preventDefault(); stepLightbox(-1) }
          if (e.key === 'ArrowRight') { e.preventDefault(); stepLightbox(1) }
        })
      }

      function fillLightbox() {
        const dlg = root.querySelector('dialog')
        const it = items[lbIndex]
        if (!dlg || !it) return
        root.querySelector('#' + lbTitleId).textContent = `${it.title} · ${it.cat}`
        const stage = root.querySelector('[data-lb-stage]')
        stage.className = 'tl-lb-stage tl-gal-bg-' + it.bg
        stage.innerHTML = cloneSvg(svgs[it.idx])
        root.querySelector('[data-lb-cap]').textContent = it.caption
        root.querySelector('[data-lb-pos]').textContent = `${lbIndex + 1} / ${items.length}`
        if (!dlg.open) dlg.showModal()
      }

      function stepLightbox(dir) {
        if (lbIndex < 0) return
        lbIndex = (lbIndex + dir + items.length) % items.length
        fillLightbox()
      }

      root.addEventListener('click', e => {
        const c = e.target.closest('[data-cat]')
        if (c) { cat = c.dataset.cat; render(); return }
        if (e.target.closest('[data-fav-only]')) { onlyLiked = !onlyLiked; render(); return }
        const lk = e.target.closest('[data-like]')
        if (lk) {
          const it = items[Number(lk.dataset.like)]
          if (it) {
            it.liked = !it.liked
            it.likes += it.liked ? 1 : -1
            render()
          }
          return
        }
        const op = e.target.closest('[data-open]')
        if (op) {
          opener = op
          lbIndex = Number(op.dataset.open)
          fillLightbox()
          return
        }
        const st = e.target.closest('[data-lb-step]')
        if (st) { stepLightbox(Number(st.dataset.lbStep)); return }
        const dlg = root.querySelector('dialog')
        if (e.target.closest('[data-lb-close]')) {
          if (dlg?.open) dlg.close()
          lbIndex = -1
          opener?.focus?.()
        } else if (dlg && e.target === dlg) {
          const r = dlg.getBoundingClientRect()
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
            if (dlg.open) dlg.close()
            lbIndex = -1
            opener?.focus?.()
          }
        }
      })

      render()
    },

    // 57. 로컬 모의 채팅
    chat(root) {
      const avatar = root.querySelector('template[data-avatar]')?.innerHTML.trim() || ''
      const initial = () => [
        { from: 'bot', text: '안녕하세요! 박주임 도우미예요. 클레이 색상, 야간 모드, 컴포넌트 사용법을 물어보세요.', time: nowTime() }
      ]
      let messages = initial()
      let timer = null
      const inputId = uid('chat-in')

      function replyFor(text) {
        if (/색|컬러|팔레트/.test(text)) return '기본 강조색은 --clay-blue(#3B86F7), 배경은 --bg-canvas, 양각 카드는 --surface-card를 써요.'
        if (/야간|다크|밤/.test(text)) return 'body 또는 .pj 요소에 night-mode 클래스를 붙이면 따뜻한 스탠드 조명 테마로 바뀌어요.'
        if (/추천|컴포넌트|목록/.test(text)) return '48번 정렬 테이블, 49번 칸반보드, 50번 사이드바 조합으로 실무 대시보드를 빠르게 만들 수 있어요.'
        if (/일정|할 일|정리/.test(text)) return '45번 월간 캘린더와 46번 타임라인을 함께 두면 일정과 진행 단계를 한눈에 관리할 수 있어요.'
        return `"${text}" 내용을 확인했어요. 이 채팅은 네트워크 없이 브라우저 안에서만 동작하는 로컬 모의 응답이에요.`
      }

      root.innerHTML = `<div class="tl-box">
        <div class="tl-card tl-row tl-between">
          <div class="tl-chat-head">
            <div class="tl-chat-avatar">${avatar}</div>
            <div>
              <strong>박주임 도우미</strong>
              <div class="tl-row" style="gap:6px"><span class="tl-badge tl-badge-green">온라인</span><span class="tl-sub">로컬 모의 응답</span></div>
            </div>
          </div>
          <button type="button" class="tl-btn tl-btn-sm" data-reset>초기화</button>
        </div>
        <div class="tl-chat-log" role="log" aria-live="polite" aria-label="대화 내용"></div>
        <div class="tl-row" aria-label="빠른 질문">
          ${['클레이 색상 알려줘', '야간 모드 전환법', '컴포넌트 추천'].map(q =>
            `<button type="button" class="tl-chip" data-quick="${q}">${q}</button>`
          ).join('')}
        </div>
        <form class="tl-chat-form" data-chat-form>
          <label for="${inputId}" class="tl-sr">메시지 입력</label>
          <input id="${inputId}" class="tl-input" placeholder="메시지를 입력하고 Enter를 누르세요">
          <button type="submit" class="tl-btn tl-btn-primary">전송</button>
        </form>
      </div>`

      const log = root.querySelector('.tl-chat-log')
      const input = root.querySelector('input')

      function renderLog(typing) {
        log.innerHTML = messages.map(m => `<div class="tl-msg ${m.from}">
          <div class="tl-bubble">${esc(m.text)}</div>
          <span class="tl-time tl-num">${m.time}</span>
        </div>`).join('') + (typing ? '<div class="tl-msg bot"><div class="tl-bubble">답변을 작성하는 중…</div></div>' : '')
        log.scrollTop = log.scrollHeight
      }

      function send(raw) {
        const text = raw.trim()
        if (!text) return
        messages.push({ from: 'me', text, time: nowTime() })
        renderLog(true)
        clearTimeout(timer)
        timer = setTimeout(() => {
          messages.push({ from: 'bot', text: replyFor(text), time: nowTime() })
          renderLog(false)
        }, 220)
      }

      root.addEventListener('submit', e => {
        if (!e.target.matches('[data-chat-form]')) return
        e.preventDefault()
        const text = input.value
        input.value = ''
        send(text)
      })

      root.addEventListener('click', e => {
        const q = e.target.closest('[data-quick]')
        if (q) { send(q.dataset.quick); return }
        if (e.target.closest('[data-reset]')) {
          clearTimeout(timer)
          messages = initial()
          renderLog(false)
        }
      })

      renderLog(false)
    }
  }

  function mountTool(root) {
    if (root.dataset.toolMounted) return
    const fn = tools[root.dataset.tool]
    if (!fn) return
    root.dataset.toolMounted = '1'
    fn(root)
  }

  document.querySelectorAll('[data-tool]').forEach(mountTool)
})()

