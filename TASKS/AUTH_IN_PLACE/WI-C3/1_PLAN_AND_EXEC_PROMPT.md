# WI-C3 — the full sign-in pages: the band and one arrangement of the forms

You are a **Claude Code worker** on **Masaha**, a bilingual Arabic RTL / English platform for coworking spaces in Gaza.
This is a fresh session, **Opus 5.5, effort medium**, started in the worktree **`C:\dev\masaha\app-design`** (detached
at `main` = `5ead7e23`, its own `.env`s: the API on **3323** against `masaha_dev`, tests on `masaha_design_test`; the
web on **5323**, as `C:\dev\masaha\app\.claude\launch.json`'s `api-before` / `web-before` run them). `main` is **live in
production**: every merge deploys. No other worker is running; `C:\dev\masaha\app` is the supervisor's — read it only.

## Two phases

1. **Now: read and plan only.** Save the plan to `C:\dev\masaha\workspace\TASKS\AUTH_IN_PLACE\WI-C3\2_PLAN.md`, say in
   the conversation that it is saved, and **stop**. Do not wait inside plan mode for an answer: the approval comes later
   as a message in this same session. **Edit nothing in the repository in this phase.**
2. **After the owner's approval:** `git fetch`, cut your branch from `origin/main`
   (`git switch --no-track -c feat/auth-pages-band origin/main`), then execute the plan to the end without stopping:
   local verification, the Chrome pass, the PR, green CI and `CLEAN`, then `4_REPORT.md` beside the plan. **Never
   merge.**

Follow the project's skills `start-work-item`, `write-plan`, `open-pr` and `final-report` (with the two phases above in
place of their stop-and-wait).

## Read first — binding

- **`C:\dev\masaha\workspace\TASKS\AUTH_IN_PLACE\WI-C3\0_DECISIONS.md` — the owner's nine decisions; this Work Item
  is them.** Its "What the code is today" section is the supervisor's reading of `main`: check it against the code.
- `C:\dev\masaha\workspace\TASKS\AUTH_IN_PLACE\0_OWNER_DECISIONS.md` (the order of the work; WI-C3 is its last item)
  and `C:\dev\masaha\workspace\DESIGN\AUTH\0_OWNER_DECISIONS.md` **A19 and A20**.
