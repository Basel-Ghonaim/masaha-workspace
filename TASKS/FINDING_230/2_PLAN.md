# FINDING_230 — plan

## Summary

Add a fourth `success` variant to the design-system `Alert`, give it the existing success semantic tokens and `CircleCheckIcon`, and replace the sign-in reset notice's current icon override with the variant. Update the Alert showcase, the focused component and sign-in tests, and the design-system and finding documents.

## Contract

### Scope

- Add `success` to `Alert` with the semantic classes `border-success bg-success-subtle text-success-subtle-foreground`.
- Give `success` `CircleCheckIcon` and polite `role="status"` behavior; leave `destructive` as `role="alert"`.
- Show a success Alert in both showcase languages and update the Alert inventory.
- Make the changed-password notice use `variant="success"` with no `icon` prop.
- Resolve finding 230 and move it from Open to Resolved.

### Acceptance criteria

- A success Alert renders with the status role and the Circle Check icon.
- The success Alert participates in the existing axe test.
- The showcase adds success after destructive in both languages.
- The changed-password notice exposes `data-variant="success"` and keeps the existing copy and structure.
- The existing contrast test suite proves the success text/surface and success fill pairs in both themes.
- The work ends in two atomic commits and one PR; the git worktree is detached at `origin/main` after the report.

### Out of scope

- No new design token, raw colour, dependency, API change, or refactor.
- No other success-looking `Alert` or `CircleCheckIcon` usage changes.
- No change to the success color contrast test file.

## Reading done

- `CLAUDE.md`
- `docs/development/workflow.md`
- `docs/project/overview.md`
- `docs/README.md`
- `docs/development/engineering-principles.md`
- `docs/development/testing.md`
- `docs/frontend/architecture.md`
- `docs/features/auth.md`
- `docs/frontend/design-system/foundation.md` §§5 and 12
- `docs/architecture/findings/README.md`
- `C:\dev\masaha\workspace\TASKS\FINDING_230\0_OWNER_DECISIONS.md`
- `docs/architecture/findings/230-the-layers-alert-has-no-success-variant.md`
- The two Alert implementation/test files, the showcase section and fixture, the changed notice and its sign-in test, and the semantic contrast test

## Settled decisions

- `success` is a fourth `Alert` variant, using the existing `success`, `success-subtle`, and `success-subtle-foreground` tokens.
- Its icon is `CircleCheckIcon`; its role remains polite as `status`.
- Only the changed-password notice in scope takes the variant; all other success-like uses remain unchanged.
- Finding 230 is resolved, dated `2026-11-28`, and names the real PR as `#<PRNUM>` before it is pushed.
- The two commits are `feat(design-system): add a success alert` and `fix(auth): show the changed notice as success`.

## Stronger decisions

None. The owner's decisions and the implementation-specific prompt are complete and consistent with the existing design-system and auth architecture.

## Related findings

- **230 — folded into commit 2.** The owner decided a success variant and that the changed notice takes it. Cost: the finding status line and index entry change in commit 2.
- **231, 233, 234 and the other Open findings — not folded.** They do not add any missing requirement for this alert or conflict with the requested files. Their current behavior is left unchanged.

## Files and exact changes

### Commit 1 — variant

1. **`apps/web/src/shared/design-system/components/feedback/Alert/Alert.tsx`**
   - Import `CircleCheckIcon` beside `CircleAlertIcon`, `InfoIcon`, and `TriangleAlertIcon`.
   - Add to `alertVariants.variant`:

     `success: 'border-success bg-success-subtle text-success-subtle-foreground',`

   - Add to `ICONS`:

     `success: CircleCheckIcon,`

   - Update the component doc comment to read: `A notice inside the page: information, a warning, an error, or a success.`

2. **`apps/web/src/shared/design-system/components/feedback/Alert/Alert.component.test.tsx`**
   - Extend the polite-role test to render a success Alert and expect three total `status` elements, with no `alert`.
   - Add a success assertion to the variant-icon test, following the existing `svg` count approach: render `<Alert variant="success">Changes saved</Alert>`, assert one `svg` and that the own icon can still replace it; also assert the success icon is distinct from the info icon if the existing icon test gains a selector for that purpose.
   - Add one success Alert to the axe fragment.

3. **`apps/web/src/pages/showcase/sections/feedback/AlertSection.tsx`**
   - Add `success: AlertText` to `AlertSamples`.
   - After the destructive sample, render:

     `<Alert variant="success"><AlertTitle>{samples.success.title}</AlertTitle><AlertDescription>{samples.success.description}</AlertDescription></Alert>`

