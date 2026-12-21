(() => {
  const D = window.BV;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RU = document.documentElement.lang === 'ru';
  const T = s => (window.TR ? window.TR(s) : s);
  const I = (id, c = '') => `<svg class="ic${c ? ' ' + c : ''}" aria-hidden="true"><use href="assets/icons.svg#i-${id}"/></svg>`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const U = s => esc(s).replace(/UNIT\./g, '<b class="u5">UNIT.</b>');
  const ph = h => (/^data:/.test(h) ? h : `assets/ph/${h}.webp`);

  // хранилище браузера: без него страница работает, просто ничего не помнит
  const store = {
    get(k, d) { try { const v = localStorage.getItem('bv-' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('bv-' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  };

  // контакты с сайтов группы; канал без данных не показываем
  const CONTACT = { wa: '628133917731', phone: '+62 813 3917 731', email: 'hello@unit.now', instagram: 'https://instagram.com/unit.developer', site: 'https://unitdeveloper.com' };

  // статусы продажи и аренды независимы: снятое с продажи остаётся в аренде и наоборот
  const stat = store.get('stat', {});
  const AREAS = { nuanu: 'Nuanu', tabanan: 'Tabanan', canggu: 'Canggu', uluwatu: 'Uluwatu', ubud: 'Ubud', seminyak: 'Seminyak', sanur: 'Sanur', jimbaran: 'Jimbaran', kuta: 'Kuta', nusadua: 'Nusa Dua' };
  const base = D.items.map(o => ({ ...o, area2: 'nuanu', own: 'leasehold', status: 'building', furnished: true, bso: true }));
  const mine = store.get('mine', []);
  const all = [...mine, ...base].map(o => ({ sale: 'active', rentSt: 'active', ...o, ...(stat[o.id] || {}) }));
  const onSale = o => o.deal !== 'rent' && o.sale === 'active';
  const onRent = o => (o.deal === 'rent' || o.deal === 'both') && o.rentSt === 'active';
  // что с объектом сейчас: продаётся, сдаётся, и то и другое или уже ничего
  const now = o => (onSale(o) && onRent(o) ? 'both' : onSale(o) ? 'sale' : onRent(o) ? 'rent' : '');
  const label = o => { const d = now(o); return !d ? (o.deal !== 'rent' && o.sale === 'sold' ? 'Sold' : o.deal !== 'sale' && o.rentSt === 'rented' ? 'Rented' : 'Unavailable') : o.st === 'reserved' ? 'Reserved' : { both: 'Sale and rent', sale: 'For sale', rent: 'For rent' }[d]; };
  const tagOf = (o, c) => `<span class="tag${o.st === 'reserved' || !now(o) ? ' tag-dark' : ''} ${c}">${T(label(o))}</span>`;
  const rooms = o => o.type !== 'land' && o.type !== 'commercial';
  const items = all.filter(o => (!o.mine || (o.mod === 'live' && !o.vip)) && (onSale(o) || onRent(o)));
  const byId = id => all.find(o => o.id === String(id).toLowerCase());

  // деньги: сумма хранится в долларах, рупии считаем по курсу с датой
  let cur = store.get('cur', 'usd');
  const grp = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, RU ? '\u00A0' : ',');
  const usd = n => '$' + grp(n);
  const dec = n => { const s = String(+n.toFixed(2)); return RU ? s.replace('.', ',') : s; };
  const rp = v => (v >= 1e9 ? (RU ? `${dec(v / 1e9)}\u00A0млрд\u00A0Rp` : `Rp\u00A0${dec(v / 1e9)}\u00A0billion`) : (RU ? `${dec(v / 1e6)}\u00A0млн\u00A0Rp` : `Rp\u00A0${dec(v / 1e6)}\u00A0million`));
  const idr = n => rp(n * D.fx.usd_idr);
  const main = n => (cur === 'usd' ? usd(n) : idr(n));
  const alt = n => (cur === 'usd' ? idr(n) : usd(n));
  const plural = (n, one, few, many) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a > 1 && a < 5 && (b < 12 || b > 14) ? few : many; };
  const nProps = n => (RU ? `${n}\u00A0${plural(n, 'объект', 'объекта', 'объектов')}` : `${n}\u00A0${n === 1 ? 'property' : 'properties'}`);
  const showN = n => (RU ? `Показать ${nProps(n)}` : `Show ${nProps(n)}`);
  const nBeds = n => (n === 0 ? T('Studio') : RU ? `${n}\u00A0${plural(n, 'спальня', 'спальни', 'спален')}` : `${n}\u00A0bedroom${n > 1 ? 's' : ''}`);
  const nBaths = n => (RU ? `${n}\u00A0${plural(n, 'ванная', 'ванные', 'ванных')}` : `${n}\u00A0bathroom${n > 1 ? 's' : ''}`);
  const area = v => { const n = +(+v).toFixed(1); return `${RU ? String(n).replace('.', ',') : n}\u00A0${RU ? 'м²' : 'm²'}`; };
  const title = o => (o.mine ? o.t : RU ? o.t.replace(/^(\d)BD Sky Villa/, 'Sky-вилла, $1\u00A0сп.').replace(/^(\d)BD Villa/, 'Вилла, $1\u00A0сп.').replace('Penthouse', 'Пентхаус').replace('Studio', 'Студия').replace(' #', '\u00A0№') : o.t.replace(' #', '\u00A0#'));

  // избранное
  let favs = store.get('fav', []);
  const isFav = id => favs.includes(id);
  const favBtn = (o, c = 'btn-44') => `<button class="btn ${c} btn-white btn-ic fav${isFav(o.id) ? ' on' : ''}" type="button" data-fav="${o.id}" aria-pressed="${isFav(o.id)}" aria-label="${esc(T('Save to favourites'))}">${I('heart')}${I('heartf')}</button>`;
  const syncFav = () => {
    $$('[data-fav]').forEach(b => { const on = isFav(b.dataset.fav); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    $$('[data-fav-n]').forEach(b => { b.textContent = favs.length; b.hidden = !favs.length; });
  };

  // широкая карточка. Сделка: только продажа, только аренда или обе цены и две кнопки
  const perT = o => T(o.per === 'day' ? 'per day' : 'per month');
  const priceBlock = o => {
    const per = `<span class="lc-per">${perT(o)}</span>`, d = now(o);
    if (!d) return `<p class="lc-pr"><span class="t lc-price">${T(label(o))}</span></p><p class="t p14 mu lc-pm">${T('No longer on the market')}</p>`;
    if (d === 'both') return `<p class="lc-pr"><span class="t p14 mu">${T('For sale')}</span><span class="t lc-price">${main(o.usd)}</span></p><p class="lc-pr lc-pr2"><span class="t p14 mu">${T('For rent')}</span><span class="t lc-price2">${main(o.rent)} ${per}</span></p>`;
    if (d === 'rent') return `<p class="lc-pr"><span class="t lc-price">${main(o.rent)}</span><span class="t p16 mu lc-idr">${perT(o)}</span></p><p class="t p14 mu lc-pm">${alt(o.rent)}</p>`;
    return `<p class="lc-pr"><span class="t lc-price">${main(o.usd)}</span><span class="t p16 mu lc-idr">${alt(o.usd)}</span></p><p class="t p14 mu lc-pm">${main(o.usd / o.area)} ${RU ? 'за м²' : 'per m²'}</p>`;
  };
  const actions = o => (!now(o) ? `<a class="btn btn-44 btn-white" href="catalog.html?type=${o.type}">${T('See similar')}</a>` : now(o) === 'both'
    ? `<button class="btn btn-44 btn-blue" type="button" data-lead="${o.id}" data-deal="buy">${T('Buy')}</button><button class="btn btn-44 btn-white" type="button" data-lead="${o.id}" data-deal="rent">${RU ? 'Снять' : 'Rent'}</button>`
    : now(o) === 'rent' ? `<button class="btn btn-44 btn-blue" type="button" data-lead="${o.id}" data-deal="rent">${RU ? 'Снять' : 'Rent'}</button>`
      : `<button class="btn btn-44 btn-blue" type="button" data-contact="${o.id}">${T(o.mine ? 'Contact the owner' : 'Contact developer')}</button>`);
  const tags = o => [o.pool && 'Private pool', o.own === 'freehold' ? 'Freehold' : 'Leasehold', o.status === 'ready' ? 'Ready' : 'Under construction', o.furnished && 'Furnished', o.ocean && 'Ocean view', o.parking && 'Parking'].filter(Boolean).map(T);
  const place = o => (o.bso ? T('Nuanu, Bali') : `${T(AREAS[o.area2] || 'Bali')}, ${T('Bali')}`);
  const text = o => (o.bso ? D.desc[o.dk].slice(1).map(T) : [o.about || '']);
  const card = (o, opt = {}) => {
    const p = o.ph, href = `listing.html?id=${o.id}`;
    const th = i => (p[i] ? `<span class="ph lc-th"><img src="${ph(p[i])}" alt="" loading="lazy"></span>` : '');
    return `<article class="lc" data-card="${o.id}">
<div class="lc-gal"><span class="ph lc-main"><img src="${ph(p[0])}" alt="${esc(title(o))}" loading="lazy" data-i="0"></span>${th(1)}${th(2)}
${tagOf(o, 'lc-st')}
<span class="tag tag-plain lc-n"><span data-n>1</span>&nbsp;/&nbsp;${p.length}</span>
<span class="lc-ar"><button type="button" data-sl="-1" aria-label="${esc(T('Previous photo'))}">${I('chevR')}</button><button type="button" data-sl="1" aria-label="${esc(T('Next photo'))}">${I('chevR')}</button></span></div>
<div class="lc-info">
${o.bso ? '<a class="t p14 u5 mu lc-proj" href="complex.html">Black Sands Oasis</a>' : `<span class="t p14 u5 mu lc-proj">${T(o.type === 'villa' ? 'Villa' : o.type === 'house' ? 'House' : o.type === 'land' ? 'Land' : o.type === 'commercial' ? 'Commercial' : 'Apartment')}</span>`}
<div class="lc-tr"><h3 class="t lc-title"><a class="lc-go" href="${href}">${esc(title(o))}</a></h3><span class="lc-loc lc-loc-m">${I('pin', 'ic16')}<span class="t p14">${place(o)}</span></span></div>
<ul class="facts lc-facts">${!rooms(o) ? '' : `<li class="fact">${I('bed')}<span>${nBeds(o.beds)}</span></li><li class="fact">${I('bath')}<span>${nBaths(o.baths)}</span></li>`}<li class="fact">${I('area')}<span>${area(o.area)}</span></li></ul>
<p class="lc-loc lc-loc-d">${I('pin', 'ic16')}<span class="t p16">${place(o)}</span></p>
<p class="t p16 lc-desc" data-clamp="3">${U(text(o).join(' '))}</p>
<ul class="tags lc-tags">${tags(o).map(t => `<li class="tag">${t}</li>`).join('')}</ul>
${opt.noDev || !o.bso ? '' : `<a class="dev-chip lc-dev" href="agency.html"><span class="ava">U.</span><span><b class="u5">UNIT.</b>DEVELOPER</span>${I('chevR', 'ic16')}</a>`}
</div>
<div class="lc-side">${priceBlock(o)}<div class="lc-btns">${actions(o)}${favBtn(o)}</div></div>
</article>`;
  };

  // фильтры живут в адресе: ссылкой можно поделиться, «назад» работает
  const LIST = ['type', 'area', 'beds', 'am', 'proj'];
  // из адреса берём только известные значения: чужая ссылка не должна ничего подставить в страницу
  const OK = { deal: ['all', 'buy', 'rent'], sort: ['new', 'cheap', 'dear', 'big'], own: ['leasehold', 'freehold'], status: ['ready', 'building'], type: ['villa', 'apartment', 'house', 'land', 'commercial', 'studio', 'penthouse', 'sky', 'std'], area: Object.keys(AREAS), beds: ['0', '1', '2', '3', '4'], am: ['pool', 'ocean', 'furnished', 'parking'], proj: ['bso'] };
  const NUM = ['min', 'max', 'amin', 'amax'];
  const read = (s = location.search) => {
    const q = new URLSearchParams(s), one = (k, d) => (OK[k].includes(q.get(k)) ? q.get(k) : d), f = { deal: one('deal', document.querySelector('.search') ? 'buy' : 'all'), own: one('own', ''), status: one('status', ''), sort: one('sort', 'new') };
    NUM.forEach(k => { const v = +q.get(k); f[k] = v > 0 && v < 1e12 ? v : 0; });
    LIST.forEach(k => { f[k] = [...new Set((q.get(k) || '').split(','))].filter(v => OK[k].includes(v)); });
    return f;
  };
  const query = f => {
    const q = new URLSearchParams();
    if (f.deal !== 'all') q.set('deal', f.deal);
    LIST.forEach(k => f[k].length && q.set(k, f[k].join(',')));
    ['own', 'status'].forEach(k => f[k] && q.set(k, f[k]));
    NUM.forEach(k => f[k] && q.set(k, f[k])); if (f.sort !== 'new') q.set('sort', f.sort);
    const s = q.toString().replace(/%2C/g, ','); return s ? '?' + s : '';
  };
  const F = read();
  const kind = o => (!o.bso ? o.type : o.k === 'Penthouse' ? 'penthouse' : o.k === 'Studio' ? 'studio' : /Sky/.test(o.k) ? 'sky' : 'std');
  const rentM = o => o.rent * (o.per === 'day' ? 30 : 1);
  const within = (v, a, b) => (!a || v >= (b ? Math.min(a, b) : a)) && (!b || v <= (a ? Math.max(a, b) : b));
  const match = (o, f) => {
    if (f.deal === 'buy' ? !onSale(o) : f.deal === 'rent' ? !onRent(o) : !now(o)) return false;
    if (f.type.length && !f.type.some(t => t === o.type || t === kind(o))) return false;
    if (f.area.length && !f.area.some(a => a === o.area2 || (a === 'tabanan' && o.area2 === 'nuanu'))) return false;
    if (f.beds.length && !rooms(o)) return false;
    if (f.beds.length && !f.beds.some(b => (b === '4' ? o.beds >= 4 : +b === o.beds))) return false;
    if (f.own && f.own !== o.own) return false;
    if (f.status && f.status !== o.status) return false;
    if (f.am.includes('pool') && !o.pool) return false;
    if (f.am.includes('ocean') && !o.ocean) return false;
    if (f.am.includes('parking') && !o.parking) return false;
    if (f.am.includes('furnished') && !o.furnished) return false;
    if (f.proj.length && !o.bso) return false;
    // во «Всех» цена относится к продаже: аренда за месяц с ней несравнима
    if (f.min || f.max) { if (f.deal === 'all' && !onSale(o)) return false; if (!within(f.deal === 'rent' ? rentM(o) : o.usd, f.min, f.max)) return false; }
    if (!within(o.area, f.amin, f.amax)) return false;
    return true;
  };
  const val = (o, f) => (f.deal === 'rent' ? [0, rentM(o)] : onSale(o) ? [0, o.usd] : [1, rentM(o)]);
  const byPrice = k => (a, b, f) => { const x = val(a, f), y = val(b, f); return x[0] - y[0] || k * (x[1] - y[1]); };
  const SORT = { new: (a, b) => (a.pub < b.pub ? 1 : a.pub > b.pub ? -1 : 0), cheap: byPrice(1), dear: byPrice(-1), big: (a, b) => b.area - a.area };
  const scope = !!document.querySelector("[data-scope=bso]"); // в профиле застройщика только его объекты
  const find = f => items.filter(o => (!scope || o.bso) && match(o, f)).sort((a, b) => (a.st === 'reserved') - (b.st === 'reserved') || SORT[f.sort](a, b, f));
  // тип сделки помним между заходами, но в пустой раздел по памяти не ведём
  if (!scope && !location.search && document.querySelector('[data-results]')) { const d = store.get('deal', 'all'); if (OK.deal.includes(d) && find({ ...F, deal: d }).length) F.deal = d; }

  // объявления, открытые недавно
  // счётчики просмотров и нажатий для кабинета продавца
  const hit = (id, k) => { if (!id) return; const h = store.get('hits', {}); h[id] = h[id] || { v: 0, c: 0, r: 0 }; h[id][k]++; store.set('hits', h); };
  const seen = id => { try { if (!sessionStorage.getItem('bv-v' + id)) { sessionStorage.setItem('bv-v' + id, 1); hit(id, 'v'); } } catch (e) {} const s = store.get('seen', []).filter(x => x !== id); s.unshift(id); store.set('seen', s.slice(0, 6)); };

  // обрезка по словам: перед «…» нет короткого слова и пунктуации
  const SHORT = new Set('a an the of to in on at by for and or with from into as is its it up but nor so и в во на с со к ко у о об от до по за из не но а или для без над под при про'.split(' '));
  const cut = (w, k) => { let p = w.slice(0, k); while (p.length > 1) { const x = p[p.length - 1].replace(/[.,;:–—-]+$/, ''); if (!x || x.length <= 2 || /^(?:one|two|three|four|five|from|with|and|the|for|из|одн\S*|дву\S*|два|две|тр[её]\S{0,2}|четыр\S*|пят\S*|\d+)$/i.test(x) || SHORT.has(x.toLowerCase())) { p = p.slice(0, -1); continue; } p[p.length - 1] = x; break; } return p.join(' ') + '…'; };
  const clamp = (root = document) => $$('[data-clamp]', root).forEach(el => {
    if (!el.dataset.full) el.dataset.full = el.textContent.replace(/\s+/g, ' ').trim();
    if (!el.offsetParent) return;
    const full = el.dataset.full, lim = +el.dataset.clamp * parseFloat(getComputedStyle(el).lineHeight) + 1;
    el.innerHTML = U(full.replace(/\.$/, ''));
    if (el.scrollHeight <= lim) return;
    const w = full.split(' '); let lo = 1, hi = w.length, best = 1;
    while (lo <= hi) { const m = (lo + hi) >> 1; el.innerHTML = U(cut(w, m)); if (el.scrollHeight <= lim) { best = m; lo = m + 1; } else hi = m - 1; }
    el.innerHTML = U(cut(w, best));
  });

  // окно поверх страницы: одно на все случаи, на телефоне шторка снизу
  let last = null;
  const modal = (html, cls = '') => {
    shut(); last = document.activeElement;
    const m = document.createElement('div'); m.className = 'mdl ' + cls; m.id = 'mdl';
    m.innerHTML = `<div class="mdl-c" role="dialog" aria-modal="true" aria-labelledby="mdl-t" tabindex="-1">${html}</div>`;
    document.body.appendChild(m); document.body.style.overflow = 'hidden'; $('.mdl-c', m).focus({ preventScroll: true });
    return m;
  };
  const shut = () => { const m = $('#mdl'); if (!m) return; m.remove(); document.body.style.overflow = ''; if (last && last.isConnected) last.focus({ preventScroll: true }); };
  const head = (t, sub = '') => `<div class="mdl-h"><div><h2 class="t h4" id="mdl-t">${T(t)}</h2>${sub ? `<p class="t p16 mu mdl-sub">${sub}</p>` : ''}</div><button class="btn btn-44 btn-white btn-ic" type="button" data-x aria-label="${esc(T('Close'))}">${I('close')}</button></div>`;
  const toast = s => { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = T(s); t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2400); };

  // номер только в международном виде, иначе ссылка WhatsApp не откроется
  const phone = v => { const s = String(v).trim().replace(/^00/, '+'), d = s.replace(/\D/g, ''); return /^\+[\d\s().-]+$/.test(s) && d[0] !== '0' && d.length >= 9 && d.length <= 15 ? '+' + d : ''; };
  const TEL = 'Start with + and the country code';
  const waLink = o => { const s = o ? (RU ? `Здравствуйте! Интересует ${title(o)}${o.bso ? ', Black Sands Oasis' : ''}` : `Hello! I am interested in ${title(o)}${o.bso ? ', Black Sands Oasis' : ''}`) : (RU ? 'Здравствуйте! Пишу с сайта Bali Villas' : 'Hello! I am writing from Bali Villas'); return `https://wa.me/${o && o.mine ? o.tel.replace(/\D/g, '') : CONTACT.wa}?text=${encodeURIComponent(s.replace(/\u00A0/g, ' '))}`; };
  const channels = o => `<div class="ch" data-oid="${o ? o.id : ''}"><a class="btn btn-blue btn-block" href="${waLink(o)}" target="_blank" rel="noopener noreferrer">WhatsApp</a><button class="btn btn-white btn-block" type="button" data-phone="${o && o.mine ? esc(o.tel) : CONTACT.phone}">${T('Show phone number')}</button>${o && o.mine ? '' : `<button class="btn btn-txt btn-block" type="button" data-more aria-expanded="false">${T('More ways to contact')}${I('chev')}</button><div class="ch-more" hidden><a class="chip" href="mailto:${CONTACT.email}">Email</a><a class="chip" href="${CONTACT.instagram}" target="_blank" rel="noopener noreferrer">Instagram</a><a class="chip" href="${CONTACT.site}" target="_blank" rel="noopener noreferrer">${T('Website')}</a></div>`}</div>`;
  const contact = id => { const o = byId(id || ''); modal(`${head(o && o.mine ? 'Contact the owner' : 'Contact developer', o ? esc(title(o)) + (o.bso ? ', Black Sands Oasis' : '') : '')}${o && o.mine ? `<p class="t p16">${esc(o.who)}</p>` : `<a class="dev-row" href="agency.html"><span class="ava ava-48">U.</span><span class="dev-tx"><span class="t p16"><b class="u5">UNIT.</b>DEVELOPER</span><span class="ver">${I('check', 'ic16')}${T('Documents verified')}</span></span>${I('chevR', 'ic24')}</a>`}${channels(o)}<button class="btn btn-white btn-block" type="button" data-lead="${o ? o.id : ''}">${T('Leave a request')}</button>`, 'mdl-s'); };

  // заявка: имя, один способ связи, согласие. Комментарий по желанию
  let uid = 0;
  const dealOf = o => (!o ? '' : { both: '', rent: 'rent' }[now(o)] ?? 'buy');
  const leadForm = (o, deal = dealOf(o)) => { const k = ++uid, me = store.get('me', {}); return `<form class="lead" data-leadform novalidate data-id="${o ? o.id : ''}" data-deal="${deal || 'buy'}">
${o && !deal ? `<div class="f"><p class="t p14 u5">${T('I want to')}</p><div class="seg seg-44 seg-w" role="group" data-dl><button type="button" aria-pressed="true" data-d="buy">${T('Buy')}</button><button type="button" aria-pressed="false" data-d="rent">${RU ? 'Снять' : 'Rent'}</button></div></div>` : ''}<div class="f"><label class="t p14 u5" for="ld-n${k}">${T('Your name')}</label><div class="fld"><input id="ld-n${k}" name="name" autocomplete="name" maxlength="100" value="${esc(me.name || '')}"></div><p class="err" hidden></p></div>
<div class="f"><p class="t p14 u5">${T('How to reach you')}</p><div class="seg seg-44 seg-w" role="group" data-ch><button type="button" aria-pressed="true" data-c="wa">WhatsApp</button><button type="button" aria-pressed="false" data-c="tel">${T('Phone')}</button><button type="button" aria-pressed="false" data-c="mail">Email</button></div><div class="fld"><input name="to" type="tel" autocomplete="tel" placeholder="+62 812 3456 7890" value="${esc(me.tel || '')}" aria-label="${esc(T('How to reach you'))}"></div><p class="err" hidden></p></div>
<div class="f"><label class="t p14" for="ld-m${k}"><b class="u5">${T('Message')}</b><span class="mu opt">${T('optional')}</span></label><div class="fld fld-a"><textarea id="ld-m${k}" name="msg" rows="3" maxlength="2000"></textarea></div></div>
<div class="f"><label class="chk chk-sm"><input type="checkbox" name="ok"><span>${T('I agree to the processing of my personal data')}</span></label><p class="err" hidden></p></div>
<button class="btn btn-blue btn-block" type="submit">${T('Send request')}</button></form>`; };
  const lead = (id, deal) => { const o = byId(id || ''); modal(`${head(deal === 'rent' ? 'Rental request' : 'Leave a request', o ? `${esc(title(o))}${deal ? `, ${deal === 'rent' ? `${main(o.rent)} ${perT(o)}` : main(o.usd)}` : ''}` : '')}${leadForm(o, deal)}`); };
  const err = (inp, s) => { const f = inp.closest('.f'), p = $('.err', f); const b = inp.closest('.fld'); if (b) b.classList.toggle('bad', !!s); inp.setAttribute('aria-invalid', String(!!s)); if (p) { p.hidden = !s; p.textContent = s ? T(s) : ''; } return !s; };
  const sendLead = form => {
    const n = form.elements.name, to = form.elements.to, ok = form.elements.ok, c = $('[data-ch] [aria-pressed=true]', form).dataset.c;
    const r = [err(n, n.value.trim() ? '' : 'Enter your name'), err(to, c === 'mail' ? (/^\S+@\S+\.\S{2,}$/.test(to.value.trim()) ? '' : 'Enter an email like name@example.com') : (phone(to.value) ? '' : TEL)), err(ok, ok.checked ? '' : 'We need your consent to pass the request on')];
    if (r.includes(false)) { const b = $('[aria-invalid=true]', form); if (b) b.focus(); return; }
    const o = byId(form.dataset.id), dl = $('[data-dl] [aria-pressed=true]', form), box = form.parentElement; if (dl) form.dataset.deal = dl.dataset.d;
    const list = store.get('req', []); list.unshift({ at: new Date().toISOString(), id: form.dataset.id, deal: form.dataset.deal, ch: c, st: 'sent', msg: form.elements.msg.value.trim() }); store.set('req', list); hit(form.dataset.id, 'r');
    const done = `<div class="done"><span class="done-i">${I('check', 'ic24')}</span><h2 class="t h4" id="mdl-t" tabindex="-1">${T('Request saved')}</h2><p class="t p16 mu">${T(o && o.mine ? 'This is a test version: the request stays in this browser and is not sent yet. To talk to the owner now, use WhatsApp' : 'This is a test version: the request stays in this browser and is not sent yet. To talk to the developer now, use WhatsApp')}</p><a class="btn btn-blue btn-block" href="${waLink(o)}" target="_blank" rel="noopener noreferrer" data-oid="${o ? o.id : ''}">${T('Open WhatsApp')}</a><a class="btn btn-white btn-block" href="account.html#requests">${T('My requests')}</a></div>`;
    form.outerHTML = done; document.dispatchEvent(new Event('bv:req'));
    const dh = $('.done h2', box); if (dh) dh.focus({ preventScroll: true });
    const mh = $('#mdl .mdl-h'); if (mh) mh.classList.add('only-x');
  };

  const gallery = (list, i, name) => {
    const m = modal(`<div class="gl-h"><span class="t p16"><span data-gn>${i + 1}</span>&nbsp;/&nbsp;${list.length}</span><h2 class="t p16 u5" id="mdl-t">${esc(name)}</h2><button class="btn btn-44 btn-white btn-ic" type="button" data-x aria-label="${esc(T('Close'))}">${I('close')}</button></div><div class="gl-b"><img src="${ph(list[i])}" alt=""><button class="btn btn-white btn-ic gl-p" type="button" data-g="-1" aria-label="${esc(T('Previous photo'))}">${I('chevR')}</button><button class="btn btn-white btn-ic gl-x" type="button" data-g="1" aria-label="${esc(T('Next photo'))}">${I('chevR')}</button></div>`, 'mdl-g');
    m._g = { list, i };
  };
  const gGo = d => { const m = $('#mdl'); if (!m || !m._g) return; const g = m._g; g.i = (g.i + d + g.list.length) % g.list.length; $('.gl-b img', m).src = ph(g.list[g.i]); $('[data-gn]', m).textContent = g.i + 1; };

  // поле «Написать нам»: вопрос, идея или ошибка
  const feedback = () => modal(`${head('Leave your feedback', T('A question, an idea or a bug'))}<form class="lead" data-fb novalidate>
<div class="f"><p class="t p14 u5">${T('Topic')}</p><div class="chips" data-one>${['Question', 'Idea', 'Bug', 'Partnership'].map((t, i) => `<button class="chip${i ? '' : ' on'}" type="button">${T(t)}</button>`).join('')}</div></div>
<div class="f"><label class="t p14 u5" for="fb-m">${T('Message')}</label><div class="fld fld-a"><textarea id="fb-m" name="msg" rows="4" maxlength="2000"></textarea></div><p class="err" hidden></p></div>
<div class="f"><label class="t p14 u5" for="fb-n">${T('Your name')}</label><div class="fld"><input id="fb-n" name="name" autocomplete="name" maxlength="100"></div><p class="err" hidden></p></div>
<div class="f"><label class="t p14 u5" for="fb-p">${T('Phone or WhatsApp')}</label><div class="fld"><input id="fb-p" name="to" type="tel" autocomplete="tel" placeholder="+62 812 3456 7890"></div><p class="err" hidden></p></div>
<div class="f"><label class="t p14" for="fb-v"><b class="u5">${T('Link to a video')}</b><span class="mu opt">${T('optional')}</span></label><div class="fld"><input id="fb-v" name="video" type="text" inputmode="url" placeholder="youtube.com"></div><p class="err" hidden></p></div>
<label class="drop"><input type="file" accept="image/png,image/jpeg,image/webp" multiple>${I('image', 'ic24')}<span class="t p14" data-files>${T('Add screenshots, up to 5 files')}</span></label>
<div class="f"><label class="chk chk-sm"><input type="checkbox" name="ok"><span>${T('I agree to the processing of my personal data')}</span></label><p class="err" hidden></p></div>
<button class="btn btn-blue btn-block" type="submit">${T('Send')}</button></form>`);

  // вход в тестовой версии: помним роль в этом браузере
  const acct = store.get('acct', null), cab = acct && acct.role === 'seller' ? 'seller.html' : 'account.html';
  const menu = () => {
    const nav = $$('.nav a').map(a => `<a href="${a.getAttribute('href')}">${a.textContent}</a>`).join('');
    modal(`<div class="mm-h"><a class="logo notranslate" href="index.html"><b>UNIT.</b> BALI VILLAS</a><button class="btn btn-44 btn-white btn-ic" type="button" data-x aria-label="${esc(T('Close'))}">${I('close')}</button></div><h2 class="sr" id="mdl-t">${T('Menu')}</h2><nav class="mm-n">${nav}</nav><div class="mm-s"><div class="seg seg-44 seg-w" role="group" aria-label="${esc(T('Language'))}"><button type="button" data-lang="en" aria-pressed="${!RU}">English</button><button type="button" data-lang="ru" aria-pressed="${RU}">Русский</button></div><div class="seg seg-44 seg-w" role="group" aria-label="${esc(T('Currency'))}"><button type="button" data-cur="usd" aria-pressed="${cur === 'usd'}">USD</button><button type="button" data-cur="idr" aria-pressed="${cur === 'idr'}">IDR</button></div></div><div class="mm-b"><a class="btn btn-white" href="favourites.html">${T('Favourites')}</a><a class="btn btn-white" href="${acct ? cab : 'login.html'}">${T(acct ? 'Account' : 'Sign in')}</a><a class="btn btn-blue" href="add.html">${T('List a property')}</a></div>`, 'mdl-m');
  };

  // перед перезагрузкой формы успевают сохранить введённое
  const keep = () => { document.dispatchEvent(new Event('bv:keep')); $$('form.lead').forEach((f, i) => { const o = {}; [...f.elements].forEach(x => { if (x.name && x.type !== 'file') o[x.name] = x.type === 'checkbox' ? x.checked : x.value; }); try { sessionStorage.setItem('bv-f' + location.pathname + i, JSON.stringify(o)); } catch (e) {} }); };
  const unkeep = () => $$('form.lead').forEach((f, i) => { try { const k = 'bv-f' + location.pathname + i, o = JSON.parse(sessionStorage.getItem(k)); sessionStorage.removeItem(k); if (o) Object.entries(o).forEach(([n, v]) => { const x = f.elements[n]; if (x && x.type === 'checkbox') x.checked = v; else if (x) x.value = v; }); } catch (e) {} });
  const setCur = c => { keep(); cur = c; store.set('cur', c); location.reload(); };
  const setLang = l => { keep(); try { localStorage.setItem('bv-lang', l); } catch (e) {} const u = new URL(location.href); u.searchParams.delete('lang'); if (u.href === location.href) location.reload(); else location.replace(u.href); };

  const slide = (b, d) => { const c = b.closest('[data-card]'), o = byId(c.dataset.card), im = $('.lc-main img', c); const i = (+im.dataset.i + d + o.ph.length) % o.ph.length; im.dataset.i = i; im.src = ph(o.ph[i]); $('[data-n]', c).textContent = i + 1; };

  document.addEventListener('click', e => {
    const t = e.target, q = s => t.closest(s); let b;
    if ((b = q('[data-oid]')) && (q('a') || q('[data-phone]')) && b.dataset.oid) hit(b.dataset.oid, 'c');
    if (q('#mdl a[href*="#"]')) shut();
    if (q('[data-out]')) { store.set('acct', null); location.href = 'index.html'; return; }
    if ((b = q('[data-fav]'))) { const id = b.dataset.fav; favs = isFav(id) ? favs.filter(x => x !== id) : [id, ...favs]; store.set('fav', favs); syncFav(); toast(isFav(id) ? 'Saved to favourites' : 'Removed from favourites'); document.dispatchEvent(new Event('bv:fav')); return; }
    if ((b = q('[data-sl]'))) { slide(b, +b.dataset.sl); return; }
    if ((b = q('[data-contact]'))) { contact(b.dataset.contact); return; }
    if ((b = q('[data-lead]'))) { lead(b.dataset.lead, b.dataset.deal || dealOf(byId(b.dataset.lead))); return; }
    if ((b = q('[data-phone]'))) { const a = document.createElement('a'); a.className = b.className; const n = b.dataset.phone || CONTACT.phone; a.href = 'tel:' + n.replace(/[^\d+]/g, ''); a.textContent = n; b.replaceWith(a); a.focus(); return; }
    if ((b = q('[data-more]'))) { const m = b.nextElementSibling; m.hidden = !m.hidden; b.setAttribute('aria-expanded', String(!m.hidden)); return; }
    if ((b = q('[data-ch] button'))) { const f = b.closest('.f'), i = $('input', f); i.type = b.dataset.c === 'mail' ? 'email' : 'tel'; i.placeholder = b.dataset.c === 'mail' ? 'name@example.com' : '+62 812 3456 7890'; i.value = ''; err(i, ''); }
    if ((b = q('[data-g]'))) { gGo(+b.dataset.g); return; }
    if (q('[data-feedback]')) { feedback(); return; }
    if (q('.burger')) { menu(); return; }
    if ((b = q('[data-lang]'))) { setLang(b.dataset.lang); return; }
    if ((b = q('[data-cur]'))) { setCur(b.dataset.cur); return; }
    if ((b = q('.lang'))) { const p = b.nextElementSibling; p.hidden = !p.hidden; b.setAttribute('aria-expanded', String(!p.hidden)); return; }
    if ((b = q('[data-toggle]'))) { const p = document.getElementById(b.dataset.toggle); p.hidden = !p.hidden; b.setAttribute('aria-expanded', String(!p.hidden)); b.textContent = T(p.hidden ? 'Read more' : 'Show less'); return; }
    if (q('[data-x]') || t.id === 'mdl') { shut(); return; }
    $$('.lang[aria-expanded=true]').forEach(l => { if (!q('.lang-p')) { l.nextElementSibling.hidden = true; l.setAttribute('aria-expanded', 'false'); } });
    if ((b = q('.chips[data-one] .chip')) && !b.dataset.f) { $$('.chip', b.parentElement).forEach(c => c.classList.toggle('on', c === b)); return; }
    if ((b = q('.seg button')) && !b.dataset.f && !b.dataset.go) $$('button', b.parentElement).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  });
  document.addEventListener('change', e => {
    if (e.target.matches('.drop input')) { const n = e.target.files.length, s = $('[data-files]', e.target.parentElement); if (s) s.textContent = n ? (RU ? `Выбрано файлов: ${Math.min(n, +e.target.dataset.max || 5)}` : `${Math.min(n, +e.target.dataset.max || 5)} files selected`) : T('Add screenshots, up to 5 files'); }
  });
  document.addEventListener('submit', e => {
    const f = e.target;
    if (f.matches('[data-leadform]')) { e.preventDefault(); sendLead(f); }
    if (f.matches('[data-fb]')) { e.preventDefault(); const m = f.elements.msg, n = f.elements.name, p = f.elements.to, ok = f.elements.ok; const v = f.elements.video; const r = [err(v, !v.value.trim() || /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(v.value.trim()) ? '' : 'Paste a link like youtube.com/watch'), err(m, m.value.trim() ? '' : 'Write a few words'), err(n, n.value.trim() ? '' : 'Enter your name'), err(p, phone(p.value) ? '' : TEL), err(ok, ok.checked ? '' : 'We need your consent to pass the request on')]; if (r.includes(false)) { $('[aria-invalid=true]', f).focus(); return; } const l = store.get('fb', []); const tp = $('[data-one] .on', f); l.unshift({ at: new Date().toISOString(), topic: tp ? tp.textContent : '', name: n.value.trim(), to: phone(p.value), video: v.value.trim(), msg: m.value.trim() }); store.set('fb', l); f.outerHTML = `<div class="done"><p class="t p16 mu">${T('This is a test version: the message stays in this browser and is not sent yet')}</p><button class="btn btn-white btn-block" type="button" data-x>${T('Close')}</button></div>`; }
  });
  document.addEventListener('keydown', e => {
    const l = $('.lang[aria-expanded=true]'); if (e.key === 'Escape' && l) { l.nextElementSibling.hidden = true; l.setAttribute('aria-expanded', 'false'); l.focus(); }
    const m = $('#mdl'); if (!m) return;
    if (e.key === 'Escape') shut();
    if (e.key === 'ArrowRight') gGo(1); if (e.key === 'ArrowLeft') gGo(-1);
    if (e.key === 'Tab') { const fs = $$('a[href],button,input,textarea,select', m).filter(x => x.offsetParent); if (!fs.length) return; if (e.shiftKey && (document.activeElement === fs[0] || document.activeElement === $('.mdl-c', m))) { e.preventDefault(); fs[fs.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === fs[fs.length - 1]) { e.preventDefault(); fs[0].focus(); } }
  });
  document.addEventListener('touchstart', () => {}, { passive: true });
  let w0 = innerWidth, rt; addEventListener('resize', () => { if (innerWidth === w0) return; w0 = innerWidth; clearTimeout(rt); rt = setTimeout(() => clamp(), 60); });

  window.App = { all, mine, stat, AREAS, place, text, onSale, onRent, hit, priceBlock, actions, waLink, CONTACT, D, $, $$, RU, T, I, U, esc, ph, store, items, byId, main, alt, usd, idr, area, nBeds, nBaths, nProps, showN, plural, title, card, tags, tagOf, label, now, rooms, perT, rp, phone, TEL, acct, read, NUM, LIST, favBtn, isFav, syncFav, F, query, find, match, kind, seen, clamp, modal, shut, toast, head, channels, contact, lead, leadForm, gallery, err, waLink, get cur() { return cur; }, get favs() { return favs; }, grp };

  // вставки на любой странице
  const boot = () => {
    $$('[data-list]').forEach(b => { const [k, n] = b.dataset.list.split(':'); const l = k === 'new' ? find({ ...F, ...read('?deal=buy') }).filter((o, i, a) => a.findIndex(x => (x.dk || x.id) === (o.dk || o.id)) === i) : []; b.innerHTML = l.slice(0, +n).map(o => card(o)).join(''); });
    $$('[data-usd]').forEach(b => { b.textContent = main(+b.dataset.usd); });
    $$('[data-alt]').forEach(b => { b.textContent = alt(+b.dataset.alt); });
    $$('[data-lang-name]').forEach(b => { b.textContent = RU ? 'RU' : 'EN'; });
    $$('[data-cur-name]').forEach(b => { b.textContent = cur.toUpperCase(); });
    $$('.lang-p [data-lang]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.lang === 'ru') === RU)));
    $$('.seg [data-cur]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cur === cur)));
    $$('[data-channels]').forEach(b => { b.innerHTML = channels(); });
    $$('[data-all]').forEach(b => { const n = items.filter(onSale).length; b.textContent = RU ? `Показать все ${nProps(n)}` : `Show all ${nProps(n)}`; });
    // остаток по проекту считаем из данных: бронь и продажа сразу меняют цифры
    const B = items.filter(o => o.bso && onSale(o));
    const FMT = { n: (f, t) => f, of: (f, t) => (RU ? `${f} из ${t}` : `${f} of ${t}`), ofav: (f, t) => (RU ? `свободно ${f} из ${t}` : `${f} of ${t} available`), av: f => (RU ? `${f}\u00A0${plural(f, 'юнит свободен', 'юнита свободны', 'юнитов свободны')}` : `${f} units available`), lead: (f, t) => (RU ? `Свободно ${f} из ${t}, цены в USD и IDR` : `${f} of ${t} units available, prices in USD and IDR`), show: (f, t) => (RU ? `Показать ${t}\u00A0${plural(t, 'юнит', 'юнита', 'юнитов')}` : `Show ${t} units`), all: (f, t) => (RU ? `Открыть все ${t}\u00A0${plural(t, 'юнит', 'юнита', 'юнитов')} в каталоге` : `Show all ${t} units in the catalog`), pl: f => (RU ? `1 проект на Bali Villas, свободно ${f}\u00A0${plural(f, 'юнит', 'юнита', 'юнитов')}` : `1 project on Bali Villas, ${f} units available`) };
    $$('[data-bso]').forEach(b => { const f = read('?deal=buy&' + b.dataset.bso), l = B.filter(o => match(o, f)); b.textContent = FMT[b.dataset.fmt](l.filter(o => o.st !== 'reserved').length, l.length); });
    $$('[data-fx]').forEach(b => { b.textContent = `1 USD = ${grp(D.fx.usd_idr)} IDR, ${new Date(D.fx.as_of).toLocaleDateString(RU ? 'ru-RU' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`; });
    if (acct) $$('.hdr a[href="login.html"]').forEach(b => { b.href = cab; b.textContent = T('Account'); });
    unkeep(); syncFav();
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => clamp());
  };
  boot();
})();
