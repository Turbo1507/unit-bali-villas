(() => {
  const { $, $$, T } = window.App, h = $('#hero'); if (!h) return;
  const im = $$('img', h), dots = $$('.dots i'), cap = $('#hero-c');
  const C = ['Black Sands Oasis, living room of a villa', 'Black Sands Oasis, the reception at sunset', 'Black Sands Oasis, a lane between the villas'];
  let i = 0;
  const go = () => { i = (i + 1) % im.length; im.forEach((x, k) => x.classList.toggle('on', k === i)); dots.forEach((d, k) => d.classList.toggle('on', k === i)); cap.textContent = T(C[i]); };
  addEventListener('load', () => { im.forEach(x => { if (x.dataset.src) x.src = x.dataset.src; }); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => { if (!document.hidden) go(); }, 5500); });
})();
