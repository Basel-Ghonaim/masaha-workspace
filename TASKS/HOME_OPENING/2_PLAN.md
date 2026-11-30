# HOME_OPENING: the plan (phase 1)

Worktree `C:\dev\masaha\app-design`, clean, detached at `bd686332` = `origin/main` (fetched). Nothing edited, built or run. What I could not confirm by reading is a **check** of phase 2 (K1 to K7, §12).

## 1. Summary

Home's title and line move onto the brand surface, across the full width under the header; the search moves into a card across the page's column, over the surface's lower edge, half on each side. The text gets a role of its own, `brand-surface-foreground`, offered as text only and measured on every stop of the gradient. Foundation's rule for brand surfaces follows. Two commits, web and docs only.

## 2. The contract

**Scope.** Home's opening; the role `brand-surface-foreground` and its test; foundation; the architecture line that describes the home page; three comments that the new rule makes false.

**Acceptance criteria**
- [ ] The surface is full width with no `100vw`; the title's top is 40 px under the header; it ends at 263 px (1440, 768) and 284 px (390), Arabic, fine pointer.
- [ ] The card is at 226–300 (1440, 768) and 227–341 (390), its padding 16 px from 768 and 12 px below, equal on every side; 24 px from the line to the card; 40 px below it. Tolerance ±1 px.
- [ ] Half the card lies on the surface **whatever the card's height**.
- [ ] «مفتوحة الآن» at ≤ 400 px (1440) and ≤ 460 px (390), both languages.
- [ ] The title and the line carry the role; ≥ 4.5 : 1 on every stop, per theme, and on the pixels read.
- [ ] «بحث» stays `variant="main"`, on the card. The field's name is unchanged.
- [ ] No sideways scroll; axe clean; one `h1`; existing tests unchanged and green.

**Out of scope.** Words, header, footer, everything below the search, the search's behaviour, `brand-surface`'s stops and angle, the focus shell's look; API, schema, dependencies, copy; area links, photo, figures; the owners' card's button and the cards' cold load (both already seen).

## 3. The reading done

The prompt and owner decisions; the prototype's `decisions/Home.md`, `opening.jsx`, `opening.css` (local copy at `4d326d1`); `loop2/A2-1440-light-ar.png` and `A2-390-light-ar.png`. ADR 0022; foundation §4, §5, §7 to §13 (long rows truncated); workflow; testing §1 to §3; the findings index, and finding 215 (resolved). Code: `pages/site/public/home/*`, `SiteLayout`, `FocusLayout`, `FocusRouteError`, the band's test in `authPages`, `Card`, `Field`, `Input`, part of `Button`, `cn`, `semantic.css` (its brand, card and spark parts), `tailwind.css`, `semantic.unit.test.ts`, the type tokens, the first 90 lines of `checkClasses.ts`. **Not opened:** the other pictures, `draw*.mjs`, `SiteHeader`, the Downloads pictures.

## 4. The decisions, as they will be built

### 4.1 Structure

New `pages/site/public/home/HomeOpening.tsx`, used by `HomePage`, which becomes a fragment: `<HomeOpening />`, then today's column (`mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-10 md:px-8`) holding the rest. `SiteLayout`'s `main` is already full width, so the surface is too: no `100vw`.

```tsx
<div className="grid grid-cols-1">
  <div aria-hidden="true" className="col-start-1 row-span-2 row-start-1 bg-brand-surface" />
  <div className="col-start-1 row-start-1 mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 pt-10 pb-6 md:px-8">
    <h1 className="text-heading-1 text-brand-surface-foreground md:text-display">…</h1>
    <p className="max-w-2xl text-body text-brand-surface-foreground">…</p>
  </div>
  <div className="col-start-1 row-span-2 row-start-2 mx-auto w-full max-w-7xl px-4 md:px-8">
    <HomeSearch />
  </div>
</div>
```

### 4.2 How the overlap is derived

Three implicit `auto` rows. The text alone sizes row 1. **The card alone spans rows 2 and 3**; with nothing else in them, grid shares its height equally, so each row is half the card. The surface is an empty item over rows 1 and 2: it adds no size and ends at the card's middle. No number for the card's height exists anywhere.

By arithmetic from the tokens (header 57): title at 97; desktop text 61.6 + 16 + 27, then 24, gives the card at 225.6, height 74 (1 + 16 + 40 + 16 + 1), the surface's end at 262.6, the card's end at 299.6, «مفتوحة الآن» at 339.6. Phone: 36 + 16 + 54 gives 227; height 114; 284; 341; 381. These match the variant.

- **Touch (44 px controls):** the card is 78 / 122, and the edge follows (266 / 288).
- **200 % text:** row 1 grows with the text and pushes the card down; the card never covers the line, and stays half and half. The field's and button's **own** heights are fixed tokens (40 px) and do not grow, as everywhere in the layer; not changed here. If they did grow, the edge would follow.
- **200 % page zoom at 1440** is the 720 px layout, the phone's.
- The card is painted over the surface by its order; no z-index.

