// Сборка страниц: _build/src/*.html → корень. Вставки: <!--HDR--> / <!--HDR:photo--> шапка, <!--FTR--> подвал, <!--WIP--> плашка.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, '_build', 'src');
const I = (id, cls = '') => `<svg class="ic${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="assets/icons.svg#i-${id}"/></svg>`;
const VER = '18';
const head = (t, d, css) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${t} | UNIT. BALI VILLAS</title>
<meta name="description" content="${d}">
<link rel="icon" href="data:,">
<link rel="preload" href="assets/fonts/hn-roman.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/hn-medium.woff2" as="font" type="font/woff2" crossorigin>
<script src="assets/boot.js?v=${VER}"></script>
${['site', 'ui', ...css.split(',').filter(Boolean)].map(c => `<link rel="stylesheet" href="assets/${c}.css?v=${VER}">`).join('\n')}
</head>`;
const NAV = [['Buy', 'catalog.html?deal=buy'], ['Rent', 'catalog.html?deal=rent'], ['New builds', 'projects.html'], ['Villas', 'catalog.html?type=villa'], ['Apartments', 'catalog.html?type=apartment'], ['Houses', 'catalog.html?type=house'], ['Land', 'catalog.html?type=land'], ['Services', 'services.html']];
const LOGO = '<a class="logo notranslate" translate="no" href="index.html" aria-label="UNIT. BALI VILLAS"><b>UNIT.</b> BALI VILLAS</a>';
const hdr = photo => `<header class="hdr${photo ? ' hdr-on-photo' : ''}" id="hdr"><div class="hdr-in">
${LOGO}
<nav class="nav" aria-label="Main">${NAV.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</nav>
<div class="hdr-r">
<div class="lang-w"><button class="lang" type="button" aria-expanded="false" aria-label="Language and currency"><span><span data-lang-name>EN</span>, <span data-cur-name>USD</span></span>${I('chev')}</button>
<div class="lang-p" hidden><p class="t p14 mu">Language</p><div class="seg seg-44 seg-w"><button type="button" data-lang="en" aria-pressed="true">English</button><button type="button" data-lang="ru" aria-pressed="false">Русский</button></div><p class="t p14 mu">Currency</p><div class="seg seg-44 seg-w"><button type="button" data-cur="usd" aria-pressed="true">USD</button><button type="button" data-cur="idr" aria-pressed="false">IDR</button></div><p class="t p12 mu notranslate" data-fx></p></div></div>
<a class="btn btn-44 btn-ic hdr-fav" href="favourites.html" aria-label="Favourites">${I('heart')}<span class="fav-n" data-fav-n hidden></span></a>
<a class="btn btn-44 btn-ghost" href="login.html">Sign in</a>
<a class="btn btn-44 btn-blue" href="add.html">List a property</a>
</div>
<button class="burger" type="button" aria-label="Menu">${I('burger')}</button>
</div></header>`;
const ftr = `<footer class="ftr" id="footer"><div class="container">
<div class="ftr-grid">
${LOGO}
<nav class="ftr-col"><a class="t" href="catalog.html?deal=buy">Buy</a><a class="t" href="catalog.html?deal=rent">Rent</a><a class="t" href="projects.html">New builds</a><a class="t" href="services.html">Services</a></nav>
<nav class="ftr-col"><a class="t" href="catalog.html?type=villa">Villas</a><a class="t" href="catalog.html?type=apartment">Apartments</a><a class="t" href="catalog.html?type=house">Houses</a><a class="t" href="catalog.html?type=land">Land</a></nav>
<nav class="ftr-col"><a class="t" href="add.html">List a property</a><a class="t" href="account.html">My account</a><button class="t" type="button" data-contact="">Contacts</button><button class="t" type="button" data-feedback>Leave your feedback</button></nav>
</div>
<p class="t p14 ftr-copy notranslate" translate="no">© 2026 <b class="u5">UNIT.</b> BALI VILLAS</p>
</div></footer>`;
const U = s => s.replace(/UNIT\./g, '<b class="u5">UNIT.</b>');
for (const f of fs.readdirSync(src).filter(f => f.endsWith('.html'))) {
  let s = fs.readFileSync(path.join(src, f), 'utf8');
  s = s.replace(/<!--PART:([a-z0-9-]+)-->/g, (_, n) => fs.readFileSync(path.join(root, '_build', 'parts', n + '.html'), 'utf8'));
  s = s.replace('<!--HDR:photo-->', hdr(true)).replace('<!--HDR-->', hdr(false)).replace('<!--FTR-->', ftr).replace(/<!--JS(?::([a-z,]+))?-->/, (_, x) => ['data', 'dict', 'ru', 'app', ...(x ? x.split(',') : [])].map(n => `<script src="assets/${n}.js?v=${VER}" defer></script>`).join('\n'));
  s = s.replace(/\{\{i:([a-z0-9-]+)(?::([a-z0-9 -]+))?\}\}/g, (_, id, cls) => I(id, cls || ''));
  s = s.replace(/<!--HEAD:([^|]+)\|([^|]+)\|([^>]*?)-->/, (_, t, d, css) => head(t, d, css));
  s = s.replace(/\{\{i:([a-z0-9-]+)(?::([a-z0-9 -]+))?\}\}/gi, (_, id, cls) => I(id, cls || ''));
  const have = new Set(fs.readdirSync(src).filter(x => x.endsWith('.html')));
  s = s.replace(/href="([a-z-]+.html)(#[a-z-]*)?"/g, (m, p) => have.has(p) ? m : 'href="index.html"');
  fs.writeFileSync(path.join(root, f), s);
  console.log('ok', f, s.length);
}
