# COLD_START — targeted review of PR #166 (head `cc650816`)

**Verdict: mergeable.** No serious finding. Three nits and two notes are listed under *Outside the list*; none needs a fix round.

Read on `cc650816e341a11906cd8dca7b5d3f3458e2f2bb`, using `git diff origin/main...HEAD`, `gh pr view 166`, and the installed `node_modules`: `pg` 8.23.0, `pg-pool` 3.14.0, `pg-connection-string` 2.14.0, `@prisma/adapter-pg` 7.10.0, `pino-http` 11.0.0, `pino-std-serializers` 7.1.0, `helmet` 8.3.0, `cors` 2.8.6. Nothing was run and nothing was changed.

## R1 — The 10 s reaches the connections production uses: PASS

- `apps/api/src/db/prisma.ts:13` passes `{ connectionString, connectionTimeoutMillis: 10_000 }` to `PrismaPg`. The factory keeps the object as its config (`@prisma/adapter-pg/dist/index.js:803–804`) and builds `new pg.Pool(this.config)` (`:812`). The one `prisma` client (`prisma.ts:29`), which `function.ts:32` and `server.ts:39` both use, goes through that path.
- In `pg-pool/index.js`, `options.connectionTimeoutMillis` bounds two things:
  - **a new client's whole handshake** (`:250–262`): the timer destroys the stream, and the error becomes "Connection terminated due to connection timeout" (`:276`, the message in production's log);
  - **the wait for a free client** when the pool is full (`:206–225`): "timeout exceeded when trying to connect".
- The same options reach `new this.Client(this.options)` (`:241`). There `pg/lib/client.js:116,167–171` sets a second 10 s timer. It is cleared only on `ReadyForQuery` (`:377`) or a connect error (`:406`), so TCP, TLS, startup and authentication all fall inside the 10 s, including a pooler waiting for the compute to wake.
- **The connection string cannot override it.**
  - `pg-connection-string/index.js:40–41` copies every query parameter, but only into `ConnectionParameters`' merged copy (`pg/lib/connection-parameters.js:60`).
  - That copy feeds only `connect_timeout` (`:126–130`), which only the native libpq client reads (`getLibpqConnectionString`, `:150`). The adapter uses the JS client.
  - `Client` (`client.js:116`) and `Pool` (`pg-pool:69`) both read `connectionTimeoutMillis` from the config object the code passes, never from the string. Neither `connect_timeout=…` nor `connectionTimeoutMillis=…` in `DATABASE_URL` changes it, and neither does `PGCONNECT_TIMEOUT` (it applies only when the option is undefined).
  - To defeat it, production would have to stop going through `createPrismaClient`: a different driver (`pg-native`) or an external pool. No connection string can do it.

## R2 — Nothing relied on 2 s: PASS

- **Users of the client:**
  - `server.ts:28` (start check), `app.ts:266–267` (`/health` → `isDatabaseUp`), `function.ts:32`, `seed/run.ts:28`, `test/global-setup.ts:20,41`, `db/database.api.test.ts:14`, `app.api.test.ts:10`;
  - the jobs (`shared/jobs/jobs.ts`, through `prisma`).
- **A refused port** fails at the socket's ECONNREFUSED, before either timer. Nothing changes for those callers. `database.api.test.ts:14` uses `localhost:1`, a refused port, so it still answers `false` at once, well inside vitest's 5 s.
- **A host that does not answer:** the start check, the seed, the test setup, `/health` and each job query wait up to 10 s instead of 2 s, then fail. `/health` answers 503 `db: down` after up to 10 s. Commit 1's body and the PR body say exactly this.
- **A full pool** (10 clients, `pg-pool:89`): a caller queues for up to 10 s instead of 2 s (`pg-pool:219–225`), as the PR body says.
- **Nothing states or assumes 2 s.** A `git grep` for `2 s`, `2_000`, `2,000 ms`, `connection timeout` and `unreachable` finds no test, script or document that does:
  - the only `2_000` hits are money amounts;
  - the `1 s and 2 s` hits are the web's retry intervals;
  - `setup.md:157` and `plans/foundation.md:126` say "unreachable" with no time;
  - the only "2 s" left is finding 237's own record of the old value.

## R3 — The serializer covers every line of a request: PASS

