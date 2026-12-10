// Сборка страниц: _build/src/*.html → корень. Вставки: <!--HDR--> / <!--HDR:photo--> шапка, <!--FTR--> подвал, <!--WIP--> плашка.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, '_build', 'src');
const I = (id, cls = '') => `<svg class="ic${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="assets/icons.svg#i-${id}"/></svg>`;
const NAV = [['Buy', 'catalog.html'], ['Rent', '#wip'], ['New builds', 'catalog.html'], ['Villas', 'catalog.html'], ['Apartments', 'catalog.html'], ['Houses', 'catalog.html'], ['Land', 'catalog.html'], ['Services', '#wip']];
const hdr = photo => `<header class="hdr${photo ? ' hdr-on-photo' : ''}"><div class="hdr-in">
<a class="logo" href="index.html" aria-label="UNIT. BALI VILLAS, home"><b>UNIT.</b> BALI VILLAS</a>
<nav class="nav" aria-label="Main">${NAV.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</nav>
<div class="hdr-r">
<a class="lang" href="#wip">EN${I('chev')}</a>
<a class="btn btn-44 btn-ic" href="#wip" aria-label="Favourites">${I('heart')}</a>
<a class="btn btn-44 btn-ghost" href="login.html">Sign in</a>
<a class="btn btn-44 btn-blue" href="login.html#seller">List a property</a>
</div>
<button class="burger" type="button" data-wip aria-label="Menu">${I('burger')}</button>
</div></header>`;
const ftr = `<footer class="ftr"><div class="container">
<div class="ftr-grid">
<a class="logo" href="index.html"><b>UNIT.</b> BALI VILLAS</a>
<nav class="ftr-col"><a class="t" href="catalog.html">Buy</a><a class="t" href="#wip">Rent</a><a class="t" href="catalog.html">New builds</a><a class="t" href="#wip">Services</a></nav>
<nav class="ftr-col"><a class="t" href="catalog.html">Villas</a><a class="t" href="catalog.html">Apartments</a><a class="t" href="catalog.html">Houses</a><a class="t" href="catalog.html">Land</a></nav>
<nav class="ftr-col"><a class="t" href="login.html#seller">List a property</a><a class="t" href="login.html">Sign in</a><a class="t" href="#wip">Contacts</a></nav>
</div>
<p class="t p14 ftr-copy">© 2026 <b class="u5">UNIT.</b> BALI VILLAS</p>
</div></footer>`;
const wip = `<div class="wip" id="wip" role="dialog" aria-modal="true" aria-labelledby="wip-t" hidden><div class="wip-card">
<button class="wip-x" type="button" data-close aria-label="Close">${I('close', 'ic24')}</button>
<span class="wip-ic">${I('hardhat', 'ic28')}</span>
<h2 class="t h3" id="wip-t">Work In Progress</h2>
<p class="t p16 mu">This page is still being designed. It will appear here soon</p>
<button class="btn btn-blue" type="button" data-close>Back to the page</button>
</div></div>`;
const U = s => s.replace(/UNIT\./g, '<b class="u5">UNIT.</b>');
// широкая карточка объекта (каталог, главная, ЖК, агентство)
const card = d => {
  const fx = [['bed', d.facts[0]], ['bath', d.facts[1]], ['area', d.facts[2]]].filter(x => x[1]);
  return `<article class="lc">
<a class="lc-gal" href="${d.href || 'listing.html'}" aria-label="${d.title}">
<span class="ph lc-main"><img src="assets/img/${d.imgs[0]}" alt="" loading="lazy"></span>
<span class="ph lc-th"><img src="assets/img/${d.imgs[1]}" alt="" loading="lazy"></span>
<span class="ph lc-th"><img src="assets/img/${d.imgs[2]}" alt="" loading="lazy"></span>
<span class="tag${d.tag === 'Reserved' ? ' tag-dark' : ''} lc-st">${d.tag || 'For sale'}</span>
<span class="tag tag-plain lc-n">${d.n}</span>
</a>
<div class="lc-info">
<a class="t p14 u5 mu lc-proj" href="${d.projHref || 'complex.html'}">${d.proj}</a>
<div class="lc-tr"><h3 class="t lc-title"><a href="${d.href || 'listing.html'}">${d.title}</a></h3><span class="lc-loc lc-loc-m">${I('pin', 'ic16')}<span class="t p14">${d.loc}</span></span></div>
<ul class="facts lc-facts">${fx.map(([i, t]) => `<li class="fact">${I(i)}<span>${t}</span></li>`).join('')}</ul>
<p class="lc-loc lc-loc-d">${I('pin', 'ic16')}<span class="t p16">${d.loc}</span></p>
<p class="t p16 lc-desc">${U(d.desc)}</p>
<ul class="tags lc-tags">${d.tags.map(t => `<li class="tag">${t}</li>`).join('')}</ul>
<a class="dev-chip lc-dev" href="agency.html"><span class="ava">U.</span><span><b class="u5">UNIT.</b>DEVELOPER</span>${I('chevR', 'ic16')}</a>
</div>
<div class="lc-side">
<p class="lc-pr"><span class="t lc-price">${d.price}</span><span class="t p16 mu lc-idr">${d.idr}</span></p>
<p class="t p14 mu lc-pm">${d.perm}</p>
<div class="lc-btns"><a class="btn btn-44 btn-blue" href="${d.href || 'listing.html'}#contact">Contact developer</a><a class="btn btn-44 btn-white btn-ic" href="#wip" aria-label="Save to favourites">${I('heart')}</a></div>
</div>
</article>`;
};
for (const f of fs.readdirSync(src).filter(f => f.endsWith('.html'))) {
  let s = fs.readFileSync(path.join(src, f), 'utf8');
  s = s.replace(/<!--PART:([a-z0-9-]+)-->/g, (_, n) => fs.readFileSync(path.join(root, '_build', 'parts', n + '.html'), 'utf8'));
  s = s.replace(/<!--LC:(\{[\s\S]*?\})-->/g, (_, j) => card(JSON.parse(j)));
  s = s.replace('</title>', '</title>\n<link rel="icon" href="data:,">');
  s = s.replace('<!--HDR:photo-->', hdr(true)).replace('<!--HDR-->', hdr(false)).replace('<!--FTR-->', ftr).replace('<!--WIP-->', wip);
  s = s.replace(/\{\{i:([a-z0-9-]+)(?::([a-z0-9 -]+))?\}\}/g, (_, id, cls) => I(id, cls || ''));
  const have = new Set(fs.readdirSync(src).filter(x => x.endsWith('.html')));
  s = s.replace(/href="([a-z-]+.html)(#[a-z-]*)?"/g, (m, p) => have.has(p) ? m : 'href="#wip"');
  fs.writeFileSync(path.join(root, f), s);
  console.log('ok', f, s.length);
}
