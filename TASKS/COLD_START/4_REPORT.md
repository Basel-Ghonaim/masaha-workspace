# COLD_START — report

## 1. The pull request

**#166** — https://github.com/Basel-Ghonaim/masaha/pull/166, `fix/cold-start` → `main`, open, **not merged**.
Head: **`cc650816e341a11906cd8dca7b5d3f3458e2f2bb`**. On that head, `gh pr checks 166` shows 10/10 pass, and the CI
run's `headSha` is the same SHA (conclusion: success). `mergeStateStatus`: **CLEAN**.
Labels: `fix`, `area:api`, `area:docs`; assigned to the owner.

## 2. The commits

| SHA | Subject | Length |
|---|---|---|
| `0f38f7d6` | `fix(api): wait for the database as it wakes` | 43 |
| `cc650816` | `fix(api): log no request header or address` | 42 |

- **Commit 1:**
  - `prisma.ts`: `CONNECTION_TIMEOUT_MS` 2 s → 10 s, with a comment on the database waking.
  - Conventions §12: a bullet next to *Rate limits*.
  - Finding 237 (Open), "The first request after a quiet hour waits for the function and the database", and the index.
- **Commit 2:**
  - `requestLogging.ts`: a `serializers.req` that keeps `{ id, method, url }`. The redaction comment gains one clause; the redaction list itself is unchanged.
  - `requestLogging.api.test.ts`: two new tests.
  - security.md › HTTP hardening: a new bullet on what a request's lines hold and never hold.
  - §10 is not edited: its field list did not change.

Both have bodies; no tool attribution, no `fixup!`. `#PRNUM` was replaced with `#166` in each commit's tree with
`git filter-branch` just before the push: in finding 237 (two places), conventions §12 and security.md. The rewrite
changed only those three documents.

## 3. What was run

**Locally.** Every heavy command ran through `heavy.mjs cold`. All of it ran on `3bd4edc6`, whose code is identical to
the head: the push only replaced `#PRNUM`.

| Check | Result |
|---|---|
| `format:check`, `check:links` (2847 links), `check:conflicts` | pass (`format:check` and `check:links` again after the `#PRNUM` rewrite) |
| `lint`, `typecheck`, `check:classes` | pass |
| `test:unit` | 383 + 930 + 1494 passed |
| `test:component` | 2288 passed (356 files) |
| `test:api`, full lane | **1447 passed, 6 failed** in 3 files this PR does not touch: `db/seed/demoDirectory.api.test.ts` (3), `modules/auth/auth.api.test.ts` (1), `modules/space-links/staff/staff.api.test.ts` (2). All were *Test timed out in 5000ms*, plus one follow-on `ENOTEMPTY` while removing a temp photos folder. About 2 GB of memory was free. |
| `test:api`, those 3 files alone | **73/73 passed** |
| `test:api`, `requestLogging.api.test.ts` | 4/4 |
| `NODE_ENV=production npm run build` | pass |
| `check:build` | pass |

The memory rule says to retry once and then let CI judge. I re-ran the failing files alone, and **CI judged the full
lane: `test:api` passed in 8m7s**.

**Live check.** The API ran on 3323, started with `tsx` directly (without `pino-pretty`) so the raw JSON was visible.
The request was `GET /api/v1/zz-probe` with `x-vercel-oidc-token`, `x-vercel-proxy-signature`, `x-real-ip`,
`x-forwarded-for`, `x-vercel-ip-city`, `x-vercel-ip-latitude`, `x-vercel-ip-longitude` and `user-agent`, each with a
distinctive value. It answered 404, and its line (the response headers left out) was:

```
{"level":40,"time":1796390730570,"pid":8760,"hostname":"…","req":{"id":"ac8f7a31-b462-4327-9e18-3cc93dffba4d","method":"GET","url":"/api/v1/zz-probe"},"res":{"statusCode":404,"headers":{…helmet, CORS, x-request-id, content-type…}},"responseTime":28,"msg":"request completed"}
```

A grep of the whole server output for the eight values, `remoteAddress` and a request `host` header counted **0**.
`GET /health` answered 200 `{"status":"ok","db":"up"}`, and its line has the same three `req` fields. The server was
stopped by its PID (8760, with its child), and port 3323 was checked free.

