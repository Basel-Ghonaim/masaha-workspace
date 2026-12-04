## Summary

Two fixes to what production does with a request.

1. **The wait.** After a quiet hour the online database is asleep, and the first request to the API answered 500: the database took longer to wake than the connection's 2 s timeout, and an `/api/v1` request reads the general rate limit from PostgreSQL first (unless answered before it: a CORS preflight, a refused body, locally the storage's files), so even an unknown path's 404 failed. The timeout becomes **10 s**, so that first connection waits for the database instead of failing the request. Finding 237 records the visitor's wait after a quiet hour, to be measured after deployment.
2. **The log line.** pino-http's default request serializer wrote every request header and the client's address into a request's log lines. Online, the platform adds a signed deployment token, a proxy signature, the visitor's IP address and their city and coordinates. The request logger now writes a request as its `id`, `method` and `url` only. The response side is unchanged (status and headers, `set-cookie` redacted), and the redaction list stays as defence in depth. The rate limits still read the address; only the log stops writing it.

## Scope

- `CONNECTION_TIMEOUT_MS` 2 s → 10 s in `apps/api/src/db/prisma.ts`, with a comment saying why. Nothing else in how the client connects changes.
- A request serializer in `requestLogger` that keeps `id`, `method` and `url` only.
- Docs: conventions §12 (every `/api/v1` request needs the database first; the first connection after a sleep waits up to 10 s), security.md › HTTP hardening (what a request's line holds and never holds), finding 237 (Open) and the findings index.

## Acceptance criteria

- [x] The timeout is 10 s; `database.api.test.ts` passes unchanged (a refused port is still reported down at once).
- [x] A request's line holds the id, method, url, the documented fields, the response's status and headers, and no request header or address.
- [x] An API test sends the platform's headers (`x-vercel-oidc-token`, `x-vercel-proxy-signature`, `x-real-ip`, `x-forwarded-for`, `x-vercel-ip-city`, `x-vercel-ip-latitude`, `x-vercel-ip-longitude`, `user-agent`) on a 404 and on a 500. It finds none of their values in the request's lines and finds the id, method and url. Seen failing with the default serializer back.
- [x] Finding 237 recorded as Open, and listed in the index.

## Out of scope

The web (it is not changed: with the wait, the server answers slowly instead of failing). The timed jobs' cron, `sslmode`, and any reduction of the function's start time (finding 237 only). No schema, migration, dependency or copy change. No test reads the timeout's value.

## What the 10 s changes elsewhere

- **A refused port** (nothing listening): unchanged. The local server's check at start, the test lane's setup, the seed and `/health` all fail at once.
- **A host that does not answer:** those same callers wait up to 10 s instead of 2 s before failing. `/health` answers `db: down` after up to 10 s.
- **A full pool** (10 clients): a request now waits up to 10 s for a free client instead of failing at 2 s.

## Change type

fix — API, docs.

## Evidence

On the head's code (`3bd4edc6`, the same code as the pushed head; the push only replaced `#PRNUM` with `#166` in three documents, and `format:check` and `check:links` ran again after it):

- `format:check`, `lint`, `typecheck`, `check:classes`, `check:links`, `check:conflicts`: pass.
- `test:unit`: 383 + 930 + 1494 passed. `test:component`: 2288 passed (356 files).
- `test:api`: 1447 passed and 6 failed, in 3 files this PR does not touch (`demoDirectory`, `auth`, `staff`). Every failure was a 5 s test timeout, plus one follow-on temp-folder cleanup error, while the machine had about 2 GB of free memory. Those three files run alone: 73/73 passed. CI judges the full lane.
- `requestLogging.api.test.ts`: 4/4. The break was removing the `serializers` option (the default serializer back): both new tests failed (the line's `req` held 8 fields; the 500's lines held the header values).
- `NODE_ENV=production npm run build` and `check:build`: pass.
- **Live check:** the API on a local port. `GET /api/v1/zz-probe` with the eight headers answered 404. Its line, with the response headers left out: `{"level":40,…,"req":{"id":"ac8f7a31-…","method":"GET","url":"/api/v1/zz-probe"},"res":{"statusCode":404,"headers":{…}},"responseTime":28,"msg":"request completed"}`. None of the header values and no address appeared in the server's output. `GET /health` answered 200 with `db: up`. The server was stopped by its PID and the port checked free.
- **Not run:** a sleeping database cannot be made locally, so the wait itself is proved only by cold probes after deployment (finding 237).

## Review fix round (2026-12-04)

Folded into their commits (head `889dc23d`): security.md's redaction bullet back to its earlier wording (no "wherever a line holds them"); conventions §12 names the requests answered before the limit; the 5xx test checks that each of its lines holds exactly `{ id, method, url }` (seen failing with a serializer that also keeps `remoteAddress`). Locally: `format:check`, `check:links`, `check:conflicts`, `lint`, `typecheck`, `requestLogging.api.test.ts` 4/4; the full lanes ran in CI, since the round changes no production code.

## Definition of Done checklist

- [x] In v1 scope and in the item's scope; staged by path.
- [x] Every new test seen failing by a named break; no test weakened.
- [x] Documents state only what is built; one home per fact.
- [x] Commits are Conventional, subjects ≤ 50 characters (43, 42), with bodies, and no tool attribution.
