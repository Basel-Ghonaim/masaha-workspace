# COLD_START — plan (phase 1)

Worker: Claude Code, Opus 5.5, effort medium, headless, worktree `C:\dev\masaha\app-design`. Read on `main` =
`60d85315` (= `origin/main` after `git fetch`, tree clean). Nothing in the repository edited.

## 1. Summary

Two fixes to what production does with a request, in one PR, two commits:

1. **The wait.** `CONNECTION_TIMEOUT_MS` in `apps/api/src/db/prisma.ts` goes from 2 s to **10 s**, so the first
   connection after the online database's sleep waits for it to wake instead of failing the request with a 500.
   Finding **237** records the function's own cold start (5–6 s); conventions §12 says every `/api/v1` request needs
   the database first and that the first connection after a sleep waits up to 10 s.
2. **The log line.** The request logger gets a request serializer that keeps only `id`, `method` and `url`: no
   request header and no address (`remoteAddress`, `remotePort`) ever reach a line. security.md › HTTP hardening says
   what a line holds and never holds. A new API-lane test sends the platform's headers and finds none of their values.

## 2. Contract

**Scope:** decisions 1, 2, 4, 5, 6 (the finding), 8, 10 of `0_OWNER_DECISIONS.md`. API and docs only.

**Acceptance criteria**

- `CONNECTION_TIMEOUT_MS = 10_000`, its comment saying why; nothing else in how the client connects changes.
- `database.api.test.ts` passes unchanged (the refused port still reported down).
- A request's log line holds `req.id`, `req.method`, `req.url`, the custom props (`userId`, `role`, `spaceId`), `res`
  (status and headers, `set-cookie` redacted), `responseTime`, `level`, and no request header or address.
- New API test: the platform's headers (`x-vercel-oidc-token`, `x-vercel-proxy-signature`, `x-real-ip`,
  `x-forwarded-for`, `x-vercel-ip-city`, `x-vercel-ip-latitude`, `x-vercel-ip-longitude`, `user-agent`), each with a
  distinctive value, none found in the captured lines; id, method and url found. Seen failing with the default
  serializer back.
- Finding 237 recorded, Open, in the index; conventions §12 and security.md › HTTP hardening updated; claims only
  what is built.
- Every lane green locally and on CI; PR `CLEAN`; `4_REPORT.md` written. Never merged.

**Out of scope:** the web (decision 3: no change), the cron (item 0), `sslmode` (item 7), the function's start time
(finding 237 only), any schema, migration, dependency or copy change, setup › Timed jobs (only if item 0 shows the
cron stopped: not known, so not touched).

## 3. Reading done

