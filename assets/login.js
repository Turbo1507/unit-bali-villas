(() => {
  const show = id => {
    document.querySelectorAll('.auth-p').forEach(p => { p.hidden = p.id !== 'p-' + id; });
    const p = document.getElementById('p-' + id);
    const f = p && p.querySelector('input:not([type=checkbox])');
    if (f) f.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  };
  const A = window.App;
  const byHash = () => { const h = location.hash.slice(1); if (['seller', 'reset', 'buyer'].includes(h)) show(h); };
  byHash();
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-go]');
    if (g) { e.preventDefault(); show(g.dataset.go); return; }
    const sb = e.target.closest('.seg button');
    if (sb) sb.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === sb)));
  });
  document.addEventListener('click', e => { if (e.target.closest('[data-test]')) { A.store.set('newSeller', false); A.store.set('acct', { role: 'buyer', demo: true }); } if (e.target.closest('[data-soon]')) A.toast('Available after launch'); });
  document.addEventListener('change', e => {
    if (!e.target.matches('[data-accept]')) return;
    const b = e.target.closest('form').querySelector('[data-submit]');
    b.classList.toggle('btn-dis', !e.target.checked);
  });
  document.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, id = f.id;
    const enter = role => { A.store.set('acct', { role, demo: !A.store.get('newSeller', false) }); location.href = role === 'seller' ? 'seller.html' : 'account.html'; };
    if (id === 'p-signin') { const i = document.getElementById('in-id'); if (A.err(i, i.value.trim() ? '' : 'Enter your email or ID')) show('code'); else i.focus(); return; }
    if (id === 'p-code') { const i = document.getElementById('c-c'); if (A.err(i, /^\d{6}$/.test(i.value) ? '' : 'Six digits')) enter(A.store.get('role', 'buyer')); else i.focus(); return; }
    if (id === 'p-reset') { const i = document.getElementById('r-m'); if (A.err(i, /^\S+@\S+\.\S{2,}$/.test(i.value) ? '' : 'Enter an email like name@example.com')) { A.toast('Test version: letters are not sent yet'); show('signin'); } else i.focus(); return; }
    if (id === 'p-buyer' || id === 'p-seller') {
      const need = [...f.querySelectorAll('input[type=text],input[type=tel]')]; const bad = need.filter(i => !A.err(i, (i.type === 'tel' ? /^[\d\s()-]+$/.test(i.value.trim()) && /^0?[1-9]\d{7,12}$/.test(i.value.replace(/\D/g, '')) : i.id === 's-nib' ? /^\d{13}$/.test(i.value.replace(/\s/g, '')) : i.value.trim()) ? '' : i.type === 'tel' ? 'Enter a phone number' : i.id === 's-nib' ? 'NIB has 13 digits' : 'Fill in this field'));
      if (bad.length) { bad[0].focus(); return; }
      const ac = f.querySelector('[data-accept]'); if (!ac.checked) { A.toast('Accept the terms to continue'); ac.focus(); return; }
      A.store.set('newSeller', id === 'p-seller'); A.store.set('role', id === 'p-seller' ? 'seller' : 'buyer'); show('code');
    }
  });
  window.addEventListener('hashchange', byHash);
})();
