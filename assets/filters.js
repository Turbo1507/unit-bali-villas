(() => {
  const $ = (s, r = document) => r.querySelector(s);
  let openPop = null;
  const shutPop = () => { if (openPop) { openPop.hidden = true; const t = document.querySelector(`[aria-controls="${openPop.id}"]`); if (t) t.setAttribute('aria-expanded', 'false'); openPop = null; } };
  const af = $('#all-filters');
  const shutAf = () => { if (af && !af.hidden) { af.hidden = true; document.body.style.overflow = ''; } };
  document.addEventListener('click', e => {
    const t = e.target;
    const pt = t.closest('[data-pop]');
    if (pt) {
      const p = document.getElementById(pt.dataset.pop);
      const was = openPop === p;
      shutPop();
      if (!was && p) { pt.parentElement.appendChild(p); p.hidden = false; pt.setAttribute('aria-controls', p.id); pt.setAttribute('aria-expanded', 'true'); openPop = p; }
      return;
    }
    if (t.closest('[data-af]')) { shutPop(); if (af) { af.hidden = false; document.body.style.overflow = 'hidden'; } return; }
    const ch = t.closest('.chip:not(a)');
    if (ch && ch.tagName === 'BUTTON' && !ch.hasAttribute('data-wip') && !ch.hasAttribute('data-rm')) {
      const g = ch.closest('.chips');
      if (g && g.hasAttribute('data-one')) { const was = ch.classList.contains('on'); g.querySelectorAll('.chip').forEach(c => c.classList.remove('on')); if (!was) ch.classList.add('on'); }
      else ch.classList.toggle('on');
      return;
    }
    const sb = t.closest('.seg button');
    if (sb) { sb.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === sb))); return; }
    const rm = t.closest('[data-rm]');
    if (rm) { rm.remove(); return; }
    if (t.closest('[data-clear]')) {
      const box = t.closest('.pop-f, .af, .applied') || document;
      box.querySelectorAll('.chip.on').forEach(c => c.classList.remove('on'));
      box.querySelectorAll('input[type=checkbox]').forEach(c => { c.checked = false; });
      box.querySelectorAll('input[type=text],input[type=search]').forEach(c => { c.value = ''; });
      box.querySelectorAll('[data-rm]').forEach(c => c.remove());
      return;
    }
    if (t.closest('[data-shut]')) { shutPop(); shutAf(); return; }
    if (af && t === af) { shutAf(); return; }
    if (openPop && !t.closest('.pop-f')) shutPop();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { shutPop(); shutAf(); } });
})();
