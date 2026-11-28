## Summary

Adds a success variant to the design-system Alert using the existing semantic tokens and Circle Check icon. The sign-in changed-password notice now uses that variant, and finding 230 is resolved.

## Scope / Acceptance criteria / Out of scope

The change is limited to the Alert and its tests, the showcase section and bilingual fixtures, the foundation inventory, the changed-password notice and its test, and finding 230. Success is announced as status; destructive remains alert. No new tokens, dependencies, or changes to other success-icon uses are included.

## Change type

feat(design-system) and fix(auth).

## Evidence

The focused Alert component test passed (5 tests). Its break, mapping success to InfoIcon, failed on the `lucide-circle-check` assertion; the restored mapping passed. The focused in-place sign-in test passed (31 tests). Its break, changing the notice to the info variant, failed on `data-variant="success"`; the restored variant passed.

`npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run check:classes`, `npm run check:links`, `npm run check:conflicts`, `npm run test:unit` (305 files, 2,784 tests), `npm run test:component` (354 files, 2,274 tests), and `npm run build` passed. The existing semantic unit tests cover `success-subtle-foreground` on `success-subtle` at 4.5:1 and `success` on `background` and `card` at 3:1 in both themes.

`npm run check:build` failed: it found the development showcase path and fixture strings in the production output, including the showcase chunk. The showcase route is guarded by `import.meta.env.DEV`; no build-boundary files are in this change's scope. `test:api` was not run locally because this change has no API code.

## Screenshots

No screenshots: the change is one variant on existing tokens; the supervisor checks the showcase before the merge.

## Finding

Finding 230 is resolved: the owner decided that Alert gets a success variant and that the sign-in changed-password notice takes it.

## Definition of Done checklist

- [x] Scope kept to the listed files.
- [x] Success Alert role and icon verified.
- [x] Showcase and catalogue samples updated in both languages.
- [x] Existing success contrast pairs pass in both themes.
- [x] The changed notice exposes `data-variant="success"`.
- [x] Both test breaks failed as expected and were restored.
- [ ] All local checks pass; `check:build` currently fails because it detects the development showcase in production output.
- [ ] The showcase has been visually checked; the supervisor will check it before merge.
