/* 같은 페이지 안의 카테고리 이동. 기존 app.js / 폼 처리와 독립적입니다. */
(() => {
  const header = document.getElementById('topbar');
  const nav = document.querySelector('.section-nav');
  if (!header || !nav) return;
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const targets = links.map(a => document.getElementById(a.hash.slice(1)));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function updateHeight() {
    document.documentElement.style.setProperty('--section-header-height', `${header.getBoundingClientRect().height}px`);
  }
  function mark(id) {
    links.forEach(a => {
      if (a.hash === `#${id}`) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  function move(target, smooth = true) {
    updateHeight();
    const y = target.getBoundingClientRect().top + window.scrollY - header.getBoundingClientRect().height - 12;
    window.scrollTo({ top: Math.max(0, y), behavior: smooth && !reducedMotion.matches ? 'smooth' : 'instant' });
  }
  links.forEach((link, i) => link.addEventListener('click', e => {
    const target = targets[i];
    if (!target || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    move(target); mark(target.id);
  }));
  let scheduled = false;
  function track() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      const line = header.getBoundingClientRect().height + 24;
      let current = '';
      // 방문예약은 기존 위치를 유지하므로 DOM 순서로 판단합니다.
      targets.filter(Boolean).sort((a,b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
        .forEach(t => { if (t.getBoundingClientRect().top <= line) current = t.id; });
      mark(current);
    });
  }
  window.addEventListener('scroll', track, {passive:true});
  window.addEventListener('resize', () => { updateHeight(); track(); });
  if ('ResizeObserver' in window) new ResizeObserver(updateHeight).observe(header);
  function fromHash() {
    const target = targets.find(t => t && `#${t.id}` === location.hash);
    if (target) move(target, false);
  }
  window.addEventListener('hashchange', fromHash);
  window.addEventListener('popstate', fromHash);
  window.addEventListener('load', fromHash);
  updateHeight(); track();
})();
