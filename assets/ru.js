(() => {
  const D = window.RU_DICT || {}, on = document.documentElement.lang === 'ru', miss = window.TRmiss = new Set();
  const n = s => s.replace(/[\s\u00A0]+/g, ' ').trim();
  const pl = (k, a, b, c) => { const x = k % 10, y = k % 100; return x === 1 && y !== 11 ? a : x > 1 && x < 5 && (y < 12 || y > 14) ? b : c; };
  // короткие слова держим со следующим, число с единицей
  const SH = /(^|[\s\u00A0(«])([а-яё]{1,2}|для|без|над|под|при|про) (?=\S)/gi;
  const glue = s => s.replace(SH, '$1$2\u00A0').replace(SH, '$1$2\u00A0').replace(/(\d) (?=[а-яё%])/gi, '$1\u00A0').replace(/ – /g, '\u00A0– ');
  const sp = s => s.replace(/,/g, '\u00A0');
  const P = [
    [/^(\d+) units$/, m => `${m[1]} ${pl(+m[1], 'юнит', 'юнита', 'юнитов')}`],
    [/^(\d+) for sale$/, m => `${m[1]} в продаже`],
    [/^([\d.–]+) m²$/, m => `${m[1].replace(/\./g, ',')} м²`],
    [/^Up to \$([\d,]+)$/, m => `До $${sp(m[1])}`],
    [/^\$([\d,]+)–([\d,]+)$/, m => `$${sp(m[1])}–${sp(m[2])}`],
    [/^\$([\d,]+)\+$/, m => `От $${sp(m[1])}`],
  ];
  window.TR = s => {
    if (!on || !s) return s;
    const k = n(String(s));
    if (D[k]) return glue(D[k]);
    for (const [r, f] of P) { const m = k.match(r); if (m) return glue(f(m)); }
    if (/[A-Za-z]{2}/.test(k) && !/[а-яё]/i.test(k)) miss.add(k);
    return s;
  };
  if (!on) return;
  const SKIP = /^(EN|RU|USD|IDR|English|Email|WhatsApp|Instagram|Black Sands Oasis|Stella Solaris)$/;
  const run = root => {
    root.querySelectorAll('[data-ru]').forEach(e => { e.textContent = e.dataset.ru; });
    root.querySelectorAll('[data-h]').forEach(e => { const k = n(e.textContent); if (D[k]) { e.innerHTML = glue(D[k]).replace(/UNIT\./g, '<b class="u5">UNIT.</b>'); e.dataset.hd = '1'; } else miss.add('H: ' + k); });
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: t => (t.parentElement.closest('.notranslate,script,style,[data-h]') || !/[A-Za-z]{2}|m²/.test(t.data) || /[а-яё]/i.test(t.data) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    const L = [];
    while (w.nextNode()) L.push(w.currentNode);
    L.forEach(t => { const k = n(t.data); if (SKIP.test(k)) return; const r = window.TR(k); if (r !== k) t.data = (/^\s/.test(t.data) ? ' ' : '') + r + (/\s$/.test(t.data) ? ' ' : ''); });
    root.querySelectorAll('[placeholder],[aria-label]').forEach(e => { if (e.closest('.notranslate')) return; ['placeholder', 'aria-label'].forEach(a => { const v = e.getAttribute(a); if (v && /[A-Za-z]{3}/.test(v) && !/[@а-яё]|\.com/i.test(v)) e.setAttribute(a, window.TR(v)); }); });
  };
  run(document.body);
  const tt = document.title.split(' | ');
  if (D[tt[0]]) document.title = D[tt[0]] + ' | ' + tt[1];
  document.documentElement.classList.remove('tr-wait');
})();
