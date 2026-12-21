(() => {
  const A = window.App, { $, $$, T, RU, I, esc, store } = A, form = $('#add'); if (!form) return;
  const eid = new URLSearchParams(location.search).get('id'), old = eid && store.get('mine', []).find(o => o.id === eid);
  const el = form.elements; let step = 0, photos = old ? [...old.ph] : [], back = null;
  try { back = JSON.parse(sessionStorage.getItem('bv-add')); sessionStorage.removeItem('bv-add'); if (back && back.id !== (eid || '')) back = null; } catch (e) {}
  if (back) photos = back.ph;
  const steps = $$('[data-step]', form), N = steps.length;
  const draft = back ? back.d : old ? { vip: old.vip, ocean: old.ocean, parking: old.parking, per: old.per || 'month', from: old.from || '', t: old.t, type: old.type, deal: old.deal, area2: old.area2, status: old.status, own: old.own, usd: old.usd || '', rent: old.rent || '', dep: old.dep || '', util: old.util, area: old.area, beds: old.beds, baths: old.baths, pool: old.pool, furnished: old.furnished, about: old.about, who: old.who, tel: old.tel } : store.get('draft', {});
  const put = () => Object.entries(draft).forEach(([k, v]) => { const f = el[k]; if (!f) return; if (f instanceof RadioNodeList) f.value = v; else if (f.type === 'checkbox') f.checked = !!v; else f.value = v; });
  const data = () => { const o = {}; ['t', 'type', 'area2', 'usd', 'rent', 'dep', 'area', 'beds', 'baths', 'about', 'who', 'tel', 'from'].forEach(k => { o[k] = el[k].value.trim(); }); ['deal', 'status', 'own', 'per'].forEach(k => { o[k] = el[k].value; }); ['util', 'pool', 'furnished', 'vip', 'ocean', 'parking'].forEach(k => { o[k] = el[k].checked; }); return o; };
  // «2.500», «2,500» и «2 500» это две с половиной тысячи, «71.3» дробь; остальное не число
  const num = v => { const s = String(v).replace(/[\s\u00A0$]/g, '').replace(/[.,](?=\d{3}(\D|$))/g, '').replace(',', '.'); return /^\d+(\.\d{1,2})?$/.test(s) ? +s : NaN; };
  const whole = (v, a, b) => /^\d+$/.test(v) && +v >= a && +v <= b;
  const cond = () => { const d = el.deal.value; $$('[data-if]', form).forEach(b => { b.hidden = !b.dataset.if.split(' ').includes(d); }); const land = ['land', 'commercial'].includes(el.type.value); $$('[data-noland]', form).forEach(b => { b.hidden = land; }); { const n = el.about.value.trim().length; $('#ab-n').textContent = n < 100 ? (A.RU ? `${n} знаков, нужно от 100` : `${n} characters, at least 100 needed`) : (A.RU ? `${n} знаков` : `${n} characters`); } };
  const land = d => ['land', 'commercial'].includes(d.type);
  const E = (k, ok, m) => A.err(el[k], ok ? '' : m);
  const check = i => { const d = data(), sale = d.deal !== 'rent', rent = d.deal !== 'sale'; const r = [
    () => [E('t', d.t.length > 2, 'Name the property'), E('type', !!d.type, 'Choose the type'), E('area2', !!d.area2, 'Choose the area')],
    () => [!sale || E('usd', num(d.usd) >= 1000 && num(d.usd) <= 1e8, 'From $1,000 to $100,000,000'), !rent || (E('rent', num(d.rent) >= 10 && num(d.rent) <= 1e6, 'From $10 to $1,000,000') & E('dep', !d.dep || num(d.dep) <= 1e7, 'Digits only, for example 2,500')) === 1, E('area', num(d.area) >= 5 && num(d.area) <= 1e6, 'From 5 m²'), land(d) || E('beds', whole(d.beds, 0, 20), 'From 0 to 20'), land(d) || E('baths', whole(d.baths, 1, 20), 'From 1 to 20')],
    () => { const p = $('#ph-e'), ok = photos.length >= 3; p.hidden = ok; p.textContent = ok ? '' : T('Add at least 3 photos'); return [ok]; },
    () => [E('about', d.about.length >= 100, 'At least 100 characters')],
    () => [E('who', !!d.who, 'Enter your name'), E('tel', !!A.phone(d.tel), A.TEL)],
  ][i](); if (r.includes(false)) { const b = $('[aria-invalid=true]', steps[i]); if (b) b.focus(); return false; } return true; };
  const pics = () => { $('#pics').innerHTML = photos.map((p, i) => `<li class="ph pic"><img src="${A.ph(p)}" alt="">${i ? '' : `<span class="tag">${T('Cover')}</span>`}<button type="button" data-rmp="${i}" aria-label="${esc(T('Delete photo'))}">${I('close', 'ic16')}</button></li>`).join(''); };
  const go = i => { step = Math.max(0, Math.min(N - 1, i)); steps.forEach((s, k) => { s.hidden = k !== step; }); $$('[data-go-step]').forEach((b, k) => { b.classList.toggle('on', k === step); b.classList.toggle('ok', k < step); b.setAttribute('aria-current', k === step ? 'step' : 'false'); }); $('#prev').hidden = !step; $('#next').textContent = T(step === N - 1 ? (old ? 'Save and send for review' : 'Send for review') : 'Continue'); $('#st-n').textContent = RU ? `Шаг ${step + 1} из ${N}` : `Step ${step + 1} of ${N}`; };
  // фото ужимаем в браузере, чтобы черновик поместился в память
  const read = f => new Promise(r => { const im = new Image(), u = URL.createObjectURL(f); im.onload = () => { const k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); r(c.toDataURL('image/jpeg', .72)); }; im.onerror = () => r(null); im.src = u; });
  const add = async fs => { for (const f of [...fs].slice(0, 20 - photos.length)) { if (!/^image\/(jpeg|png|webp)$/.test(f.type) || f.size > 10485760) { A.toast('JPG, PNG or WEBP up to 10 MB'); continue; } const d = await read(f); if (d) photos.push(d); } $('#ph-e').hidden = true; pics(); };
  $('#files').addEventListener('change', e => { add(e.target.files); e.target.value = ''; });
  const dz = $('#dz'); ['dragover', 'dragleave', 'drop'].forEach(n => dz.addEventListener(n, e => { e.preventDefault(); dz.classList.toggle('hot', n === 'dragover'); if (n === 'drop') add(e.dataTransfer.files); }));
  form.addEventListener('click', e => { const b = e.target.closest('[data-rmp]'); if (b) { photos.splice(+b.dataset.rmp, 1); pics(); } });
  form.addEventListener('input', () => { cond(); if (!old) store.set('draft', data()); });
  form.addEventListener('change', cond);
  document.addEventListener('bv:keep', () => { try { sessionStorage.setItem('bv-add', JSON.stringify({ id: eid || '', step, ph: photos, d: data() })); } catch (e) {} });
  if (old && old.note) $('.ad-s', form).insertAdjacentHTML('beforebegin', `<p class="note note-bad"><b class="u5">${T('Moderator’s comment')}</b> ${esc(old.note)}</p>`);
  $$('[data-go-step]').forEach((b, i) => b.addEventListener('click', () => { if (i <= step) go(i); else { let k = step; while (k < i && check(k)) k++; go(k); } }));
  $('#prev').addEventListener('click', () => { go(step - 1); scrollTo(0, 0); });
  form.addEventListener('submit', e => {
    e.preventDefault(); if (!check(step)) return; if (step < N - 1) { go(step + 1); scrollTo(0, 0); return; }
    const d = data(), sale = d.deal !== 'rent', rent = d.deal !== 'sale';
    const o = { id: old ? old.id : 'm' + Date.now().toString(36), mine: true, mod: 'review', t: d.t, k: d.type, type: d.type, deal: d.deal, area2: d.area2, status: d.status, own: d.own, usd: sale ? num(d.usd) : 0, rent: rent ? num(d.rent) : 0, dep: rent ? num(d.dep) || 0 : 0, per: d.per, from: rent ? d.from : '', ocean: d.ocean, parking: d.parking, util: d.util, area: num(d.area), beds: land(d) ? 0 : +d.beds, baths: land(d) ? 0 : +d.baths, pool: d.pool, furnished: d.furnished, vip: d.vip, st: 'sale', about: d.about, who: d.who, tel: A.phone(d.tel), ph: photos, plan: [], pub: new Date().toISOString().slice(0, 19) };
    const m = store.get('mine', []).filter(x => x.id !== o.id); m.unshift(o);
    if (!store.set('mine', m)) { A.toast('The photos are too heavy, remove a few'); return; }
    if (!old) store.set('draft', {});
    $('#add-w').innerHTML = `<div class="empty"><h1 class="t h4">${T('Sent for review')}</h1><p class="t p16 mu">${T('This is a test version: the listing stays in this browser. Open moderation to approve it yourself and see it in the catalog')}</p><div class="empty-b"><a class="btn btn-44 btn-blue" href="moderation.html">${T('Open moderation')}</a><a class="btn btn-44 btn-white" href="seller.html">${T('My properties')}</a><a class="btn btn-44 btn-white" href="add.html">${T('Add another')}</a></div></div>`; scrollTo(0, 0);
  });
  put(); cond(); pics(); go(back ? back.step : 0);
})();
