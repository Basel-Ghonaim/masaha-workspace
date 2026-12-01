import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const [OUT, PROFILE] = process.argv.slice(2);
const PORT = 9380, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(resolve(OUT, 'bare'), { recursive: true });
const proc = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${PROFILE}`, `--remote-debugging-port=${PORT}`, 'about:blank'], { stdio: 'ignore' });
try {
  let page;
  for (let i = 0; i < 60 && !page; i++) { try { page = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((t) => t.type === 'page'); } catch {} if (!page) await sleep(250); }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const pending = new Map(); const errors = [];
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 200)); };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const run = async (x) => { const r = await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value; };
  const shot = async (n) => writeFileSync(resolve(OUT, n), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  await send('Page.enable'); await send('Runtime.enable');
  for (const v of ['built']) for (const lang of ['ar', 'en']) for (const theme of ['light', 'dark']) for (const [w, h] of [[1440, 900], [768, 1024], [390, 844]]) {
    if (w === 768 && lang === 'ar') continue;
    await send('Page.navigate', { url: 'http://localhost:5323/privacy' }); await sleep(1500); await run(`localStorage.setItem('masaha.language', '${lang}'); localStorage.setItem('masaha.theme', '${theme}'); 1`);
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
    await send('Page.navigate', { url: `http://localhost:5323/` });
    let ok = false;
    for (let i = 0; i < 60 && !ok; i++) { await sleep(300); ok = await run(`document.readyState === 'complete' && document.querySelectorAll('main a[href^="/spaces/"]').length > 0`); }
    await run('document.fonts.ready.then(() => true)'); await sleep(900);
    const n = `A2-${v}-${w}-${theme}-${lang}`;
    console.log(n, ok, await run(`JSON.stringify((() => { const b = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom), Math.round(r.left), Math.round(r.right)]; };
      return { theme: document.documentElement.dataset.theme, dir: document.documentElement.dir, h1: b('main h1'), ground: b('.bg-brand-surface'), card: b('main [data-slot=card]'), spaces: b('main h2'), btn: getComputedStyle(document.querySelector('form button')).backgroundColor, sideways: document.documentElement.scrollWidth - innerWidth }; })())`));
    await shot(`${n}.png`);
    if (true) {
      const rects = await run(`JSON.stringify([...document.querySelectorAll('.text-brand-surface-foreground')].map((e) => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); }))`);
      console.log('  rects', n, rects);
      await run(`document.querySelectorAll('.text-brand-surface-foreground').forEach((e) => { e.style.visibility = 'hidden'; })`); await sleep(120);
      await shot(`bare/${n}.png`);
    }
  }
  console.log('errors', JSON.stringify([...new Set(errors)]));
  ws.close();
} finally { proc.kill(); }
