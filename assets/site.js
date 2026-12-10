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

// обрезка по словам: [data-clamp="N"] — не больше N строк, перед «…» нет короткого слова и пунктуации
(() => {
  const SHORT = new Set(['a', 'an', 'the', 'of', 'to', 'in', 'on', 'at', 'by', 'for', 'and', 'or', 'with', 'from', 'into', 'as', 'is', 'its', 'it', 'up', 'but', 'nor', 'so']);
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const html = s => esc(s).replace(/UNIT\./g, '<b class="u5">UNIT.</b>');
  const cut = (words, k) => {
    let p = words.slice(0, k);
    while (p.length > 1) {
      const w = p[p.length - 1].replace(/[.,;:–—-]+$/, '');
      if (!w || w.length <= 2 || SHORT.has(w.toLowerCase())) { p = p.slice(0, -1); continue; }
      p[p.length - 1] = w; break;
    }
    return p.join(' ') + '…';
  };
  const run = () => document.querySelectorAll('[data-clamp]').forEach(el => {
    if (!el.dataset.full) el.dataset.full = el.textContent.replace(/\s+/g, ' ').trim();
    const full = el.dataset.full, n = +el.dataset.clamp;
    if (!el.offsetParent) return;
    const lh = parseFloat(getComputedStyle(el).lineHeight);
    const lim = n * lh + 1;
    el.innerHTML = html(full);
    if (el.scrollHeight <= lim) return;
    const words = full.split(' ');
    let lo = 1, hi = words.length, best = 1;
    while (lo <= hi) { const m = (lo + hi) >> 1; el.innerHTML = html(cut(words, m)); if (el.scrollHeight <= lim) { best = m; lo = m + 1; } else hi = m - 1; }
    el.innerHTML = html(cut(words, best));
  });
  let t;
  const go = () => { clearTimeout(t); t = setTimeout(run, 50); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(run);
  addEventListener('resize', go);
})();
