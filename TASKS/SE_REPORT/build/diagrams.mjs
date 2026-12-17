// Renders the report's UML diagrams (Mermaid sources below) to PNG with headless Chrome over CDP.
// Usage: node diagrams.mjs <outDir> <chromeProfileDir>
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const D = {
  // 1. Use cases, drawn as a context diagram (Mermaid has no use-case notation).
  'use-cases': `flowchart LR
  V([Visitor / User]):::actor
  O([Space owner]):::actor
  R([Reception staff]):::actor
  A([Platform admin]):::actor
  subgraph M[Masaha]
    U1(Search the directory and the map)
    U2(View a space: prices, hours, live status)
    U3(Save favourites / report wrong data)
    U4(Check visitors and subscribers in and out)
    U5(Record payments and debts)
    U6(Manage customers and subscriptions)
    U7(Manage the space profile, staff, finance)
    U8(Resolve data reports)
    U9(Manage spaces, owners, users, lookups)
  end
  V --- U1 & U2 & U3
  R --- U4 & U5 & U6
  O --- U4 & U5 & U6 & U7 & U8
  A --- U8 & U9
  classDef actor fill:#f4e9f0,stroke:#7a2a5a,color:#222`,

  // 2. Sequence: a visitor finds a space.
  'seq-directory': `sequenceDiagram
  autonumber
  actor V as Visitor
  participant W as Web app (browser)
  participant API as API (Express)
  participant DB as PostgreSQL
  V->>W: Open the directory, type a search, choose filters
  W->>API: GET /api/v1/spaces?q=...&open=1
  API->>DB: Read the general rate limit
  API->>DB: Query spaces, hours, prices, amenities
  DB-->>API: Rows
  API-->>W: 200 { success, data: cards, meta: page }
  W-->>V: Cards with each space's live status
  V->>W: Open a space
  W->>API: GET /api/v1/spaces/:slug
  API->>DB: Space, facts, photos, running announcements
  DB-->>API: Rows
  API-->>W: 200 { success, data: space }
  W-->>V: The space page: prices, hours, contact, status`,

  // 3. Optimistic sequence: a visit at the front desk, everything succeeds.
  'seq-happy': `sequenceDiagram
  autonumber
  actor R as Reception
  participant W as Dashboard (web)
  participant API as API
  participant DB as PostgreSQL
  R->>W: Check in a visitor by name
  W->>API: POST /manage/spaces/:id/visits (Idempotency-Key)
  API->>API: Authenticate, check the reception link (can)
  API->>DB: Insert the open visit with the space's rates + audit row
  DB-->>API: Visit
  API-->>W: 201 DeskVisit (open)
  W-->>R: The visitor appears among those present
  Note over R,W: ... the visitor leaves ...
  R->>W: Check out, payment in cash
  W->>API: POST /visits/:visitId/check-out { payment }
  API->>DB: Close the visit, compute the charge, record the payment, audit
  DB-->>API: Visit closed, paid
  API-->>W: 200 VisitCheckOut (charge, payment, balance 0)
  W-->>R: Done: paid in full`,

  // 4. Pessimistic sequence: the failures of the same flow.
  'seq-sad': `sequenceDiagram
  autonumber
  actor R as Reception
  participant W as Dashboard (web)
  participant API as API
  participant DB as PostgreSQL
  R->>W: Check in a customer
  W->>API: POST /manage/spaces/:id/visits { customerId }
  API->>DB: Read the customer and open stays
  alt The customer is already present
    API-->>W: 409 MEMBER_ALREADY_CHECKED_IN (nothing written)
    W-->>R: Message: already checked in
  else The customer is archived
    API-->>W: 409 CUSTOMER_ARCHIVED
    W-->>R: Message: restore the customer first
  end
  R->>W: Check out a visitor, part left unpaid, no phone
  W->>API: POST /visits/:visitId/check-out
  API-->>W: 422 required on phone (nothing written)
  W-->>R: Ask for the visitor's phone
  R->>W: Retry with the phone
  W->>API: POST /visits/:visitId/check-out (same key)
  API--xDB: Connection times out (database waking)
  API-->>W: 500 server error
  W->>API: Automatic retry after 1 s (same Idempotency-Key)
  API->>DB: Close the visit, debt left to the customer
  API-->>W: 200 VisitCheckOut (balance owed)
  W-->>R: Done: the rest is a debt on the customer`,

  // 5. Interaction (communication) diagram of the check-in, numbered messages between objects.
  'communication': `flowchart TB
  R([":Reception"])
  W[":DeskPage"]
  T[":ApiClient"]
  C[":VisitsController"]
  S[":VisitsService"]
  L[":RateLimiter"]
  P[":SpacePolicy (can)"]
  DB[(":Database")]
  A[":AuditLog"]
  R -- "1: checkIn(visitorName)" --> W
  W -- "2: post(visits, key)" --> T
  T -- "3: POST /visits" --> C
  C -- "3.1: limit(ip)" --> L
  L -- "3.1.1: count" --> DB
  C -- "3.2: can(user, space, desk)" --> P
  C -- "3.3: checkIn(dto)" --> S
  S -- "3.3.1: insert visit" --> DB
  S -- "3.3.2: record(visit.checkedIn)" --> A
  A -- "3.3.2.1: insert" --> DB
  C -- "4: 201 DeskVisit" --> T
  T -- "5: data" --> W`,

  // 6. State: a data report.
  'state-report': `stateDiagram-v2
  direction LR
  [*] --> OPEN: A signed-in user reports wrong information
  OPEN --> RESOLVED: The owner (or the admin) corrects it, optional note
  OPEN --> DISMISSED: The owner (or the admin) rejects it, with a reply
  RESOLVED --> [*]
  DISMISSED --> [*]
  note right of OPEN
    The reporter stays anonymous to the owner
  end note`,

  // 7. State: a visit at the front desk.
  'state-visit': `stateDiagram-v2
  [*] --> Open: Check in
  Open --> Closed: Check out (manual)
  Open --> Closed: Auto check-out at its due time
  state Closed {
    [*] --> Unpriced: No rate (owner prices it)
    [*] --> Priced
    Unpriced --> Priced: The owner sets the charge
    Priced --> Paid: Paid in full
    Priced --> Uncollected: Part left unpaid
    Uncollected --> Paid: Collected
    Uncollected --> WrittenOff: Written off
    WrittenOff --> Uncollected: Undo
  }
  Paid --> [*]`,

  // 8. State: the public live status of a space.
  'state-live': `stateDiagram-v2
  direction LR
  [*] --> Closed
  Closed --> Available: Opening hours start
  Available --> Full: Staff set full (for a set time)
  Full --> Available: Override ends or is cleared
  Available --> Closed: Hours end or a closure is announced
  Full --> Closed: Hours end`,

  // 9a. Entities: the directory and the accounts.
  'erd-directory': `erDiagram
  GOVERNORATE ||--o{ AREA : contains
  AREA ||--o{ SPACE : "located in"
  SPACE ||--o{ SPACE_PRICE : prices
  SPACE ||--o{ SPACE_HOURS : hours
  SPACE ||--o{ SPACE_PHOTO : photos
  SPACE }o--o{ AMENITY : offers
  USER ||--o{ SPACE_MANAGER : "works at"
  SPACE ||--o{ SPACE_MANAGER : "has staff"
  USER ||--o{ FAVORITE : saves
  SPACE ||--o{ FAVORITE : "saved as"
  USER ||--o{ DATA_REPORT : reports
  SPACE ||--o{ DATA_REPORT : about`,

  // 9b. Entities: the front desk and the money.
  'erd-desk': `erDiagram
  SPACE ||--o{ CUSTOMER : "keeps on file"
  SPACE ||--o{ PACKAGE : defines
  CUSTOMER ||--o{ SUBSCRIPTION : holds
  PACKAGE |o--o{ SUBSCRIPTION : "made from"
  SUBSCRIPTION ||--o{ CHECK_IN : attendance
  SPACE ||--o{ VISIT : "front desk"
  CUSTOMER |o--o{ VISIT : "debt left to"
  VISIT ||--o{ PAYMENT : "paid by"
  SUBSCRIPTION ||--o{ PAYMENT : "paid by"
  SPACE ||--o{ ANNOUNCEMENT : posts
  SPACE ||--o{ AUDIT_ENTRY : "audit log"`,
};

