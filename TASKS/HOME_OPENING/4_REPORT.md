# HOME_OPENING: the report (2026-12-01)

## 1. The pull request

[#165](https://github.com/Basel-Ghonaim/masaha/pull/165), head `30ba2156ad22ab22c771b129a22c75380ec36c17`, base `bd686332`. CI green on this head, GitHub `CLEAN`. Not merged.

## 2. The commits

| Commit | Subject | Length |
|---|---|---|
| `e02674d3` | `feat(design-system): add brand surface text role` | 48 |
| `30ba2156` | `feat(site): open home on the brand surface` | 42 |

Correction 1 is kept: commit 1's foundation does not name Home's opening. S3 is in commit 2. 10 files.

## 3. What was run

- **Local, all pass:** `format:check`, `lint`, `typecheck`, `check:classes`, `check:links`, `check:conflicts`, production `build`, `check:build`; `test:unit` 383 + 930 + 1494 = 2807; `test:component` 2288 in 356 files. They ran on `d7738991`, whose only difference from the head is `#PRNUM` becoming `#165` in three lines of the foundation; `check:links` ran again after. Commit 1 alone: `format:check`, `lint`, `typecheck`, `check:links` and the token tests (Home's test file, not yet committed, was written in the same batch of calls).
- **CI judged:** every lane on the pushed head, `test:api` included (only there, as approved).
- **Not run:** `test:api` locally; a Claude review.

### Measurements (Chrome, 16 states: 1440, 1024, 768, 390; ar, en; light, dark)

| | Variant | Built |
|---|---|---|
| Title's top under the header | 40 | 40 (header 57, title 97) |
| Surface's end, 1440 and 768, ar | 263 | 262.59 |
| Card, 1440 and 768, ar | 226–300 | 225.59–299.59 |
| Surface's end, 390, ar | 284 | 284 |
| Card, 390, ar | 227–341 | 227–341 |
| Padding, four sides | 16 / 12 | 16 / 12, equal |
| Line to card · card to section | 24 · 40 | 24 · 40 |
| «مفتوحة الآن», 1440, ar / en | 343 / 340 | 339.59 / 339.59 (ceiling 400) |
| «مفتوحة الآن», 390, ar / en | 384 / 414 | 381 / 417 (ceiling 460) |
| «مفتوحة الآن», 768, ar / en | 343 / 401 | 339.59 / 401.19 |

1024 is as 1440. At 768 in English the title takes two lines: surface to 324.19, card 287.19–361.19.

- **K1 halves:** the surface's end minus the card's middle is 0.00 px in every state, with touch (44 px controls), with controls forced to 90 px, with doubled text and under page zoom.
- **K2:** padding equal on four sides; the label's row 0 px.
- **K3, 200 % text** (type sizes doubled through the tokens, not a browser's own setting): no overlap, 24 px kept, no sideways scroll, both widths and languages. The controls keep their fixed 40 px, so the placeholder is cut at 390; the layer's, not this item's. **200 % page zoom:** clean at 1440. At 390 (195 px): see §6.
- **K4 focus:** 2 px ring, 2 px offset, ≥ 9 px of card beyond it, field and button, both themes and languages, 1440 and 390.
- **K5 pixels** (every pixel under the text, text hidden), all inside the surface. Worst, title / line:

| | Light | Dark |
|---|---|---|
| ar 1440 · 1024 · 768 · 390 | 9.37/10.57 · 8.33/9.91 · 6.90/8.57 · 6.60/7.19 | 13.61/14.40 · 12.84/13.87 · 11.67/13.01 · 11.43/11.92 |
| en 1440 · 1024 · 768 · 390 | 6.19/6.37 · **5.93**/6.19 · 5.98/6.60 · 6.10/6.75 | 11.03/11.19 · **10.80**/11.03 · 10.88/11.43 · 10.96/11.51 |

- **K6:** Enter and click, 1440 and 390: `/spaces?q=Hub%20%26%20Co`.
- **K7:** the installed Vite 8.3.1 targets chrome111, edge111, firefox114, safari16.4: below subgrid's Chrome 117, so 4.2's reason holds.
- **axe:** no violations in the 16 states. **Incomplete items:** in all 8 English states, `color-contrast` on `h1` and the line (`bgGradient`); in the 8 Arabic states, none listed (§6). K5 is the proof for both.
- **Scrollbar visible** (15 px): 1440 gives 1425 = 1425, 768 gives 753 = 753; the surface is exactly that wide. Touch: «مفتوحة الآن» heading at 348.55 (1440), 393.95 ar / 429.95 en (390).

Shots: 36 in `C:\Users\basel\Downloads\home-opening-build-shots\`. I opened 6 of them; the rest are measured only.

## 4. The breaks

| Test | Seen failing by |
|---|---|
| text is `#f7fbff`, per theme | no token; `neutral-100` in dark only; `neutral-300` |
| 4.5 : 1 on each stop (6) | no token; `neutral-300`: 3.798 on light's stop 0. **On the other five stops only the missing token failed them** |
| text utility only, no theme colour | no utility; a theme colour (the existing test failed too); a `bg-` utility |
| title and line over the surface | muted line; line moved out; surface after the text; text in row 2; surface not hidden; search in the surface; line as `h1` |
| search in a card, outside surface and text | card dropped; search in the text's block; search in the surface |
| one `h1` | line as `h1` |

The component file first failed as a whole (no `HomeOpening` to import); each test's own proof is its break. Breaks were restored from copies. Existing tests stand unchanged; in the token test, `ROLES` gained one entry and the automatic pairing one exclusion (4.5 of the plan).

## 5. Problems met

- **Memory.** With Docker up only 1.9 GB was free, under the guard's 4. I stopped Docker, ran the lanes, started it again and waited until the guard granted the Chrome batch. No run was killed. Nobody's process was closed.
- **My first scrollbar check was hollow** (`--hide-scrollbars` won); run again without the flag.
- `filter-branch` left a backup ref, removed.

## 6. Anything unexpected

- **axe does not evaluate the Arabic title and line for contrast:** not passed, not incomplete, not inapplicable. Cause not found. "axe clean" says nothing there.
- **195 px (390 at 200 % zoom): 91 px (ar) / 79 px (en) sideways.** The overflowing elements are the header's, and the figure is identical with the opening removed. Below the layer's 360 px floor; not recorded as a finding.
- The measured positions differ from the variant's own text by up to 3 px on «مفتوحة الآن»; the variant's section header is drawn differently. The section's top is exactly 40 px under the card.
- The component lane took 558 s locally, close to the 10-minute foreground limit.

## 7. The early conflict check

No other pull request is open.

## 8. Departures from the prompt and the plan

- The servers were started by the pass's own script with the launch file's commands, so they ran only inside the guard's grant.
- Plan's C4 was dropped before approval (an existing test covers it).
- Beyond the prompt's list, as the plan said: `architecture.md`'s one clause and `FocusRouteError`'s comment.

**Left:** servers stopped, 3323 and 5323 free, Docker stopped again as found. The worktree is on `feat/home-opening`, clean. No finding added (237 is still free). The prototype's `decisions/Home.md` still says "Built in masaha: not yet": true until the merge, and not this repository's.
