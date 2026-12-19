// Captures dashboard screens of the local demo space. Read-only: signs in with the demo accounts, never prints a password.
// Usage: node dash_shots.mjs <outDir> <chromeProfileDir>
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const [OUT, PROFILE] = process.argv.slice(2), WEB = 'http://localhost:5320';
const ENV = readFileSync('C:/dev/masaha/app/apps/api/.env', 'utf8');
const env = (k) => new RegExp(`^${k}=(.*)$`, 'm').exec(ENV)?.[1]?.trim().replace(/^["']|["']$/g, '');
const OWNER = { email: 'demo-owner@example.com', password: env('SEED_DEMO_PASSWORD') };
const S = '/dashboard/spaces/26';
const PAGES = [['desk', `${S}/desk`], ['overview', S], ['customer', `${S}/customers/28`], ['customers', `${S}/customers`], ['finance', `${S}/finance`], ['packages', `${S}/packages`]];
const PORT = 9384, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const proc = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${PROFILE}`, `--remote-debugging-port=${PORT}`, 'about:blank'], { stdio: 'ignore' });
try {
  let page;
  for (let i = 0; i < 60 && !page; i++) { try { page = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((t) => t.type === 'page'); } catch {} if (!page) await sleep(250); }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const pending = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const run = async (x) => (await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }))?.result?.value;
  const until = async (x, n = 150) => { for (let i = 0; i < n; i++) { if (await run(x)) return true; await sleep(200); } return false; };
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 860, deviceScaleFactor: 1.5, mobile: false });
  await send('Page.navigate', { url: `${WEB}/privacy` });
  await until(`location.host === 'localhost:5320' && document.readyState === 'complete'`);
  await run(`localStorage.setItem('masaha.language','ar'); localStorage.setItem('masaha.theme','light'); 1`);
  const status = await run(`fetch('/api/v1/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:${JSON.stringify(JSON.stringify(OWNER))}}).then(r=>r.status)`);
  console.log('sign-in', status);
  if (status === 200) for (const [name, path] of PAGES) {
    await send('Page.navigate', { url: WEB + path });
    const ok = await until(`location.pathname === '${path}' && !!document.querySelector('main h1, h1') && !document.querySelector('main [data-slot=skeleton], main [aria-busy=true]')`);
    await run('document.fonts.ready.then(()=>1)'); await sleep(900);
    writeFileSync(resolve(OUT, `dash-${name}.png`), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    console.log(name, ok, await run('location.pathname + " | " + (document.querySelector("h1")?.textContent ?? "")'));
  }
  ws.close();
} finally { proc.kill(); }
