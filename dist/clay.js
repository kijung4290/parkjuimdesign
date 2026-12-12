// Load with defer after declaring a .pj container.
const pjHost=document.querySelector('.pj')
if(pjHost){
 pjHost.insertAdjacentHTML('beforeend',"<div inert class=\"modal-backdrop\" id=\"sheetBackdrop\" onclick=\"if(event.target===this) closeSheet()\">\n<div class=\"clay-surface bottom-sheet\">\n  <div class=\"sheet-handle\"></div>\n  <span class=\"badge badge-blue\" style=\"margin-bottom:8px;\">작업 관리</span>\n  <h3 style=\"font-size:1.25rem;font-weight:800;margin-bottom:6px\" id=\"sheetTitle\">작업을 완료할까요?</h3>\n  <p style=\"font-size:0.9rem; color:var(--ink-secondary); margin-bottom:20px;\" id=\"sheetDesc\">\n    완료된 작업은 목록에 표시돼요.\n  </p>\n  <div style=\"display:flex; gap:10px;\">\n    <button class=\"btn btn-secondary\" style=\"flex:1;\" onclick=\"closeSheet()\">닫기</button>\n    <button class=\"btn btn-primary\" style=\"flex:2\" onclick=\"confirmTask()\">완료 처리</button>\n  </div>\n</div>\n  </div><div role=\"status\" class=\"toast\" id=\"toast\"></div>")
}
let toastTimer;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
}
function openSheet(taskName, trigger = null) {
  document.getElementById('sheetTitle').textContent = taskName + ' 작업을 완료할까요?';
  document.getElementById('sheetBackdrop').taskButton = trigger;
  const layer=document.getElementById('sheetBackdrop');
  layer.inert=false;
  layer.classList.add('open');
  layer.previousFocus=document.activeElement;
  layer.querySelector('button').focus();
}

function closeSheet() {
  const layer=document.getElementById('sheetBackdrop');
  layer.classList.remove('open');
  layer.inert=true;
  layer.previousFocus?.focus();
}

function confirmTask() {
  closeSheet();
  const button = document.getElementById('sheetBackdrop').taskButton;
  if (button) {
    button.disabled = true;
    button.textContent = '완료됨';
    const list = button.closest('.task-list');
    if (list) {
      const remaining = list.querySelectorAll('button:enabled').length;
      document.getElementById('taskCount').textContent = '남은 작업 ' + remaining + '개';
    }
  }
  showToast('작업을 완료했어요');
}
if(pjHost) document.getElementById('sheetBackdrop').onkeydown=e=>{
  if(e.key==='Escape') closeSheet();
  if(e.key==='Tab'){
    e.preventDefault();
    const buttons=e.currentTarget.querySelectorAll('button');
    buttons[Number(document.activeElement===buttons[0])].focus();
  }
}
function selectChip(target) {
  document.querySelectorAll('#chipGroup .chip').forEach(c => c.classList.remove('active'));
  target.classList.add('active');
  showToast(`'${target.textContent}' 필터를 선택했어요`);
}

function selectSeg(target, label) {
  document.querySelectorAll('#segTabs .seg-btn').forEach(b => b.classList.remove('active'));
  target.classList.add('active');
  showToast(`${label} 탭으로 전환했어요`);
}

function selectNav(target, name) {
  document.querySelectorAll('#bottomNav .nav-item').forEach(n => n.classList.remove('active'));
  target.classList.add('active');
  showToast(`${name} 화면으로 이동했어요`);
}

function parseMinutes() {
  const raw = document.getElementById('minutesInput').value.replace(/[^0-9]/g, '');
  return parseInt(raw || '0', 10);
}

function addMinutes(delta) {
  const next = parseMinutes() + delta;
  document.getElementById('minutesInput').value = next.toLocaleString('ko-KR');
}

function resetMinutes() {
  document.getElementById('minutesInput').value = '0';
}

function updateSlider(val) {
  document.getElementById('sliderVal').textContent = val + '%';
  document.getElementById('progText').textContent = val + '%';
  document.getElementById('progFill').style.width = val + '%';
}
function soloSelect(target, name) {
  document.querySelectorAll('#soloNav .nav-item').forEach(n => n.classList.remove('active'));
  target.classList.add('active');
  showToast(`${name} 화면으로 이동했어요`);
}
