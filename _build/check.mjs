// node _build/check.mjs <папка кадров> [страницы] [ширины] [en|ru]: ошибки, вылет, битые ресурсы, наложения кнопок, кадры
import { createRequire } from 'node:module'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import http from 'node:http'; import { fileURLToPath } from 'node:url';
const pp = createRequire(os.homedir() + '/.claude/агенты/дизайнер/qa/package.json')('puppeteer-core');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), M = { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', woff2: 'font/woff2', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]) === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': M[f.split('.').pop()] || '' }); r.end(b); }); }).listen(0);
const U = `http://localhost:${srv.address().port}/`, [out, pl, wl = '1440,390', lang = 'en'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const pages = (pl && pl !== 'all' ? pl : 'index,catalog,catalog?deal=rent,map,listing?id=p2,listing?id=26,complex,agency,projects,services,favourites,account,seller,add,moderation,login').split(',');
const b = await pp.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
// при любой ошибке закрыть браузер, чтобы не висел невидимый Chrome
for (const s of ['uncaughtException', 'unhandledRejection']) process.on(s, async (e) => { console.error(e); await b.close().catch(() => {}); process.exit(1); });
const jobs = pages.flatMap(p => wl.split(',').map(w => [p, +w])), res = [];
const work = async () => { let j; while ((j = jobs.shift())) { const [p, w] = j, c = await b.createBrowserContext(), g = await c.newPage(), bad = []; const n = p.replace(/[?=&]/g, '_') + '-' + w;
  try {
    g.on('pageerror', e => bad.push('JS ' + e.message)); g.on('response', r => r.status() >= 400 && r.url().startsWith(U) && bad.push(r.status() + ' ' + r.url().slice(U.length)));
    await g.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await g.setViewport({ width: w, height: w < 1024 ? 844 : 900 });
    const seed = process.env.SEED && fs.readFileSync(process.env.SEED, 'utf8'); await g.evaluateOnNewDocument((l, s) => { localStorage.setItem('bv-lang', l); if (s) for (const [k, v] of Object.entries(JSON.parse(s))) localStorage.setItem('bv-' + k, JSON.stringify(v)); }, lang, seed || '');
    const [f, q] = p.split('?'); await g.goto(U + f + '.html' + (q ? '?' + q : ''), { waitUntil: 'load', timeout: 20000 }); await g.evaluate(() => document.fonts.ready); await g.evaluate(() => { document.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; }); }); await new Promise(r => setTimeout(r, /map|listing|complex/.test(p) ? 2500 : 700));
    const r = await g.evaluate(() => { const V = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().width > 1; const d = e => (e.innerText || e.ariaLabel || e.name || e.className || e.tagName).trim().slice(0, 26).replace(/\n/g, '/'); const o = [];
      const W = document.documentElement.clientWidth; if (document.documentElement.scrollWidth > W) o.push('вылет ' + document.documentElement.scrollWidth);
      document.querySelectorAll('main *,.hdr *,.ftr *').forEach(e => { const q = e.getBoundingClientRect(); if (q.right > W + 1 && q.width > 1 && V(e) && !e.closest('.stk,.tabs,.cmp,.map,.applied,.blue,.hero-bg,.sr') ) o.push('за краем: ' + d(e)); });
      document.querySelectorAll('img').forEach(i => { if (V(i) && i.complete && !i.naturalWidth && i.src) o.push('пустое фото ' + i.src.slice(-24)); });
      const ids = new Set(window.__ic || []); document.querySelectorAll('use').forEach(u => { const q = u.getBoundingClientRect(); if (V(u.parentElement) && !q.width && !q.height) o.push('нет иконки ' + u.getAttribute('href').split('#')[1]); });
      const B = [...document.querySelectorAll('button,a.btn,a.chip,select,.fld')].filter(V); B.forEach((x, i) => B.slice(i + 1).forEach(y => { if (x.contains(y) || y.contains(x) || x.closest('.bar,.stk,.gal,.map,.mp-m') || y.closest('.bar,.stk,.gal,.map,.mp-m')) return; const p = x.getBoundingClientRect(), q = y.getBoundingClientRect(); if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 1 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 1) o.push('наезд: ' + d(x) + ' × ' + d(y)); }));
      document.querySelectorAll('.btn,.chip,.sel>span,.seg button,.tag,.fact').forEach(e => { if (V(e) && e.scrollWidth > e.clientWidth + 1) o.push('обрезан: ' + d(e)); });
      return { o: [...new Set(o)].slice(0, 7), h: document.documentElement.scrollHeight, ru: document.documentElement.lang === 'ru' && window.TRmiss ? [...window.TRmiss] : [] }; });
    if (process.env.CLICK) { await g.evaluate(c => { const e = [...document.querySelectorAll(c)].find(x => x.offsetParent); e && e.click(); }, process.env.CLICK); await new Promise(r => setTimeout(r, 400)); }
    if (!process.env.NOSHOT) await g.screenshot({ path: `${out}/${n}.png`, fullPage: !process.env.CLICK });
    res.push([n, r.h, [...bad, ...r.o].join(' | ') || 'чисто', r.ru]);
  } catch (e) { res.push([n, 0, 'СБОЙ ' + e.message, []]); } await c.close(); } };
await Promise.all([work(), work(), work(), work()]); await b.close(); srv.close();
res.sort().forEach(r => console.log(r[0], r[1], r[2])); const ms = new Set(res.flatMap(r => r[3])); if (ms.size) fs.writeFileSync(out + '/miss.json', JSON.stringify([...ms], null, 1)), console.log('без перевода', ms.size);

process.exit(0);
