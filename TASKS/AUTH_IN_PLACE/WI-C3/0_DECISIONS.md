# WI-C3 — the full sign-in pages: the decisions (approved by the owner 2026-11-29; the executor at effort medium)

Source: A19, A20 (`DESIGN\AUTH\0_OWNER_DECISIONS.md`), ADR 0022 point 4 (the sign-in's brand area is a brand surface:
no new ADR), findings 233 and 234, and the code read on `main` 5ead7e23. Each item: options, the supervisor's
recommendation. Nothing decided until the owner says so.

## What the code is today
- `FocusLayout` (`pages/site/shell/FocusLayout.tsx`): a 56 px header (logo, language, theme; bordered, on the page
  colour), then `main`: phone `px-4 py-6`, the card full width at the top; from 768 the card centred vertically and
  horizontally. Used by `/login`, `/register`, `/forgot-password`, `/reset-password` and `/change-password` (the last
  with a sign-out button in the header).
- `SignInPage` / `RegisterPage`: a card (title + description, Google, the form, a centred foot, `AuthWayBack`).
- The overlay's views (`pages/site/auth/in-place/`) arrange the same `features/auth` forms differently: «نسيت كلمة
  المرور؟» (both at the field's end today, finding 234 — the approved picture puts it at its start); the register
  form's «سجّل الدخول بهذا البريد» is an outline button in the overlay, a link on the page; Google's "already linked"
  refusal offers «نسيت كلمة المرور؟» in the overlay, nothing on the page; the foot is «جديد على مساحة؟ إنشاء حساب»
  (start-aligned, a top rule) in the overlay, «ليس لديك حساب؟ إنشاء حساب» (centred) on the page; register's privacy
  line differs in place and size; the owners' note is on the page only.
- `/forgot-password` renders `ForgotPasswordCard`, which repeats the five-step switch of `ForgotPasswordSteps` (233),
  with different words at "sent" (`LinkSent` vs `LinkSentLines` + «استخدم بريدًا آخر»).

## Decisions

1. **Which pages get the band.** (a) every page of `FocusLayout` (the band lives in the layout); (b) `/login` and
   `/register` only. **Recommend (a):** one layout, one look; the reset page and the forced password change are the
   same kind of page.
2. **The band and the header.** (a) the header stays as it is (page colour, its border) and the band starts under
   it; (b) the header sits on the band (transparent, logo and toggles over the berry). **Recommend (a):** the logo and
   the toggles keep their verified contrast in both themes; (b) needs a logo and controls on the berry — new contrast
   work for a page that is no longer the main path. (The picture had no header; this is the one change from it.)
3. **Sizes and the phone.** Desktop (from 768): the band about a third of the first screen (≈ 300 px), the card
   anchored at a fixed offset over it (≈ 140 px into the band), no longer centred vertically (cards differ in height:
   register is long). Phone: (a) a shorter band (≈ 9 rem) with the card overlapping it the same way; (b) no band on
   phones. **Recommend (a)**, so the phone keeps the identity; the executor's captures at 390 show it before the merge.
4. **The band's token.** (a) one semantic role in the design system, **`brand-surface`**, the gradient per theme
   (light `spark-600 → spark-800 → spark-900`; dark `spark-800 → spark-900 → spark-950`), named for ADR 0022's brand
   surfaces so the home's opening can take it later; (b) values written in the layout. **Recommend (a)** (no colour
   outside the design system); foundation §4/§5 documents it; no text sits on it, so no contrast pair beyond the
   card's edge on it.
5. **One arrangement of the forms, the overlay's.** The pages take the overlay's approved arrangement; the card adds
   only its title and description, the idle-session notice (sign-in) and the way back. In detail: «نسيت كلمة المرور؟»
   **at the field's start in both** (234); «سجّل الدخول بهذا البريد» an outline button on the page too; Google's
   "already linked" refusal offers «نسيت كلمة المرور؟» on the page too (to `/forgot-password`); the foot is the
   overlay's («جديد على مساحة؟ إنشاء حساب» / «لديك حساب؟ تسجيل الدخول», start-aligned, a top rule); register's privacy
   line the overlay's; **the owners' note stays on the register page** (owners and reception reach the page, not the
   overlay). On the page every switch is a link (routes, `next` kept); in the overlay it switches the view. One set of
   views serves both; how (a prop for the switch, or shared parts) is the plan's.
   **Recommend: yes, as listed.**
6. **The forgotten password's page on the steps (233).** `/forgot-password` becomes the card's frame (a title per
   step, the foot: the contact and back to sign in) around `ForgotPasswordSteps`; the "sent" step takes the overlay's
   words (with «استخدم بريدًا آخر»); `ForgotPasswordCard`'s own switch and whatever only it used go. **Recommend yes.**
7. **Not changed:** the reset page's content and its sign-in on its card (P2, #157), the forced password change's
   form, the desk's «تبديل الموظف» (it reaches `/login`), any API, schema or dependency. The pages' copy only where
   item 5 / 6 align it with the overlay's existing lines (no new wording unless the plan shows the need).
8. **The design archive.** The approved picture is in the workspace (private). (a) the supervisor adds it to
   masaha-prototype (`decisions/auth.md` + the two images), so the docs can cite it; (b) the docs cite ADR 0022 and
   A20's words only. **Recommend (a)**, before WI-C3's prompt.
9. **The executor and the review.** Claude Code (Opus, effort high), two phases (plan → the owner's approval →
   build), in `app-design`, its servers on 3323 / 5323; captures at 1440 and 390, light and dark, ar and en, of the
   four pages and the overlay (unchanged look but the moved link). One targeted Claude review (Opus, medium) on the
   experience and accessibility (no session logic changes; the forms' behaviour must stay). **Recommend as listed.**

Findings resolved by WI-C3: 233, 234. The feature docs to update: `docs/features/auth.md` (the pages' arrangement,
the code map), foundation (the role, the layout note).