4. **`apps/web/src/pages/showcase/fixtures.json`**
   - In `samples.ar.alert`, add the exact key:

     `"success": { "title": "تم حفظ التغييرات", "description": "تظهر ساعات العمل الجديدة في صفحة المساحة الآن." }`

   - In `samples.en.alert`, add the exact key:

     `"success": { "title": "Changes saved", "description": "The new opening hours now show on the space's page." }`

5. **`docs/frontend/design-system/foundation.md`**
   - In §12's feedback table, change the Alert row only from `info, warning, destructive` to `info, warning, destructive, success`.

### Commit 2 — changed notice and finding

6. **`apps/web/src/pages/site/auth/in-place/ChangedNotice.tsx`**
   - Change the Alert call to `<Alert variant="success">`.
   - Remove the `icon` prop.
   - Remove `CircleCheckIcon` from the design-system import if no other symbol in this file uses it.
   - Keep `useCopy().site.signInPrompt.changed`, the title, the description, and the component structure unchanged.

7. **`apps/web/src/pages/site/auth/in-place/inPlaceSignIn.component.test.tsx`**
   - At the changed-notice assertion near line 484, first find the element by `getByRole('status')`, assert its text, then add `expect(...).toHaveAttribute('data-variant', 'success')`.

8. **`docs/architecture/findings/230-the-layers-alert-has-no-success-variant.md`**
   - Change `**Status:** Open` to `**Status:** Resolved`.
   - Add a dated resolution line naming the real PR, for example:

     `**Resolution (2026-11-28, #163):** the owner decided a success variant of Alert; the changed-password notice now takes it.`

   - Keep the evidence and resolves-when text intact unless the final PR number is the only value inserted.

9. **`docs/architecture/findings/README.md`**
   - Remove finding 230 from `## Open`.
   - Add it once to `## Resolved`, in number order with the existing entries.

## Contrast confirmation

No change is needed in `apps/web/src/shared/design-system/tokens/semantic.unit.test.ts`.

- The `ROLES` array at line 44 includes `success-subtle-foreground`.
- The text-pair machinery at lines 78–80 includes every `-foreground` on its surface through the role filter.
- `STATUS_FILLS` at line 105 includes `success`, and `NON_TEXT_PAIRS` at lines 103–110 tests each status fill on `background` and `card` at 3:1.
- The contrast table runner at lines 525–536 executes every themed pair in `THEMES`, so `success-subtle-foreground` on `success-subtle` and `success` on `background` and `card` are checked in both themes.

## Tests and breaks

### Alert component test

- The success role and icon assertions prove that success is polite and owns `CircleCheckIcon` rather than inheriting or overriding a generic icon.
- The success axe sample proves the new variant is valid in the existing accessibility fixture.
- Break: remove `success` from `ICONS` or map it to `InfoIcon`, run `apps/web/src/shared/design-system/components/feedback/Alert/Alert.component.test.tsx` alone, and see the success icon assertion fail. Restore the success icon before committing.

### Changed notice test

- The `data-variant="success"` assertion proves the notice selected the new variant rather than only drawing a success-colored icon.
- Break: set `variant="info"` in `ChangedNotice.tsx`, run `inPlaceSignIn.component.test.tsx` alone, and see the changed-notice assertion fail. Restore `variant="success"` before committing.

## Review focus

- The success and info icons remain visually and semantically distinct.
- The success role is polite while destructive stays `alert`.
- The success showcase copy uses only the two fixture catalogue entries.
- No other `Alert` is replaced with success by the changed notice commit.
- The finding resolution and index status agree.

## Commit messages

Commit 1 subject:

`feat(design-system): add a success alert`

Commit 1 body, written to `C:\dev\masaha\workspace\TASKS\FINDING_230\COMMIT_1.txt` by the implementation phase and passed with `git commit -F`:

```text
Add success styling, status behavior and the Circle Check icon to Alert.
This completes the success variant documented by the design system.
```

Commit 2 subject:

`fix(auth): show the changed notice as success`

Commit 2 body, written to `C:\dev\masaha\workspace\TASKS\FINDING_230\COMMIT_2.txt` by the implementation phase and passed with `git commit -F`:

```text
Use the Alert success variant for the changed-password notice.
Resolve finding 230 and document that the notice takes the variant.
```

No commit trailer is added.

## Verification and commands — in order

Implementation starts only after `APPROVED`.

