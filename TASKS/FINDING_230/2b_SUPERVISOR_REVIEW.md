# FINDING_230 — the supervisor's review of `2_PLAN.md` (2026-11-28)

Verdict: **sound in substance; approve with the six corrections below.** Phase 1 left `app-design` untouched (detached
at 6b75df3b, clean). The variant, the icon, the role, the showcase text, the foundation row, the notice and the
contrast confirmation match the prompt and the code.

## Corrections (part of the approved plan)

1. **Order of each commit: test, break, restore, then commit — once.** Steps 4–11 commit before the test and then
   "commit commit 1" again. For each commit: edit → run its test file alone → the break (see it fail) → restore →
   run again (pass) → stage by path → `git commit -F`. One commit each, no amend except the `#PRNUM` one.
2. **Running one file:** from `C:\dev\masaha\app-design\apps\web`, `npx vitest run --project component <path from
   apps/web>` (e.g. `src/shared/design-system/components/feedback/Alert/Alert.component.test.tsx`).
3. **The icon assertion must name the icon**, or the break cannot fail: an `svg` count is the same for `InfoIcon`.
   Assert the success alert's `svg` has the class `lucide-circle-check` (the icons are lucide's; see
   `GlyphIcon.component.test.tsx`, which checks `lucide-*` classes). **The break:** map `success` to `InfoIcon` in
   `ICONS` and see that assertion fail. Do not remove the key (that breaks the type, not the test).
4. **Commit bodies** (word for word):
   - Commit 1: `The design system's Alert had info, warning and destructive variants only, so a success notice had to
     fake one. Success takes the success tokens and a tick, and is announced politely, as info and warning are.`
   - Commit 2: `The sign-in's changed-password notice drew an info alert with a tick passed as its icon. It now takes
     the success variant. Finding 230 is resolved.`
   (Wrap each body at 72 characters.)
5. **The PR body tells only what was done.** Replace the Screenshots section with: `No screenshots: the change is
   one variant on existing tokens; the supervisor checks the showcase before the merge.` Tick only the Definition of
   Done boxes that are true when you open the PR. Keep the rest.
6. **The finding's resolution**, in the style of finding 232: `**Resolution (2026-11-28):** Alert gained a success
   variant (the success tokens, a tick, a polite status), and the sign-in's changed-password notice takes it.
   Resolved in #PRNUM.` In the index, put 230 under Resolved **in number order** (after 229). Do not move 232 or 215,
   which sit at the top of that group today: out of scope.

Expected, not a deviation: `npm run format` may rewrap the JSX and the JSON; run it before `format:check`.
