(() => {
  const A = window.App, { $, $$, T, RU, F } = A;
  const home = $('.search'), box = $('[data-results]') || document.createElement('div'); if (!home && !box.isConnected) return;
  const isMap = box.dataset.results === 'map', FIRST = isMap ? 999 : +(box.dataset.step || 10), STEP = 10;
  let shown = Math.max(FIRST, (history.state && history.state.n) || 0);
  const NAME = { type: { villa: 'Villa', apartment: 'Apartment', house: 'House', land: 'Land', commercial: 'Commercial', studio: 'Studio', penthouse: 'Penthouse', sky: 'Sky villa', std: 'Standard villa' }, area: A.AREAS, own: { leasehold: 'Leasehold', freehold: 'Freehold' }, status: { ready: 'Ready', building: 'Under construction' }, am: { pool: 'Private pool', ocean: 'Ocean view', furnished: 'Furnished', parking: 'Parking' }, proj: { bso: 'Black Sands Oasis' }, sort: { new: 'Newest first', cheap: 'Cheapest first', dear: 'Most expensive first', big: 'Largest first' } };
  const LBL = { type: 'Property type', area: 'Bali area', own: 'Ownership', beds: 'Bedrooms', status: 'Status' };
  const bed = b => (b === '0' ? T('Studio') : b === '4' ? (RU ? '4+ спальни' : '4+ bedrooms') : A.nBeds(+b));
  const money = n => (A.cur === 'usd' ? A.usd(n) : A.idr(n));
  const priceLbl = () => (F.min && F.max ? `${money(F.min)} ${RU ? 'до' : 'to'} ${money(F.max)}` : F.min ? `${RU ? 'от' : 'from'} ${money(F.min)}` : F.max ? `${RU ? 'до' : 'up to'} ${money(F.max)}` : '');
  const lbl = k => {
    if (k === 'price') return priceLbl() || T('Price');
    if (k === 'sort') return T(NAME.sort[F.sort]);
    const v = F[k];
    if (Array.isArray(v)) return !v.length ? T(LBL[k]) : v.length === 1 ? (k === 'beds' ? bed(v[0]) : T(NAME[k][v[0]] || v[0])) : `${T(LBL[k])}: ${v.length}`;
    return v ? T(NAME[k][v]) : T(LBL[k]);
  };
  const active = () => {
    const r = [];
    for (const k of ['type', 'area', 'beds', 'am', 'proj']) F[k].forEach(v => r.push([k, v, k === 'beds' ? bed(v) : T((NAME[k] || {})[v] || v)]));
    for (const k of ['own', 'status']) if (F[k]) r.push([k, F[k], T(NAME[k][F[k]])]);
    if (F.min || F.max) r.push(['price', '', priceLbl()]);
    if (F.amin || F.amax) r.push(['size', '', F.amin && F.amax ? `${F.amin} ${RU ? 'до' : 'to'} ${A.area(F.amax)}` : F.amin ? `${RU ? 'от' : 'from'} ${A.area(F.amin)}` : `${RU ? 'до' : 'up to'} ${A.area(F.amax)}`]);
    return r;
  };
  const empty = () => {
    const rent = F.deal === 'rent', any = active().length;
    const t = rent && !any ? 'No rentals published yet' : 'Nothing matches these filters';
    // подсказываем фильтр, снятие которого вернёт больше всего объектов
    let best = null;
    for (const [k, v, n] of active()) { const g = { ...F, type: [...F.type], area: [...F.area], beds: [...F.beds], am: [...F.am], proj: [...F.proj] }; if (k === 'price') { g.min = 0; g.max = 0; } else if (k === 'size') { g.amin = 0; g.amax = 0; } else if (Array.isArray(g[k])) g[k] = g[k].filter(x => x !== v); else g[k] = ''; const c = A.find(g).length; if (c && (!best || c > best[2])) best = [k, v, c, n]; }
    return `<div class="empty"><h2 class="t h4">${T(t)}</h2><p class="t p16 mu">${T(rent && !any ? 'Rentals appear here as soon as owners publish them. Save the search to come back to it later' : best ? 'Remove one filter or save the search to come back to it later' : 'There are no such listings yet. Save the search to come back to it later')}</p><div class="empty-b">${best ? `<button class="btn btn-44 btn-blue" type="button" data-f="${best[0]}" data-v="${best[1]}">${RU ? `Убрать «${best[3]}», ${A.nProps(best[2])}` : `Remove ${best[3]}, ${A.nProps(best[2])}`}</button>` : ''}${rent && !any ? `<button class="btn btn-44 btn-blue" type="button" data-f="deal" data-v="buy">${T('See properties for sale')}</button>` : ''}<button class="btn btn-44 btn-white" type="button" data-save>${T('Save search')}</button></div></div>`;
  };
  const mini = o => { const r = F.deal === 'rent' || !A.onSale(o); return `<article class="mc" data-mc="${o.id}"><span class="ph mc-ph"><img src="${A.ph(o.ph[0])}" alt="" loading="lazy"></span>${A.tagOf(o, 'mc-st')}<div class="mc-i"><p class="mc-p"><span class="t mc-pr">${A.main(r ? o.rent : o.usd)}</span><span class="t p14 mu">${r ? A.perT(o) : A.alt(o.usd)}</span></p>${o.bso ? '<p class="t p14 u5 mu">Black Sands Oasis</p>' : ''}<h3 class="t p16 u5"><a class="lc-go" href="listing.html?id=${o.id}">${A.esc(A.title(o))}</a></h3><p class="t p14">${A.rooms(o) ? A.nBeds(o.beds) + ', ' : ''}${A.area(o.area)}</p><p class="lc-loc">${A.I('pin', 'ic16')}<span class="t p14">${A.place(o)}</span></p></div>${A.favBtn(o)}</article>`; };
  const H1 = () => {
    const ty = F.type.length === 1 ? F.type[0] : '';
    const en = { villa: 'Villas', apartment: 'Apartments', house: 'Houses', land: 'Land', commercial: 'Commercial property', studio: 'Studios', penthouse: 'Penthouses', sky: 'Sky villas', std: 'Villas' }[ty] || 'Property';
    return T(`${en}${{ all: '', buy: ' for sale', rent: ' for rent' }[F.deal]} in Bali`);
  };
  // готовые диапазоны цены: свои для продажи и аренды, круглые в выбранной валюте
  const chips = () => {
    const usd = A.cur === 'usd', rent = F.deal === 'rent', S = usd ? (rent ? [1500, 3000, 5000] : [150000, 300000, 500000]) : rent ? [25e6, 50e6, 100e6] : [3e9, 5e9, 1e10], u = v => (usd ? v : Math.round(v / A.D.fx.usd_idr * 100) / 100), m = v => (usd ? A.usd(v) : A.rp(v));
    const two = (a, b) => (usd ? `${A.usd(a)}–${A.grp(b)}` : RU ? `${a / (rent ? 1e6 : 1e9)}–${A.rp(b)}` : `Rp\u00A0${a / (rent ? 1e6 : 1e9)}–${A.rp(b).slice(3)}`);
    return [[0, u(S[0]), `${RU ? 'До' : 'Up to'} ${m(S[0])}`], [u(S[0]), u(S[1]), two(S[0], S[1])], [u(S[1]), u(S[2]), two(S[1], S[2])], [u(S[2]), 0, `${RU ? 'От' : 'From'} ${m(S[2])}`]].map(([a, b, t]) => `<button class="chip" type="button" data-f="price" data-v="${a}-${b}">${t}</button>`).join('');
  };
  const render = () => {
    const l = A.find(F), n = l.length;
    box.innerHTML = n ? l.slice(0, shown).map(o => (isMap ? mini(o) : A.card(o, { noDev: box.dataset.dev === '0' }))).join('') : empty();
    const h = $('[data-h1]'); if (h) { h.textContent = H1(); document.title = h.textContent + ' | UNIT. BALI VILLAS'; }
    const ld = $('[data-sub]'); if (ld && F.type.length) ld.textContent = T(n ? 'Prices in USD and IDR' : 'No listings of this type yet, owners can add the first one');
    $$('[data-n]').forEach(e => { if (!e.closest('[data-card]')) e.textContent = A.nProps(n); });
    $$('[data-show]').forEach(e => { e.textContent = A.showN(n); });
    $$('[data-lbl]').forEach(e => { e.textContent = lbl(e.dataset.lbl); const k = e.dataset.lbl, s = e.closest('.sel'); if (s && k !== 'sort') s.classList.toggle('on', k === 'price' ? !!(F.min || F.max) : Array.isArray(F[k]) ? !!F[k].length : !!F[k]); });
    const ac = active();
    $$('[data-cnt]').forEach(e => { e.textContent = ac.length; e.hidden = !ac.length; });
    $$('[data-applied]').forEach(e => { e.innerHTML = ac.length ? ac.map(([k, v, t]) => `<button class="chip on" type="button" data-f="${k}" data-v="${v}">${A.esc(t)}${A.I('close')}</button>`).join('') + `<button class="btn btn-44 btn-white" type="button" data-reset>${T('Clear all')}</button><button class="btn btn-44 btn-white" type="button" data-save>${T('Save search')}</button>` : ''; e.hidden = !ac.length; });
    $$('[data-pchips]').forEach(e => { e.innerHTML = chips(); });
    $$('[data-f=am]').forEach(e => { e.hidden = !A.items.some(o => o[e.dataset.v]) && !F.am.includes(e.dataset.v); });
    $$('[data-f]').forEach(e => {
      const { f, v } = e.dataset; if (e.closest('[data-applied],.empty')) return;
      const on = Array.isArray(F[f]) ? (v === '' ? !F[f].length : F[f].includes(v)) : f === 'price' ? `${F.min}-${F.max}` === v : F[f] === v;
      if (e.matches('input')) e.checked = on; else if (e.closest('.seg')) e.setAttribute('aria-pressed', String(on)); else { e.classList.toggle('on', on); e.setAttribute('aria-pressed', String(on)); }
    });
    const k = A.cur === 'usd' ? 1 : A.D.fx.usd_idr, rd = A.cur === 'usd' ? 1 : 1000;
    $$('[data-size]').forEach(e => { if (document.activeElement !== e) e.value = F[e.dataset.size] || ''; });
    $$('[data-price]').forEach(e => { if (document.activeElement === e) return; const x = F[e.dataset.price]; e.value = x ? A.grp(Math.round(x * k / rd) * rd) : ''; });
    const m = $('[data-morebox]'); if (m) { const rest = n - shown; m.hidden = rest <= 0; const b = $('button', m); if (b && rest > 0) { const c = Math.min(rest, STEP); b.textContent = RU ? `Показать ещё ${A.nProps(c)}` : `Show ${c} more ${c === 1 ? 'property' : 'properties'}`; } }
    $$('[data-view]').forEach(a => { a.href = `${a.dataset.view}.html${A.query(F)}`; });
    A.syncFav(); A.clamp(box);
    document.dispatchEvent(new CustomEvent('bv:list', { detail: l }));
  };
  // каждый выбор это шаг в истории: «назад» отменяет последний фильтр, а не уводит со страницы
  const push = typing => { shown = FIRST; const u = location.pathname + A.query(F) + location.hash; if (u !== location.pathname + location.search + location.hash) history[typing ? 'replaceState' : 'pushState'](null, '', u); render(); };
  addEventListener('popstate', () => { Object.assign(F, A.read()); render(); });
  const save = () => { const t = [F.deal === 'rent' ? T('Rent') : F.deal === 'buy' ? T('Buy') : '', ...active().map(x => x[2])].filter(Boolean).join(', '), q = A.query(F), s = A.store.get('search', []).filter(x => x.q !== q); s.unshift({ q, t, at: new Date().toISOString() }); A.toast(A.store.set('search', s) ? 'Search saved to your account' : 'Could not save, the browser storage is full'); };
  const set = (k, v) => {
    if (k === 'price') { const [a, b] = (v || '0-0').split('-').map(Number); const same = F.min === a && F.max === b; F.min = same ? 0 : a; F.max = same ? 0 : b; }
    else if (k === 'size') F.amin = F.amax = 0;
    else if (Array.isArray(F[k])) F[k] = v === '' ? [] : F[k].includes(v) ? F[k].filter(x => x !== v) : [...F[k], v];
    else if (k === 'deal') { if (F.deal !== v) F.min = F.max = 0; F.deal = v; A.store.set('deal', v); }
    else if (k === 'sort') F[k] = v;
    else F[k] = F[k] === v ? '' : v;
  };
  let pop = null; const af = $('#all-filters');
  const shutPop = () => { if (!pop) return; pop.hidden = true; const b = $(`[aria-controls="${pop.id}"]`); if (b) b.setAttribute('aria-expanded', 'false'); pop = null; };
  const shutAf = () => { if (af && !af.hidden) { af.hidden = true; document.body.style.overflow = ''; const b = $$('[data-af]').find(x => x.offsetParent); if (b) b.focus({ preventScroll: true }); } };
  document.addEventListener('click', e => {
    const q = s => e.target.closest(s); let b;
    if ((b = q('[data-pop]'))) { const p = document.getElementById(b.dataset.pop), was = pop === p; shutPop(); if (!was && p) { b.parentElement.appendChild(p); p.hidden = false; p.classList.toggle('pop-r', b.getBoundingClientRect().left + p.offsetWidth > innerWidth - 16); b.setAttribute('aria-controls', p.id); b.setAttribute('aria-expanded', 'true'); pop = p; } return; }
    if (q('[data-af]')) { shutPop(); af.hidden = false; document.body.style.overflow = 'hidden'; $('.af-x', af).focus({ preventScroll: true }); return; }
    if ((b = q('[data-f]')) && !b.matches('input')) { set(b.dataset.f, b.dataset.v); if (b.closest('#pop-sort')) shutPop(); push(); return; }
    if (q('[data-reset]')) { for (const k of ['type', 'area', 'beds', 'am', 'proj']) F[k] = []; F.own = F.status = ''; F.min = F.max = F.amin = F.amax = 0; push(); return; }
    if (q('[data-save]')) { save(); return; }
    if ((b = q('[data-clr]'))) { const k = b.dataset.clr; if (k === 'price') F.min = F.max = 0; else F[k] = Array.isArray(F[k]) ? [] : ''; push(); return; }
    if (q('[data-more-l]')) { shown += STEP; history.replaceState({ n: shown }, ''); render(); return; }
    if (q('[data-shut]') || e.target === af) { const o = pop && $(`[aria-controls="${pop.id}"]`); shutPop(); if (o) o.focus({ preventScroll: true }); shutAf(); return; }
    if (pop && !q('.pop-f')) shutPop();
  });
  document.addEventListener('change', e => { const i = e.target; if (i.matches('input[data-f]')) { set(i.dataset.f, i.dataset.v); push(); } });
  let pt;
  document.addEventListener('input', e => {
    const i = e.target;
    if (i.matches('[data-price]')) { clearTimeout(pt); pt = setTimeout(() => { const v = +i.value.replace(/\D/g, '') || 0; F[i.dataset.price] = Math.round(v / (A.cur === 'usd' ? 1 : A.D.fx.usd_idr) * 100) / 100; push(true); }, 350); }
    if (i.matches('[data-size]')) { clearTimeout(pt); pt = setTimeout(() => { F[i.dataset.size] = Math.min(1e6, +i.value.replace(/\D/g, '') || 0); push(true); }, 350); }
    if (i.matches('[data-area-q]')) { const s = i.value.trim().toLowerCase(); $$('label,.chip', i.closest('.pop-f,.af-g')).forEach(l => { if (l.contains(i)) return; l.hidden = !!s && !l.textContent.toLowerCase().includes(s); }); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Tab' && af && !af.hidden) { const L = $$('button,input', af).filter(x => x.offsetParent), a = document.activeElement; if (e.shiftKey && a === L[0]) { e.preventDefault(); L[L.length - 1].focus(); } else if (!e.shiftKey && a === L[L.length - 1]) { e.preventDefault(); L[0].focus(); } }
    if (e.key === 'Escape') { const b = pop && $(`[aria-controls="${pop.id}"]`); shutPop(); if (b) b.focus(); shutAf(); } });
  if (home) home.addEventListener('submit', e => { e.preventDefault(); location.href = 'catalog.html' + A.query(F); });
  render();
})();
