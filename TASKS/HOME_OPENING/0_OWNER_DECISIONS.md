# HOME_OPENING — the home page's opening as a brand surface: the owner's decisions

**2026-11-30 - the owner approved the six as recommended** («تمام أرسم الان») and asked for captures of the current site beside the drawings. Loop 1 decides (a) or (b) of decision 1 by looking; nothing is built yet. Read for it: `HomePage.tsx`, `HomeSearch.tsx`, `OwnersCard.tsx`,
`SiteHeader.tsx`, `SiteLayout.tsx` on `main` bd686332; ADR 0022 (point 4); foundation §5, §9, §13 #1; A18-A20; ROUND3's
decisions. The live home was captured by the supervisor (headless Chrome, 1440 and 390, light and dark; **English
only**, the browser's language).

## Facts
- **Today:** the title (`display`), one line, a search field and «بحث» (the page's main action, berry in light), on the
  page's own ground; then «مفتوحة الآن», «تصفّح حسب المنطقة», the owners' card. «مفتوحة الآن» starts at 304 px (1440) and
  389 px (390), measured from the top in English.
- **ADR 0022 point 4** names the home's opening a brand surface; "never behind data or a form's fields"; "text on them
  passes AA" — text is allowed by the ADR. **Foundation §5 is stricter** ("carries no text and no control"), written by
  #164 for the sign-in's band. Text on the home's needs that line changed; the ADR does not change.
- **Contrast, measured on the gradient's stops (WCAG):** `neutral-50` text 5.69 (s-600) / 10.57 (s-800) / 14.05 (s-900)
  / 17.31 (s-950): AA at every stop, in both themes. `neutral-200` 4.65 at the lightest stop (a bare pass), `neutral-300`
  3.80 (fails).
- **The berry button on the berry gradient (light):** 1.00 (s-600) / 1.86 (s-800) / 2.47 (s-900) to 1: its shape
  disappears. The main action cannot sit straight on the surface in light.
- **Dark:** the gradient's last stop against the page is 1.05 : 1: the surface melts into the page at that end, as the
  sign-in's band does today.

## Decisions
1. **What sits on it.** (a) the title and the line on the gradient, the search in a card of its own over its lower
   edge; (b) a decorative band only, title and search below it on the page; (c) everything on it, search included.
   **Recommend (a).** (c) breaks ADR 0022 (form fields) and loses the button; (b) pushes the search down for decoration.
2. **The text's colour and the rule.** A role `brand-surface-foreground` (`neutral-50` in both themes) for the title and
   the line; foundation §5's line becomes "text only in its own foreground; no control and no form field". **Recommend.**
3. **The height's ceiling.** «مفتوحة الآن» no lower than 400 px at 1440 and 460 px at 390 (304 and 389 today): the open
   spaces stay in the first screen. **Recommend.**
4. **The width.** (a) the full width under the header, as the sign-in's band; (b) a rounded panel inside the page's
   column. **Recommend (a).**
5. **Anything more in it.** The title, the line and the search only, or also quick area links (foundation §13 #1 names
   "quick area filters"; today the areas are a section further down). **Recommend the three only in the first loop.**
6. **How it is drawn.** An injected stylesheet over the real page (the berry trial's way), so it is judged with real
   spaces and Arabic text: (a) and (b) of decision 1, Arabic, 1440 and 390, light and dark. No code, nothing published.
   **Recommend.**

## Defaults, unless the owner says otherwise
- The sections below (cards, areas, owners' card), the header and the words are unchanged. The gradient, its angle and
  its stops are `brand-surface` as built. The footer (also named by ADR 0022) is a later item.
- After the pictures: Claude Code, Opus medium, two phases, in `app-design`; no Claude review (no auth, money or
  schema); the supervisor verifies and the owner looks before the merge.

## Seen in passing
- At the first load of the capture, the cards were still skeletons about 3 s after the page opened; `/api/v1/spaces` had
  answered in 4.08 s cold on 2026-11-28 and in 0.5-1.4 s warm. Not measured properly; not this item.

## Loop 1 drawn (2026-11-30)
- `tools/draw.mjs` over the live site (Arabic, 1440 x 900 and 390 x 844, light and dark); pictures in `loop1/` and
  `Downloads/home-opening-shots/`. "Open now" starts at (current / A / B): 304 / 340 / 400 at 1440, 353 / 381 / 409 at
  390 (**correction:** 389 above was the English page). All inside decision 3's ceilings; no sideways scroll.
- The supervisor's reading: A. Its weak point at 1440: the search card stops half way and the gradient's other half is
  empty; a card across the whole column is the candidate for loop 2.
- Seen in passing, not this item: the owners' card draws its button across the whole card at 1440.

**2026-11-30 - the owner chose A** (the title and the line on the gradient, the search in a card over its lower edge).
Not chosen: B. Loop 2, drawn by the supervisor as proposed: the search card across the whole column (A2) beside A, and
the English page.

## Loop 2 drawn (2026-11-30)
- `tools/draw2.mjs`, pictures in `loop2/` (20): A and A2, Arabic and English, 1440 / 768, light and dark; 390 once (A and
  A2 are the same there). Contrast of the title and the line read from the pixels under the text (`tools/contrast.py`, A2):
  worst 6.05 (the English title, 768, light); dark 10.88 at worst. "Open now": 340 (1440, both languages), 381 / 417
  (390, ar / en), 340 / 401 (768, ar / en). No sideways scroll.
- A2's cost: a field about 1,110 px long at 1440 for a name or an area. The supervisor recommends A2.

**2026-11-30 - the owner adopted A2** (the search card across the whole column). He asked whether the work starts in the prototype or in production; nothing pushed and no prompt written before his answer.

**2026-11-30 - the owner chose the rule as written (ADR 0020): the prototype first, then production.** A variant of Home in masaha-prototype, his look and approval there, then the Work Item. ADR 0020 is not changed.

**2026-11-30 - the owner approved the variant `opening`** («اعتمده وارفعه»): pushed to masaha-prototype, `4d326d1`.
The production prompt written: `1_PLAN_AND_EXEC_PROMPT.md`. **Open:** `test:api` left to CI for this item (no API change);
no Claude review (proposed).

**2026-12-01 - the plan approved by the owner** («موافق»), with `2b_SUPERVISOR_REVIEW.md`: S3 yes, `test:api` left to CI,
no Claude review. He resumed the worker's session and pasted the approval: phase 2.

**2026-12-01 - #165 merged** (the owner's formal word, after comparing the two versions side by side), pinned to 30ba2156;
`main` = 60d85315. masaha-prototype `9d6ddf1`: built in masaha by #165.
