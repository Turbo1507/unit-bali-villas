(() => {
  const q = new URLSearchParams(location.search).get('lang');
  let l = q;
  try { if (q) localStorage.setItem('bv-lang', q); l = q || localStorage.getItem('bv-lang'); } catch (e) {}
  const d = document.documentElement;
  let w = 0; const vh = () => { if (innerWidth !== w) { w = innerWidth; d.style.setProperty('--vh', innerHeight / 100 + 'px'); } };
  vh(); addEventListener('resize', vh);
  d.classList.add('js');
  if (l === 'ru') { d.lang = 'ru'; d.classList.add('tr-wait'); setTimeout(() => d.classList.remove('tr-wait'), 1500); }
})();