**Why the text is the surface's sibling.** To put it inside, the surface must span row 2 and still let the text size row 1 alone, which needs `subgrid` (Chrome 117). I expect the build's own floor to be lower (K7), and without subgrid the card would cover the line. The sibling form works everywhere grid does, and the surface stays an empty, hidden, decorative layer, as in `FocusLayout`. The price is in the test (§9) and §5 S1.

### 4.3 The search's card

`HomeSearch` becomes `<Card className="p-3 md:p-4"><form role="search" …></Card>`. `cn` lets `p-3` replace the Card's `py`. `max-w-2xl` leaves the form; the rest of it is unchanged.

**The label's gap:** `className="flex-1 gap-0"` on this one `Field`; `cn` lets it replace `gap-1.5`. The label keeps its `sr-only` text and its wiring. Its row should have no height, since its only content is out of flow (K2). `Field.tsx` is untouched. The Card's `overflow-hidden` should not cut the focus ring: it reaches 4 px, the padding is ≥ 12 (K4).

### 4.4 The role

`--brand-surface-foreground: var(--neutral-50)` in both themes, offered as **`@utility text-brand-surface-foreground { color: … }`**, not a theme colour:
- a theme colour also makes `bg-`, `border-` and `fill-`, and this role is text only;
- the existing test refuses `/--color-brand-surface\b/`, and `\b` matches before `-foreground`: a theme colour would fail it, and it is not to be weakened.

(`main-action-foreground` and `scrim-foreground` are theme colours; this role differs for the reasons above.)

### 4.5 The token test

`brand-surface-foreground` joins `ROLES`. The automatic pairing leaves it out beside `scrim-foreground` (its surface is a gradient, which `resolveValue` throws on), and it is measured in `the brand surface` on **each stop** of `gradientOf`, which is unchanged. Checking stops is enough: between two of them every sRGB channel only falls, so the lightest point is a stop.

### 4.6 Documents

Foundation (dated, `#PRNUM`):
- **line 164:** `brand-surface`'s text is `brand-surface-foreground`, on every stop; the sentence stops listing it as without one.
- **roles table:** `brand-surface` / `brand-surface-foreground`, its one utility `text-brand-surface-foreground`; "such as the focus shell's band and Home's opening".
- **Values:** `brand-surface-foreground`, n-50 / n-50. **Verified:** the new pair on every stop at 4.5 : 1, and the role's one utility.
- **§5's rule:** text in its own role only; no control and no form field; the layer itself is decorative and hidden, its text drawn over it; a card set over it keeps its own surface; never behind data. The focus shell's band carries no text. The angle's sentence stays.
- **§9, Public shell:** Home's opening. **§13 #1:** the title and line on the brand surface, the search in a card over its edge; *quick area filters* becomes the areas' section below, which is what is built. **Last Updated.**

`docs/frontend/architecture.md` line 83 (its home page clause): a short mention with a link to §9. `directory.md` covers Home's spaces and areas, not its opening: unchanged. ADR 0022: unchanged.

## 5. Stronger decisions

- **S1. "Not inside the surface" is empty when the surface is an empty layer.** The test also requires the search outside the text's block, and the Chrome pass proves the rest by position and pixel. Cost: none. *Recommend.*
- **S2. The role as a text-only utility** (4.4). Cost: none. *Recommend.*
- **S3. Foundation §4 says "home hero padding 64px (`16`)".** The page has 40 px today and keeps 40. The line becomes 40px (`10`), in the same commit. Cost: one phrase. *Recommend; say no and it stays.*
- **S4. `FocusRouteError`'s comment** cites "§5, a brand surface carries no text", false after this item. Comment only: cite §9. `semantic.css`'s and `tailwind.css`'s comments likewise. *Recommend.*
- **Contradicted rule:** §5's "no text and no control", by the owner's decision 2.

## 6. Related findings

