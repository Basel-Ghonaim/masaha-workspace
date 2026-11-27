# FINDING_215 plan

## Summary

Correct the prototype's Home open-now list and its `TodayHours` weekday so they match production, then resolve finding 215 in production's documentation-only PR.

## Contract

**Scope:** In the prototype, make Home use the hours-based `openNow` rule for every space, change its heading/empty state to “open now”, link “View all” to `Directory.html?open=1`, and choose today's hours using Gaza's weekday. In production, mark finding 215 resolved and move its index entry from Open to Resolved, linking the resolution to the prototype commit and PR.

**Acceptance criteria:**
- Home includes spaces open by their hours, regardless of verification or live-status value; nearest-by-distance behavior remains unchanged.
- Home's title and empty state describe spaces “open now”, and “View all” opens the Directory with `?open=1`.
- `TodayHours` selects the day from `gazaNow()` (`Asia/Gaza`), matching production's Gaza calendar.
- Finding 215 records the prototype commit's full GitHub URL and the actual production PR number, and the index lists it under Resolved only.
- All phase 2 checks named below pass; do not open a browser.

**Out of scope:** Any other prototype, product behavior, design-system, API, database or production-code changes; unrelated findings; merging the production PR.

## Reading done

- Production bootstrap, workflow, documentation map, finding 215 and findings index.
- `docs/features/directory.md`, especially Home's spaces on the web and the card behavior.
- Prototype `CLAUDE.md`, `README.md` (Checking the prototype), `prototype/Home.html`, `prototype/masaha/shared.jsx`, `prototype/Directory.html`, and `CHANGES.md`.
- Production directory source `services/todayHours.ts`, its unit tests, and `hooks/home/useHomeSpaces.ts`; `docs/development/testing.md`.

### Differences

The reported differences are present. Prototype Home currently filters for `verified && status === 'open'`, calls the section “Available now”, links to `?available=1`, and describes an empty result as “available”. `shared.jsx`'s `openNow` already uses Gaza time and hours/closures, but `TodayHours` selects a day using the visitor's local `Date.getDay()`. Production's `todayHours` uses `gazaClockOf(now).dayOfWeek`, and production Home requests `openNow: true` and maps “View all” to the `open` Directory state. No contrary behavior was found in the requested files.

## Settled decisions

- The owner's 2026-11-27 decision is to correct the original `Home.html` and shared `shared.jsx` directly, rather than make a variant. State this explicit exception to the prototype variant rule in the prototype commit body.
- Reuse the existing `openNow` helper and Gaza clock in `shared.jsx`; do not introduce a second rule.
- Change the empty-state copy to “No spaces open right now” and remove the inaccurate claim that open-now spaces may be full. Keep the existing browse-all action.
- Add one dated correction entry to `CHANGES.md`: its rule says every applied decision is recorded there, and no Home decision file exists.
- In the production finding, add a dated resolution with the full prototype commit URL and actual PR number (expected `#161`, verify before use), then move its index line to Resolved.

## Stronger decisions

None. The change follows the production behavior and the owner's settled scope. The direct edits to the prototype originals are the explicitly approved exception, recorded in the commit body.

## Related findings

- **215:** Fold into this work; it is the target finding and is resolved by the prototype correction plus the production documentation PR.
- **64:** Do not fold; the deployment-header finding in the index is unrelated to Home's open-now behavior or Gaza weekday. No scope or verification cost.

## Files

**Prototype repository (`Basel-Ghonaim/masaha-prototype`):**
- `prototype/Home.html` — use `openNow(s)` for the non-nearby list instead of verified live status; title it “Open now”; change the all-spaces link from `?available=1` to `?open=1`; update the empty title/description to accurately say no spaces are open now.
- `prototype/masaha/shared.jsx` — remove the local `DAY_KEYS`/`Date.getDay()` selection in `TodayHours` and use `space.hours[gazaNow().day]`.
- `CHANGES.md` — add one dated entry naming finding 215, the Home and shared-hours correction, and both files.

**Production repository (`Basel-Ghonaim/masaha`):**
- `docs/architecture/findings/215-the-prototypes-home-and-today-line-disagree-with-production.md` — set status to Resolved and add the dated resolution with the prototype commit URL and actual PR number.
- `docs/architecture/findings/README.md` — move finding 215's title-only index entry from Open to Resolved.

