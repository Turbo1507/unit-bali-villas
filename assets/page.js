(() => {
  const { $, $$, T, D, gallery } = window.App;
  // прилипающее меню разделов: подсветка текущего
  const st = $('#stk');
  if (st && 'IntersectionObserver' in window) {
    const L = $$('a[href^="#"]', st), S = L.map(a => $(a.getAttribute('href'))).filter(Boolean);
    const io = new IntersectionObserver(() => { let c = S[0]; for (const s of S) if (s.getBoundingClientRect().top < innerHeight * .4) c = s; L.forEach(a => { const on = a.getAttribute('href') === '#' + c.id; if (on && !a.classList.contains('on')) { const p = a.parentElement; if (p.scrollWidth > p.clientWidth) p.scrollTo({ left: a.offsetLeft - 16, behavior: 'smooth' }); } a.classList.toggle('on', on); }); }, { threshold: [0, .1, .25, .5, .75, 1] });
    S.forEach(s => io.observe(s));
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-cxg]')) gallery(D.cx.ph, 0, 'Black Sands Oasis'); });
  document.body.classList.add('has-bar');
  // нижняя панель повторяет кнопки первого экрана, поэтому ждёт, пока они уйдут
  const bar = $('.bar'), hero = $('.xh'); if (bar && hero && 'IntersectionObserver' in window) new IntersectionObserver(e => bar.classList.toggle('off', e[e.length - 1].isIntersecting), { rootMargin: '-120px 0px 0px' }).observe(hero);
})();