**In CI** (on `cc650816`): build, check:classes, check:conflicts, check:links, format:check, lint, test:api,
test:component, test:unit and typecheck all pass.

**Not run:** a sleeping database cannot be made locally, so the 10 s wait itself is proved only by the supervisor's
cold probes after deployment (decision 8; finding 237). No test reads the value.

## 4. Breaks

| Test | Break | Seen failing |
|---|---|---|
| `names the request and never its headers or address` (a 404 with the eight headers; `req` is exactly `{ id, method: 'GET', url: '/api/v1/missing?page=2' }`; none of the values in its lines) | the `serializers` option removed, so the default serializer is back | yes: `expected { …(8) } to deeply equal { …(3) }` |
| `keeps the headers out of a server error's lines too` (C2: a 500 with the eight headers; both of its lines, `Unhandled error` and `request completed`, exist and hold none of the values) | the same | yes: `expected '{"level":50,…' not to match /oidc-token-secret|…/` |

I copied the file before the break and restored it from the copy, not with `git checkout`. The two existing tests and
the unit tests are unchanged and pass. No existing test asserted a field the change removes.

## 5. Problems met

- **The session was cut on 2026-12-03** while `test:api` ran in the background and I polled it: the memory guard ended
  both. The supervisor cleared the stale grant slot and resumed the session. On resume, every heavy command ran in the
  foreground.
- **`masaha-postgres-1` was recovering** after an unclean shutdown when the lane first ran on 2026-12-04. Its global
  setup failed with `57P03 the database system is starting up` (an fsync of the data directory took about 230 s). I
  waited for `pg_isready`, about 20 s more, and ran it again. Nothing was seeded, migrated or reset.
- **The harness caps one foreground call at 600 s.** The second full `test:api` passed that cap and was moved to the
  background automatically; I did not ask for that. I waited for it in one bounded foreground call that only read its
  log file and started no tests. It finished within the harness's next 10 minutes.
- **The full lane timed out in 6 tests under about 2 GB of free memory.** The three files pass alone, and CI passed the
  lane.
- **The first targeted run used the wrong filter:** `npx vitest --project api` from the root finds no project. I used
  `npm run test:api -w @masaha/api -- <file>` instead.

## 6. Unexpected behaviour

- The database container's unclean shutdown and its 4-minute fsync on start, after the 2026-12-03 cut. It recovered on
  its own; the cause is presumably the machine's memory or the cut session.
- The harness's 600 s cap moved a foreground run to the background despite a 1,800,000 ms timeout. This bears on the
  "foreground only" rule: a full `test:api` under memory pressure can pass 600 s.
- The background task's notification said "completed (exit code 0)" for a lane that had failed. The exit code was the
  wrapper's (`echo`), not the lane's.
- `heavy.mjs` never exited 75: every grant was given.

## 7. Early conflict check

`gh pr list --state open` lists only #166, so there is no other open pull request to check.

## 8. Departures from the prompt

- **Finding 237** follows C1 (a), not the prompt's "5–6 s" wording, as the owner approved:
  - it is reframed as the visitor's wait after a quiet hour: the function's start (1.70 s, server side), the database's wake, the visitor's connection, and the web's 15 s timeout over all of it;
  - its title changed accordingly;
  - "5–6 s" appears nowhere.
- **C2:** a second new test covers a 500's lines.
- **The live check's server ran without `pino-pretty`** (plain `tsx … src/server.ts`), so the line read is the raw JSON as built.
- **The 5xx test asserts exactly two lines** for that request. That is pino-http's behaviour today. If pino-http ever stops writing the `Unhandled error` line under the request's binding, that test fails loudly rather than passing silently.
- **Full `test:api` locally:** 6 timeouts under memory pressure; the files pass alone and CI judged the lane (see §3).

## Left

- The owner's steps: item 0 (the cron's history), 2's check (the function's maximum duration), 7 (`sslmode`, after this deploys).
- The supervisor's cold probes after the merge, which resolve finding 237.
- The review (decision 9 (i)) and the merge: the owner's.