1. `git status`
2. `git fetch origin`
3. `git switch -c feat/alert-success origin/main`
4. Edit and stage commit 1 files only.
5. `git commit -F C:\dev\masaha\workspace\TASKS\FINDING_230\COMMIT_1.txt`
6. Run `npm run test:component -- apps/web/src/shared/design-system/components/feedback/Alert/Alert.component.test.tsx` (or the repository's documented equivalent that executes this file alone).
7. Perform the Alert test break, restore, rerun, and then commit commit 1.
8. Edit and stage commit 2 files only.
9. `git commit -F C:\dev\masaha\workspace\TASKS\FINDING_230\COMMIT_2.txt`
10. Run `npm run test:component -- apps/web/src/pages/site/auth/in-place/inPlaceSignIn.component.test.tsx` (or the repository's documented equivalent that executes this file alone).
11. Perform the changed-notice break, restore, rerun, and amend or commit commit 2 without a trailer.
12. Run heavy checks one at a time in the foreground:
    - `npm run format:check`
    - `npm run lint`
    - `npm run typecheck`
    - `npm run check:classes`
    - `npm run check:links`
    - `npm run check:conflicts`
    - `npm run test:unit`
    - `npm run test:component`
13. Run `git status`.
14. Run `git log origin/main..HEAD --format=%s`.
15. Run `git log origin/main..HEAD --format=%(trailers)`.
16. Run `git diff --stat origin/main..HEAD`.
17. Replace `#PRNUM` in the finding resolution with the real PR number obtained as the next number after the larger of `gh pr list --state all --limit 1` and `gh issue list --state all --limit 1`, amend commit 2 with `git commit --amend --no-edit`, and rerun `npm run format:check` and `npm run check:links`.
18. Push `feat/alert-success`.
19. Create the PR with:
    - title `feat(design-system): add a success alert`
    - plain-prose body from the body below
20. Poll CI and GitHub status as specified, with at most 25 checks at 2-minute intervals.
21. Detach at `origin/main`.
22. Write `4_REPORT.md` with the PR number and URL, full head SHA, every check result, both breaks, and any unexpected result.

## PR body

The implementation phase will write this exact prose to `C:\dev\masaha\workspace\TASKS\FINDING_230\PR_BODY.md` and pass it to `gh pr create --body-file`.

```text
## Summary

Adds a success variant to the design-system Alert with the existing success tokens and Circle Check icon, and makes the sign-in changed-password notice use that variant instead of overriding an info icon.

## Scope / Acceptance criteria / Out of scope

The scope is the Alert implementation and test, the alert showcase and fixtures, the design-system inventory, the changed-password notice and its component test, and finding 230. The success variant is announced as status, destructive remains as alert, and no other success notice or new token is changed. It is out of scope to alter any other place that uses the Circle Check icon or to add API, dependency, layout, or colour work.

## Change type

feat(design-system) and fix(auth).

## Evidence

The Alert component test proves the success role and icon, including a break that removes or remaps the success icon. The changed-notice component test proves the notice has data-variant="success", including a break that restores the info variant. Both tests run alone and are restored before commit. The semantic unit test already proves success-subtle-foreground on success-subtle at 4.5:1 and success on background and card at 3:1 in both themes. Formatting, lint, typecheck, class and link/conflict checks, unit tests and component tests run on the head. Test:api is not run locally because no API code changes.

## Screenshots

UI verification for the PR: the Alert showcase is reviewed in Arabic and English, RTL and LTR, light and dark, at 360 px, 768 px and 1280 px.

## Finding

Finding 230 is resolved: the owner decided that Alert gets a success variant and that the sign-in changed-password notice takes it.

## Definition of Done

- [ ] Scope kept to the listed files.
- [ ] Success Alert role and icon verified.
- [ ] Showcase and catalogue samples updated in both languages.
- [ ] Existing success contrast pairs still pass in both themes.
- [ ] The changed notice exposes data-variant="success".
- [ ] Both test breaks were seen failing and restored.
- [ ] Local checks pass on the head.
- [ ] Two atomic commits are pushed and the PR is ready for owner review.
```

## Differences

No differences were found between the prompt, owner decisions, authoritative documents, and the read code. The implementation is still detached at clean `HEAD` in this phase; no branch or repository file was changed.

## Other fake success notice

The only in-scope fake success notice found is `apps/web/src/pages/site/auth/in-place/ChangedNotice.tsx`: it gives an `info` Alert a `CircleCheckIcon` override. No other `Alert` with a tick icon was found in `apps/web/src`. No change will be made to the other CircleCheckIcon uses, such as empty states or status rows, because they are not success notices produced by an Alert tick override.

## Decisions needed from the owner

No decision is needed in phase 1. Phase 2 proceeds exactly from this plan after the owner replies `APPROVED`.
