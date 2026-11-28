# FINDING_230 — the owner's decisions

- **2026-11-28 — the item:** finding 230, the layer's `Alert` gets a **`success`** variant, and the sign-in's
  «تم تغيير كلمة المرور» notice (`apps/web/src/pages/site/auth/in-place/ChangedNotice.tsx`, today `info` with the tick
  as an icon override) takes it. Run **in parallel with DEPLOY_RETRY** (OpenCode in `app`): no shared file.
- **D1 — a variant:** yes, `success` is a fourth variant of `Alert` (the approved picture A1 draws it so; the tokens
  exist: `success`, `success-subtle`, `success-subtle-foreground`).
- **D2 — its icon and role:** `CircleCheckIcon`; announced politely (`role="status"`), as `info` and `warning`.
- **D3 — scope:** the changed notice only. Other places that fake a success notice are listed in the plan, not
  changed (none found by the supervisor beyond `ChangedNotice`).
- **D4 — contrast:** the worker confirms `semantic.unit.test.ts` already checks `success-subtle-foreground` on
  `success-subtle` (text, 4.5) and `success` against the page (3 : 1) in both themes; adds the pair only if missing.
- **D5 — the executor:** **OpenCode, model `nemotron-3.5-super-vl-free`, launched by the owner**, in the worktree
  **`app-design`** (moved to `main` 6b75df3b by the supervisor, 2026-11-28); two phases (plan → the supervisor checks,
  the owner approves → build). No Claude review; the supervisor verifies the code and the showcase.
- **2026-11-28 — D5 changed by the owner:** OpenCode's free quota ran out before this item started (no plan
  written); the item goes to **Copilot CLI, launched by the supervisor, who watches** (as #160 / #161), in
  `app-design`, same two phases.
- **2026-11-28 — the plan approved by the owner** («موافق، كمّل»), with the six corrections of
  `2b_SUPERVISOR_REVIEW.md`; phase 2 resumed by the supervisor in Copilot's session `3b9cf864-…`.
- **Files:** `Alert.tsx`, `Alert.component.test.tsx`, the showcase's `AlertSection.tsx` and `fixtures.json` (ar + en),
  `docs/frontend/design-system/foundation.md` (§12's Alert row), `ChangedNotice.tsx`, `inPlaceSignIn.component.test.tsx`,
  finding 230 and the findings index. Expected PR **#163** (DEPLOY_RETRY takes #162 if it opens first): `#PRNUM`
  replaced just before the push.
