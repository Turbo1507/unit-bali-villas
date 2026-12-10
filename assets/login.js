(() => {
  const show = id => {
    document.querySelectorAll('.auth-p').forEach(p => { p.hidden = p.id !== 'p-' + id; });
    const p = document.getElementById('p-' + id);
    const f = p && p.querySelector('input:not([type=checkbox])');
    if (f) f.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  };
  if (location.hash === '#seller') show('seller');
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-go]');
    if (g) { e.preventDefault(); show(g.dataset.go); return; }
    const sb = e.target.closest('.seg button');
    if (sb) sb.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === sb)));
  });
  document.addEventListener('change', e => {
    if (!e.target.matches('[data-accept]')) return;
    const b = e.target.closest('form').querySelector('[data-submit]');
    b.classList.toggle('btn-dis', !e.target.checked);
  });
  document.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.id === 'p-signin') { show('buyer'); return; }
    document.querySelector('a[href="#wip"]').click();
  });
  window.addEventListener('hashchange', () => { if (location.hash === '#seller') show('seller'); });
})();
