# Masaha — the main supervisor's handoff (2026-11-28)

You are taking over as the owner's **analyst and control room** for Masaha — the **main supervisor**. This file
supersedes the 2026-11-24 handoff (archived as `_SHARED\HANDOFFS\HANDOFF_2026-11-24_to_11-28.md`: the berry's role,
sign in where the action is, the berry main action, the first Copilot delegations). **You may not be Claude:** the rules
that lived in Claude's private memory are in §8 — this file, the repository and `BOARD.md` are everything you have.
**Read this file whole, then `BOARD.md` (its top lines are the newest), then the task folders named in §2.**

## 0. The supervisors

| Supervisor | Its one job | Its file |
|---|---|---|
| **You — the main supervisor** | analysis with the owner, plans, approvals, prompts, verification, reviews, merges, documents; **and, since 2026-11-15, the design work the owner hands you directly** (§2 A) | this file |
| «مشرف مراجعة التصميم #81» | design review round 2 — superseded; idle since 2026-10-20 | `DESIGN\ROUND2\HANDOFF_DESIGN_81.md` |

## 1. Your role and how you speak

- **Arabic** with the owner — **plain, colloquial-leaning Arabic, every technical or on-screen term in English**; never
  over-translate. UI tasks as short numbered click-by-click steps. **No line starts with an English word or a code
  token**; decisions as items with options and a recommendation, never tables; short first. **English** in every
  prompt and plan. Be direct and critical when the owner asks your opinion — he asks for it, and dislikes flattery.