const [OUT, PROFILE] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const MERMAID = pathToFileURL(resolve('node_modules/mermaid/dist/mermaid.min.js')).href;
const html = (src) => `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:#fff;font-family:Arial}#d{display:inline-block;padding:24px}</style>
<script src="${MERMAID}"></script></head><body><div id="d"></div><script>
mermaid.initialize({ startOnLoad: false, theme: 'neutral', fontFamily: 'Arial', securityLevel: 'loose', flowchart: { useMaxWidth: false }, sequence: { useMaxWidth: false }, state: { useMaxWidth: false }, er: { useMaxWidth: false } });
mermaid.render('g', ${JSON.stringify(src)}).then(({ svg }) => { document.getElementById('d').innerHTML = svg; window.done = true; }).catch((e) => { window.err = String(e); });
</script></body></html>`;

const PORT = 9381, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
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
  await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1200, deviceScaleFactor: 2, mobile: false });
  for (const [name, src] of Object.entries(D)) {
    const file = resolve(OUT, `${name}.html`);
    writeFileSync(file, html(src));
    await send('Page.navigate', { url: pathToFileURL(file).href });
    let state;
    for (let i = 0; i < 60; i++) { await sleep(200); state = await run('window.err || (window.done ? "ok" : "")'); if (state) break; }
    if (state !== 'ok') { console.log(name, 'FAILED', state); continue; }
    const box = JSON.parse(await run('JSON.stringify(document.getElementById("d").getBoundingClientRect())'));
    const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: Math.ceil(box.width), height: Math.ceil(box.height), scale: 1 } });
    writeFileSync(resolve(OUT, `${name}.png`), Buffer.from(r.data, 'base64'));
    console.log(name, 'ok', Math.ceil(box.width), 'x', Math.ceil(box.height));
  }
  ws.close();
} finally { proc.kill(); }
