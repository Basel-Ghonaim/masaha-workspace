# FINDING_215 report

## Pull request and head

- PR: [Basel-Ghonaim/masaha#161](https://github.com/Basel-Ghonaim/masaha/pull/161), `docs(findings): resolve finding 215`
- Head: `70a6ef0a002ac288e54a7c043cf935a773aea363`
- GitHub checks passed on that head and `mergeStateStatus` was `CLEAN`.
- PR remains open; it was not merged.

## Commits

- Prototype `main`: `19b05819552b44911968392c6504e0b658a8e8d7` — [commit](https://github.com/Basel-Ghonaim/masaha-prototype/commit/19b05819552b44911968392c6504e0b658a8e8d7). Home now lists by hours-based `openNow`, uses production's exact open-now copy and `?open=1`, and `TodayHours` reads Gaza's weekday. `CHANGES.md` records the direct-original edit as the owner's explicit exception to the variant rule.
- Production PR branch: `70a6ef0a002ac288e54a7c043cf935a773aea363` — marks finding 215 resolved, links the prototype commit and PR `#161`, and moves the index line to Resolved.

## Verification

**Prototype checks**
- `node scripts/check-parse.mjs` — passed; 64/64 blocks parsed from 43 pages and modules.
- `node scripts/check-classes.mjs` — passed; 516 classes, 5 existing dead uses, 0 new.

**Production local checks**
- `npm run check:links` — passed; 2,830 links in 272 documents and 2,723 source files resolve.
- `npm run check:conflicts` — passed; no conflict markers found.
- `npm run format:check` — passed.

**Production CI on the pushed PR head**
- `build`, `check:classes`, `check:conflicts`, `check:links`, `format:check`, `lint`, `test:api`, `test:component`, `test:unit`, and `typecheck` — all passed.
- CodeRabbit — skipped.
- GitHub reported `CLEAN`.

No tests were added and none were seen failing first; the prototype's two required scripts are its available checks. No browser was opened, as requested. Production test/build lanes were not run locally because the production change is documentation only.

## Breaks and tests seen failing first

No tests were added, so none were seen failing first. The correction addresses the finding's two breaks: Home previously filtered by verified live status rather than opening hours, and `TodayHours` previously used the visitor's local weekday. Runtime behavior was not browser-checked, per the prompt; the checks do not prove those runtime cases.

## Problems met

- The first `gh pr create` attempt failed on PowerShell argument parsing for unquoted label values and created no PR. Quoting the title, assignee, and labels fixed it; PR `#161` was then created successfully with the required labels and assignment.
- CI checks remained pending during several two-minute polls, then completed successfully. No check failed.

## Unexpected behavior

No behavior divergence beyond finding 215 was observed. The expected next PR number was confirmed: the latest existing PR before opening this one was `#160`, and the new PR was `#161`.

## Early conflict check

`gh pr list --state open` returned only this PR, `#161`; there were no other open PR heads to fetch or compare with `git merge-tree`. No conflicts were found.

## Departures from the prompt

None. The prototype was pushed to its `main`; production work was confined to `docs/finding-215`, pushed to PR `#161`; no production `main` push or merge was performed. The production worktree was switched back to `main`. Both repositories are clean; production `main` remains at `ed4d2ee3f11852e89e316e4f7cf0ef98dd780a82`, and prototype `main` is at `19b05819552b44911968392c6504e0b658a8e8d7`.
