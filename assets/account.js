(() => {
  const A = window.App, { $, $$, T, RU, I, esc, store } = A;
  const date = s => new Date(s).toLocaleDateString(RU ? 'ru-RU' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  // избранное
  const fav = $('#favs');
  if (fav) {
    let sort = 'added';
    const draw = () => {
      let l = A.favs.map(A.byId).filter(Boolean);
      if (sort === 'cheap') l = [...l].sort((a, b) => (A.onSale(a) ? 0 : 1) - (A.onSale(b) ? 0 : 1) || (a.usd || a.rent) - (b.usd || b.rent));
      $('#fav-n').textContent = A.nProps(l.length); $('#fav-tools').hidden = !l.length;
      fav.innerHTML = l.length ? l.map(o => A.card(o)).join('') : `<div class="empty"><h2 class="t h4">${T('No saved properties yet')}</h2><p class="t p16 mu">${T('Tap the heart on a property card and it will appear here')}</p><div class="empty-b"><a class="btn btn-44 btn-blue" href="catalog.html">${T('Open the catalog')}</a></div></div>`;
      const c = $('#cmp'); c.hidden = l.length < 2;
      if (l.length > 1) { const x = l.slice(0, 4), R = (k, f) => `<tr><th scope="row">${T(k)}</th>${x.map(o => `<td>${f(o)}</td>`).join('')}</tr>`; $('#cmp-t').innerHTML = `<thead><tr><td></td>${x.map(o => `<th scope="col"><a href="listing.html?id=${o.id}"><span class="ph"><img src="${A.ph(o.ph[0])}" alt=""></span>${esc(A.title(o))}</a></th>`).join('')}</tr></thead><tbody>${R('Price', o => `<b>${A.now(o) === 'rent' || !o.usd ? `${A.main(o.rent)} ${A.perT(o)}` : A.main(o.usd)}</b>`)}${R('Status', o => T(A.label(o)))}${R('Price per m²', o => (o.usd ? A.main(o.usd / o.area) : '–'))}${R('Area', o => A.area(o.area))}${R('Bedrooms', o => (A.rooms(o) ? o.beds || T('Studio') : '–'))}${R('Bathrooms', o => (A.rooms(o) ? o.baths : '–'))}${R('Private pool', o => T(o.pool ? 'Yes' : 'No'))}</tbody>`; }
      A.syncFav(); A.clamp(fav);
    };
    $('#fav-sort').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sort = b.dataset.s; draw(); });
    document.addEventListener('bv:fav', draw); draw();
  }

  // кабинет покупателя: заявки и профиль
  const acc = $('#acc');
  if (acc) {
    const ST = { sent: 'Saved', work: 'In progress', done: 'Answered', closed: 'Closed' }, CH = { wa: 'WhatsApp', tel: 'Phone', mail: 'Email' };
    const show = () => { let h = location.hash.slice(1); if (!$(`[data-pane="${/^[a-z]+$/.test(h) ? h : 'x'}"]`)) h = 'requests'; $$('[data-tab]').forEach(a => { const on = a.dataset.tab === h; a.classList.toggle('on', on); a.setAttribute('aria-current', on ? 'page' : 'false'); }); $$('[data-pane]').forEach(p => { p.hidden = p.dataset.pane !== h; }); };
    const reqs = () => { const l = store.get('req', []); $('#reqs').innerHTML = l.length ? l.map((r, i) => { const o = A.byId(r.id); return `<li class="rq">${o ? `<a class="ph rq-ph" href="listing.html?id=${o.id}" tabindex="-1" aria-hidden="true"><img src="${A.ph(o.ph[0])}" alt=""></a>` : `<span class="rq-ph rq-no">${I('mail', 'ic24')}</span>`}<div class="rq-m"><h3 class="t p16 u5">${o ? `<a href="listing.html?id=${o.id}">${esc(A.title(o))}</a>` : T('General question')}</h3><p class="t p14 mu">${o ? T(r.deal === 'rent' ? 'Rent' : 'Buy') + ', ' : ''}${T(CH[r.ch])}</p>${r.msg ? `<p class="t p14">${esc(r.msg)}</p>` : ''}</div><span class="t p14 mu rq-d">${date(r.at)}</span><span class="tag">${T(ST[r.st])}</span><button class="btn btn-44 btn-white" type="button" data-lead="${r.id}" data-deal="${r.deal}">${T('Repeat request')}</button></li>`; }).join('') : `<li class="empty"><h2 class="t h4">${T('No requests yet')}</h2><p class="t p16 mu">${T('Ask about a property and the request will appear here with its status')}</p><div class="empty-b"><a class="btn btn-44 btn-blue" href="catalog.html">${T('Open the catalog')}</a></div></li>`; };
    const srch = () => { const l = store.get('search', []); $('#srch').innerHTML = l.length ? l.map((r, i) => `<li class="rq"><span class="rq-ph rq-no">${I('search', 'ic24')}</span><div class="rq-m"><h3 class="t p16 u5"><a href="catalog.html${esc(r.q)}">${T('Saved search')}</a></h3><p class="t p14 mu">${r.t ? esc(r.t) : T('All properties')}</p></div><span class="t p14 mu rq-d">${date(r.at)}</span><button class="btn btn-44 btn-white" type="button" data-del="${i}">${T('Delete')}</button></li>`).join('') : `<li class="empty"><h2 class="t h4">${T('No saved searches')}</h2><p class="t p16 mu">${T('Set the filters in the catalog and press Save search')}</p><div class="empty-b"><a class="btn btn-44 btn-blue" href="catalog.html">${T('Open the catalog')}</a></div></li>`; };
    $('#srch').addEventListener('click', e => { const b = e.target.closest('[data-del]'); if (!b) return; const l = store.get('search', []); l.splice(+b.dataset.del, 1); store.set('search', l); srch(); });
    const pf = $('#prof'), p = store.get('me', {}); ['name', 'tel', 'mail'].forEach(k => { pf.elements[k].value = p[k] || ''; }); ['n1', 'n2'].forEach(k => { pf.elements[k].checked = !!p[k]; });
    pf.addEventListener('submit', e => { e.preventDefault(); const f = pf.elements; const r = [A.err(f.name, f.name.value.trim() ? '' : 'Enter your name'), A.err(f.tel, !f.tel.value.trim() || A.phone(f.tel.value) ? '' : A.TEL), A.err(f.mail, !f.mail.value || /^\S+@\S+\.\S{2,}$/.test(f.mail.value) ? '' : 'Enter an email like name@example.com')]; if (r.includes(false)) return; store.set('me', { name: f.name.value.trim(), tel: f.tel.value.trim(), mail: f.mail.value.trim(), n1: f.n1.checked, n2: f.n2.checked }); A.toast('Changes saved'); });
    addEventListener('hashchange', show); show(); reqs(); srch(); document.addEventListener('bv:req', reqs);
  }

  // кабинет продавца: таблица, два независимых статуса, показатели
  const sel = $('#sell');
  if (sel) {
    let q = '', tab = 'all', n = 10;
    const MOD = { review: 'In review', live: 'Live', back: 'Needs changes', no: 'Rejected' };
    const opt = (o, k, v) => { const S = k === 'sale' ? [['active', 'Active'], ['paused', 'Paused'], ['sold', 'Sold']] : [['active', 'Active'], ['paused', 'Paused'], ['rented', 'Rented']]; return `<label class="st st-${v}"><span class="sr">${T(k === 'sale' ? 'Sale status' : 'Rent status')}</span><select data-st="${k}" data-id="${o.id}">${S.map(([a, b]) => `<option value="${a}"${a === v ? ' selected' : ''}>${T(b)}</option>`).join('')}</select>${I('chev', 'ic16')}</label>`; };
    const demo = !A.acct || A.acct.demo, own = A.all.filter(o => demo || o.mine);
    const cur = o => ({ ...o, ...(A.stat[o.id] || {}) });
    const draw = () => {
      const H = store.get('hits', {}); let l = own.map(cur); const has = l.length;
      const C = { all: l.length, live: l.filter(o => (!o.mine || o.mod === 'live') && (A.onSale(o) || A.onRent(o))).length, review: l.filter(o => o.mine && o.mod !== 'live').length, off: l.filter(o => (!o.mine || o.mod === 'live') && !A.onSale(o) && !A.onRent(o)).length };
      $$('[data-stab]').forEach(b => { b.classList.toggle('on', b.dataset.stab === tab); $('span', b).textContent = C[b.dataset.stab]; });
      if (tab === 'live') l = l.filter(o => (!o.mine || o.mod === 'live') && (A.onSale(o) || A.onRent(o)));
      if (tab === 'review') l = l.filter(o => o.mine && o.mod !== 'live');
      if (tab === 'off') l = l.filter(o => (!o.mine || o.mod === 'live') && !A.onSale(o) && !A.onRent(o));
      if (q) l = l.filter(o => (A.title(o) + ' ' + o.t).toLowerCase().includes(q));
      const sum = k => own.reduce((s, o) => s + ((H[o.id] || {})[k] || 0), 0);
      $('#kpi').innerHTML = [[C.live, 'Live listings'], [sum('v'), 'Views'], [sum('c'), 'Contact clicks'], [sum('r'), 'Requests']].map(([v, t]) => `<div class="kp"><b class="t">${v}</b><span class="t p14 mu">${T(t)}</span></div>`).join('');
      sel.innerHTML = l.length ? l.slice(0, n).map(o => { const h = H[o.id] || { v: 0, c: 0, r: 0 }; const rent = o.deal !== 'sale', sale = o.deal !== 'rent', mod = o.mine && o.mod !== 'live'; return `<li class="sr-r"><a class="ph sr-ph" href="listing.html?id=${o.id}" tabindex="-1" aria-hidden="true"><img src="${A.ph(o.ph[0])}" alt="" loading="lazy"></a><div class="sr-m"><h3 class="t p16 u5"><a href="listing.html?id=${o.id}">${esc(A.title(o))}</a></h3><p class="t p14 mu">${o.bso ? 'Black Sands Oasis' : A.place(o)}</p>${o.vip ? `<p class="t p14">${T('Private')}, <button class="t p14 u5 sr-cp" type="button" data-cp="${o.id}">${T('copy link')}</button></p>` : ''}${o.note ? `<p class="t p14 sr-note">${esc(o.note)}</p>` : ''}</div><p class="sr-p">${sale ? `<b class="t p16 u5">${A.main(o.usd)}</b>` : ''}${rent ? `<span class="t p14">${A.main(o.rent)} ${A.perT(o)}</span>` : ''}</p>${mod ? `<div class="sr-s"><span class="tag tag-${o.mod}">${T(MOD[o.mod])}</span></div>` : `<div class="sr-s">${sale ? `<span class="t p12 mu">${T('Sale')}</span>${opt(o, 'sale', o.sale)}` : ''}${rent ? `<span class="t p12 mu">${T('Rent')}</span>${opt(o, 'rentSt', o.rentSt)}` : ''}</div>`}<dl class="sr-h"><div><dt class="t p12 mu">${T('Views')}</dt><dd class="t p16">${h.v}</dd></div><div><dt class="t p12 mu">${T('Clicks')}</dt><dd class="t p16">${h.c}</dd></div><div><dt class="t p12 mu">${T('Requests')}</dt><dd class="t p16">${h.r}</dd></div></dl><div class="sr-a">${o.mine ? `<a class="btn btn-44 btn-white" href="add.html?id=${o.id}">${T('Edit')}</a>` : `<a class="btn btn-44 btn-white" href="listing.html?id=${o.id}">${T('Open')}</a>`}</div></li>`; }).join('') : !has ? `<li class="empty"><h2 class="t h4">${T('No properties yet')}</h2><p class="t p16 mu">${T('Add a villa, apartment, house or land, it takes five short steps')}</p><div class="empty-b"><a class="btn btn-44 btn-blue" href="add.html">${T('Add a property')}</a></div></li>` : `<li class="empty"><h2 class="t h4">${T('Nothing here yet')}</h2><p class="t p16 mu">${T('Listings with this status will appear here')}</p></li>`;
      const m = $('#sell-m'); m.hidden = l.length <= n; $('#sell-t').hidden = !C.review;
    };
    sel.addEventListener('change', e => { const s = e.target; if (!s.dataset.st) return; A.stat[s.dataset.id] = { ...(A.stat[s.dataset.id] || {}), [s.dataset.st]: s.value }; store.set('stat', A.stat); draw(); A.toast('Status updated, the catalog is refreshed'); });
    sel.addEventListener('click', e => { const b = e.target.closest('[data-cp]'); if (!b) return; const u = new URL(`listing.html?id=${b.dataset.cp}`, location.href).href; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => A.toast('Link copied'), () => A.toast('Could not copy, open the listing and copy its address')); });
    $('#csv').addEventListener('click', () => {
      const H = store.get('hits', {}), q = v => { const s = String(v ?? ''); return `"${(/^[=+\-@]/.test(s) ? "'" : '') + s.replace(/"/g, '""')}"`; };
      const L = [['Name', 'Type', 'Sale price, USD', 'Rent, USD', 'Status', 'Views', 'Contact clicks', 'Requests'].map(T), ...own.map(cur).map(o => { const h = H[o.id] || {}; return [A.title(o), T(o.type[0].toUpperCase() + o.type.slice(1)), o.usd || '', o.rent || '', T(o.mine && o.mod !== 'live' ? MOD[o.mod] : A.label(o)), h.v || 0, h.c || 0, h.r || 0]; })];
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\uFEFF' + L.map(r => r.map(q).join(';')).join('\r\n')], { type: 'text/csv' })); a.download = 'bali-villas.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    });
    $('#sell-q').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); n = 10; draw(); });
    document.addEventListener('click', e => { const b = e.target.closest('[data-stab]'); if (b) { tab = b.dataset.stab; n = 10; draw(); } if (e.target.closest('#sell-m button')) { n += 10; draw(); } });
    draw();
  }

  // модерация: выбор пачкой, отказ только с комментарием
  const mod = $('#mod');
  if (mod) {
    const pick = new Set();
    const list = () => store.get('mine', []).filter(o => o.mod === 'review');
    const checks = o => [[o.ph.length >= 3, 'At least 3 photos'], [!!(o.type && o.area && o.area2 && (o.usd || o.rent)), 'Required fields are filled'], [(o.usd ? o.usd >= 1000 && o.usd <= 1e8 : true) && (o.usd || o.rent) > 0, 'Price in a reasonable range'], [(o.about || '').length >= 100, 'Description from 100 characters'], [!!o.tel, 'Contacts are filled']];
    const draw = () => {
      const l = list(); [...pick].forEach(i => { if (!l.some(o => o.id === i)) pick.delete(i); });
      $('#mod-n').textContent = A.nProps(l.length); const a = $('#mod-all'); a.checked = l.length > 0 && pick.size === l.length; a.indeterminate = pick.size > 0 && pick.size < l.length; $('#mod-bar').hidden = !l.length; $$('#mod-bar [data-m]').forEach(b => { b.disabled = !pick.size; }); $('#mod-p').textContent = pick.size ? (RU ? `Выбрано: ${pick.size}` : `${pick.size} selected`) : T('Select all');
      mod.innerHTML = l.length ? l.map(o => `<li class="mo"><label class="chk"><input type="checkbox" data-pick="${o.id}"${pick.has(o.id) ? ' checked' : ''}><span class="sr">${T('Select')} ${esc(o.t)}</span></label><span class="ph mo-ph"><img src="${A.ph(o.ph[0])}" alt=""></span><div class="sr-m"><h3 class="t p16 u5"><a href="listing.html?id=${o.id}">${esc(o.t)}</a></h3><p class="t p14 mu">${A.place(o)}, ${date(o.pub)}${o.vip ? `, ${T('Private')}` : ''}</p><p class="t p16 u5">${[o.usd && A.main(o.usd), o.rent && `${A.main(o.rent)} ${A.perT(o)}`].filter(Boolean).join(', ')}</p><p class="t p14 mu mo-w">${esc(o.who)}, ${esc(o.tel)}</p><a class="t p14 u5 mo-l" href="listing.html?id=${o.id}">${RU ? `Проверить страницу, фото: ${o.ph.length}` : `Check the page, ${o.ph.length} photos`}</a></div><ul class="mo-c">${checks(o).map(([ok, t]) => `<li class="${ok ? 'ok' : 'bad'}">${I(ok ? 'check' : 'close', 'ic16')}<span>${T(t)}</span></li>`).join('')}</ul><div class="mo-a"><button class="btn btn-44 btn-blue" type="button" data-m="live" data-id="${o.id}">${T('Approve')}</button><button class="btn btn-44 btn-white" type="button" data-m="back" data-id="${o.id}">${T('Return')}</button><button class="btn btn-44 btn-white" type="button" data-m="no" data-id="${o.id}">${T('Reject')}</button></div></li>`).join('') : `<li class="empty"><h2 class="t h4">${T('The queue is empty')}</h2><p class="t p16 mu">${T('New listings appear here right after the owner submits them')}</p><div class="empty-b"><a class="btn btn-44 btn-white" href="add.html">${T('Add a test listing')}</a></div></li>`;
    };
    const apply = (ids, st, note = '') => { const m = store.get('mine', []).map(o => (ids.includes(o.id) ? { ...o, mod: st, note, pub: new Date().toISOString().slice(0, 19) } : o)); store.set('mine', m); ids.forEach(i => pick.delete(i)); draw(); A.toast(st === 'live' ? 'Approved' : st === 'no' ? 'Listing rejected' : 'Sent back to the owner'); };
    document.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; const ids = b.dataset.id ? [b.dataset.id] : [...pick]; if (!ids.length) return; if (b.dataset.m === 'live') { apply(ids, 'live'); return; } const m = A.modal(`${A.head(b.dataset.m === 'no' ? 'Reject the listing' : 'Return for changes', T('The owner will see this comment'))}<form class="lead" id="why" novalidate><div class="f"><label class="t p14 u5" for="wy">${T('Comment')}</label><div class="fld fld-a"><textarea id="wy" name="msg" rows="4"></textarea></div><p class="err" hidden></p></div><button class="btn btn-blue btn-block" type="submit">${T('Send')}</button></form>`, 'mdl-s'); $('#why', m).addEventListener('submit', v => { v.preventDefault(); const t = v.target.elements.msg; if (!A.err(t, t.value.trim() ? '' : 'Explain what needs to change')) { t.focus(); return; } A.shut(); apply(ids, b.dataset.m, t.value.trim()); }); });
    document.addEventListener('change', e => { const i = e.target; if (i.dataset.pick) { i.checked ? pick.add(i.dataset.pick) : pick.delete(i.dataset.pick); draw(); } if (i.id === 'mod-all') { list().forEach(o => (i.checked ? pick.add(o.id) : pick.delete(o.id))); draw(); } });
    draw();
  }
})();
