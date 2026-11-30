// HOME_OPENING loop 2: option A and A2 (the search card across the whole column), Arabic and English.
// Reads the public site only: no sign-in, no write, nothing stored outside this run's own browser profile.
//   node draw2.mjs <out dir> <profile dir (outside the workspace)>
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const [OUT, PROFILE] = process.argv.slice(2);
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9378;
const URL_HOME = 'https://masaha-omega.vercel.app/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(resolve(OUT, 'bare'), { recursive: true });

// Values are the design system's own variables, read from the page.
const CSS = `
[data-try="hero"] { position: relative; isolation: isolate; }
[data-try="hero"]::before { content: ''; position: absolute; z-index: -1; top: -40px; height: var(--try-band);
  left: calc(50% - 50vw); width: 100vw; background-image: var(--brand-surface); }
html[data-option="A"] [data-try="hero"] h1, html[data-option="A"] [data-try="hero"] > p { color: var(--neutral-50); }
html[data-option="A"] [data-try="search"] { background: var(--card); border: 1px solid var(--card-border, var(--border));
  border-radius: var(--radius); padding: 12px; box-shadow: var(--elevation-raised); max-width: 48rem; }
@media (min-width: 768px) { html[data-option="A"] [data-try="search"] { padding: 16px; } }
html[data-wide] [data-try="search"] { max-width: none !important; }
html[data-bare] [data-try="hero"] > * { visibility: hidden !important; }
`;

const apply = (option, phone) => `(() => {
  const h1 = document.querySelector('main h1'); const hero = h1.parentElement; const form = hero.querySelector('form');
  hero.dataset.try = 'hero'; form.dataset.try = 'search';
  const root = document.documentElement; root.dataset.option = 'A'; if ('${option}' === 'A2') root.dataset.wide = '';
  const style = document.createElement('style'); style.textContent = ${JSON.stringify(CSS)}; document.head.append(style);
  if (true) {
    // The line stands 24 px off the card; the field's hidden label adds a gap above it, taken off the card's top padding.
    form.style.marginTop = '8px';
    const pad = parseFloat(getComputedStyle(form).paddingBottom);
    const inset = form.querySelector('input').parentElement.getBoundingClientRect().top - form.getBoundingClientRect().top - 1;
    form.style.paddingTop = Math.max(0, pad - (inset - pad)) + 'px';
    const f = form.getBoundingClientRect(); const top = hero.getBoundingClientRect().top - 40;
    root.style.setProperty('--try-band', Math.round(f.top + f.height / 2 - top) + 'px');
  } else {
    root.style.setProperty('--try-pad', '${phone ? 56 : 96}px'); root.style.setProperty('--try-band', '${phone ? 56 : 96}px');
  }
})()`;

const MEASURE = `JSON.stringify((() => {
  const top = (e) => e ? Math.round(e.getBoundingClientRect().top + scrollY) : null;
  const bottom = (e) => e ? Math.round(e.getBoundingClientRect().bottom + scrollY) : null;
  const hero = document.querySelector('main h1').parentElement; const p = hero.querySelector(':scope > p');
  const band = getComputedStyle(hero, '::before'); const hasBand = document.documentElement.dataset.option !== undefined;
  return { dir: document.documentElement.dir, theme: document.documentElement.dataset.theme,
    h1: top(hero.querySelector('h1')), lineBottom: bottom(p), bandBottom: hasBand ? top(hero) - 40 + parseInt(band.height) : null,
    bandImage: hasBand ? band.backgroundImage.slice(0, 40) : null, searchTop: top(hero.querySelector('form')),
    inCard: hasBand ? [top(hero.querySelector('form input').parentElement) - top(hero.querySelector('form')), bottom(hero.querySelector('form')) - bottom(hero.querySelector('form button'))] : null,
    spaces: top(document.querySelector('main h2')), cards: document.querySelectorAll('main a[href^="/spaces/"]').length,
    sideways: document.documentElement.scrollWidth - innerWidth };
})())`;

const proc = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${resolve(PROFILE)}`,
  `--remote-debugging-port=${PORT}`, 'about:blank'], { stdio: 'ignore' });
try {
  let page;
  for (let i = 0; i < 60 && !page; i++) {
    try { page = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((t) => t.type === 'page'); } catch { /* starting */ }
    if (!page) await sleep(250);
  }
  if (!page) throw new Error('Chrome did not start');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const pending = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, (m) => (m.error ? rej(new Error(m.error.message)) : res(m.result))); ws.send(JSON.stringify({ id: i, method, params })); });
  const run = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  const size = (w, h) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
  const shot = async (name) => writeFileSync(resolve(OUT, name), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  await send('Page.enable');

  let script;
  for (const lang of ['ar', 'en']) for (const theme of ['light', 'dark']) {
    if (script) await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: script });
    script = (await send('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.setItem('masaha.language', '${lang}'); localStorage.setItem('masaha.theme', '${theme}'); } catch {}` })).identifier;
    for (const [w, h] of [[1440, 900], [768, 1024], [390, 844]]) {
      for (const option of w === 390 ? ['A2'] : ['A', 'A2']) {
        await size(w, h);
        await send('Page.navigate', { url: URL_HOME });
        let ready = false;
        for (let i = 0; i < 60 && !ready; i++) {
          await sleep(500);
          ready = await run(`document.readyState === 'complete' && document.querySelectorAll('main a[href^="/spaces/"]').length > 0`);
        }
        await run('document.fonts.ready.then(() => true)');
        await sleep(2000);
        await run(apply(option, w < 500));
        await sleep(400);
        console.log(lang, w, theme, option, ready ? '' : 'CARDS NOT LOADED', await run(MEASURE));
        await shot(`${option}-${w}-${theme}-${lang}.png`);
        const rects = await run(`JSON.stringify([...document.querySelectorAll('[data-try="hero"] > h1, [data-try="hero"] > p')].map((e) => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); }))`);
        await run(`document.documentElement.dataset.bare = ''`);
        await sleep(200);
        await shot(`bare/${option}-${w}-${theme}-${lang}.png`);
        console.log('  rects', `${option}-${w}-${theme}-${lang}`, rects);
      }
    }
  }
  ws.close();
} finally {
  proc.kill();
}
