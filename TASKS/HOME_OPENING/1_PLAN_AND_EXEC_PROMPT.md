# HOME_OPENING — the home page's opening on the brand surface

You are a **Claude Code worker** on **Masaha**, a bilingual Arabic RTL / English platform for coworking spaces in Gaza.
A fresh session, **Opus 5.5, effort medium**, in the worktree **`C:\dev\masaha\app-design`** (detached at `main` =
`bd686332`; its own `.env`s: the API on **3323** against `masaha_dev`, the web on **5323**, as
`C:\dev\masaha\app\.claude\launch.json`'s `api-before` / `web-before` run them). `main` is **live in production**: every
merge deploys. No other worker runs; `C:\dev\masaha\app` is the supervisor's: read it only.

## Two phases

1. **Now: read and plan only.** Save the plan to `C:\dev\masaha\workspace\TASKS\HOME_OPENING\2_PLAN.md`, say so, and
   **stop**; the approval comes later as a message in this session. **Edit nothing in the repository in this phase**, and
   make no trial copy or scratch build: what you are unsure of becomes a check of phase 2, named in the plan.
2. **After the approval:** `git fetch`, `git switch --no-track -c feat/home-opening origin/main`, then execute to the end
   without stopping: local verification, the Chrome pass, the PR, green CI and `CLEAN`, then `4_REPORT.md`. **Never merge.**

Follow `start-work-item`, `write-plan`, `open-pr` and `final-report` (these two phases in place of their stop-and-wait).

## Read first — binding

- `C:\dev\masaha\workspace\TASKS\HOME_OPENING\0_OWNER_DECISIONS.md`: the owner's decisions; this Work Item is them.
- **The approved design** (masaha-prototype, public, `4d326d1`; local copy `C:\dev\masaha\masaha-prototype`, read only):
  `decisions/Home.md`, `prototype/variants/Home/opening.jsx` and `opening.css`
  (`https://github.com/Basel-Ghonaim/masaha-prototype`). Pictures: `TASKS\HOME_OPENING\loop2\A2-*.png` (over the real
  page) and `C:\Users\basel\Downloads\home-opening-shots\prototype\`. The variant shows the look; its CSS is not
  production's way (no raw `neutral-50`, no page CSS).
- ADR 0022 (point 4 and its Revised line); foundation §5 (`brand-surface`: the roles table, *Values*, *Verified*, the
  usage rules), §9, §13 #1.
- The code: `pages/site/public/home/*`, `pages/site/shell/SiteLayout.tsx`, `FocusLayout.tsx` (the role's first use), the
  tokens (`semantic.css`, `tailwind.css`, `semantic.unit.test.ts`), `Card`, `Field`, `Input`.

## The work

1. **The opening.** Under the site's header, the full width: `bg-brand-surface` behind the title and the line only; the
   search in a **card across the page's column** over the surface's lower edge, half of it on each side. Measured on the
   approved variant (Arabic): the title's top 40 px under the header; the surface ends at 263 px (1440 and 768) and 284 px
   (390); the card at 226–300 (1440, 768) and 227–341 (390), its inner padding 16 px from 768 and 12 px below, equal on
   every side; 24 px from the line to the card. Below it, the page's own 40 px rhythm.
   - No `100vw`: the full width comes from the structure, so a visible scrollbar makes no sideways scroll.
   - Sizes on Tailwind's scale, no bracketed value (`check:classes`). **The overlap must survive a taller control or a
     larger text size:** say in the plan how it is derived, and what happens at 200 % text zoom.
   - The search's `Field` has an `sr-only` label that leaves a gap above the input; inside the card that gap makes the
     padding uneven. Solve it without losing the label's name, and without changing `Field` for its other users.
2. **The text's role, `brand-surface-foreground`** (`neutral-50` in both themes), for the title and the line.
   - **Mind the token test:** it pairs every `…-foreground` with the surface of its name as colours, and `brand-surface`
     is a gradient. The new pair is measured against **each of the gradient's stops**, per theme, at 4.5 : 1, and can
     fail. Propose in the plan how the role is offered (like `spark` and `main-action`, through `@utility`, or as a theme
     colour), with the reason.
   - Foundation: the roles table, *Values*, *Verified*, and §5's rule "a brand surface carries no text and no control"
     becomes *text in its own role only; no control and no form field; a card set over it keeps its own surface*. Line
     164's sentence on roles without a foreground, §9 and §13 #1 follow. The focus shell's band still carries no text.
3. **«بحث» stays the page's main action** (`Button variant="main"`: berry in light, the ink's light button in dark), on
   the card, never on the surface.
4. **Ceilings (the owner's):** «مفتوحة الآن» starts no lower than **400 px at 1440** and **460 px at 390**, both languages.
5. **Not changed:** the words, the header, the footer, everything below the search (the cards, the areas, the owners'
   card), the search's behaviour, `brand-surface`'s stops and angle, the focus shell. No API, schema, dependency or copy
   change. No quick area links, no photo, no figures.
6. **Tests.** Component: the title and the line lie on the surface and carry the role; the search form is inside a card
   and **not** inside the surface; one `h1`; the existing Home tests stand unchanged. Unit: the role in both themes, its
   contrast on every stop, its utility. Each new test seen failing by a named break. An assertion on a class is for a
   visual rule with no other trace in the DOM; say so where used.
7. **Documents:** foundation as above; whatever document describes Home's opening; claim only what is built. Anything
   else you find is a finding (the next free number is **237**: check the index). Two things are already seen and are
   **not** this item's: the owners' card's full-width button at 1440, and the cards' first load on a cold database.

## Hard limits

- Web and docs only. Touch only what the item needs; stage by path, never `git add -A` / `git add .`. No refactoring.
- Semantic tokens, logical classes, no colour or CSS outside the design system; no hardcoded text.
- Never weaken a test. No production code only a test uses. No secret read or printed.
- Commits: Conventional, **every subject ≤ 50 characters (count each one in the plan)**, with a body; no tool
  attribution; no `fixup!`. `#PRNUM` in documents, replaced just before the push (expect **#165**; check both lists).
- Never push to `main`, never merge, never force-push a branch that is not yours.
- Public text (the PR, commits, documents) names no hosting provider and no free plan.
- **Heavy commands** through `node C:/dev/masaha/workspace/TASKS/IDENTITY/scripts/heavy.mjs home <command…>` from the
  worktree's root, one at a time, **in the foreground**. A run killed for memory: retry once, then CI judges, and say so.
  If the memory guard stops your servers: restart once at ≥ 4 GB free, else skip the Chrome pass and say so.
- **Ports 3323 / 5323 only.** Stop your servers by PID and check the ports are free. A database needs Docker Desktop: if
  it is not running, start it and `docker start masaha-postgres-1`; never seed, migrate or reset.

## Verification (phase 2)

- On the head: `format:check`, `lint`, `typecheck`, `check:classes`, `check:links`, `check:conflicts`, `test:unit`,
  `test:component`, `NODE_ENV=production npm run build`, `check:build`. `test:api`: run it only if the approval message
  says so; otherwise CI runs it, and the report says it.
- **Chrome** (headless over CDP is fine): Home at 1440, 1024, 768 and 390, Arabic and English, light and dark; the first
  screen of each, plus the full page once per width in Arabic light. For each: the surface's, the card's and «مفتوحة الآن»'s
  positions, no sideways scroll, axe clean, and **the text's contrast read from the pixels under it** (hide the text,
  capture, sample its rectangles; ≥ 4.5). Then 200 % text zoom at 390 and 1440, keyboard focus on the field and the button
  (the ring visible on the card, both themes), and the search submitting to `/spaces?q=…`. Shots to
  `C:\Users\basel\Downloads\home-opening-build-shots\`, curated, never in the repository.
- Push, PR (`open-pr`), `gh pr checks` green on the pushed head and `CLEAN`, then `4_REPORT.md` (`final-report`): the PR,
  the full head sha, the commits with each subject's length, each test with its break seen failing, the measurements
  against the variant's, what ran locally and what CI judged, anything left.

## Proposed alternatives

If a decision here is wrong when you read the code, say so in the plan's "Proposed alternatives" with the reason. Build
nothing alternative before the owner's answer.
