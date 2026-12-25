// assets/js/app.js — 올 뉴 챔피언스시티 1차 (민희 소장) 정적 페이지 스크립트

/* =========================================================
  공통: 안전 실행(한 기능에서 에러 나도 다른 기능은 계속 동작)
========================================================= */
function safe(fn) {
  try { fn(); } catch (e) { console.error(e); }
}

/* =========================================================
  Balloon
========================================================= */
function hideBalloonDesktop(){ document.querySelector('#countBalloon')?.classList.add('is-hidden'); }
function hideBalloonMobile(){ document.querySelector('#countBalloonMobile')?.classList.add('is-hidden'); }

/* =========================================================
  Topbar Scroll
========================================================= */
function handleTopbarScroll(){
  const topbar = document.querySelector('#topbar');
  if (!topbar) return;
  if (window.scrollY > 1) topbar.classList.add('is-scrolled');
  else topbar.classList.remove('is-scrolled');
}

/* =========================================================
  섹션 이미지 스크롤 등장 모션
========================================================= */
function initScrollRevealImages(){
  const imgs = document.querySelectorAll('.section-img');
  if (!imgs.length) return;

  if (!('IntersectionObserver' in window)) {
    imgs.forEach(img => img.classList.add('is-inview'));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-inview');
        io.unobserve(e.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -10% 0px'
  });

  imgs.forEach(img => io.observe(img));
}

/* =========================================================
  첫 화면 이벤트 팝업 (오늘 하루 보지 않기 = localStorage)
========================================================= */
const PROMO_STORAGE_KEY = 'championscity_promo_hide_date';

function getTodayKey(){
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function initPromoPopup(){
  const overlay = document.getElementById('promoModal');
  if (!overlay) return;

  let hiddenToday = false;
  try { hiddenToday = localStorage.getItem(PROMO_STORAGE_KEY) === getTodayKey(); } catch (e) {}

  if (hiddenToday) {
    overlay.hidden = true;
    return;
  }

  overlay.hidden = false;
  document.body.classList.add('promo-open');

  const checkbox = document.getElementById('promoHideToday');

  function closePopup(){
    try {
      if (checkbox && checkbox.checked) localStorage.setItem(PROMO_STORAGE_KEY, getTodayKey());
      else localStorage.removeItem(PROMO_STORAGE_KEY);
    } catch (e) {}
    overlay.hidden = true;
    document.body.classList.remove('promo-open');
  }

  overlay.querySelectorAll('[data-promo-close]').forEach(btn => btn.addEventListener('click', closePopup));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closePopup(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.hidden) closePopup();
  });

  const closeBtn = overlay.querySelector('.promo-modal__close');
  if (closeBtn) closeBtn.focus({ preventScroll: true });
}

/* =========================================================
  모델하우스 방문예약 — 달력·시간 선택 → Google Form 접수
  (민희님 Google Drive '올 뉴 챔피언스시티 1차 모델하우스 방문예약' 폼)
========================================================= */
const RESERVE_FORM_RESPONSE_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSc_Uv7O7Q7v9Q5bZDK2_pIwwyLFzQjnLWR2i4J-Cg_TxiUIow/formResponse';
const RESERVE_ENTRY = {
  name: 'entry.589292593',
  phone: 'entry.1632010115',
  date: 'entry.1766184646',
  time: 'entry.754599526',
  agree: 'entry.683174451'
};
const RESERVE_AGREE_VALUE = '동의합니다 (방문예약 안내 및 상담 목적)';
const WEEKDAYS_KO = ['일', '월', '화', '수', '목', '금', '토'];

function pad2(n){ return String(n).padStart(2, '0'); }
function reserveDateKey(y, m, d){ return `${y}-${pad2(m)}-${pad2(d)}`; }