Open titles read. **221** (the README's screenshots show Sea): the home picture becomes a step staler; not folded (needs new captures, unrelated files). None of the others touches the item. None new yet; the next number is 237.

## 7. The files

`apps/web/src/`:
- `shared/design-system/tokens/semantic.css`, `tailwind.css`, `semantic.unit.test.ts`
- `pages/site/public/home/HomeOpening.tsx` (new), `HomeOpening.component.test.tsx` (new), `HomePage.tsx`, `HomeSearch.tsx`
- `pages/site/shell/FocusRouteError.tsx` (comment)

`docs/frontend/design-system/foundation.md`, `docs/frontend/architecture.md`. No other layer; no other item is open.

## 8. Design issues

- **D1.** At 1440 the field is about 1,110 px long. Known, accepted by the owner (A2).
- **D2.** In dark the surface's last stop is 1.05 : 1 from the page. Known, accepted.
- No other.

## 9. The tests

Every test is new; no existing one is edited, apart from the `ROLES` entry and the exclusion in 4.5.

| # | Lane | Proves | Break that fails it |
|---|---|---|---|
| U1 | unit | the role is `#f7fbff` in both themes | `neutral-100` in one theme |
| U2 | unit | the role on each stop, per theme, ≥ 4.5 (6 cases) | `neutral-300`: expected to fail at light's first stop (the decisions measured 3.80) |
| U3 | unit | its only utility is `text-…`, and no theme colour | add `--color-brand-surface-foreground`; add a `bg-` utility |
| C1 | component | the title and the line each carry the role and share a block drawn over the surface: its sibling, after it, in its first row; the surface is empty and hidden | `text-muted-foreground` on the line; move the line out; surface after the block |
| C2 | component | the search form is in a `[data-slot="card"]`, and in neither the surface nor the text's block | drop the Card; move `HomeSearch` into the text's block |
| C3 | component | the opening has one `h1`, named by the catalogue | the line as an `h1` |

The field's name and the search's submit need no new test: `routes.component.test.tsx` (line 338 on) already finds Home's searchbox by its name and submits it, and stands unchanged. C1's class assertions are the role and the row: **a visual rule with no other trace in the DOM**, and the test says so. The half overlap, the padding and the pixels are layout: the Chrome pass's, by testing §2.

## 10. Review Focus

- A space-poor device, 360 px, and a landscape phone: not in the widths asked.
- Printing: browsers drop backgrounds, leaving light text on paper (they usually darken it). Not tested.
- Forced colours: the gradient is dropped and text takes the system's colour. Not tested.
- Old browsers without `@layer` or grid: below the build's floor.
- A title that wraps to three lines (English, 320 px): the row grows; the «مفتوحة الآن» ceiling is not promised there.
- The surface failing to paint leaves light text on a light page; only the gradient's own CSS can cause it.

## 11. The commits

| # | Subject | Length |
|---|---|---|
| 1 | `feat(design-system): add brand surface text role` | 48 |
| 2 | `feat(site): open home on the brand surface` | 42 |

1: the tokens, their test and comments, foundation §4's exception aside, §5, and `FocusRouteError`'s comment. 2: Home, its tests, foundation §4 (S3), §9, §13, architecture. Each has a body. Lint and typecheck on each; `#PRNUM` (expect #165: the newest PR listed is #164, Issue #151) replaced per commit just before the push. Branch `feat/home-opening`, PR titled as commit 2, labels `feat`, `area:web`, `area:design-system`, `area:docs`.

## 12. The verification

Heavy commands through `heavy.mjs home`, one at a time, in the foreground: `format:check`, `lint`, `typecheck`, `check:classes`, `check:links`, `check:conflicts`, `test:unit`, `test:component`, `NODE_ENV=production npm run build`, `check:build`. `test:api` only if the approval says so; else CI.

**Chrome**, as the prompt lists (1440, 1024, 768, 390; ar/en; light/dark), headless over CDP, ports 3323 / 5323, shots to `home-opening-build-shots`. Named checks:
- **K1** the halves: surface bottom = card middle, ±0.5 px, at every size, with the touch heights, and with a taller control injected.
- **K2** the padding on four sides is equal; the label's row is 0 px high.
- **K3** 200 % text: type sizes doubled on the page, and separately 200 % page zoom, at 390 and 1440: no overlap of the line, no sideways scroll, half and half.
- **K4** the focus ring whole on the card, field and button, both themes.
- **K5** pixels under the text ≥ 4.5 (hide the text, capture, sample its rectangles; `tools/contrast.py` adapted in the scratchpad), and no pixel of it outside the surface.
- **K6** the search submits to `/spaces?q=…`; the `.click` and Enter; «مفتوحة الآن» ceilings, both languages.
- **K7** the build's browser floor, read from the installed Vite's default target. If it is above Chrome 117, 4.2's reason is weaker and the report says so; the form stays.

If the arithmetic in 4.2 misses by more than 1 px, the cause is found and reported, not padded away. Not run: `test:api` (unless asked), a Claude review.

## 13. Decisions needed from the owner

1. Approve the plan.
2. **S3:** the 64 px line becomes 40 px (recommended yes).
3. `test:api` locally or CI only (the prompt's default: CI).

## Proposed alternatives

The prompt's wording for the test, "the title and the line lie on the surface", suggests the text **inside** the surface. I propose the sibling instead (4.2): it is safer in older browsers, at the cost of a weaker DOM assertion that the pixel pass covers. If the owner wants containment, `grid-rows-subgrid` does it, and C1 asserts `surface.contains(h1)`. No other alternative.
