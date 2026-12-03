# COLD_START — the supervisor's review of `2_PLAN.md` (2026-12-03)

**Verdict: sound; approve with 3 corrections.** The first corrects an error in the supervisor's own evidence and needs
the owner's choice.

Checked: the session (`95ea4b44-6b0a-41f5-9a56-a572fb7b3d47`, 27 turns, ~2 min) ended at the saved plan; `app-design`
untouched (detached at `60d85315`, clean, no branch). The plan's claims checked in the code:

- **The serializer reaches every line of the request,** the error's included: pino-http 11.0.0 wraps a given `req`
  serializer (`wrapSerializers` defaults to true, `logger.js:27–35`), builds its logger with those serializers
  (`:219`), and binds `req` to the request's child (`:145`); `errorHandler.ts:22` logs through `req.log`. True.
- **`url` stays as today:** pino-std-serializers takes `req.originalUrl` (`lib/req.js:72–73`). True.
- **No other line carries a request:** every other `logger.*` call in `apps/api/src` passes its own fields (jobs,
  email, photos, server). True.
- **The web's timeout is 15 s** (`apiClient`, `client.ts:11`). True.
- **pg-pool's `connectionTimeoutMillis` also bounds a wait for a free client:** true; acceptable, recorded.
- **Subjects:** 43 and 42 characters, counted. Files: 7, API and docs only. #166 and 237 free.

## Corrections

**C1 — Finding 237's evidence is wrong, and the error is the supervisor's (the owner chooses).** The "5–6 s before
the handler" in `0_OWNER_DECISIONS.md` was measured from Gaza and included the connection: the warm 404 right after it
took 4.0 s end to end with 6 ms in the handler. Measured on the server's side instead — the edge's receipt time is the
number in `x-vercel-id` (ms), the handler's start is the line's time minus its `responseTime`:

- cold (the 500): edge 14:13:47.810 → handler 14:13:49.513 = **1.70 s**, then 2.27 s in the handler;
- warm: 0.061 s (`/spaces`) and 0.023 s (the 404).

So the function's own cold start is **about 1.7 s** (one measurement); the rest of the 8 s was the connection. The
owner's options for 237:
(a) **keep it, reframed** as the visitor's wait after a quiet hour: the function's start (1.7 s, measured as above),
the database's wake (more than 2 s, now waited for up to 10 s), the web's 15 s timeout over both plus the visitor's own
connection (0.3–4 s seen from Gaza). Title: "The first request after a quiet hour waits for the function and the
database" (or close). Resolves when the supervisor's probes after the merge measure the total, and the owner accepts
it or chooses a reduction. This takes the plan's §5.1 sentence and its question 1;
(b) drop 237: a 1.7 s start is a function's ordinary cost.
**Recommend (a):** after this PR the first visitor waits instead of failing, but how long is unknown until measured,
and that wait is what a visitor meets first. No figure of "5–6 s" anywhere: not in the finding, §12, the comment or a
commit body.

**C2 — The new test also holds an error line.** The line that leaked in production was the 500's (`Unhandled error`
and `request errored`). Add to the new test (or a second `it`) the same headers on a request that ends in a 5xx
(existing test 2 already builds one), and assert none of their values in any of its lines. The same break must fail it.

**C3 — Question 2 (the title)** is answered by C1. Question 1 is folded into C1 (a).

## Not changed

The 10 s value, the serializer (`id`, `method`, `url`), the response side, the redaction list kept as defence in depth,
§10 not edited, the commits and their split, the verification and the live check: as planned.
