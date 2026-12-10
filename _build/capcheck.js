// В странице: для однострочных подписей внутри кнопок, чипов, тегов, полей — зазор от верха рамки до верха заглавной и от базовой линии до низа рамки.
(() => {
  const sel = '.btn,.chip,.tag,.fact,.sel,.dev-chip,.fbtn,.seg button,.badge,.lang,.nav a,.bed-n button,.ph-cc';
  const cv = document.createElement('canvas').getContext('2d');
  const out = [];
  for (const box of document.querySelectorAll(sel)) {
    if (!box.offsetParent) continue;
    const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, { acceptNode: n => n.textContent.trim() ? 1 : 2 });
    const tn = walker.nextNode(); if (!tn) continue;
    const rg = document.createRange(); rg.selectNodeContents(tn); const q = rg.getClientRects()[0];
    const r = box.getBoundingClientRect();
    const top = q.top - r.top, bot = r.bottom - q.bottom;
    out.push({ c: box.className.split(' ')[0] + ' ' + tn.textContent.trim().slice(0, 18), h: Math.round(r.height), top: +top.toFixed(1), bot: +bot.toFixed(1), d: +(top - bot).toFixed(1) });
  }
  const bad = out.filter(o => Math.abs(o.d) > 1);
  return { n: out.length, bad: bad.slice(0, 15), sample: out.filter(o => /DEVELOPER|Contact|For sale|1 bedroom/.test(o.c)).slice(0, 4) };
})()