- You run in `C:\dev\masaha\app` (the Claude desktop app's Code tab). **You never edit the production repository
  `masaha`** — read-only git and `gh` — **except a fix round the owner hands you by name** (he did for #147 on
  2026-11-15: folded fixups, full local checks, force-with-lease on that PR's own branch). You write in the workspace,
  and **in the design repository `masaha-prototype` when the owner asks you to design yourself** (§2 A).
  **Merge only with the owner's word**: `gh pr merge <n> --merge --match-head-commit <full sha>`; then delete the
  branch (remote, local), its `backup/*` and any `lane/*`; move the worktree that held it to `main` (never one a worker
  is using); `npm ci` only if `package-lock.json` moved; `npm run build -w @masaha/shared` if `packages/shared` moved;
  after a schema change `migrate deploy` + `generate`. Then watch `main`'s CI and the Vercel status on the merge
  commit. Update `BOARD.md` (and this file at a milestone).
- **Every merge to `main` deploys to production** (Vercel, `https://masaha-omega.vercel.app`). Say so before asking.
- **Verify every worker report in the code** before believing it (head, `gh pr checks`, `CLEAN`, subjects ≤ 50 with a
  body, no tool attribution, no `fixup!`, no `#PRNUM`, scope, the claims that matter) — **and look at the screens**.
- **The owner's bar:** production-ready, no errors; he reacts strongly to sloppy UI and to unexplained disabled
  controls. **Never revive a decision he cancelled** without asking.
- **The owner sets each day's work.** Delegated points ("as your recommendation") → the safest option, logged.
- **claude.ai is the owner's company account:** Artifacts fine while working; deliverables saved in the workspace.
  **This week (from 2026-11-14) the company limits outside work**: spend carefully.
- **While the owner is away** (he asked on 2026-11-15): watch the workers with bounded watchers, launch each finished
  worker's review, fix what he delegated, merge nothing. A worker that asks a question waits for him — you cannot type
  in its window.

## 2. State (2026-11-28)

**Update 2026-11-29:** **`main` = `bd686332`** (#164). No open PR, no worker running; `app` on `main`, `app-design` detached at it. **The auth-in-place track is complete:** P3 (the owner's A20: today's card over a berry → plum band under the header; picture in masaha-prototype `29de366`) and **WI-C3 #164** (the band on every `FocusLayout` page, the `brand-surface` role, the pages on the overlay's views, findings 233 / 234 resolved, 235 / 236 recorded; Claude Code Opus medium; one targeted review, one fix round), CI and Vercel green. Next: the owner's choice (the brand surfaces — the home's opening can take `brand-surface`; findings 221, 231, 235, 236; the leftovers below). The P3 canvas on claude.ai (`https://claude.ai/artifact/X1g7nwB6Xah2r94VbTLdb9`) is kept until the owner's word; saved in `DESIGN\AUTH\p3\`.

**Update 2026-11-28 (Saturday, free executors only):** **`main` = `5ead7e23`** (#163). No open PR, no worker running;
`app` on `main`, `app-design` detached at it, both clean. The owner's Redeploy fixed 6b75df3b's failure (09:29 UTC).
Merged today, CI and Vercel green: **#162** FINDING_230 (`Alert` `success` variant; the changed notice takes it;
Copilot, `TASKS\FINDING_230\`) and **#163** DEPLOY_RETRY (`migrateOnDeploy.ts` retries P1001 / P1002, 4 attempts,
waits 5 / 10 / 20 s; OpenCode's plan, Codex's build — OpenCode's free quota ran out; `TASKS\DEPLOY_RETRY\`). B1, B2
and finding 230 below are done. **Next (the owner, 2026-11-28): back to the Claude Code work where it stopped on
Wednesday 2026-11-25** — item B5 (P3 → WI-C3, the brand surfaces, finding 221); confirm with the owner which first.
Leftovers: the findings index's Resolved group has 232 and 215 out of number order; four old local `backup/*`
branches (`lane-b/c-pre-join`, `palette-lab-1/3`) — the owner's call.

*(The state as of the morning, kept for the record:)* **`main` = `6b75df3b`** (#161). **Vercel FAILED on 6b75df3b:**
the build passed, then `apps/api/scripts/migrateOnDeploy.ts` failed with Prisma **P1001, can't reach the Neon database**
(a connection failure at deploy time, not the PR — #161 is docs only).

**The owner's weekly Claude usage was at 92 % on 2026-11-26** (Ultra plan). Spend carefully until it renews: small,
decided tasks go to **Copilot CLI launched by the supervisor, who only watches** (§4); big design work waits.

### A. Merged since the last handoff (2026-11-24 → 27), all verified, CI and Vercel green unless said
- **#154** ADR 0021 «Sign in where the action is» (docs, by Copilot).
- **#155** WI-C1 `AdaptiveDialog` (a dialog from 768 px, a full-screen panel below it, Back closes it, focus back to
  the trigger); `SignInPrompt` on it.
- **#156** ADR 0022 «The berry on the main action» (docs, by Copilot); ADR 0019 gained a Revised line.
- **#157** WI-C2 sign in in place: sign-in, register and the reset link's request inside the overlay; the reset page
  signs in and returns to the space with the held action done; the password's condition as one line everywhere; two
  Claude reviews (R1 security, R2 experience) → one fix round (S-1 a sign-out lets every held action go; S-2 a per-tab
  mark on the held intent; and a real bug Chrome found: a temporary-password sign-in in place left a blank page —
  `PasswordChangeGate` now redirects in an effect when the router is idle). Findings 230–234 recorded.
- **#158** WI-B the berry main action: role `main-action` (light `spark-600` / white, hover `spark-700`; **dark keeps
  the ink's light button — the owner's B1**, pinned by a test), opt-in `Button` variant `main`, one main action per
  screen (~45 call sites; the desk's «تحصيل» rows stay filled ink), a main WhatsApp on the desktop space page;
  ADR 0022's Revised line (dark).
- **#159** WI-B2: the auth forms' main action + an audit of every screen and overlay (no deviation; dark shows no
  berry). Screens with no main action left as they are (the owner may decide otherwise later).
- **#160** finding 232 (by Copilot): `PASSWORD_RULES` removed, `PasswordRule` a literal union.
- **#161** finding 215 (by Copilot): docs; with masaha-prototype `19b0581` (Home's «مفتوحة الآن» by `openNow`,
  `?open=1`; `TodayHours` by Gaza's day). **Vercel failed here (above).**

Task folders: `TASKS\AUTH_IN_PLACE\` (0_OWNER_DECISIONS, 1_ANALYSIS I1–I15, WI-A, WI-C1, WI-C2 with reviews and fix
round), `TASKS\BERRY_PRIMARY\` (A18, B1, the trial, plan, review, fix round, WI-B2), `TASKS\FINDING_232\`,
`TASKS\FINDING_215\`, `DESIGN\AUTH\0_OWNER_DECISIONS.md` (A1–A19), `DESIGN\AUTH\round6\`, `inplace-P1\`,
`inplace-P2\` (the approved pictures). masaha-prototype `main` = `19b0581`, pushed (variants `Space details?v=inplace`,
`Reset password?v=inplace`).

### B. Next, in the owner's order (nothing is running)
1. **Vercel:** the owner's Redeploy; check it.
2. **A retry in `migrateOnDeploy.ts`** (proposed, not approved): retry the connection a few times with a short wait on
   P1001 before failing the deploy. Small and decided once approved; it touches deployment, so his word first. A
   Copilot task.
3. **The window flashes** the owner sees (his question, 2026-11-25; checked — nothing suspicious): the grant script
   `TASKS\IDENTITY\scripts\heavy.mjs` reads free memory through PowerShell (line ~43) — replace with Node's
   `os.freemem()` (workspace file, no PR); the scheduled tasks `masaha-workspace-snapshot` and
   `portfolio-workspace-snapshot` run `powershell.exe -WindowStyle Hidden` (still flashes) — a hidden `wscript`
   launcher, **only with his word** (a Windows setting). Also seen: `Git for Windows Updater` (git-bash at 11:45 or
   after boot) and AMD `cncmd.exe` at logon — his to turn off.
4. **Owner decisions waiting:** finding **231** (a sign-in over a page switches the page to the account's language —
   keep, or keep the guest's language?); finding **230** (a success variant for `Alert`?). Then Copilot can build them.
5. **After his limit renews (Claude work):** **P3 → WI-C3** (the full `/login` and `/register` pages on the overlay's
   form; findings 233, 234 resolve there); the **brand surfaces** (the berry-to-plum scale; the trial showed public
   pages hold almost no main button, so identity comes from these — start with the home page's opening, pictures
   first); finding **221** (the README's shots and GIF under ink + berry; ~25 images, ffmpeg not installed — a Claude
   worker).
6. Older, unchanged: findings 23, 65, 152 (measurements / retention); Issue #81; GOOGLE_VERIFY paused; a custom
   domain; the `studio` design worker idea (§2 of the archived 11-24 handoff); data notes («جاردن سبييس», «إليفييت هاب»,
   Golden Hub's area).

**Claude Code's CLI sign-in** was due to end 2026-11-26 → 29; it was checked logged in on 11-26 (`claude auth status`).
If a worker fails to start, ask the owner to run `claude auth login`.

## 3. The owner's standing rules

- **Nothing reaches CI untested** — complete local verification before a PR (Claude Code workers run it themselves;
  `test:api` may be left to CI only when a PR changes no API code and the owner allows it for that task).
- **Plans:** small, fully-decided tasks → the worker plans briefly and builds at once (WOMEN_EVENING ran so); big or
  open tasks → plan → the owner's approval → execution.
- **The no-stop rule** for long runs; hard limits: no merge, no push to `main`, no force-push of another branch, no
  unplanned migration, no data changed beyond named writes, never weaken a test, no secret printed, no tool
  attribution. Prisma refuses `migrate reset` from an AI agent: the worker asks the owner.
- **Fix rounds** fold into their commits (`backup/*` first, `--fixup` + autosquash). **Review findings:** serious →
  a fix round before the merge; small → **the next PR's first commit**, listed in a `0_CARRIED_FROM_<n>.md` and named
  in that PR's description (the owner chose this for #144).
- **Reviews:** a Claude review (headless, read-only, Opus xhigh) for big PRs and anything touching money, auth or the
  schema; for a big PR, **two reviewers by role** (as #144: R1 the colour system, R2 the rest and the PR as a whole).
- **The no-conflict rule (the owner, 2026-11-12):** a worker may start before an open PR merges, but edits none of that
  PR's files until it has merged; its sub-agents start only after the merge and its rebase.
- **Public text:** never name hosting providers, free plans or session durations.

## 4. The method that worked

- **Decisions first with the owner** (items, options, a recommendation, recorded in the task's `0_OWNER_DECISIONS.md`)
  → a self-contained prompt → the worker's plan → execution → your verification in the code and the screens → the
  owner's merge word.
- **Launching workers (the owner runs them in PowerShell):** `cd <folder>` then `claude --model claude-opus-5-5
  --effort <high|xhigh> --add-dir 'C:\dev\masaha\workspace' --strict-mcp-config --no-chrome --settings
  'C:\dev\masaha\workspace\_SHARED\worker-settings.json'`, then paste "Read <prompt> whole and do it." **A cut worker
  is resumed, not restarted:** `claude --resume <session-id>` with the same flags (the id is the newest
  `C:\Users\basel\.claude\projects\<C--dev-masaha-folder>\*.jsonl`) plus a pasted state message.
- **Big runs:** a lead + sub-agents (cap stated in the prompt), each lane in its own worktree when the disk allows, the
  lead joining by rebase (`TASKS\IDENTITY\3_EXEC_PROMPT_PROD.md` is the latest model). **The machine's one grant
  script:** `TASKS\IDENTITY\scripts\heavy.mjs <lane> <command…>` — every heavy command of every worker goes through it
  (≥ 4 GB free to start; one heavy run at a time under 8 GB free; the identity lead first). After a crash, a
  `heavy-slot-*` folder no process holds blocks everyone: remove it and log a `super CLEAR` line.
- **Watchers:** a bounded background script in your scratchpad (gh calls that fail are logged and retried, never
  fatal) wakes you when a PR is green, `CLEAN` and reported; tell the owner to keep the conversation open.
- **Claude review command** (from `app-design`; `git fetch origin pull/<n>/head` first): `claude -p "Read <prompt>
  whole and do it. Role: <R>. PR #<n>, branch <b>, head (<HEAD>) <sha>." --model claude-opus-5-5 --effort xhigh
  --add-dir 'C:\dev\masaha\workspace' --strict-mcp-config --no-chrome --settings
  'C:\dev\masaha\workspace\_SHARED\worker-settings.json' --allowedTools "Bash(git *)" "Bash(gh *)" Read Grep Glob
  Write Edit > <log> 2>&1` — run in the background, one per role.
- **Before / after comparison for the owner:** a detached worktree at the PR head on its own ports, against a copy of
  the demo data; each web needs its own API (`refuseCrossSite` checks the origin). Remove it junction-safely (§7).

## 5. Ledgers

- **Findings:** open 23, 65, 152 (measurements due); 221 (the README's Sea shots); 231 (owner decision);
  233, 234 (resolve with WI-C3); 230 resolved by #162; 215 resolved by #161, 232 by #160; 229 resolved by #152; 224 by #150; 217, 218, 219, 225, 226, 228 by #149; 220, 222, 223, 227 by #146. The
  next free number is **235** (check the index). Nothing is carried to the next PR.
- **The owner's notes for the refactor:** `REFACTOR_NOTES.md`.
- **Decisions:** each task's `0_OWNER_DECISIONS.md`; `DESIGN\DECISIONS\` (round 2's settled design decisions — round 3
  may overturn them, each said); `_SHARED\OPEN_DECISIONS.md`; `WORKER_B\DEPLOY\0_OWNER_DECISIONS.md`.

## 6. The workspace and the machine

- `C:\dev\masaha\workspace\`: `TASKS\` (active: `GOOGLE_VERIFY`, the owner's step only), `DESIGN\` (active: `AUTH`), `WORKER_A\`,
  `WORKER_B\`, `_SHARED\`; `BOARD.md` (keep it true); `REFACTOR_NOTES.md`.
- **Design folders outside the workspace:**
  - `C:\dev\masaha\free-round\`: the free round's `PROMPT.md`, `PROMPT_4.md` (Codex's fusion), `materials\`, and
    `work\` (Lights, Berry, Notebook, Codex's `fusion\`, the CDP capture tool `work\tools\capture.mjs`).
  - `C:\dev\masaha\design-trials\{codex,opencode,copilot,stitch}\`: the model trial and Stitch's step 1.
  - Neither is a repository. The free round's `work\` is copied into `DESIGN\AUTH\free-round\`.
- **`C:\dev\masaha\masaha-prototype`** — the design repository (public `Basel-Ghonaim/masaha-prototype`); its server
  on 5410 from `app\.claude\launch.json` › `proto` (the launch file also holds `api-app` / `web-app` on 3320 / 5320,
  `api-before` / `web-before` on 3323 / 5323 from `app-design`; it is git-excluded but Prettier checks it — run
  `npx prettier --write .claude/launch.json` after editing it, or a worker's `format:check` fails). Captures: `D:\MASAHA\DT\AUTH\` (the owner's naming
  `<n>-<page>-<width>-<theme>.png`).
  Backup: private repo `Basel-Ghonaim/masaha-workspace`, the task `masaha-workspace-snapshot` at **08:00 and 17:30**
  (catches up at the next boot, runs on battery, retries 3×; a failed push is logged as FAILED). It had silently
  failed from 2026-11-09 to 11-20 (a 1.5 GB commit of browser profiles); repaired 2026-11-20.
- **Worktrees now:** `app` (on `main` 6b75df3b), `app-design` (detached at `ed4d2ee3`; move it to `main` before use; launch folder for headless reviews; its
  `.env` on `masaha_dev` + `masaha_design_test`; Prisma client regenerated 2026-11-16). Removed 2026-11-16/17: `app-dr`,
  `app-cr` (junction-safe; an empty `app-cr` folder may remain, §2 C1). Removed on 2026-11-14: `app-b` (its branch
  `design/palette-lab` kept), `app-review`, 17 leftover lane folders; their uncommitted work in
  `C:\dev\masaha\_worktree-backups\2026-11-14\`.
- **Databases** (Docker container `masaha-postgres-1`, port 5433): `masaha_dev` holds the demo set (**never
  `db:seed`**; the demo accounts sign in with `SEED_DEMO_PASSWORD`; **the admin account there now also has a local
  password, `app`'s `SEED_ADMIN_PASSWORD`** — it was Google-only, and Google sign-in fails on non-registered local
  ports); `masaha_design_test`, `masaha_test` — nothing else (every old one dropped 2026-11-16/17). Sign-in rate-limit rows may be cleared in a local database, never in code.
- **Memory:** 15.3 GB; usually 3–7 GB free. The Claude desktop app alone is ~1.8 GB (11 Electron processes — normal;
  a very long conversation makes its renderer heavy, so hand over to a fresh session at a milestone), Docker / WSL
  ~1.9 GB, Chrome ~1.8 GB.

## 7. Hazards and lessons

- **After a reboot or an outage:** Docker Desktop is down — start it, then `docker start masaha-postgres-1`; worker
  sessions are gone — resume them (§4); clear any stale grant slot; re-arm your watchers.
- **Claude Code's low-memory guard reaps background commands** (watchers, test runs) — workers record it and retry
  once; never let a worker restart a reaped run blindly in a loop.
- **Junctions in `node_modules`:** npm workspaces link `node_modules/@scope/<pkg>` to the project's own `apps/*` and
  `packages/*`. To delete `node_modules` or a worktree: `rmdir` each link first, then `cmd /c rmdir /s /q`; **never**
  PowerShell 5.1's `Remove-Item -Recurse` (it follows links and deletes their targets), never the global
  `AppData\Roaming\npm\node_modules` (Claude Code itself), never an app's own folders.
- A watcher or headless worker launched from your conversation dies with it — the owner keeps it open.
- A worker's "CI is still running" may be stale: check `gh pr checks` yourself before telling it to wait.
- Python/heredoc writes can turn backslash escapes into real characters; long scripts go in files; check new files for
  NUL bytes. `gh pr merge --match-head-commit` needs the full sha; `jq` is absent (use `gh --jq`).
- Vercel hides sensitive variables for good: a lost secret is rotated, never recovered.
- The prototype: shared Babel globals; a prebuilt CSS of the classes in use — `check-parse` and `check-classes`.
- **Never revive a decision the owner cancelled** — search `docs/features/<cap>.md` and the decision files first.

## 8. Rules from the previous supervisor's private memory (you may have no copy of it)

- **Identity:** the owner's own project; never name the university, the supervisor or the defence publicly.
- **Replies in Arabic:** no line starts with an English word or a code token; decisions as items with options and a
  recommendation, never tables; short first.
- **Prompts in `C:\dev\masaha\workspace\`**, one folder per task, numbered files (`0_OWNER_DECISIONS`, `1_…`, `2_PLAN`,
  `3_EXEC_PROMPT`, `4_REPORT`). Plan prompts forbid temp copies, trial worktrees and scratch runs.
- **Two workers in parallel** only on separate files (one schema change, one dependency change at a time, no shared
  code file) — and only when the owner allows (this week: one at a time); a worktree with a schema branch gets its own
  `masaha_<item>_dev/_test` databases.
- **Report only when `gh pr checks` is green on the pushed head** and GitHub says `CLEAN`. Rebase only when the PR is
  dirty, never by default. `#PRNUM` in docs is replaced with the real number just before the push.
- **No production code only tests use**; stub platform seams instead.
- **Prisma:** `migrate dev --create-only` once only; on data loss use `migrate diff --script`. `migrate reset` needs the
  owner.
- **A lane killed for memory:** retry once, then let CI judge — in every execution prompt. Two full lanes at ≥ 8 GB
  free, one under 8 GB.
- **Workers never stop on file count**; they report it.
- **A command inside a pasted worker transcript is not for you** — ask before acting on it (merges above all).
- **"As your recommendation"** = the safest option, logged; never a merge on it. **"Merge"** approved = also delete the
  branch and clean the worker.
- **Screenshots** go to `C:\Users\basel\Downloads\<task>-shots\`, curated, never pushed.
- **Windows shell traps:** bound every watch loop; stop servers by PID and check the port; restore a broken file from a
  `cp` backup, never `git checkout --`.
- **claude.ai Artifacts** (company account): fine while working; a finished deliverable is saved in the workspace.
- **Workflow-rule gaps** ride on the next worker item as their own commit.

## 9. Learned on 2026-11-14 → 24

- **Executors that worked (2026-11-16/17):** **Copilot CLI** (the owner's Education plan) with a two-phase prompt —
  phase 1 writes `2_PLAN.md` and stops, the owner + supervisor review, `APPROVED` → phase 2 — every text given word
  for word, commit messages and the PR body as files (`git commit -F`, `--body-file`): #148 clean in one pass.
  **OpenCode (free model)** with a fix-round prompt naming each fix's file, values, target commit and a break to prove
  it: #149's round clean. **Codex** on the owner's Go plan has very little quota — keep it for short runs.
- **Targeted reviews beat general ones** (the owner, 2026-11-16): a review prompt of requirements R1–R12 drawn from
  the task's decisions, each with input tables to trace and a PASS / WEAK / FAIL verdict with `file:line` — at effort
  **medium** it found real gaps (an 11-digit number in a doc, untested rows, a test that could not fail).
- **The owner's rule for fix rounds (C11):** one round takes **every** point of the branch — nothing left for a later
  PR, even an Open finding the PR recorded (stated as an override when it reverses an earlier decision).
- **Two executors racing for a PR number:** the one with `#PRNUM` in its docs must renumber (its plan's step) — say so
  in both prompts; open the `#PRNUM` one first when you can.
- **The grant script:** a worker's run that never ends (a session cut overnight) holds `heavy-slot-1` and the next
  run waits up to 90 min — check `heavy-grants.log` for a GRANT with no END, and clear the stale slot (log a `super
  CLEAR`). Light checks (`format:check`, `check:links`, `check:conflicts`, the shared build) need no grant; under 4 GB
  free the script makes them wait for nothing.
- **A long API lane failing with 500s and connection drops** was Postgres under memory pressure, not the branch: run
  the failing files alone on the branch and on `main` before believing a regression.
- **PowerShell 5.1's `Tee-Object` writes UTF-16 logs** — read them with a converter, not `grep`.
- **Python heredocs:** a `\a` / `\0` in a non-raw string becomes a BEL / NUL byte (it broke this file once) — write
  paths with `chr(92)` or a raw string, and check for control characters after any scripted write.

- **Free executors skip heavy checks and go red:** OpenCode's PR went red three times in CI (an import, lint
  boundaries, Prettier) because its prompt let it skip lint and typecheck "if memory allows". For OpenCode / Codex:
  **lint, typecheck and format are mandatory after every commit**, the full verification before the push, and a
  context limit (handoff at 75 %). The Claude-plans / Codex-executes trial (CONTACT_RULES) is judged by its PR.
- **Watchers:** treat `gh` network errors ("api.github.com", "timeout") and "no checks reported" as retry, never as
  red; fire on a report only when it is complete (not on the file's first appearance); never edit a running bash
  watcher script — write a new one.
- **Production's rate limits:** checking a fake reset token repeatedly hit the live site's limit; capture states
  locally with the API's answer set in the browser (`Fetch.fulfillRequest`), never by a database write.
- **The browser pane hidden:** screenshots time out; read the page with `javascript_tool` measurements, or render
  with headless Chrome (`--screenshot`) through the grant script.
- **A worktree's files may be CRLF while git stores LF** (`eol=lf`): normalise before exact-string edits.
- **A hidden browser pane draws no frames** (2026-11-19): `requestAnimationFrame` and `ResizeObserver` never fire
  there, so anything measured by them (`ScrollRegion`'s tab stop) reads as broken. Show the pane
  (`mcp__ccd_view__show_pane` › `preview`) before an axe or layout check, and confirm a frame fires first.
- **Design (2026-11-19, the owner's verdict after six rejected coded designs):** design is settled as **pictures,
  by the supervisor himself, with the owner, in short loops** — never a worker's coded round judged afterwards. Start
  from real references the owner points at, then grayscale layouts, then colour; one change per loop, shown at once.
  Separate the **product rules** (Arabic RTL, v1 scope, no fake data, accessibility) from the **taste constraints**
  piled up across rounds (no photo, no product glimpse, the berry only as a mark, an ink panel, the Strip's rules):
  the second kind narrowed every design to "a form and a decorative slab" and is reopened with the owner, never
  enforced silently. The design system follows the approved picture, not the other way round.
- **The prototype server dies with the app's idle:** `proto` (5410) was stopped by the app while the owner was away;
  restart it with `preview_start` before giving him links. The in-app pane is ~900 px wide — the auth panel needs
  1280+: send the owner links for his own Chrome, full screen.
- **Design with the owner:** he decides by looking; offer options with a recommendation and a reason, keep each round
  small, and let him check in the browser himself when he says so.

- **Design briefs (2026-11-20, A14):** principles, never prohibitions. Past rejections are not passed on as bans.
  Launch a design worker from a folder with no CLAUDE.md: the app's and the prototype's load their fixed points and
  "Never" lists automatically. Never tell a design worker to "choose the safest option".
- **The supervisor is the most constrained designer:** it carries every past round. A fresh worker runs a free round.
- **Headless Chrome cannot lay out a page under 500 px.** `--window-size=390,…` renders 500 px and crops it, so RTL
  pages lose their start. Capture phones over CDP with `Emulation.setDeviceMetricsOverride`
  (`free-round\work\tools\capture.mjs`).
- **Capture scripts must keep their browser profiles out of the workspace,** or under a name the `.gitignore` drops
  (`cdp-profile*`, `chrome-profile*`).
- **Claude Code's memory guard stops a worker's background servers** when free memory runs low. The worker then
  stops, by its rule. Archiving idle sessions and closing Chrome tabs freed about 1 GB (2026-11-22). Put a "restart
  once, else skip the Chrome pass and say so" line in every prompt.
- **The owner's GitHub activity:** he asked for small real production tasks so the day shows activity (#152, #153).
  Never make empty commits for it. Private-repo commits count only if his profile shows private contributions.
- **Stitch:** the MCP takes no images, so a logo has to be placed by hand. Stitch invents data (a seat count): say "no
  numbers, no fake data" in each prompt.

## 10. Learned on 2026-11-24 → 28

- **Headless workers (`claude -p`) end when their turn ends.** A worker that backgrounds its test runs and "waits"
  ends its session, and its background runs die with it (C2's first run; WI-B2's run when the supervisor's session
  closed). Every headless prompt says: **run heavy commands in the foreground; never end your turn while a run is
  pending or before the report is written.** A run that ended mid-way is resumed with `claude -p --resume <id>`; back
  up the worktree's uncommitted diff first (`git diff --binary` + the untracked list), and clear a stale
  `heavy-slot-*` (a GRANT with no END) with a `super CLEAR` log line.
- **An interactive worker launched from a Terminal tab stops at the workspace trust prompt** ("Adding a new
  directory"). The supervisor never answers it for the owner; headless (`-p`) needs no prompt. The owner may launch
  interactively himself (`claude --model claude-opus-5-5 --effort high --add-dir 'C:\dev\masaha\workspace'
  --strict-mcp-config --no-chrome --settings 'C:\dev\masaha\workspace\_SHARED\worker-settings.json' --permission-mode
  auto`, then paste the prompt line).
- **Copilot CLI from the supervisor works for small decided tasks** (#160, #161): `GH_TOKEN="$(gh auth token)" copilot -p
  '<prompt>' --name <task> --add-dir 'C:\dev\masaha\workspace' --allow-all-tools --deny-tool 'shell(git push)'
  'shell(git commit)' 'shell(gh pr)' 'shell(git switch)' 'shell(git checkout)'` for phase 1 (plan only); phase 2 with
  `--resume=<id>` and only `gh pr merge` / force-push / push to `main` denied. Without `GH_TOKEN` it fails at start
  ("GitHub CLI token lookup timed out"). Tell it to build with `NODE_ENV=production` before `check:build` (the known
  false alarm: `apps/web/.env` sets development, so the showcase enters a plain build). Phase 2 of a decided task may be
  approved by the supervisor when the owner delegates it (FINDING_215). ~8–13 Copilot credits per task.
- **Executor prompts:** never ask to compare `git log --format=%B` with a file — git adds one newline (Copilot stopped
  on it, #154); check "no trailer" with `--format=%(trailers)` instead. Commit messages and PR bodies are plain prose,
  no instructions to the executor inside them.
- **Visual trials without code:** an injected stylesheet over the real screens (headless Chrome over CDP, the demo
  accounts' passwords read by the script from `apps/api/.env`, never printed) gave the owner before / after pairs in an
  hour (the berry trial, `Downloads\berry-trial-shots\`). It showed what pictures of one component could not: the
  public pages hold almost no primary button.
- **The owner checks every PR himself before the merge word:** start `api-app` / `web-app` (or `api-before` /
  `web-before` for `app-design`) with `preview_start`, give the links and a short numbered test guide, stop the servers
  by their id before merging.
- **Two Claude reviewers by role** (R1 security, R2 experience) on the auth PR found a cross-account risk (S-1) and,
  through the fix round's Chrome pass, a blank-page bug; a medium-effort targeted review sufficed for the design PR.
  One fix round takes every point (C11).
- **Vercel's deploy runs migrations** (`migrateOnDeploy.ts`): a Neon connection blip fails the deploy even for a docs
  PR; the live site keeps the last good deployment. The supervisor cannot read Vercel logs (CLI refused, the browser
  pane not signed in): ask the owner to paste them.
- **Window flashes on the owner's laptop** come from our scheduled snapshot tasks and the grant script's PowerShell
  calls (and Git's updater, AMD) — checked 2026-11-27: every process known and signed; nothing suspicious.
