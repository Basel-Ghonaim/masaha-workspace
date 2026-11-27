# FINDING_215 — the prototype's Home and today's line, as production does

Two repositories, in **two phases**:
- `C:\dev\masaha\masaha-prototype` (GitHub `Basel-Ghonaim/masaha-prototype`, **public**): the clickable prototype, plain
  HTML + in-browser Babel JSX, no build. Its `CLAUDE.md` is the rules; commits go straight to its `main`.
- `C:\dev\masaha\app` (GitHub `Basel-Ghonaim/masaha`): production; only its finding is closed here, by a docs-only PR.

## Phase 1 — plan only (now)
Read, then write the plan to `C:\dev\masaha\workspace\TASKS\FINDING_215\2_PLAN.md` and **stop**. Change nothing in either
repository. The plan lists every file and the exact change, how you will check it, the prototype commit's message, and
the production commit's message, PR title and body (as text). If anything below is wrong when you read the code, say
so under "Differences".

Read first:
- the finding: `C:\dev\masaha\app\docs\architecture\findings\215-the-prototypes-home-and-today-line-disagree-with-production.md`
  (its Evidence and "Resolves when"), and `docs/architecture/findings/README.md` (how a finding is resolved);
- production's behaviour it must match: `C:\dev\masaha\app\docs\features\directory.md` (Home's spaces on the web: the
  spaces open now by their hours, verified or not, titled «مفتوحة الآن», «عرض الكل» → `?open=1`), and production's card
  (`apps/web/src/features/directory/…` — find how it picks today's hours by **Gaza's** day);
- the prototype: `CLAUDE.md`, `README.md` (*Checking the prototype*), `prototype/Home.html`, `prototype/masaha/shared.jsx`
  (`TodayHours`, `openNow`, how Gaza's clock is read there), `prototype/Directory.html` (that `?open=1` works there).

**The owner's decision (2026-11-27):** this is a correction to match production, not a design idea, so it edits the
original `Home.html` and the shared `shared.jsx` directly — an explicit exception to the prototype's "every idea is a
variant" rule, stated in the commit body.

## Phase 2 — after the message "APPROVED" (later, in this same session)
1. **Prototype:** make the change; run `node scripts/check-parse.mjs` and `node scripts/check-classes.mjs` (both must
   pass); open nothing in a browser. One commit on `main`, Conventional, subject ≤ 50, a body naming finding 215 and
   the exception; **push** `main`. Note the commit's full sha.
2. **Production** (`C:\dev\masaha\app`, from a clean `main`): `git fetch origin`; `git switch -c docs/finding-215
   origin/main`; mark finding 215 resolved (status, a dated resolution linking the prototype commit by its full GitHub
   URL and naming the PR as `#PRNUM`) and move its index line to Resolved; `npm run check:links`, `npm run
   check:conflicts`, `npm run format:check` must pass; one commit (e.g. `docs(findings): resolve finding 215`, with a
   body); replace `#PRNUM` with the real number (check `gh pr list --state all --limit 1` and `gh issue list --state all
   --limit 1`; expected **#161**) and amend; push; `gh pr create` (title = subject; body = what, why, the prototype
   commit's link, the checks). Wait for CI bounded (`gh pr checks <n>` every 2 min, at most 20 times; network errors are
   not failures) until all pass and `mergeStateStatus` is `CLEAN`. `git switch main`.
3. Write `C:\dev\masaha\workspace\TASKS\FINDING_215\4_REPORT.md`: the prototype commit's sha and URL, the checks, the PR
   number and URL, its head sha, each check's result, anything not as planned. Then stop.

## Hard limits
- Prototype: only `prototype/Home.html` and `prototype/masaha/shared.jsx` (and a line in the page's decision or
  `CHANGES.md` only if its rules require it). Production: only the finding file and the findings index.
- Stage by path, never `git add -A` / `git add .`. No refactoring, nothing else.
- No tool attribution anywhere: no `Co-authored-by`, no "generated with".
- Never merge a PR, never push to production's `main`, never force-push anything.