## Fix round (2026-12-04)

The owner folded the review's three nits (`6_REVIEW.md` › *Outside the list*, items 1–3; `7_FIX_ROUND.md`) into PR #166.

### 1. The pull request

**#166**, new head **`889dc23dfd39e44acc236f8a244a116dae54b45a`** (was `cc650816…`). On that head, `gh pr checks 166` shows 10/10
pass, the CI run's `headSha` is the same SHA (conclusion: success), and the PR is `CLEAN`. Open, **not merged**.
The backup branch `backup/cold-start-pre-fix` (= `cc650816`) is local only, never pushed. The force-push was
`--force-with-lease` to `fix/cold-start` only. The PR description was updated to the final state, with a fix-round
paragraph.

### 2. The commits

| SHA | Subject | Length | Fix folded in |
|---|---|---|---|
| `dfe67fec` | `fix(api): wait for the database as it wakes` | 43 | F2 |
| `889dc23d` | `fix(api): log no request header or address` | 42 | F1, F3 |

The fixes were made with `git commit --fixup=<sha>` and folded with `GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash
origin/main`. No `fixup!` survives, and the subjects and bodies are unchanged.

`git diff backup/cold-start-pre-fix..HEAD`: **3 files, +6 / −2**, F1–F3 only.

- **F1:** `docs/backend/security.md:152` (−1/+1). "wherever a line holds them" is removed; the bullet is now worded as on `main`.
- **F2:** `docs/backend/conventions.md:345` (−1/+1). "**An `/api/v1` request reads the database first,** for the general limit, unless it is answered before it (a CORS preflight, a body the JSON parser refuses, and locally the storage's files)." The rest of the bullet is unchanged. I checked `app.ts`:
  - before `limitRequests` come `requestLogger`, `helmet`, `cors()` (it answers a preflight), `express.json` (a refused body, an oversized one included), `cookieParser`, and in `createApi` `storage.files`;
  - nothing else is answered before the limit, so the list is complete.
- **F3:** `apps/api/src/shared/http/requestLogging.api.test.ts` (+4). In the 5xx test, each of `linesOf(id)`, parsed, has `req` `toEqual` `{ id, method: 'GET', url: '/api/v1/bug' }`. The level-50 check, `toHaveLength(2)` and the values check are kept.

**Commit 1's body is now slightly broader than the document.** It says "every /api/v1 request reads the general rate
limit from PostgreSQL first" (line 6) and "Conventions §12 says every /api/v1 request needs the database first"
(line 14). §12 now says "an `/api/v1` request … unless it is answered before it". The prompt asked me to report this
rather than reword it. It is true for every request that reaches a route, but no longer what §12 says word for word.

### 3. What was run

- **Locally:**
  - light checks: `format:check`, `check:links` (2847), `check:conflicts`, all pass;
  - through `heavy.mjs cold`, in the foreground: `lint` and `typecheck` pass, and `requestLogging.api.test.ts` passes 4/4 after the break (no exit 75).
- **Not run locally:** the full lanes, build, `check:build` and a live check. The round changes two document lines and one test's assertions, and no production code; the code under test is byte-identical to `cc650816`. CI judged the full lanes.
- **CI on `889dc23d`:** build, check:classes, check:conflicts, check:links, format:check, lint, test:api (6m6s), test:component, test:unit and typecheck all pass.

### 4. Break

**F3:** the serializer was changed to also keep `remoteAddress`. Both new tests failed. The 5xx test failed at F3's
new loop (`requestLogging.api.test.ts:93`):

```
AssertionError: expected { …(4) } to deeply equal { …(3) }
+   "remoteAddress": "::ffff:127.0.0.1",
```

Before F3, that test would have passed with this break; only test 1 would have caught it. I restored the file from a
copy outside the repository, not with `git checkout`, and the copy is deleted. The test then passed 4/4.

### 5–8. Problems, unexpected behaviour, early conflict check, departures

- No problems met; nothing unexpected.
- Early conflict check: `gh pr list --state open` lists only #166.
- No departures from `7_FIX_ROUND.md`, apart from the commit-body note in §2.
