// Captures the live site's public pages in Arabic, light theme, for the report's interface section.
// Usage: node shots.mjs <outDir> <chromeProfileDir>
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const SITE = 'https://masaha-omega.vercel.app';
const [OUT, PROFILE] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const PORT = 9382, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const proc = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${PROFILE}`, `--remote-debugging-port=${PORT}`, 'about:blank'], { stdio: 'ignore' });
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
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 820, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `${SITE}/privacy` }); await sleep(2500);
  await run(`localStorage.setItem('masaha.language', 'ar'); localStorage.setItem('masaha.theme', 'light'); 1`);
  // The first space's page comes from the directory's first card.
  const pages = [['home', '/', 'main a[href^="/spaces/"]'], ['directory', '/spaces', 'main a[href^="/spaces/"]'], ['login', '/login', 'form']];
  for (const [name, path, ready] of pages) {
    await send('Page.navigate', { url: SITE + path });
    let ok = false;
    for (let i = 0; i < 100 && !ok; i++) { await sleep(300); ok = await run(`document.readyState === 'complete' && !!document.querySelector('${ready}')`); }
    await run('document.fonts.ready.then(() => true)'); await sleep(1500);
    writeFileSync(resolve(OUT, `${name}.png`), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    console.log(name, ok);
    if (name === 'directory') {
      const href = await run(`document.querySelector('main a[href^="/spaces/"]').getAttribute('href')`);
      await send('Page.navigate', { url: SITE + href });
      let ok2 = false;
      for (let i = 0; i < 100 && !ok2; i++) { await sleep(300); ok2 = await run(`document.readyState === 'complete' && !!document.querySelector('main h1')`); }
      await run('document.fonts.ready.then(() => true)'); await sleep(2000);
      writeFileSync(resolve(OUT, 'space.png'), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
      console.log('space', ok2, href);
    }
  }
  ws.close();
} finally { proc.kill(); }