function initReservation(){
  const form = document.getElementById('reserveForm');
  if (!form) return;

  const calDays = document.getElementById('calDays');
  const calMonth = document.getElementById('calMonth');
  const calPrev = document.getElementById('calPrev');
  const calNext = document.getElementById('calNext');
  const calHint = document.getElementById('calHint');
  const nameEl = document.getElementById('resName');
  const phoneEl = document.getElementById('resPhone');
  const agreeEl = document.getElementById('resAgree');
  const submitBtn = document.getElementById('resSubmit');
  const errorEl = document.getElementById('resError');
  const doneEl = document.getElementById('resDone');
  const doneSummary = document.getElementById('resDoneSummary');
  if (!calDays || !calMonth) return;

  const now = new Date();
  const todayKey = reserveDateKey(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const maxMonth = new Date(now.getFullYear(), now.getMonth() + 6, 1);
  let viewY = now.getFullYear();
  let viewM = now.getMonth() + 1;
  let selectedKey = '';

  function clearError(){
    if (!errorEl) return;
    errorEl.hidden = true;
    errorEl.textContent = '';
  }

  function showError(message, focusEl){
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.hidden = false;
    }
    if (focusEl && typeof focusEl.focus === 'function') focusEl.focus({ preventScroll: false });
  }

  function updateHint(){
    if (!calHint) return;
    if (!selectedKey) {
      calHint.textContent = '날짜를 선택해 주세요.';
      calHint.classList.remove('is-selected');
      return;
    }
    const [y, m, d] = selectedKey.split('-').map(Number);
    const dow = WEEKDAYS_KO[new Date(y, m - 1, d).getDay()];
    calHint.textContent = `선택한 날짜: ${y}년 ${m}월 ${d}일 (${dow})`;
    calHint.classList.add('is-selected');
  }

  function selectDate(key){
    selectedKey = key;
    clearError();
    updateHint();
    renderCalendar();
  }

  function renderCalendar(){
    calMonth.textContent = `${viewY}년 ${viewM}월`;

    const firstDow = new Date(viewY, viewM - 1, 1).getDay();
    const daysInMonth = new Date(viewY, viewM, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDow; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    while (cells.length < 42) cells.push(null);

    const frag = document.createDocumentFragment();
    cells.slice(0, 42).forEach((d) => {
      if (d === null) {
        const empty = document.createElement('span');
        empty.className = 'mh-day is-empty';
        empty.setAttribute('aria-hidden', 'true');
        frag.appendChild(empty);
        return;
      }
      const key = reserveDateKey(viewY, viewM, d);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mh-day';
      btn.textContent = String(d);
      btn.dataset.date = key;
      if (key < todayKey) {
        btn.classList.add('is-disabled');
        btn.disabled = true;
        btn.setAttribute('aria-disabled', 'true');
        btn.setAttribute('aria-label', `${viewM}월 ${d}일 (지난 날짜)`);
      } else {
        const dow = WEEKDAYS_KO[new Date(viewY, viewM - 1, d).getDay()];
        btn.setAttribute('aria-label', `${viewY}년 ${viewM}월 ${d}일 ${dow}요일`);
        btn.setAttribute('aria-pressed', key === selectedKey ? 'true' : 'false');
        if (key === selectedKey) btn.classList.add('is-selected');
        btn.addEventListener('click', () => selectDate(key));
      }
      frag.appendChild(btn);
    });

    calDays.textContent = '';
    calDays.appendChild(frag);

    const isCurrentMonth = viewY === now.getFullYear() && viewM === now.getMonth() + 1;
    const isMaxMonth = viewY === maxMonth.getFullYear() && viewM === maxMonth.getMonth() + 1;
    if (calPrev) calPrev.disabled = isCurrentMonth;
    if (calNext) calNext.disabled = isMaxMonth;
  }

  if (calPrev) {
    calPrev.addEventListener('click', () => {
      if (viewM === 1) { viewY -= 1; viewM = 12; } else { viewM -= 1; }
      renderCalendar();
    });
  }
  if (calNext) {
    calNext.addEventListener('click', () => {
      if (viewM === 12) { viewY += 1; viewM = 1; } else { viewM += 1; }
      renderCalendar();
    });
  }

  if (phoneEl) {
    phoneEl.addEventListener('input', () => {
      const digits = phoneEl.value.replace(/[^0-9]/g, '').slice(0, 11);
      if (digits !== phoneEl.value) phoneEl.value = digits;
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearError();

    const name = nameEl ? nameEl.value.trim() : '';
    const phone = phoneEl ? phoneEl.value.replace(/[^0-9]/g, '') : '';
    const timeEl = form.querySelector('input[name="visitTime"]:checked');

    if (!name) { showError('성함을 입력해 주세요.', nameEl); return; }
    if (!/^0\d{8,10}$/.test(phone)) {
      showError("연락처를 '-' 없이 숫자만 정확히 입력해 주세요. (예: 01012345678)", phoneEl);
      return;
    }
    if (!selectedKey) {
      showError('방문 날짜를 달력에서 선택해 주세요.');
      calDays.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (!timeEl) {
      showError('예약 시간을 선택해 주세요.');
      document.getElementById('reserveTime')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (!agreeEl || !agreeEl.checked) {
      showError('개인정보 수집·이용에 동의해 주세요.', agreeEl);
      return;
    }

    const [y, m, d] = selectedKey.split('-').map(Number);
    const dow = WEEKDAYS_KO[new Date(y, m - 1, d).getDay()];
    const dateText = `${selectedKey} (${dow})`;
    const timeText = timeEl.value;

    const formData = new FormData();
    formData.append(RESERVE_ENTRY.name, name);
    formData.append(RESERVE_ENTRY.phone, phone);
    formData.append(RESERVE_ENTRY.date, dateText);
    formData.append(RESERVE_ENTRY.time, timeText);
    formData.append(RESERVE_ENTRY.agree, RESERVE_AGREE_VALUE);

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = '접수 중...';
    }

    fetch(RESERVE_FORM_RESPONSE_URL, { method: 'POST', mode: 'no-cors', body: formData })
      .then(() => {
        form.hidden = true;
        if (doneEl) {
          if (doneSummary) {
            doneSummary.innerHTML =
              `<b>성함</b> ${escapeHtml(name)}<br>` +
              `<b>방문일시</b> ${escapeHtml(dateText)} ${escapeHtml(timeText)}<br>` +
              `<b>연락처</b> ${escapeHtml(phone)}`;
          }
          doneEl.hidden = false;
          doneEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      })
      .catch(() => {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = '방문예약 신청하기';
        }
        showError('접수 중 오류가 발생했습니다. 잠시 후 다시 시도하시거나 010-3204-0100로 전화 주세요.');
      });
  });

  renderCalendar();
  updateHint();
}

function escapeHtml(str){
  return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* =========================================================
  DOM Ready
========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  safe(() => { handleTopbarScroll(); });
  safe(() => { window.addEventListener('scroll', handleTopbarScroll, { passive: true }); });

  safe(() => { document.querySelector('[data-close-balloon]')?.addEventListener('click', hideBalloonDesktop); });
  safe(() => { document.querySelector('[data-close-balloon-mobile]')?.addEventListener('click', hideBalloonMobile); });

  safe(() => { initScrollRevealImages(); });
  safe(() => { initPromoPopup(); });
  safe(() => { initReservation(); });
});
