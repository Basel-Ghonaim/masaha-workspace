# WI-C3 — the supervisor's review of `2_PLAN.md` (2026-11-29)

Verdict: **sound; approve as written**, with the answers below (the owner's). Phase 1 left `app-design` untouched
(detached at 5ead7e23, clean).

Checked in the code:
- The band in `FocusLayout` (`pages/site/shell/`) uses only the layer's utility; `SIGN_IN_FREE`
  (`apps/web/scripts/signInChunk.ts`) holds `pages/site/shell` and `pages/site/public` off `features/auth`, and the
  plan adds no such import there. The moved views (`pages/site/auth/views/`) are outside `SIGN_IN_FREE`, as the auth
  pages already are. `check:build` proves it on the head.
- The sizes (`h-36` / `md:h-75`, `pt-16` / `md:pt-35`) are on Tailwind's scale, not bracketed; the gradient's angle and
  stops are the approved canvas's.
- `brand-surface` follows `spark` / `main-action` (a role through `@utility` only): no colour utility can take it.

## Answers to §13 (part of the approval)
1. The plan: **approved** (D1–D7 as built, S1).
2. **G1 / S2 — yes:** `LinkOpen` without its stray `CardContent` (a defect of #157; the overlay's link-open step loses
   the double inset). Its own small test or the Chrome shot shows it.
3. **G3 — yes:** the forgot page's foot stays centred.
4. **S3 — record finding 235**, do not build (carry the email from register's «سجّل الدخول بهذا البريد» to `/login`
   through router state, never the URL).
5. **The copy key — yes:** «جديد على مساحة؟» to `auth.signIn.newHere`; `auth.signIn.noAccount` removed.

## One note
The break for test "*the band*" (remove `aria-hidden`) and the Chrome pass at **768 and 1024** too (§10 lists them as
review focus): capture 768 once per theme in Arabic, beside the 1440 / 390 set.
