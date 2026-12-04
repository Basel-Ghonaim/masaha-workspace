# COLD_START — targeted review of PR #166

You are a **read-only reviewer** (Claude Code, Opus 5.5, effort medium, headless) of **PR #166**
(`fix/cold-start`, head `cc650816e341a11906cd8dca7b5d3f3458e2f2bb`) in **Masaha**, a bilingual platform whose `main`
deploys to production. You run in `C:\dev\masaha\app-design`, which holds that head. **Change nothing:** no edit in the
repository, no commit, no push, no branch switch, no `gh` write (no comment, no review, no label). Read with `git`
(`git show`, `git diff origin/main...cc650816`, `git grep`), `gh pr view 166`, Read, Grep, Glob. Write one file only:
`C:\dev\masaha\workspace\TASKS\COLD_START\6_REVIEW.md`. You run headless: never end your turn before that file is
written.

## Context — read first

- `C:\dev\masaha\workspace\TASKS\COLD_START\0_OWNER_DECISIONS.md` (the evidence and the owner's decisions, with the
  approval lines), `2b_SUPERVISOR_REVIEW.md` (the corrections the owner approved), `4_REPORT.md` (the executor's
  report). The decisions are settled: review the PR against them, not the decisions themselves.
- The change, in short: the database connection timeout 2 s → 10 s, so the first request after the online database's
  sleep waits instead of answering 500; a request's log line keeps only `{ id, method, url }`, so no request header and
  no address is written (online the platform adds a signed token, the visitor's IP and their place); finding 237;
  conventions §12; security.md › HTTP hardening.

## Requirements — a verdict for each: PASS / WEAK / FAIL, with `file:line` and the trace that shows it

- **R1 — The 10 s reaches the connections production uses.** Trace `CONNECTION_TIMEOUT_MS` through `@prisma/adapter-pg`
  (`PrismaPg`) into `pg` / `pg-pool` (in `node_modules`): which option it becomes, whether it bounds a new connection's
  handshake and the wait for a free client, and whether anything in a connection string (such as `connect_timeout`)
  could override it. State what production's string would need to contain to defeat it.
- **R2 — Nothing relied on 2 s.** Every user of `createPrismaClient` / `isDatabaseUp` (`server.ts`'s check at start,
  `apps/api/test/global-setup.ts`, the seed, `/health`, the jobs): what changes for a refused port, for a host that does
  not answer, and for a full pool. Any test, script or document that states or assumes 2 s.
- **R3 — The serializer covers every line of a request.** In pino-http (the installed version), trace how a given `req`
  serializer is wrapped and bound, and confirm it shapes the completed line, the error line, and `errorHandler`'s
  `req.log` line. Confirm `url` is today's (`originalUrl`, with the query). `git grep` every other `logger.*` / `log.*`
  call in `apps/api/src` that could carry a request, its headers or an address.
- **R4 — The response side holds nothing of the visitor.** List the response headers the API can send (helmet, CORS,
  cache, `X-Request-Id`, `Set-Cookie`, any other) and say whether any can carry a visitor's data unredacted.
- **R5 — The redaction list and its comment.** The list unchanged and still applied; the new comment true; the unit test
  still meaningful.
- **R6 — The tests can fail and weaken nothing.** For each new test, the break that fails it (the report's two breaks:
  check them by reasoning on the assertions), whether the regex really matches each value, whether
  `toHaveLength(2)` is a sound assertion or a brittle one, and that no existing test lost strength. No production code
  only a test uses.
- **R7 — The documents claim only what is built.** Conventions §12's bullet, security.md's two bullets, finding 237
  (its numbers against `0_OWNER_DECISIONS.md` and `2b`: 1.70 s, 0.02–0.06 s, more than 2 s, 10 s, 15 s, 0.3–4 s; its
  format against `docs/architecture/documentation.md` and the findings index's rules; its links), the index entry and
  its order. No "5–6 s" anywhere.
- **R8 — Commits and the PR.** Subjects ≤ 50 with bodies, no trailers, no `fixup!`, no `#PRNUM`; the PR's 7 files and
  nothing else; the PR body's claims true. Note (do not fail) any hosting provider's name in the PR body or the commits
  beyond header names that the code itself uses.

## Outside the list

Anything else that would make this PR unsafe to deploy, or a claim it makes that the code does not hold: name it with
`file:line`, its severity (**serious** — a fix round before the merge; **small**; **nit**), and the scenario.

## The file `6_REVIEW.md`

The verdict first, one line: **mergeable**, **mergeable after a fix round**, or **not mergeable**. Then R1–R8, each
with its verdict, its `file:line` evidence and two to five lines of trace. Then *Outside the list*. Plain prose, no
praise.
