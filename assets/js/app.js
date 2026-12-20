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
  DOM Ready
========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  safe(() => { handleTopbarScroll(); });
  safe(() => { window.addEventListener('scroll', handleTopbarScroll, { passive: true }); });

  safe(() => { document.querySelector('[data-close-balloon]')?.addEventListener('click', hideBalloonDesktop); });
  safe(() => { document.querySelector('[data-close-balloon-mobile]')?.addEventListener('click', hideBalloonMobile); });

  safe(() => { initScrollRevealImages(); });
});