- `CLAUDE.md`, the prompt, `0_OWNER_DECISIONS.md`.
- Code: `apps/api/src/db/prisma.ts`, `database.api.test.ts`; `shared/http/requestLogging.ts`,
  `requestLogging.unit.test.ts`, `requestLogging.api.test.ts`; `app.ts` (`createApp`: the request logger first;
  `createApi`: the general limit, stored in PostgreSQL, before every `/api/v1` route but the local files);
  `function.ts`, `server.ts`, `test/global-setup.ts`, `db/seed/run.ts`; `modules/directory/near.api.test.ts` (reads
  the whole line for `Masaha-Near`); `node_modules/pino-http/logger.js` (v11.0.0) and
  `pino-std-serializers/lib/req.js`; `apps/web/src/shared/api/client/client.ts` (the web's 15 s timeout).
- Docs: conventions §10, §12; security.md › Location, › HTTP hardening; finding 213; `documentation.md` §1–3 (records
  and their three allowed edits); `findings/README.md` (how a finding is kept, the index's groups).
- Numbers: highest finding is 236 → **237 free**. Latest PR #165, issues share the sequence and the latest issue is
  #151 → **#166 expected** (rechecked just before the push).

## 4. The decisions as they will be built

### 4.1 The wait (decisions 1, 2)

```ts
// Online, the database sleeps when idle and wakes on the first connection (finding 213): that
// connection waits for it, up to this time, instead of failing the request. An unreachable host
// still fails within it instead of hanging /health and startup.
const CONNECTION_TIMEOUT_MS = 10_000;
```

What the longer value changes for the other users of `createPrismaClient` / `isDatabaseUp`:

| User | A refused port (nothing listening, e.g. Docker stopped locally) | A host that does not answer (dropped packets, or a database slow to wake) |
|---|---|---|
| `server.ts`'s check at start | unchanged: fails at once with `ECONNREFUSED`, the fatal message, exit 1 | waits up to 10 s (was 2 s) before the fatal message |
| `test/global-setup.ts` | unchanged: "Cannot reach the test database" at once | up to 10 s before that message |
| `db/seed/run.ts` | unchanged: fails at once | up to 10 s before failing |
| `/health` (`isDatabaseUp`) | unchanged: `db: down`, 503, at once | `db: down` after up to 10 s instead of 2 s; online, after a sleep, now `up` instead of a false `down` |
| `database.api.test.ts` (`localhost:1`) | refused at once: passes unchanged | — |

One more effect, from pg-pool: `connectionTimeoutMillis` also bounds the wait for a free client when the pool is
full (default 10 clients). Under that load a request now waits up to 10 s for a client instead of failing at 2 s.
Nothing in the item relies on the 2 s; recorded for the review.

No test for the value (decision 8).

### 4.2 The log line (decision 4)

In `requestLogger`, one option to `pinoHttp`:

```ts
// A request's line names the request and nothing of the person sending it: no header (online the
// platform adds a signed token, the visitor's address and their place) and no address
// (docs/backend/security.md › HTTP hardening). The id, the method and the url; the user, role and
// space come from customProps.
serializers: { req: ({ id, method, url }) => ({ id, method, url }) },
```

pino-http wraps it (`wrapSerializers`, default true), so it receives the standard serialized request, whose `url` is
Express's `originalUrl` (the full path under `/api/v1`, with the query string: the same `url` as today). Dropped:
`headers`, `remoteAddress`, `remotePort`, and `query` and `params` (the `url` already holds both). The serializer
applies to every line pino-http writes for the request (the completed line and an error's).

- **The response side: unchanged** — the default `res` serializer, its status and headers, `set-cookie` still
  redacted.
- **The redaction list: unchanged, as defence in depth** (recommended in the prompt): `req.headers.*` paths now match
  nothing on pino-http's lines but still cover any other `logger.*({ req: … })` call, the `res.headers["set-cookie"]`
  path still works, and the secret field names stay. The comment above it gains one clause: the request's line holds
  no header at all, the paths stay for any other line.
- **The rate limit:** untouched; `clientAddress(req.ip)` reads the request, not the log.
- **§10's field list:** unchanged (it already lists the id, user, role, space, route, status and duration; the route
  is the `url`). So §10 is not edited.

## 5. Stronger decisions

1. **The web's 15 s timeout against the new wait.** `apiClient` times out at 15 s. A cold request now spends the
   function's start (about 5–6 s, finding 237) plus the database's wake (more than 2 s, bounded at 10 s). In the worst
   case (a 10 s wake on a cold instance) that is about 16 s: the web aborts first. A GET is re-sent (retry
   interceptor) and meets a warm instance; a POST without a key shows the server error, as today. Not changed here
   (decision 3, the web out of scope). **Recommendation:** record it in finding 237's evidence as a consequence to
   check with the measurement (no new finding, no web change); the supervisor's cold probes after the merge show the
   real total. Cost: one sentence. Say no and it is left out.
2. **Drop `query`** from the line — already in the plan (the `url` carries it); noted because it is a change from
   today's line: nothing reads it.

No document rule is contradicted or weakened: security.md › Location's rule (never log the location) gets stronger.

## 6. Related findings

- **213** (the sleep): cited by §12 and the comment; a record, not edited.
- **65, 23, 152**: unrelated; not folded.
- **237**: new, this item.

## 7. Files

| File | Commit |
|---|---|
| `apps/api/src/db/prisma.ts` | 1 |
| `docs/backend/conventions.md` (§12, one bullet next to *Rate limits*) | 1 |
| `docs/architecture/findings/237-a-cold-instance-takes-5-to-6-seconds-before-the-handler.md` | 1 |
| `docs/architecture/findings/README.md` (Open group) | 1 |
| `apps/api/src/shared/http/requestLogging.ts` | 2 |
| `apps/api/src/shared/http/requestLogging.api.test.ts` | 2 |
| `docs/backend/security.md` (› HTTP hardening, the logger's bullet) | 2 |

No other open item; no file shared. No web file.

**§12 text (proposed):** after *Rate limits are stored in PostgreSQL…*: "**Every `/api/v1` request needs the database
first**, for the general limit. Online the database sleeps when idle ([finding 213](…)), and the first connection
after a sleep waits up to 10 s for it to wake instead of failing the request (#PRNUM)."

**security.md (proposed), the logger's bullet becomes:** "**A request's log line** holds the request's id, method and
URL, the user, their role and the space when known, the status and the duration, and the response's headers
(`set-cookie` redacted). It **never holds a request header or the client's address**: online the platform adds a
signed token, the visitor's IP address and their place, and none of it is written (#PRNUM). The HTTP logger also
redacts the `cookie`, `authorization`, `masaha-near` ([Location](#location)) and `set-cookie` headers wherever a line
holds them, and any field named like a password or a token, and **never logs request bodies**. It is built in
`shared/http`. …" (no provider name added; "the platform" is the section's own word).

**Finding 237 (proposed):** title "A cold instance takes 5 to 6 seconds before the handler"; Status Open, Date
2026-12-03; Evidence: one measurement on 2026-12-03, from outside, so it includes the client's connection: about
5–6 s between the request and the handler on a cold instance, before any database wait (plus, if approved, §5.1's
sentence). Resolves when: the start's own time is measured from the platform's log and either accepted or reduced.

## 8. Design issues

None: no screen.

## 9. Tests

| Behaviour | Lane | Test | Break seen failing |
|---|---|---|---|
| The line holds no platform header and no address; id, method, url present | API | new `it('names the request and never its headers or address', …)` in `requestLogging.api.test.ts`: `GET /api/v1/missing?x=1` with the eight headers, each value distinctive (`oidc-secret-1`, `203.0.113.9`, `Gaza-City-Probe`, `31.5011`, …); the line has `req: { id, method: 'GET', url: '/api/v1/missing?x=1' }`, `req.headers` and `req.remoteAddress` undefined, and the joined lines contain none of the values | remove the `serializers` option (the default serializer back): the values appear → fails |
| The session headers never appear | API | existing test 1, **unchanged** (still passes: no header at all is a stronger form) | — |
| Levels | API | existing test 2, unchanged | — |
| Redaction of session headers and secret fields | unit | existing, unchanged (the list is kept) | — |
| `Masaha-Near` never logged | API | `near.api.test.ts`, unchanged | — |
| The wait | — | none (decision 8); `database.api.test.ts` passes unchanged | — |

Nothing existing asserts a removed field (I checked the two logging tests and the near test), so no test changes.

## 10. Review Focus

- Any other `logger.*` call passing a `req` object (only pino-http's lines get the new serializer; the redaction list
  covers the rest). To grep in phase 2 and state the result.
- `url` with a query string: the directory's query carries no location (security.md › Location), so the url stays.
- The pool-full effect of the 10 s (§4.1).
- An error line (5xx): same serializer; covered by test 2's line only for its level — the new test is on a 404.

## 11. Commits

1. `fix(api): wait for the database as it wakes` — **43** characters. Body: the 500 after a sleep, 2 s → 10 s, what
   it changes for `/health` and the start check; §12; finding 237.
2. `fix(api): log no request header or address` — **42** characters. Body: the serializer, what a line keeps, the
   redaction kept as defence in depth; the test; security.md.

Counted again with a script before committing. `#PRNUM` replaced with the PR number just before the push.

## 12. Verification (phase 2)

Through `heavy.mjs cold`, one at a time, foreground: `lint`, `typecheck`, `check:classes`, `test:unit`,
`test:component`, `test:api` (Docker and `masaha-postgres-1` started if needed), `NODE_ENV=production npm run build`,
`check:build`. Light: `format:check`, `check:links`, `check:conflicts`. The break for the new test run on the file
alone, then restored from a copy (not `git checkout`).

Live check: API on 3323 (`npm run dev -w @masaha/api`), `GET /api/v1/zz-probe` with the eight headers, the line read
from the output (no header, no address, id and url there), then `GET /health`; stop by PID, port 3323 checked free.

Not done: no cold database can be made locally, so the wait itself is proved only by the supervisor's probes after
the merge (decision 8).

## 13. Questions for the owner

1. §5.1: add the web's 15 s timeout as a sentence in finding 237's evidence? (Recommended: yes.)
2. Finding 237's title as proposed in §7?

## Proposed alternatives

None: the decisions hold against the code. (`isDatabaseUp`'s refused-port test is unaffected because a refused port
fails at once, whatever the timeout.)
