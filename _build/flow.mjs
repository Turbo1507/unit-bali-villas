// node _build/flow.mjs: сценарии. Каждый в своём чистом профиле, параллельно
import { createRequire } from 'node:module'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import http from 'node:http'; import { fileURLToPath } from 'node:url';
const pp = createRequire(os.homedir() + '/.claude/агенты/дизайнер/qa/package.json')('puppeteer-core');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), M = { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', woff2: 'font/woff2', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': M[f.split('.').pop()] || '' }); r.end(b); }); }).listen(0);
const U = `http://localhost:${srv.address().port}/`;
const b = await pp.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
// при любой ошибке закрыть браузер, чтобы не висел невидимый Chrome
for (const s of ['uncaughtException', 'unhandledRejection']) process.on(s, async (e) => { console.error(e); await b.close().catch(() => {}); process.exit(1); });
const res = []; const wait = ms => new Promise(r => setTimeout(r, ms));
const only = process.argv[2]; // node _build/flow.mjs <начало названия>: только один сценарий
const T = async (name, w, fn) => {
  if (only && !name.startsWith(only)) return;
  const c = await b.createBrowserContext(), g = await c.newPage(), js = []; g.on('pageerror', e => js.push(e.message)); g.setDefaultTimeout(8000);
  await g.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await g.setViewport({ width: w, height: 860 });
  const ok = (n, v) => res.push((v ? '  ok   ' : '  СБОЙ ') + name + ': ' + n);
  const go = async p => { await g.goto(U + p, { waitUntil: 'load' }); await wait(250); };
  const click = async s => { await g.evaluate(s => { const e = [...document.querySelectorAll(s)].find(x => x.checkVisibility()); if (!e) throw new Error('нет ' + s); e.click(); }, s); await wait(120); };
  const txt = s => g.evaluate(s => { const e = [...document.querySelectorAll(s)].find(x => x.checkVisibility()); return e ? e.innerText.replace(/\u00A0/g, ' ') : ''; }, s);
  const fill = async (s, v) => { await g.evaluate((s, v) => { const e = [...document.querySelectorAll(s)].find(x => x.checkVisibility()); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, s, v); };
  try { await fn({ g, ok, go, click, txt, fill }); } catch (e) { ok(e.message, false); }
  ok('ошибок JS нет ' + js.join('; '), !js.length); await c.close();
};
const PH = path.join(os.tmpdir(), 'bv-ph'); fs.mkdirSync(PH, { recursive: true });
const pics = ['2d9c6a3226', '65f27a753e', '75c4c50390'].map(h => path.join(root, 'assets/ph', h + '.webp'));
await Promise.all([
  T('фильтры', 1440, async ({ g, ok, go, click, txt }) => {
    await go('catalog.html'); ok('57 объектов', (await txt('.cat-n')) === '57 properties');
    await click('[data-pop=pop-beds]'); await click('#pop-beds [data-v="2"]'); ok('2 спальни = 4', (await txt('.cat-n')) === '4 properties'); ok('фильтр в адресе', g.url().includes('beds=2'));
    await click('#pop-beds [data-shut]'); await click('[data-pop=pop-price]'); await click('#pop-price [data-v="0-150000"]'); ok('пусто и подсказка', (await txt('.empty')).includes('Remove'));
    await click('.empty .btn-blue'); ok('подсказка вернула объекты', !(await txt('.cat-n')).startsWith('0'));
    await g.reload(); await wait(300); ok('после обновления фильтр жив', /beds=2|max=/.test(g.url()));
    await go('catalog.html?type=penthouse'); ok('пентхаусы 6', (await txt('.cat-n')) === '6 properties'); ok('заголовок', (await txt('h1')) === 'Penthouses in Bali');
    await go('catalog.html'); await click('[data-pop=pop-sort]'); await click('#pop-sort [data-v=cheap]'); ok('сортировка', (await txt('.lc-price')) === '$115,400');
    ok('первые 10', (await g.$$('.lc')).length === 10); await click('[data-more-l]'); ok('ещё 10', (await g.$$('.lc')).length === 20);
  }),
  T('валюта и избранное', 1440, async ({ g, ok, go, click, txt }) => {
    await go('catalog.html'); await click('.lang'); await Promise.all([g.waitForNavigation(), click('.lang-p [data-cur=idr]')]); await wait(300); ok('цены в рупиях', (await txt('.lc-price')).startsWith('Rp'));
    await click('.lc [data-fav]'); ok('счётчик', (await txt('[data-fav-n]')) === '1'); await go('favourites.html'); ok('в избранном 1', (await g.$$('.lc')).length === 1);
    await click('.lc [data-fav]'); ok('убралось', (await txt('.empty')).includes('No saved'));
  }),
  T('заявка', 390, async ({ g, ok, go, click, txt, fill }) => {
    await go('listing.html?id=26'); await click('.bar .btn-blue'); ok('окно связи', (await txt('#mdl')).includes('WhatsApp')); await click('#mdl [data-lead]'); await click('#mdl [type=submit]'); ok('ошибки видны', (await txt('#mdl .err')).length > 3);
    await fill('#mdl [name=name]', 'Test'); await fill('#mdl [name=to]', '+62 812 3456 7890'); await g.evaluate(() => { document.querySelector('#mdl [name=ok]').checked = true; }); await click('#mdl [type=submit]'); ok('честный итог', (await txt('#mdl')).includes('test version'));
    await go('account.html'); ok('заявка в кабинете', (await txt('#reqs')).includes('1BD Villa')); await go('seller.html'); ok('посчитана продавцу', (await txt('#kpi')).includes('1\nRequests'));
  }),
  T('объект от и до', 1440, async ({ g, ok, go, click, txt, fill }) => {
    await go('add.html'); await click('#next'); ok('без названия не пускает', (await txt('.err')).length > 3);
    await g.evaluate(() => { document.querySelector('[name=deal][value=both]').click(); }); await fill('[name=t]', 'Test villa'); await fill('[name=type]', 'villa'); await fill('[name=area2]', 'ubud'); await click('#next');
    ok('обе цены', (await txt('[data-if="sale both"]')).length > 0 && (await txt('[data-if="rent both"]')).length > 0); await fill('[name=usd]', '300,000'); await fill('[name=rent]', '2000'); await fill('[name=area]', '120'); await fill('[name=beds]', '2'); await fill('[name=baths]', '2'); await click('#next');
    await click('#next'); ok('без фото не пускает', (await txt('#ph-e')).length > 3); const f = await g.$('#files'); await f.uploadFile(...pics); await g.waitForFunction(() => document.querySelectorAll('.pic').length === 3); await click('#next');
    await fill('[name=about]', 'x'.repeat(120)); await click('#next'); await fill('[name=who]', 'Owner'); await fill('[name=tel]', '+62 811 1111 1111'); await click('#next'); ok('ушло на проверку', (await txt('#add-w')).includes('Sent for review'));
    await go('catalog.html?deal=rent'); ok('до проверки не видно', (await txt('.empty')).includes('No rentals')); await go('moderation.html'); await click('#mod-all'); await click('#mod-bar [data-m=live]'); ok('очередь пуста', (await txt('#mod')).includes('empty'));
    await go('catalog.html?deal=rent'); ok('появился в аренде', (await txt('.lc-title')) === 'Test villa'); ok('две кнопки', (await txt('.lc-btns')).includes('Buy') && (await txt('.lc-btns')).includes('Rent'));
    await go('seller.html'); await g.select('[data-st=rentSt]', 'rented'); await wait(100); await go('catalog.html?deal=rent'); ok('сдан: из аренды ушёл', (await txt('.empty')).length > 0); await go('catalog.html?area=ubud'); ok('в продаже остался', (await txt('.lc-title')) === 'Test villa');
    await go(await g.evaluate(() => document.querySelector('.lc-go').getAttribute('href'))); ok('контакт владельца, не UNIT', (await g.evaluate(() => document.querySelector('.pside a[href*="wa.me"]').href)).includes('6281111111111'));
  }),
  T('чужая ссылка', 1440, async ({ g, ok, go, txt }) => {
    const x = encodeURIComponent('"><img src=x onerror=window.HACK=1>');
    for (const p of ['catalog', 'map', 'agency']) { await go(`${p}.html?type=${x}&beds=${x}&proj=${x}&area=${x}&own=${x}`); ok(p + ' не исполняет', !(await g.evaluate(() => window.HACK))); }
    await go('catalog.html?sort=foo&min=-5&max=abc'); ok('мусор в адресе не ломает', (await txt('.cat-n')) === '57 properties'); await go('listing.html'); ok('без номера объекта', (await txt('h1')).includes('no longer'));
  }),
  T('статусы и правка', 1440, async ({ g, ok, go, click, txt, fill }) => {
    const O = (id, o) => ({ id, mine: true, mod: 'live', t: 'Obj ' + id, k: 'villa', type: 'villa', deal: 'both', area2: 'ubud', status: 'ready', own: 'leasehold', usd: 300000, rent: 2000, dep: 0, area: 120, beds: 2, baths: 2, st: 'sale', about: 'x'.repeat(120), who: 'Own', tel: '+6281111111111', ph: ['2d9c6a3226', '65f27a753e', '75c4c50390'], plan: [], pub: '2026-12-22T00:00:00', ...o });
    const put = async (m, st = {}) => { await go('index.html'); await g.evaluate((m, st) => { localStorage.setItem('bv-mine', JSON.stringify(m)); localStorage.setItem('bv-stat', JSON.stringify(st)); }, m, st); };
    await put([O('a1'), O('r1', { deal: 'rent', usd: 0, rent: 1000 }), O('l1', { type: 'land', k: 'land', beds: 0, baths: 0, deal: 'sale' }), O('v1', { vip: true })], { a1: { rentSt: 'rented' }, 26: { sale: 'sold' } });
    await go('catalog.html?area=ubud'); ok('все сделки вместе', (await txt('.cat-n')) === '3 properties'); const a = await g.evaluate(() => document.querySelector('[data-card=a1]').innerText); ok('сданный не предлагают снять', !/Rent|per month/.test(a.replace('Rental', '')) && a.includes('For sale'));
    await go('catalog.html?beds=0'); ok('земля не студия', (await txt('.cat-n')) === '11 properties'); await go('catalog.html?type=villa&area=ubud'); ok('земля не вилла', (await txt('.cat-n')) === '2 properties');
    await go('listing.html?id=26'); ok('проданный помечен', (await txt('.pside')).includes('Sold') && !(await g.$('.pside form'))); await go('catalog.html?deal=rent&sort=cheap'); ok('аренда по цене аренды', (await txt('.lc-title')) === 'Obj r1');
    await click('[data-contact],[data-lead]'); ok('цена аренды в заявке ' + (await txt('#mdl')).slice(0, 60), (await txt('#mdl')).includes('$1,000')); 
    await go('add.html?id=v1'); ok('закрытый остаётся закрытым', await g.evaluate(() => document.querySelector('[name=vip]').checked)); await click('#next'); await fill('[name=usd]', '2.500'); await fill('[name=beds]', '2.5'); await click('#next'); ok('дробные спальни не проходят', (await txt('.err')).includes('20')); await fill('[name=beds]', '2'); await fill('[name=rent]', '-5'); await click('#next'); ok('минус не проходит', (await txt('.err')).includes('$10'));
    await fill('[name=rent]', '100'); await click('#next'); await click('#next'); await click('#next'); await fill('[name=tel]', '0812 3456 7890'); await click('#next'); ok('номер без кода не проходит', (await txt('.err')).includes('+')); await fill('[name=tel]', '+62 812 3456 7890'); await click('#next');
    const v = await g.evaluate(() => JSON.parse(localStorage.getItem('bv-mine')).find(o => o.id === 'v1')); ok('правка записана', v.usd === 2500 && v.vip === true && v.mod === 'review');
    await go('listing.html?id=v1'); ok('модератор видит страницу', (await txt('.note')).includes('In review'));
  }),
  T('поиск и история', 1440, async ({ g, ok, go, click, txt }) => {
    await go('catalog.html'); await click('[data-pop=pop-beds]'); await click('#pop-beds [data-v="2"]'); await click('[data-save]'); await g.goBack(); await wait(250); ok('назад снимает фильтр', g.url().includes('catalog') && (await txt('.cat-n')) === '57 properties');
    await go('account.html#searches'); ok('поиск сохранён', (await txt('#srch')).includes('2 bedrooms')); await go('account.html#zzz'); ok('неизвестная вкладка', (await txt('#reqs')).length > 5);
    await go('complex.html'); const n = await g.evaluate(() => [...document.querySelectorAll('.un')].map(a => [a.getAttribute('href'), +a.querySelector('[data-fmt=of]').textContent.split(' of ')[1]])); let bad = 0; for (const [h, k] of n) { await go(h); if ((await txt('.cat-n')) !== `${k} properties`) bad++; } ok('счётчики проекта = каталог', !bad);
  }),
  T('регистрация', 1440, async ({ g, ok, go, click, txt, fill }) => {
    await go('login.html#seller'); await fill('#s-co', 'Co'); await fill('#s-nib', 'abc'); await fill('#s-ph', '812 3456 7890'); await g.focus('#s-ph'); await g.keyboard.press('Enter'); await wait(100); ok('NIB проверен', (await txt('.err')).includes('13')); await fill('#s-nib', '1234567890123'); await g.focus('#s-ph'); await g.keyboard.press('Enter'); await wait(100); ok('без согласия не пускает', !(await txt('#p-code')));
    await click('#p-seller [data-accept]'); await click('#p-seller [type=submit]'); await fill('#c-c', '123456'); await Promise.all([g.waitForNavigation(), click('#p-code [type=submit]')]); await wait(200); ok('у нового продавца чужих нет', (await txt('#sell')).includes('No properties')); ok('в шапке кабинет', (await txt('.hdr')).includes('Account'));
  }),
  T('карта', 1440, async ({ g, ok, go, click, txt }) => { await go('map.html'); await g.waitForFunction(() => { const p = document.querySelector('#mpop'); return p && !p.hidden; }, { timeout: 20000 }); ok('метка 57', (await txt('.clu')) === '57'); ok('попап', (await txt('#mpop')).includes('Black Sands')); await click('[data-pop=pop-beds]'); await click('#pop-beds [data-v="4"]'); ok('метка следует фильтру', (await txt('.clu')) === '3'); }),
  T('список сортировки', 390, async ({ g, ok, go, click, txt }) => {
    await go('catalog.html'); await click('[data-pop=pop-sort]');
    const r = await g.evaluate(() => { const e = document.querySelector('#pop-sort'), q = e.getBoundingClientRect(); return { l: q.left, w: q.width, b: innerHeight - q.bottom, all: e.scrollHeight <= e.clientHeight + 1, top: [...e.querySelectorAll('button')].every(x => { const p = x.getBoundingClientRect(); return e.contains(document.elementFromPoint(p.left + 20, p.top + p.height / 2)); }) }; });
    ok('шторка снизу во всю ширину', r.l === 0 && r.w === 390 && Math.abs(r.b) < 1); ok('все пункты видны', r.all && r.top); await click('#pop-sort [data-v=cheap]'); ok('сортирует', (await txt('.lc-price')) === '$115,400');
  }),
  ...['en', 'ru'].flatMap(l => [1024, 1100, 1440].map(w => T(`списки ${l} ${w}`, w, async ({ g, ok, go, click }) => {
    await go('catalog.html?lang=' + l); const bad = [];
    for (const n of await g.evaluate(() => [...new Set([...document.querySelectorAll('[data-pop]')].filter(x => x.checkVisibility()).map(x => x.dataset.pop))])) {
      await click(`[data-pop=${n}]`); const p = await g.evaluate(n => { const e = document.getElementById(n), q = e.getBoundingClientRect(); return e.checkVisibility() && q.left >= 0 && q.right <= innerWidth && e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1; }, n); if (!p) bad.push(n); await g.reload(); await wait(200);
    }
    ok('целиком в экране ' + bad.join(', '), !bad.length);
  }))),
  T('меню и вход', 390, async ({ g, ok, go, click, txt, fill }) => {
    await go('index.html'); await click('.burger'); ok('меню в один экран', await g.evaluate(() => { const c = document.querySelector('.mdl-c'); return c.scrollHeight <= c.clientHeight + 1; })); await Promise.all([g.waitForNavigation(), click('#mdl [data-lang=ru]')]); await wait(300); ok('русский', (await txt('h1')).includes('Найдите'));
    await go('login.html'); await fill('#in-id', 'a@b.co'); await click('#p-signin [type=submit]'); await fill('#c-c', '123456'); await Promise.all([g.waitForNavigation(), click('#p-code [type=submit]')]); ok('вход ведёт в кабинет', g.url().includes('account'));
  }),
]);
await b.close(); srv.close(); console.log(res.sort().join('\n')); console.log('сбоев', res.filter(r => r.includes('СБОЙ')).length, 'из', res.length); process.exit(0);
