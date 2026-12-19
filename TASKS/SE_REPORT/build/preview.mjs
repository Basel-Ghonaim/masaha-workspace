// Renders the .docx with docx-preview in headless Chrome and captures chosen pages as PNG.
// Usage: node preview.mjs <docx> <outDir> <profileDir> <page,page,...>
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [DOCX, OUT, PROFILE, PAGES] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const b64 = readFileSync(DOCX).toString('base64');
const html = resolve(OUT, 'preview.html');
writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8">
<script src="${pathToFileURL(resolve('node_modules/jszip/dist/jszip.min.js')).href}"></script>
<script src="${pathToFileURL(resolve('node_modules/docx-preview/dist/docx-preview.min.js')).href}"></script>
<style>body{margin:0;background:#ddd}</style></head><body><div id="c"></div><script>
const bin = atob('${b64}'); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
docx.renderAsync(new Blob([u]), document.getElementById('c'), null, { breakPages: true, ignoreLastRenderedPageBreak: false }).then(async () => {
  const x = await (await JSZip.loadAsync(u)).file('word/document.xml').async('string');
  const d = new DOMParser().parseFromString(x, 'application/xml'), W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const T = [...d.getElementsByTagNameNS(W, 'tbl')], H = [...document.querySelectorAll('#c table')];
  T.forEach((t, i) => { if (t.getElementsByTagNameNS(W, 'bidiVisual').length && H[i]) H[i].style.direction = 'rtl'; });
  const off = [...d.getElementsByTagNameNS(W, 'p')].filter((q) => [...q.getElementsByTagNameNS(W, 'bidi')].some((b) => ['false', '0'].includes(b.getAttributeNS(W, 'val')))).map((q) => q.textContent);
  document.querySelectorAll('#c p').forEach((q) => { if (off.includes(q.textContent)) q.style.direction = 'ltr'; });
  window.info = JSON.stringify({ tables: [T.length, H.length], ltr: off.length });
  window.done = true;
}).catch((e) => { window.err = String(e); });
</script></body></html>`);
const PORT = 9383, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const proc = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', `--user-data-dir=${PROFILE}`, `--remote-debugging-port=${PORT}`, 'about:blank'], { stdio: 'ignore' });
try {
  let page;
  for (let i = 0; i < 60 && !page; i++) { try { page = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((t) => t.type === 'page'); } catch {} if (!page) await sleep(250); }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const pending = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const run = async (x) => (await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true })).result?.value;
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 900, height: 1200, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: pathToFileURL(html).href });
  let st; for (let i = 0; i < 150; i++) { await sleep(300); st = await run('window.err || (window.done ? "ok" : "")'); if (st) break; }
  console.log('render', st);
  const n = await run('document.querySelectorAll("section.docx").length');
  console.log('pages', n, await run('window.info'));
  for (const spec of PAGES.split(',')) {
    const [p, off = 0, hh = 0] = spec.split(':').map(Number);
    const box = JSON.parse(await run(`JSON.stringify(document.querySelectorAll("section.docx")[${p - 1}]?.getBoundingClientRect() ?? null)`));
    if (!box) continue;
    const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: box.x, y: box.y + off + (await run('scrollY')), width: box.width, height: hh || box.height, scale: hh ? 1.2 : 0.8 } });
    writeFileSync(resolve(OUT, `page-${String(p).padStart(2, '0')}-${off}.png`), Buffer.from(r.data, 'base64'));
  }
  ws.close();
} finally { proc.kill(); }
