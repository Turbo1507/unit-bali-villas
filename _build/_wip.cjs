const fs=require('fs');
let b=fs.readFileSync('_build/build.mjs','utf8');
const a=b.indexOf('const wip = `'), z=b.indexOf('</div></div>`;',a)+'</div></div>`;'.length;
b=b.slice(0,a)+"const wip = `<div class=\"wip\" id=\"wip\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"wip-t\" hidden><div class=\"wip-card\">\n<h2 class=\"t wip-t\" id=\"wip-t\">Work In Progress</h2>\n<p class=\"t p16 mu\">This page is not ready yet</p>\n<button class=\"btn btn-44 btn-white\" type=\"button\" data-close>Close</button>\n</div></div>`;"+b.slice(z);
fs.writeFileSync('_build/build.mjs',b);
let s=fs.readFileSync('assets/site.css','utf8');
const c1=s.indexOf('.wip-card{'), c2=s.indexOf('@media (max-width:1023px){.wip-card{padding:32px 24px}}')+'@media (max-width:1023px){.wip-card{padding:32px 24px}}'.length;
s=s.slice(0,c1)+".wip-card{width:100%;max-width:360px;padding:32px;border-radius:15px;background:var(--wh);display:flex;flex-direction:column;align-items:flex-start;gap:16px}\n.wip-t{--fs:24px;--lh:28px;font-weight:700;letter-spacing:-.02em}\n.wip-card .btn{margin-top:8px}\n@media (max-width:1023px){.wip-card{padding:24px}}"+s.slice(c2);
fs.writeFileSync('assets/site.css',s);