- ADR 0021 and **ADR 0022** (point 4: the brand surfaces — the sign-in's brand area is one; no new ADR is needed).
- **The approved pictures** (masaha-prototype, public: `https://github.com/Basel-Ghonaim/masaha-prototype`):
  `decisions/auth.md` › "The full pages after the sign-in in place (P3)" and its two images in `decisions/auth-p3/`
  (the band; drawn without the header, which stays — decision 2); and the overlay's arrangement, which the pages now
  take: `prototype/variants/Space details/inplace.jsx` + `.css`, described in `decisions/Space details.md`; captures in
  `C:\dev\masaha\workspace\DESIGN\AUTH\inplace-P2\`.
- Findings **233** and **234** (`docs/architecture/findings/`): this Work Item resolves both.
- `docs/features/auth.md`, `docs/frontend/design-system/foundation.md` (§4 component tokens, §5 the roles and their
  verified pairs, §12), `docs/frontend/architecture.md` where it speaks of the site's shells.

## The work (the decisions settle it; the plan settles the details)

1. **The band** on every page of `FocusLayout` (`/login`, `/register`, `/forgot-password`, `/reset-password`,
   `/change-password`): under the header, which stays as it is; from 768 px about 300 px high with the card anchored
   about 140 px into it (no longer centred vertically); on a phone a shorter band (about 9 rem) with the card
   overlapping it the same way. Decorative: hidden from assistive technology, behind the content, no text on it.
2. **The role `brand-surface`** in the design system: the gradient per theme — light `spark-600 → spark-800 →
   spark-900`, dark `spark-800 → spark-900 → spark-950` — semantic, documented in foundation, used by `FocusLayout`
   through the layer (no colour, gradient or arbitrary value outside the design system; `check:classes` passes).
   Propose in the plan how a gradient role fits the token files and Tailwind (a role is a colour today), with its
   reason.
3. **One arrangement of the forms, the overlay's** (decision 5): «نسيت كلمة المرور؟» at the field's **start** in both
   places (234); «سجّل الدخول بهذا البريد» an outline button on the register page too; Google's "already linked"
   refusal offers «نسيت كلمة المرور؟» on the sign-in page too (to `/forgot-password`, `next` kept); the foot the
   overlay's («جديد على مساحة؟ إنشاء حساب» / «لديك حساب؟ تسجيل الدخول», start-aligned, a top rule); register's privacy
   line the overlay's; **the owners' note stays on the register page**; the card keeps its title and description, the
   idle-session notice (sign-in) and `AuthWayBack`. On the pages every switch is a link (routes, `next` kept); in the
   overlay it switches the view. One set of views serves both — propose how in the plan; no fork, no copy.
4. **`/forgot-password` on `ForgotPasswordSteps`** (decision 6, finding 233): the card's frame (a title per step, the
   foot: the contact and back to sign in) around the steps; the "sent" step takes the overlay's words, with «استخدم
   بريدًا آخر»; `ForgotPasswordCard`'s own switch and anything only it used go.
5. **Not changed** (decision 7): the reset page's content and its sign-in on its card, the forced change's form, the
   desk's «تبديل الموظف», the overlay's look (only «نسيت كلمة المرور؟» moves, as in both places), any API, schema or
   dependency. New wording only where the plan shows the need, in both languages.
6. **Tests:** component lane — each page in the overlay's arrangement (the forgot link's place by its order in the
   form, the outline «سجّل الدخول بهذا البريد», Google's refusal action on the page, the foot), the forgot page's steps
   and its "sent" words, the band present and hidden from assistive technology; unit lane — the role in both themes
   (the role list in `semantic.unit.test.ts`) and anything pure you add. Existing tests change only where a decision
   changes what they assert — name each in the plan with the decision behind it; never weaken one. Each new test seen
   failing by a named break.
7. **Documents:** `docs/features/auth.md` (the pages' arrangement, the code map, History), foundation (the role, the
   pages' layout note), findings 233 and 234 resolved (dated, `#PRNUM`), the copy catalogue in both languages if any
   line changes; claim only what is built; one home per fact. Record anything else you find as a finding (the next free
   number is in the findings index).

## Hard limits

- Web and docs only: no API code, schema, migration, new dependency or database write. No secret printed.
- Touch only what this Work Item needs. Stage by path, never `git add -A` / `git add .`. No drive-by refactoring.
- The design system's rules hold (semantic tokens, logical classes, the catalogue for every string, both languages).
- Never weaken a test. No production code only a test uses.
- Commits: Conventional, **subject ≤ 50 characters, with a body**; no tool attribution; no `fixup!` left. `#PRNUM` in
  documents, replaced just before the push (expect **#164**; check the PR and Issue lists).
- Never push to `main`, never merge, never force-push a branch that is not yours.
- **Heavy commands** (lint, typecheck, build, a test lane, headless Chrome) through the grant script from the
  worktree's root: `node C:/dev/masaha/workspace/TASKS/IDENTITY/scripts/heavy.mjs c3 <command…>`, one at a time,
  **in the foreground**. A run killed for memory: retry once, then CI judges, and say so. If the memory guard stops
  your servers, restart them once at ≥ 4 GB free; if that fails, skip the Chrome pass and say so.
- **Ports 3323 / 5323 only.** Stop your servers by PID and check the ports are free.

## Verification (phase 2)

- On the head: `format:check`, `lint`, `typecheck`, `check:classes`, `check:links`, `check:conflicts`, `test:unit`,
  `test:component`, a production build (`NODE_ENV=production npm run build`), then `check:build`. `test:api` is left
  to CI (no API change).
- **Chrome** (the browser pane shown before any layout or axe check): the five pages at **1440 and 390**, Arabic and
  English, light and dark; the sign-in over a space page once (the forgot link's new place); the forgot page's steps to
  "sent"; Google's refusal is a component test, not a Chrome step. axe on each page. Shots to
  `C:\Users\basel\Downloads\c3-shots\`, curated (name `<page>-<width>-<theme>-<lang>.png`), never in the repository.
- Push, open the PR with `open-pr`, wait for `gh pr checks` green on the pushed head and `CLEAN`, then `4_REPORT.md`
  with `final-report`: PR number and full head sha, commits, each decision with its test and the break seen failing,
  the Chrome results, what ran locally and what CI judged, your decisions, anything left.

## Proposed alternatives

If a decision here is wrong when you read the code, say so in the plan's "Proposed alternatives" with the reason.
Build nothing alternative before the owner's answer.