- **How the serializer is wrapped.** `pino-http/logger.js:27–35`: `wrapSerializers` defaults to true, and the given `req` serializer becomes `wrapRequestSerializer(custom)` = `custom(reqSerializer(req))` (`pino-std-serializers/index.js:23–27`). The custom function therefore receives the standard object and keeps only `id`, `method` and `url` (`requestLogging.ts:62–68`). `headers`, `remoteAddress`, `remotePort`, `query` and `params` are dropped.
- **How it is bound.** `wrapChild` builds the logger with those serializers (`logger.js:219`). Each request gets `log.child({ req })` (`:145`), which serializes the binding once with them. That child is both `res.log` and `req.log` (`:151–164`).
  - The completed line and the errored line both use it (`onResFinished`, `:178` → `:117` / `:129`).
  - `errorHandler.ts:22` logs through `req.log`.
  - All three lines therefore carry the 3-field `req`.
- **`url` is unchanged.** `reqSerializer` sets `url = req.originalUrl` (`pino-std-serializers/lib/req.js:72–73`), the path with the query, serialized at the middleware, which is mounted first (`app.ts:259`). This is the same value as before.
- **No other call carries a request.** Every other `logger.*` / `log.*` call in `apps/api/src` (excluding tests) passes its own fields:
  - `cappedEmailSender.ts:63,73,105`, `logEmailSender.ts:13`
  - `photos.service.ts:67,115,214,216`
  - `subscriptions.service.ts:653`, `visits.service.ts:470`
  - `server.ts:30,44,48,51,55`
  - `jobs.ts:53,55,58`, `timer.ts:18`
  - `seed/run.ts` uses `console.*` with fixed text.

  None passes `req`, its headers or `req.ip`. `customProps` (`requestLogging.ts:71–77`) adds only `userId`, `role` and `spaceId`.

## R4 — The response side holds nothing of the visitor: PASS

The response headers the API can send are:

- helmet's fixed security headers (`app.ts:260`);
- CORS: `Access-Control-Allow-Origin` is the configured `CORS_ORIGIN` string (`app.ts:237,261`), never echoed from the request, plus `Allow-Credentials` and `Vary`;
- `X-Request-Id`, a server UUID (`requestLogging.ts:56`);
- `Cache-Control`, fixed values (`directory/cache.ts:13,18`, `platform-settings.controller.ts:51`, staff, users and admin-owners controllers);
- Express's weak `ETag`, `Content-Type`, `Content-Length`;
- `Retry-After`, `RateLimit-Policy` and `RateLimit`: a policy name and numbers (`errorHandler.ts:45–47`);
- `Set-Cookie`: refresh token, session hint, recovery key (`sessionCookies.ts:33–34`, `recoveryCookie.ts:16`).

Only `Set-Cookie` carries a secret, and `res.headers["set-cookie"]` is redacted in every line (`requestLogging.ts:32`). None of these headers carries an IP, a place or a platform token.

## R5 — The redaction list and its comment: PASS

- **The list is unchanged** (`requestLogging.ts:17–34`) and still applied: `createLogger`'s `redact` (`:42`), which the pino-http child inherits.
- **The new comment (`:15–16`) is true.** A request's own lines hold no request header, and the `req.headers.*` paths remain for any other line that would log one. "Request bodies are never logged" still holds: the serializer keeps three fields.
- **`requestLogging.unit.test.ts`** still tests exactly what it claims: `createLogger` redacts a `req.headers` / `res.headers` object and the secret field names at three depths. It is now defence in depth, but it is not vacuous. The `set-cookie` case is live.

## R6 — The tests can fail and weaken nothing: PASS

- **Test 1** (`requestLogging.api.test.ts:75–82`): `expect(line.req).toEqual({ id, method: 'GET', url: '/api/v1/missing?page=2' })` is exact.
  - With the `serializers` option removed, the default `req` has 8 keys (`id, method, url, query, params, headers, remoteAddress, remotePort`), and `toEqual` fails, as reported.
  - It also proves `url` carries the query.
- **Test 2** (`:84–92`): with the break, both lines bind the default `req`, whose `headers` hold all eight values. None of them is in the redaction list, so `not.toMatch(PLATFORM_VALUES)` fails, as reported.
- **The regex matches each value.**
  - It is built at `:66–68`. The values are joined with `|`, and only `.` needs escaping (it is escaped). `-` and `/` are literal outside a class.
  - Each alternative therefore matches its literal value.
  - A false match in a JSON line (`time`, `responseTime`, a UUID) is not plausible for these strings.
- **`toHaveLength(2)` is sound, not brittle.** It is what keeps the `not.toMatch` from passing vacuously on an empty set.
  - Two lines are what the code produces for that request: `errorHandler.ts:22` writes "Unhandled error", and pino-http writes "request errored" once. Its `close` and `finish` listeners remove each other (`logger.js:175–177`).
  - The fixed id is a fresh UUID, so the shared `lines` array cannot mix in other requests.
  - It would fail only if a request gained or lost a line. That is a change the test should make someone re-read.