No other open work items or files are named in the prompt. The production findings index is shared; this change is limited to finding 215's own line.

## Design issues

None proposed. This is a behavior/copy correction to match production, not a design exploration or visual redesign. No design-system components, tokens or styles change.

## Behaviors, lanes and proof

- **Home open-now selection and URL:** Prototype has no dedicated test lane. Run `node scripts/check-parse.mjs` (catches syntax errors that could blank a page) and `node scripts/check-classes.mjs` (catches undefined literal classes); neither proves the runtime selection or URL behavior.
- **Today's hours on Gaza's weekday:** Same prototype checks; no runtime browser check is permitted by the prompt. Production's existing `todayHours.unit.test.ts` demonstrates the Gaza-day boundary, but is not changed or rerun for this prototype/docs-only work.
- **Finding status/index and documentation integrity:** Production docs-only verification: `npm run check:links`, `npm run check:conflicts`, and `npm run format:check`.

No tests will be added: the two required prototype scripts are the repository's checks, and the production change is documentation only.

## Review Focus

The required scripts do not exercise runtime behavior. No browser check will cover (1) unverified spaces open by hours, (2) verified-full spaces still open by hours, (3) closed/out-of-hours or closure cases, (4) near-midnight Gaza weekdays when the visitor's local weekday differs, or (5) navigation preserving `?open=1`. Keep these conditions in mind during code review; do not add a browser step because the prompt explicitly forbids opening one.

## Commits

**Prototype** — subject: `fix(home): align open-now and Gaza hours`

Body:

> Correct finding 215: Home uses the hours-based open-now rule and the Gaza weekday, matching production.
>
> The owner's 2026-11-27 decision explicitly permits correcting the original Home page and shared module directly, as an exception to the prototype's variant rule.

**Production** — subject and PR title: `docs(findings): resolve finding 215`

Commit body:

> Record finding 215 as resolved after the prototype correction matches production's Home open-now behavior and Gaza-day hours.
>
> Link the prototype commit by its full GitHub URL and name the production PR as `#161` (replace with the verified number if different).

**PR body** (replace `<full prototype commit URL>` with the committed SHA URL and verify the PR number before creating it):

> ## Summary
> Resolve finding 215 after the prototype Home and `TodayHours` match production's hours-based open-now behavior and Gaza weekday.
>
> Prototype correction: <full prototype commit URL>
>
> ## Scope / Acceptance criteria / Out of scope
> - Scope: resolve finding 215 in its finding document and index.
> - Acceptance: the resolution links the prototype correction and identifies this PR; all listed checks pass.
> - Out of scope: prototype implementation (completed in its separate commit), production code, and unrelated findings.
>
> ## Change type
> Documentation-only finding resolution.
>
> ## Evidence
> - Prototype: `node scripts/check-parse.mjs` — pass.
> - Prototype: `node scripts/check-classes.mjs` — pass.
> - Production: `npm run check:links` — pass.
> - Production: `npm run check:conflicts` — pass.
> - Production: `npm run format:check` — pass.
> - Browser not opened, as requested.

## Verification

After approval, in phase 2 only:
- Prototype: from its repository root, run `node scripts/check-parse.mjs` and `node scripts/check-classes.mjs`; both must pass. Do not open a browser.
- After those prototype checks pass, commit directly on the prototype's `main`, push `main`, and record the full commit SHA.
- Production: from a clean `main`, fetch and cut the requested `docs/finding-215` branch from `origin/main`; run `npm run check:links`, `npm run check:conflicts`, and `npm run format:check`. No code/test/build lanes apply to the docs-only production change.
- Commit the production changes, check the latest PR/issue numbers as instructed, replace `#PRNUM` with the verified number (expected `#161`) and amend; push the branch, create the PR, wait for CI and `CLEAN` as instructed, then write the separate `4_REPORT.md`. Do not merge.

## Decisions needed from the owner

None. The owner has already approved the direct prototype correction and the two-phase scope. Stop after saving this plan; do not begin implementation until the later `APPROVED` message.
