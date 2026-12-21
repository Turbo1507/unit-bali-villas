(() => {
  const A = window.App, { $, T } = A, box = $('#map'); if (!box) return;
  const c = A.D.cx, big = box.dataset.map === 'big';
  const fail = () => box.classList.add('map-off');
  if (!window.maplibregl) { fail(); return; }
  let map;
  try { map = new maplibregl.Map({ container: box, style: 'https://tiles.openfreemap.org/styles/positron', center: big ? [115.16, -8.66] : [c.lon, c.lat], zoom: big ? (innerWidth < 1024 ? 10 : 10.8) : 12.4, attributionControl: { compact: true }, cooperativeGestures: !big, dragRotate: false }); } catch (e) { fail(); return; }
  map.on('load', () => { for (const l of map.getStyle().layers) if (/water/.test(l.id) && l.type === 'fill') map.setPaintProperty(l.id, 'fill-color', '#DCE2E6'); box.dataset.ready = '1'; });
  if (!big) { const p = document.createElement('div'); p.className = 'pin'; p.innerHTML = '<span class="pin-b"><i></i>Black Sands Oasis</span>'; new maplibregl.Marker({ element: p, anchor: 'bottom' }).setLngLat([c.lon, c.lat]).addTo(map); return; }
  // у проекта точная точка, частные объекты стоят в центре своего района
  const AR = { nuanu: [115.0756, -8.6019], tabanan: [115.1252, -8.5413], canggu: [115.1385, -8.6478], uluwatu: [115.0849, -8.8291], ubud: [115.2625, -8.5069], seminyak: [115.1683, -8.6913], sanur: [115.2624, -8.6933], jimbaran: [115.1600, -8.7900], kuta: [115.1772, -8.7237], nusadua: [115.2300, -8.8000] };
  const pop = $('#mpop'), rent = () => A.F.deal === 'rent'; let G = {}, cur = '';
  const mk = k => {
    const m = document.createElement('button'); m.type = 'button'; m.className = 'clu' + (k === 'bso' ? '' : ' clu-s');
    const g = { m, at: k === 'bso' ? [c.lon, c.lat] : AR[k] || AR.nuanu, list: [] }; g.mk = new maplibregl.Marker({ element: m }).setLngLat(g.at).addTo(map);
    m.addEventListener('click', e => { e.stopPropagation(); open(cur === k ? '' : k); }); return g;
  };
  const html = (k, l) => {
    const sl = rent() ? [] : l.filter(A.onSale), u = sl.length ? sl.map(o => o.usd) : l.map(o => o.rent), a = Math.min(...u), b = Math.max(...u), bso = k === 'bso', one = !bso && l.length === 1, o = l[0];
    const area = `${T(A.AREAS[k] || 'Bali')}, ${T('Bali')}`, q = new URLSearchParams(A.query(A.F)); q.set('area', k);
    return `<span class="ph mp-ph"><img src="${A.ph(bso ? c.ph[5] : o.ph[0])}" alt=""></span><button class="mp-x" type="button" data-mpx aria-label="${A.esc(T('Close'))}">${A.I('close')}</button><div class="mp-i"><h2 class="t p16 u5">${bso ? 'Black Sands Oasis' : one ? A.esc(A.title(o)) : area}</h2><p class="t p14 mu">${bso ? T('Nuanu, Bali') : one ? area : T('Approximate location')}</p><p class="t mp-pr">${a === b ? A.main(a) : `${A.RU ? 'от' : 'from'} ${A.main(a)} ${A.RU ? 'до' : 'to'} ${A.main(b)}`}${sl.length ? '' : ` <span class="lc-per">${A.perT(o)}</span>`}</p><p class="t p14 mu">${one ? T('Approximate location') : A.nProps(l.length)}</p></div><a class="btn btn-44 btn-blue" href="${bso ? 'complex.html' : one ? `listing.html?id=${o.id}` : `catalog.html?${q}`}">${T(bso ? 'View project' : one ? 'View listing' : 'View listings')}</a>`;
  };
  const place = () => { if (pop.hidden || innerWidth < 1024) { pop.style.transform = ''; return; } const p = map.project(G[cur].at), w = box.clientWidth, h = box.clientHeight; let x = p.x + 44, side = 'l'; if (x + 320 > w - 24) { x = p.x - 44 - 320; side = 'r'; } const y = Math.max(24, Math.min(h - pop.offsetHeight - 24, p.y - 56)); pop.dataset.side = side; pop.style.setProperty('--ty', Math.round(p.y - y) + 'px'); pop.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; };
  const open = k => { cur = G[k] ? k : ''; pop.hidden = !cur; if (cur) pop.innerHTML = html(k, G[k].list); Object.entries(G).forEach(([n, g]) => g.m.classList.toggle('on', n === cur)); const lb = $('#mlist'); if (lb) lb.classList.toggle('off', !!cur); place(); };
  const draw = list => {
    const by = {}; list.forEach(o => { const k = o.bso ? 'bso' : o.area2 || 'nuanu'; (by[k] = by[k] || []).push(o); });
    for (const k of Object.keys(G)) if (!by[k]) { G[k].mk.remove(); delete G[k]; }
    for (const [k, l] of Object.entries(by)) { const g = G[k] || (G[k] = mk(k)); g.list = l; g.m.textContent = l.length; g.m.setAttribute('aria-label', `${k === 'bso' ? 'Black Sands Oasis' : T(A.AREAS[k])}, ${A.nProps(l.length)}`); }
    open(G[cur] ? cur : '');
  };
  pop.addEventListener('click', e => { if (e.target.closest('[data-mpx]')) { const g = G[cur]; open(''); if (g) g.m.focus(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && cur) { const g = G[cur]; open(''); g.m.focus(); } });
  map.on('move', place); map.on('resize', place);
  document.addEventListener('bv:list', e => draw(e.detail));
  $('#zin').addEventListener('click', () => map.zoomIn()); $('#zout').addEventListener('click', () => map.zoomOut());
  document.addEventListener('mouseover', e => { const r = e.target.closest('[data-mc]'), o = r && A.byId(r.dataset.mc), k = o && (o.bso ? 'bso' : o.area2 || 'nuanu'); Object.entries(G).forEach(([n, g]) => g.m.classList.toggle('hot', n === k)); });
  draw(A.find(A.F)); if (innerWidth >= 1024) map.once('load', () => open('bso'));
  const lb = $('#mlist'); if (lb) lb.addEventListener('click', () => { document.body.classList.toggle('m-list'); const on = document.body.classList.contains('m-list'); lb.lastElementChild.textContent = T(on ? 'Show the map' : 'Show the list'); if (!on) map.resize(); });
})();