- **No existing test was modified.** No production code exists only for a test: the serializer is the production path.

## R7 — The documents claim only what is built: PASS

- **Conventions §12** (`conventions.md:345`). True: the general limit is mounted before every router but the local files route (`app.ts:578–588`, the jobs endpoint included), and the 10 s is the code's. See nit 2 for its "every".
- **security.md's two bullets** (`security.md:151–152`).
  - **The first:** what a request's lines hold and never hold matches R3. The rate limits still read `req.ip` (`app.ts:586`). The test described is the one in the PR.
  - **The second:** unchanged apart from "wherever a line holds them" (see nit 1).
- **Finding 237.**
  - **Numbers:** they match `0_OWNER_DECISIONS.md` and `2b` C1 one for one:
    - 1.70 s cold, server side, one measurement;
    - 0.02–0.06 s warm (0.023 and 0.061);
    - more than 2 s for the wake;
    - 10 s;
    - 15 s (`apps/web/src/shared/api/client/client.ts:11`);
    - 0.3–4 s from Gaza.
  - **Claims:** the retry claim matches `frontend/architecture.md:337`, and the POST without a key is not retried.
  - **Format:** Status / Date / Evidence / Resolves when, as in 236 and the index's rules (`findings/README.md:6,10–12`). The file name is the heading's anchor.
  - **Links:** to 213, §12 and frontend §7. `check:links` passed in CI.
- **The index entry** is under Open, after 236, in number order.
- **"5–6 s"** appears nowhere in the repository (`git grep`).

## R8 — Commits and the PR: PASS

- **Commits:**
  - `0f38f7d6` `fix(api): wait for the database as it wakes` (43 characters): `prisma.ts`, finding 237, the index, §12.
  - `cc650816` `fix(api): log no request header or address` (42 characters): `requestLogging.ts`, its API test, security.md.
- Both have bodies. Neither has a trailer, a `fixup!`, a `#PRNUM` (the docs say `#166`) or a provider name.
- **The PR's files:** exactly the 7 expected.
- **The PR body's claims** were checked against R1–R6 and hold:
  - the refused port;
  - the host that does not answer;
  - the full pool;
  - the 8-field break;
  - "nothing else in how the client connects changes".
- **Provider names (noted, not failed):** the PR body names `x-vercel-*` headers. These are the same header names the test file uses, so they are within the allowance. No other provider name appears in the body or the commits.

## Outside the list

1. **nit — `docs/backend/security.md:152`, "redacts … headers wherever a line holds them".** The redaction paths are `req.headers.*` and `res.headers["set-cookie"]` only (`requestLogging.ts:29–32`). A line that logged, for example, `err.config.headers.authorization` or a top-level `headers` would not be redacted. "Wherever" claims more than the code holds; the earlier wording ("redacts the … headers") did not. No line today logs such a path, so nothing leaks.
2. **nit — `docs/backend/conventions.md:345`, "Every `/api/v1` request needs the database first".** Some requests do not:
   - a CORS preflight, which `cors()` answers itself;
   - a body the JSON parser refuses (`app.ts:261–262`, before the limit);
   - locally, `/api/v1/files` (`app.ts:580`, before the limit).

   None of them matters online for the cold start. The sentence is slightly broader than the code.
3. **nit — `requestLogging.api.test.ts:88`.** The 5xx test checks `req` with `toMatchObject` (partial) and the regex covers header values only, so it does not by itself prove the 500's lines hold no `remoteAddress`. Test 1's exact `toEqual` covers it for the shared serializer, so this matters only if a future change splits the error path's serializer.
4. **Note (not a defect of this PR): a stale idle client is not covered by the 10 s.**
   - If a warm Fluid instance outlives the database's 5 idle minutes, a pooled client's server side is gone. Whether the pool drops it before the next request takes it depends on the order of events after the instance thaws (`pg-pool` idle timeout 10 s, `:98–100`).
   - If it is handed out, the query fails with "Connection terminated unexpectedly", not with a connect timeout, and the request still answers 500.
   - The evidence so far shows only the connect-timeout case. The post-merge cold probes (decision 8) would show this one if it occurs. Decision 1 excluded retries.
5. **Note: the owner's open step 2 (Vercel › Settings › Functions, maximum duration)** is still what guarantees that a request waiting up to 10 s for the database, plus its handler time, finishes inside the function's limit. The PR is safe if that limit is above roughly 15 s (the web gives up at 15 s anyway).
