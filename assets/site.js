(() => {
  const wip = document.getElementById('wip');
  let last = null;
  const open = () => { if (!wip) return; last = document.activeElement; wip.hidden = false; wip.classList.add('on'); document.body.style.overflow = 'hidden'; wip.querySelector('.btn').focus({ focusVisible: false }); };
  const close = () => { if (!wip) return; wip.classList.remove('on'); wip.hidden = true; document.body.style.overflow = ''; if (last) last.focus(); };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href="#wip"],[data-wip]');
    if (a) { e.preventDefault(); open(); return; }
    if (wip && (e.target === wip || e.target.closest('[data-close]'))) close();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && wip && wip.classList.contains('on')) close(); });
})();
