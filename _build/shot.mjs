// node _build/shot.mjs <out-dir> <page1,page2> <w1,w2> [fullPage=1]
// Поднимает статический сервер на корне сайта, снимает страницы, пишет горизонтальный скролл и битые ресурсы.
import { createRequire } from 'node:module';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import http from 'node:http';
import { fileURLToPath } from 'node:url';
const require = createRequire(os.homedir() + '/.claude/агенты/дизайнер/qa/package.json');
const puppeteer = require('puppeteer-core');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [out, pl = 'index', wl = '1440,390', full = '1'] = process.argv.slice(2);
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0].split('#')[0]);
  const f = path.join(root, u === '/' ? 'index.html' : u);
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(b); });
}).listen(0);
const port = srv.address().port;
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'bv-'));
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', userDataDir: prof });
// при любой ошибке закрыть браузер, чтобы не висел невидимый Chrome
for (const s of ['uncaughtException', 'unhandledRejection']) process.on(s, async (e) => { console.error(e); await b.close().catch(() => {}); process.exit(1); });
fs.mkdirSync(out, { recursive: true });
const rep = [];
for (const pg of pl.split(',')) for (const w of wl.split(',').map(Number)) {
  const p = await b.newPage();
  const bad = [];
  p.on('requestfailed', q => bad.push(q.url()));
  p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
  p.on('pageerror', e => bad.push('JS ' + e.message));
  await p.setViewport({ width: w, height: w < 600 ? 844 : 900, deviceScaleFactor: 1 });
  await p.goto(`${process.env.BASE||("http://localhost:"+port+"/")}${pg}.html${process.env.HASH||""}`, { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(async () => { for (const i of document.querySelectorAll('img[loading=lazy]')) i.loading = 'eager'; await new Promise(r => setTimeout(r, 400)); });
  if (process.env.CLICK) { for (const c of process.env.CLICK.split('|')) { await p.evaluate(c => { const el = [...document.querySelectorAll(c)].find(e => e.offsetParent); el && el.click(); }, c); await new Promise(r => setTimeout(r, 200)); } }
  if (process.env.EVAL) rep.push(pg + " " + w + " " + JSON.stringify(await p.evaluate(process.env.EVAL)));
  const sw = await p.evaluate(() => document.documentElement.scrollWidth);
  if (process.env.SEL) { const el = await p.$(process.env.SEL); await el.screenshot({ path: path.join(out, `${pg}-${w}-sel.png`) }); } else await p.screenshot({ path: path.join(out, `${pg}-${w}${process.env.SUF||""}.png`), fullPage: full === '1' });
  rep.push(`${pg} ${w}: scrollW ${sw}${sw > w ? ' OVERFLOW' : ''}${bad.length ? ' BAD ' + bad.join(' | ') : ''}`);
  await p.close();
}
await b.close(); srv.close();
try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
console.log(rep.join('\n'));
