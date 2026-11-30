# HOME_OPENING — the supervisor's review of `2_PLAN.md` (2026-11-30)

Verdict: **sound; approve, with the two corrections below.** Phase 1 left `app-design` untouched (detached at bd686332,
clean, no branch).

## Checked
- **The half-and-half grid:** tried on a page of its own in Chrome, card heights 74, 78, 114, 122, 210 and 301 px: the
  surface's end equals the card's middle to 0.01 px each time.
- `Card` has a 1 px border, so 74 / 114 hold; its `py` is replaced by `p-3 md:p-4` through `cn`; its `overflow-hidden` and
  the 4 px ring fit in 12 px of padding. The label's row is 0 px high today (the gap above the input measures 6 px, exactly
  `gap-1.5`), so `gap-0` on this one `Field` is enough.
- The token test refuses `--color-brand-surface-foreground` (`\b` before the hyphen): the utility is the right form. The
  automatic pairing would throw on the gradient, so the exclusion is needed, and the stops are measured in its place.
- Between two stops every sRGB channel falls, in both themes: checking the stops is enough.
- `routes.component.test.tsx` covers the field's name and the submit. Both subjects counted: 48 and 42.

## Corrections (part of the approved plan)
1. **Nothing claimed before it is built, commit by commit.** Commit 1's foundation §5 must not name Home's opening (the
   roles table's "and Home's opening"); those words go into commit 2, with §9 and §13.
2. **axe cannot compute contrast over a gradient drawn by a sibling:** it reports "incomplete", not a violation. The report
   lists the incomplete items, and K5's pixels are the proof for each of them; "axe clean" alone is not.

## Answers to §13
1. The plan: approved (S1, S2, S4, the sibling form; K7 as written).
2. **S3: yes**, 64 px becomes 40 px.
3. `test:api`: as the owner's approval message says.

`Proposed alternatives`: the sibling form is accepted; no containment.
